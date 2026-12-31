// 从网页项目同步，修改后请运行 node wx-source/build.cjs
'use strict';
/** 五条球道共享规则。主线用六行，长棋盘样板用八行。 */
function createTideRules(H=6,experiment=null){
  if(H!==6&&H!==8)throw RangeError('仅支持六行和八行棋盘');
  const W=5,N=W*H;
  const colors={E:'A',F:'B',G:'C',H:'D',a:'A',b:'B',c:'C',d:'D',1:'A',2:'B',3:'C',4:'D'};
  // 实验关把储备排和双层块编码进棋盘，求解、提示与撤回共用同一份状态。
  const supply=experiment==='supply',layer=experiment==='layer';
  const queued=k=>supply&&k>='i'&&k<='l';
  const inner=k=>layer&&({I:'B',J:'C',K:'D',L:'A'})[k];
  if(supply)Object.assign(colors,{i:'A',j:'B',k:'C',l:'D'});
  if(layer)Object.assign(colors,{I:'A',J:'B',K:'C',L:'D'});
  const color=k=>colors[k]||k;
  const ice=k=>k>='a'&&k<='d',buoy=k=>k>='1'&&k<='4';
  const star=k=>k>='E'&&k<='H';
  const starsLeft=b=>[...b].filter(star).length;
  const weight=(l,c)=>l.balls[c]+Number(l.balls[c]>0&&Array.isArray(l.pearls)&&l.pearls.includes(c));
  function height(b,c){
    for(let y=0;y<H;y++)if(b[y*W+c]!=='.')return H-y;
    return 0;
  }
  function count(l,b){
    return l.balls.reduce((sum,n,c)=>sum+(height(b,c)?0:weight(l,c)),0);
  }
  /** 0 为海豹，1 为企鹅。中列入篮后，控制器锁定分流方向。 */
  const lane=(column,side)=>column===2?side:Number(column>2);
  /** 暂存中用 -1 表示未派送，2 表示两颗普通球各送一篮。 */
  const dispatch=(l,side)=>l.reserve&&(side===0||side===1||side===2&&l.split);
  const destinations=l=>l.split?[0,1,2]:[0,1];
  const INVALID_TILE=supply?/[^A-Ha-di-l1-4.]/:layer?/[^A-La-d1-4.]/:/[^A-Ha-d1-4.]/,CHALLENGES=[null,undefined,'noHammer','clearStars'];
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  const validBoard=b=>typeof b==='string'&&b.length===N&&!INVALID_TILE.test(b)
    &&(!supply||/^(?:[i-l]{5}){0,2}[^i-l]*$/.test(b));
  const flags=['reserve','split','switchable','hammer','clearStars','storm'];
  // 一、配置。目标个数不在这里设上限，旧格式仍要求五条球道。
  function deliveryError(l){
    if(!l||typeof l!=='object'||Array.isArray(l))return '缺少关卡对象';
    const {balls,pearls=[],targets:tg}=l,multi=tg!=null;
    if(!Array.isArray(balls)||balls.length!==W)return '球道必须为 5 条非负整数';
    let total=0;
    for(const n of balls){
      if(!Number.isSafeInteger(n)||n<0)return '球道必须为 5 条非负整数';
      total+=n;
    }
    if(!Array.isArray(pearls))return '珍珠列必须是数组';
    let seen=0;
    for(const c of pearls){
      if(!Number.isInteger(c)||c<0||c>=W)return '珍珠列号越界';
      if(seen&(1<<c))return '珍珠列不能重复';
      if(!balls[c])return '无球的列不能放置珍珠';
      seen|=1<<c;total++;
    }
    if(l.beacon!=null&&!pearls.includes(l.beacon))return '灯珠列必须在珍珠列中';
    if(multi){
      if(!Array.isArray(tg)||tg.length<2)return '分篮至少需要两个正整数目标';
      let sum=0;
      for(const n of tg){
        if(!positive(n))return '各篮目标必须为正整数';
        sum+=n;
      }
      if(!positive(l.goal)||sum!==l.goal)return '总目标必须等于各篮目标之和';
    }else if(!positive(l.goal))return '单篮目标必须为正整数';
    if(l.baskets!==undefined&&l.baskets!==(multi?tg.length:1))return '篮数与计分目标不一致';
    if(!Number.isSafeInteger(total)||l.goal>total)return '目标超过可用配重';
    for(const k of flags)if(l[k]!==undefined&&typeof l[k]!=='boolean')return k+' 必须是布尔值';
    if(l.challenge!=null&&typeof l.challenge!=='string')return '挑战类型必须是字符串';
    if(l.challenge==='noHammer'&&l.hammer)return '无锤挑战不能开启破冰锤';
    if(l.challenge==='clearStars'&&!l.clearStars)return '清星挑战必须开启清星目标';
    if(l.mechanics!==undefined){
      const ids=l.mechanics;
      if(!Array.isArray(ids)||new Set(ids).size!==ids.length)return '扩展机关必须是无重复的数组';
      for(const id of ids)if(typeof id!=='string'||!id.trim())return '机关名称必须是非空字符串';
    }
    if(l.reserve){
      if(!multi)return '暂存槽要求多个计分篮';
      if(l.start!==-1||l.switchable)return '暂存槽要求 start=-1 且不能预先换向';
      if(balls[2]!==2||pearls.includes(2))return '暂存槽要求第三列恰好两颗普通金球';
    }else{
      if(l.split)return '平分仅适用于暂存槽';
      if(!multi&&(l.switchable||l.start!==undefined&&l.start!==0))return '单篮不能分流';
      if(multi&&(!Number.isInteger(l.start)||l.start<0||l.start>=tg.length))return '分流起点超出篮数';
    }
    return '';
  }
  /** 返回正式关卡的结构错误列表。只读，不依赖客户端支持范围。 */
  function validateConfig(l){
    const issue=deliveryError(l);
    if(issue)return [issue];
    const errs=[];
    if(!validBoard(l.board))errs.push('棋盘必须为 '+N+' 格合法字符');
    if(!positive(l.par)||!Number.isSafeInteger(l.moves)||l.moves<l.par)errs.push('步数配置异常');
    return errs;
  }
  // 二、客户端能力。扩展机关必须显式接入规则、提示和演出后才能放行。
  function capabilityError(l){
    if(l.targets?.length>2||l.baskets>2)return '当前版本只支持单篮或恰好两个正整数目标的双篮';
    if(!CHALLENGES.includes(l.challenge))return '当前版本不支持的挑战类型';
    if(l.mechanics?.length)return '当前版本不支持扩展机关 '+l.mechanics[0];
    return '';
  }
  /** 对已通过配置检查的关卡返回本客户端的能力错误列表，不改变关卡。 */
  function validateCapabilities(l){
    if(!l||typeof l!=='object')return ['缺少关卡对象'];
    const issue=capabilityError(l);
    return issue?[issue]:[];
  }
  /** 兼容旧调用方，优先报告配置问题，修正后再检查客户端能力。 */
  function validate(l){
    const errs=validateConfig(l);
    return errs.length?errs:validateCapabilities(l);
  }
  /** 按已清空的列计算两个篮子的实际配重，多余点数不跨篮。 */
  function loads(l,b,side=l.start){
    const totals=[0,0];
    for(let c=0;c<W;c++)if(!height(b,c)){
      if(l.reserve&&c===2){
        if(!dispatch(l,side))continue;
        if(side===2){totals[0]++;totals[1]++;continue}
      }
      totals[lane(c,side)]+=weight(l,c);
    }
    return totals;
  }
  // 三、运行状态。暂存未派送时，已释放配重包含仍在槽中的两颗球。
  function stateError(l,b,side){
    if(!validBoard(b))return '当前棋盘格式错误';
    if(!l.targets)return side===undefined||side===0?'':'单篮分流方向无效';
    let held=0;
    if(l.reserve){
      if(side===-1)held=height(b,2)?0:weight(l,2);
      else if(height(b,2)||!dispatch(l,side))return '暂存尚未到达或派送方向无效';
    }else if(side!==0&&side!==1||!l.switchable&&side!==l.start)return '分流方向无效';
    const [left,right]=loads(l,b,side);
    return left+right+held===count(l,b)?'':'已释放配重与两篮及暂存之和不符';
  }
  /** 检查合并后的对局快照，返回错误列表，不改写历史或发放奖励。 */
  function validateState(l,s){
    const errors=validate(l);
    if(errors.length)return errors;
    if(!s||typeof s!=='object')return ['缺少对局快照'];
    const issue=stateError(l,s.board,s.side);
    if(issue)return [issue];
    if(typeof s.hammer!=='boolean'||s.hammer&&!l.hammer)return ['破冰锤状态无效'];
    if(!Number.isSafeInteger(s.combo)||s.combo<0)return ['连消记录无效'];
    if(!Array.isArray(s.basket))return ['缺少落球记录'];
    const columns=new Set(s.basket);
    if(columns.size!==s.basket.length)return ['落球列重复'];
    for(let c=0;c<W;c++){
      if(height(l.board,c)&&!height(s.board,c)&&!columns.delete(c))return ['落球记录遗漏已清空列'];
    }
    return columns.size?['落球记录包含未释放列']:[];
  }
  /** 只判断当前玩家能否切换或派送。求解器的 routes 可提前枚举最终方向。 */
  function canRoute(l,b){
    return !!(l.targets&&validBoard(b)&&(l.reserve?!height(b,2):l.switchable&&height(b,2)>0));
  }
  /** 对实际棋盘判胜，兼容只有 balls 和 goal 的单篮求解样本。 */
  function won(l,b,side=l?.start){
    if(deliveryError(l)||capabilityError(l)||stateError(l,b,side))return false;
    if(l.reserve&&side===-1)return false;
    if(l.clearStars&&starsLeft(b))return false;
    if(l.beacon!=null&&height(b,l.beacon))return false;
    if(!l.targets)return count(l,b)>=l.goal;
    return loads(l,b,side).every((n,i)=>n>=l.targets[i]);
  }
  function routes(l,b,side=l.start){
    if(l.reserve)return [...new Set([side,...destinations(l)])].filter(i=>dispatch(l,i));
    return canRoute(l,b)?[side,1-side]:[side];
  }
  function near(a,b){
    return Number.isInteger(a)&&Number.isInteger(b)&&Math.min(a,b)>=0&&Math.max(a,b)<N&&
      Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1;
  }
  function matches(b,swap=[]){
    const base=b.replace(/[a-d1-4E-L]/g,color);
    const groups=[];
    for(const d of [1,W]){
      for(let i=0;i<N;i++){
        if(b[i]==='.'||queued(b[i])|| (d===1?i%W:i>=W)&&base[i-d]===base[i])continue;
        const run=[i];
        for(let j=i+d;j<N&&(d===W||j%W!==0)&&base[j]===base[i];j+=d)run.push(j);
        if(run.length>=3)groups.push(run);
      }
    }
    const hit=new Set([].concat(...groups)),beams=[],crosses=new Set();
    // 十字或拐角聚合到交点。四连的穿透列取换入格，自动连消取偏左/上中格。
    function beam(i,cross){
      beams.push({i,cross});
      for(let j=0;j<N;j++)if(b[j]!=='.'&&!queued(b[j])&&(i%W===j%W||cross&&Math.floor(i/W)===Math.floor(j/W)))hit.add(j);
    }
    for(let a=0;a<groups.length;a++)for(let b=a+1;b<groups.length;b++){
      const i=groups[a].find(k=>groups[b].includes(k));
      if(i!==undefined){crosses.add(i)}
    }
    for(const i of crosses)beam(i,true);
    for(const run of groups){
      if(run.length<4||run.some(k=>crosses.has(k)))continue;
      beam(swap.find(k=>run.includes(k))??run[Math.floor((run.length-1)/2)],run.length>=5);
    }
    return {hit:[...hit],beams,groups};
  }
  function collapse(board,hit,smash,release){
    const affected=new Set(hit),waves=new Set(),cracked=[],bursts=[];
    // Set 遍历新增命中格，星爆和浮标相互触发，同一格只处理一次。
    for(const i of affected)if(buoy(board[i])){
      const y=Math.floor(i/W);
      waves.add(y);
      for(let j=y*W;j<(y+1)*W;j++)if(board[j]!=='.'&&!queued(board[j]))affected.add(j);
    }
    else if(star(board[i])){
      const x=i%W,y=Math.floor(i/W);
      bursts.push(i);
      for(let r=Math.max(0,y-1);r<=Math.min(H-1,y+1);r++){
        for(let c=Math.max(0,x-1);c<=Math.min(W-1,x+1);c++){
          if(board[r*W+c]!=='.'&&!queued(board[r*W+c]))affected.add(r*W+c);
        }
      }
    }
    const remaining=board.split(''),after=Array(N).fill('.'),drops=[];
    for(const j of affected){
      if(inner(board[j])){
        cracked.push(j);remaining[j]=inner(board[j]);
      }else if(ice(board[j])&&j!==smash){
        cracked.push(j);remaining[j]=color(board[j]);
      }else remaining[j]='.';
    }
    // 预告排自下而上释放，未轮到的格子不参与重力或消除。
    let gate=0;
    while(queued(board[gate]))gate+=W;
    const fed=!!(gate&&release);
    if(fed)gate-=W;
    for(let c=0;c<W;c++){
      let to=N-W+c;
      for(let i=to;i>=0;i-=W)if(remaining[i]!=='.'){
        if(i<gate){after[i]=remaining[i];drops.push({i,to:i});continue}
        after[to]=queued(remaining[i])?color(remaining[i]):remaining[i];
        drops.push({i,to});to-=W;
      }
    }
    return {after:after.join(''),drops,...(fed?{fed:true}:{}),hit:[...affected],cracked,bursts,waves:[...waves]};
  }
  // 风暴挑战中两件相邻道具可以直接合击。双方均按交换后坐标结算。
  function fusion(b,a,c){
    if(!near(a,c)||![a,c].every(i=>star(b[i])||buoy(b[i])))return null;
    const pair=[a,c].sort((x,y)=>x-y);
    const stars=pair.filter(i=>star(b[i]));
    const kind=['cross','tide','nova'][stars.length],hit=[],beams=[];
    if(kind==='cross')for(const i of pair)beams.push({i,cross:true});
    for(let i=0;i<N;i++){
      if(b[i]==='.')continue;
      if(queued(b[i]))continue;
      if(pair.some(j=>{
        const dx=Math.abs(i%W-j%W),dy=Math.abs(Math.floor(i/W)-Math.floor(j/W));
        if(kind==='cross')return !dx||!dy;
        if(kind==='tide')return j===stars[0]&&dy<=1;
        return dx+dy<=2;
      }))hit.push(i);
    }
    return {hit,beams,groups:[],fusion:kind,pair};
  }
  // 步骤只接收已稳定棋盘。单格数组表示一次锤击。
  function move(b,action,hammer,storm=false){
    if(!Array.isArray(action)||![1,2].includes(action.length))return null;
    const [a,c]=action,smash=action.length===1;
    if(!Number.isInteger(a)||!b[a]||b[a]==='.')return null;
    if(smash?!hammer:!near(a,c)||b[c]==='.')return null;
    if(queued(b[a])||queued(b[c]))return null;
    const tiles=b.split('');
    if(!smash)[tiles[a],tiles[c]]=[tiles[c],tiles[a]];
    let before=tiles.join('');
    const fused=storm&&!smash?fusion(before,a,c):null;
    if(!smash&&!fused&&color(b[a])===color(b[c]))return null;
    const rounds=[];
    for(;;){
      const m=!rounds.length&&fused?fused:smash&&!rounds.length?{hit:[a],beams:[],groups:[]}:matches(before,rounds.length?[]:action);
      if(!m.hit.length)break;
      if(!smash&&!rounds.length&&!m.hit.includes(a)&&!m.hit.includes(c))return null;
      const step=collapse(before,m.hit,smash&&!rounds.length?a:-1,!rounds.length);
      rounds.push({before,...m,...step});before=step.after;
    }
    return rounds.length?{board:before,hammer:!!hammer&&!smash,rounds,cleared:rounds.reduce((n,r)=>n+r.hit.length-r.cracked.length,0)}:null;
  }
  function* options(b,h,storm=false){
    for(let i=0;i<N;i++)if(b[i]!=='.'){
      for(const j of [i+1,i+W]){
        const step=move(b,[i,j],false,storm);
        if(step)yield {action:[i,j],...step,hammer:h};
      }
    }
    if(h)for(let i=0;i<N;i++)if(b[i]!=='.'&&!queued(b[i]))yield {action:[i],...move(b,[i],true)};
  }
  // 优先短解，同长度下优先把锤子留到后面。
  function solve(l,b,h,limit,side=l?.start){
    if(deliveryError(l)||capabilityError(l)||!validBoard(b))return null;
    const memo=new Map();
    function search(board,hammer,left){
      if(won(l,board,side))return [];
      if(!left)return null;
      const key=board+Number(hammer);
      if((memo.get(key)??0)>=left)return null;
      for(const next of options(board,hammer,l.storm)){
        const tail=search(next.board,next.hammer,left-1);
        if(tail)return [next.action,...tail];
      }
      memo.set(key,left);return null;
    }
    for(let i=0;i<=limit;i++){
      const result=search(b,h,i);
      if(result)return result;
    }
    return null;
  }
  return {queued,inner,height,count,near,matches,move,options,solve,color,ice,buoy,star,starsLeft,weight,lane,loads,won,routes,destinations,validate,validateConfig,validateCapabilities,validateState,canRoute};
}
const Tide=createTideRules();
if(typeof module!=='undefined')module.exports={...Tide,createTideRules};
