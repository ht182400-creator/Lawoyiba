'use strict';
const Tide=(()=>{
  const W=5,H=6,N=W*H;
  const colors={E:'A',F:'B',G:'C',H:'D',a:'A',b:'B',c:'C',d:'D',1:'A',2:'B',3:'C',4:'D'};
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
  const BOARD_CHARS=/^[A-Ha-d1-4.]{30}$/,CHALLENGES=[null,undefined,'noHammer','clearStars'];
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  /** 只检查配重相关约束，供正式关卡、判胜及仅有目标的求解样本共用。 */
  function deliveryError(l){
    const {balls,pearls=[],targets:tg}=l,dual=tg!=null;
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
    if(dual){
      if(!Array.isArray(tg)||tg.length!==2||!positive(tg[0])||!positive(tg[1]))return '正式内容仅支持恰好两个正整数目标';
      if(l.goal!==tg[0]+tg[1])return '双篮总目标必须等于两篮目标之和';
    }else if(!positive(l.goal))return '单篮目标必须为正整数';
    if(l.baskets!==undefined&&l.baskets!==(dual?2:1))return '篮数与计分目标不一致';
    if(!Number.isSafeInteger(total)||l.goal>total)return '目标超过可用配重';
    if((l.reserve!==undefined&&typeof l.reserve!=='boolean')||(l.split!==undefined&&typeof l.split!=='boolean'))return '暂存和平分必须是布尔值';
    if(l.reserve){
      if(!dual)return '暂存槽仅适用于双篮';
      if(l.start!==-1||l.switchable)return '暂存槽要求 start=-1 且不能预先换向';
      if(balls[2]!==2||pearls.includes(2))return '暂存槽要求第三列恰好两颗普通金球';
    }else{
      if(l.split)return '平分仅适用于暂存槽';
      if(dual&&l.start!==0&&l.start!==1)return '双篮分流起点必须为 0 或 1';
    }
    return '';
  }
  /** 验证关卡配置。棋盘稳定性与最短解由构建及逐关测试另行检查。 */
  function validate(l){
    if(!l||typeof l!=='object')return ['缺少关卡对象'];
    const errs=[];
    if(typeof l.board!=='string'||!BOARD_CHARS.test(l.board))errs.push('棋盘必须为 30 格合法字符');
    const issue=deliveryError(l);
    if(issue)errs.push(issue);
    if(!CHALLENGES.includes(l.challenge))errs.push('不支持的挑战类型');
    if(!Number.isSafeInteger(l.par)||l.par<1||!Number.isSafeInteger(l.moves)||l.moves<l.par)errs.push('步数配置异常');
    return errs;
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
  /** 判胜前核对目标数与已释放配重守恒，防止越界目标被漏检或配重凭空消失。 */
  function won(l,b,side=l.start){
    if(deliveryError(l))return false;
    if(l.reserve&&(height(b,2)||!dispatch(l,side)))return false;
    if(l.clearStars&&starsLeft(b))return false;
    if(l.beacon!=null&&height(b,l.beacon))return false;
    if(!l.targets)return count(l,b)>=l.goal;
    if(!l.reserve&&side!==0&&side!==1)return false;
    const totals=loads(l,b,side);
    let released=0;
    for(let c=0;c<W;c++)if(!height(b,c))released+=weight(l,c);
    if(totals[0]+totals[1]!==released)return false;
    return totals.every((n,i)=>n>=l.targets[i]);
  }
  function routes(l,b,side=l.start){
    if(l.reserve)return [...new Set([side,...destinations(l)])].filter(i=>dispatch(l,i));
    return l.switchable&&height(b,2)?[side,1-side]:[side];
  }
  function near(a,b){
    return Number.isInteger(a)&&Number.isInteger(b)&&Math.min(a,b)>=0&&Math.max(a,b)<N&&
      Math.abs(a%W-b%W)+Math.abs(Math.floor(a/W)-Math.floor(b/W))===1;
  }
  function matches(b,swap=[]){
    const base=b.replace(/[a-d1-4E-H]/g,color);
    const groups=[];
    for(const d of [1,W]){
      for(let i=0;i<N;i++){
        if(b[i]==='.'|| (d===1?i%W:i>=W)&&base[i-d]===base[i])continue;
        const run=[i];
        for(let j=i+d;j<N&&(d===W||j%W!==0)&&base[j]===base[i];j+=d)run.push(j);
        if(run.length>=3)groups.push(run);
      }
    }
    const hit=new Set(groups.flat()),beams=[],crosses=new Set();
    // 十字或拐角聚合到交点。四连的穿透列取换入格，自动连消取偏左/上中格。
    function beam(i,cross){
      beams.push({i,cross});
      for(let j=0;j<N;j++)if(b[j]!=='.'&&(i%W===j%W||cross&&Math.floor(i/W)===Math.floor(j/W)))hit.add(j);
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
  function collapse(board,hit,smash){
    const affected=new Set(hit),waves=new Set(),cracked=[],bursts=[];
    // Set 遍历新增命中格，星爆和浮标相互触发，同一格只处理一次。
    for(const i of affected)if(buoy(board[i])){
      const y=Math.floor(i/W);
      waves.add(y);
      for(let j=y*W;j<(y+1)*W;j++)if(board[j]!=='.')affected.add(j);
    }
    else if(star(board[i])){
      const x=i%W,y=Math.floor(i/W);
      bursts.push(i);
      for(let r=Math.max(0,y-1);r<=Math.min(H-1,y+1);r++){
        for(let c=Math.max(0,x-1);c<=Math.min(W-1,x+1);c++){
          if(board[r*W+c]!=='.')affected.add(r*W+c);
        }
      }
    }
    const remaining=board.split(''),after=Array(N).fill('.'),drops=[];
    for(const j of affected){
      if(ice(board[j])&&j!==smash){
        cracked.push(j);remaining[j]=color(board[j]);
      }else remaining[j]='.';
    }
    for(let c=0;c<W;c++){
      let to=N-W+c;
      for(let i=to;i>=0;i-=W)if(remaining[i]!=='.'){
        after[to]=remaining[i];drops.push({i,to});to-=W;
      }
    }
    return {after:after.join(''),drops,hit:[...affected],cracked,bursts,waves:[...waves]};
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
      const step=collapse(before,m.hit,smash&&!rounds.length?a:-1);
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
    if(h)for(let i=0;i<N;i++)if(b[i]!=='.')yield {action:[i],...move(b,[i],true)};
  }
  // 优先短解，同长度下优先把锤子留到后面。
  function solve(l,b,h,limit,side=l.start){
    if(deliveryError(l))return null;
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
  return {height,count,near,matches,move,options,solve,color,ice,buoy,star,starsLeft,weight,lane,loads,won,routes,destinations,validate};
})();
if(typeof module!=='undefined')module.exports=Tide;
