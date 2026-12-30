// 自动生成，修改 bay-view.js / tide-state.js / progression.js / channels.js / port-state.js / reef-view.js / storm-view.js / rescue-fx.js / port-view.js / chart.js / voyage.js / voyage-view.js / tide-hints.js / tide-app.js 后运行 node bundle.cjs
(()=>{
'use strict';
/** 创建一个挂在当前页面的画布与音效实例。静音取值由各入口提供。 */
function createBayView(isMuted){
const $=s=>document.querySelector(s), g=$('canvas').getContext('2d'), dialog=$('dialog');
g.scale(3,3);g.lineJoin='round';g.lineCap='round';
const navy='#0c3856',white='#f6ffff',gold='#ffd449';
const fill=color=>{g.fillStyle=color;g.fill()};
function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function box(x,y,w,h,r,c,line,sw=1){
  g.beginPath();g.roundRect(x,y,w,h,r);fill(c);if(line)stroke(line,sw);
}
function oval(x,y,w,h,c,line,sw=1){
  g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);fill(c);if(line)stroke(line,sw);
}
function path(d,c,line,w=1){
  let p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}
  if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}
}
function line(x,y,a,b,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);stroke(c,w)}
function gradient(y,h,...colors){
  const c=g.createLinearGradient(0,y,0,y+h);
  colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c;
}
function label(str,x,y,size,color=white,weight=800,align='center'){
  g.fillStyle=color;g.font=weight+' '+size+'px "Microsoft YaHei", "PingFang SC", sans-serif';
  g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y);
}
function local(x,y,fn,rot=0,s=1){
  g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);fn();g.restore();
}
function shine(x,y,r,c=white){
  local(x,y,()=>path('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10',c),0,r/10);
}
function ball(x,y,s=1){
  local(x,y,()=>{
    oval(0,0,12,12,gradient(-12,24,'#fff58a','#ffca28','#ed7c0b'),'#99470e',1.5);
    oval(0,-1,9,9,'#ffcc38','#fff699',1.5);
    path('M0 -7L2 -2L7 -1L3 2L4 6L0 4L-4 6L-3 2L-7 -1L-2 -2Z','#f18a10');
    oval(-5,-6,3,2,white);
  },0,s);
}
function aurora(t){
  box(0,0,420,750,0,gradient(0,330,'#0b193b','#222660','#5756a9','#ffabb7'));
  for(let i=0;i<56;i++){
    const x=(i*167)%420,y=68+(i*53)%185;
    shine(x,y,1.8+1.3*Math.sin(1.4*t+i),'#fff9e7');
  }
  for(let j=0;j<2;j++){
    const top=156+31*j;
    g.beginPath();g.moveTo(0,70);
    for(let x=0;x<=420;x+=4)g.lineTo(x,top+18*Math.sin(x/46+t*.44+j)+9*Math.cos(x/24+t*.38));
    g.lineTo(420,70);fill(gradient(80,top-51,'#64ffff00','#54ffff10',j?'#40ffd9b0':'#9674ffb0'));
  }
  const glow=g.createRadialGradient(32,168,15,32,168,48);
  glow.addColorStop(0,'#fffec96b');glow.addColorStop(1,'#ffeab300');
  oval(32,168,48,48,glow);oval(32,168,19,19,'#fff8d8');
  oval(24,172,4,4,'#f4e9bd');oval(37,159,3,3,'#f4e9bd');
  shine(58,194,5);shine(114,217,4);
}
function backdrop(t,number,turns){
  const night=number>=8;
  if(night)aurora(t);
  else{
  box(0,0,420,750,0,gradient(0,580,'#34b9e4','#83e3fc','#fff6c9'));
  oval(50,202,39,39,'#fffbcc83');oval(50,202,31,31,'#fffbdc');
  for(let i=0;i<7;i++){
    const x=(65*i+t*4)%530-60,y=168+i*24;
    oval(x,y,49,6,'#ffffff83');oval(x-4,y-4,23,8,'#ffffff8a');
  }
  }
  path('M0 315L77 232L131 317L238 250L420 320V612H0Z',night?'#7f8fd0':'#67c1de');
  path('M10 303L77 232L126 310L84 272L81 286L60 265Z','#e4fcff');
  path('M0 308L49 282L82 306L119 292L181 306V595H0Z','#4394bc');
  path('M0 317L39 299L62 316L95 312L119 334L144 320V600H0Z','#297ca7');
  path('M0 311L53 310L44 437L20 423L26 513L0 520Z','#3a9ec6');
  path('M0 369L24 386L16 460L0 448Z','#77d6e4');
  if(night){
    path('M0 308L49 282L82 306L119 292L181 306V615H0Z',gradient(290,325,'#37296d77','#152e65cf'));
    const beamY=217+25*Math.sin(t*.8);
    path('M23 237L180 '+(beamY-20)+'V'+(beamY+24)+'Z','#ffef914d');
  }
  for(let i=0;i<42;i++){
    oval((i*117+8*Math.sin(t+i))%430,(i*49+t*(11+i%12))%608,1+i%3*.6,1+i%3*.6,'#ffffff99');
  }
  // 灯塔与落脚的冰台
  path('M8 302L16 242H33L42 302Z',white,navy,2);
  path('M12 271L36 262L38 277L10 286Z','#fa634c');
  box(14,231,21,15,2,gold,navy,2);
  box(10,245,29,5,2,'#de493f',navy,2);
  path('M9 231L24 218L40 231Z','#fa634c',navy,2);
  line(24,218,24,212,navy,2);
  path('M0 301L49 298L53 314L40 346L20 330L0 335','#83e7f2','#1e749a',2);
  box(-18,295,71,15,7,white,'#b4e8f3',2);
  for(let i=0;i<3;i++)line(57+i*24,307,69+i*24,307,'#ffffffbf',3);
  box(5,324,61,26,13,'#0c526edb');
  label('安全线',35,337,14);
  if(night)box(0,608,420,60,0,'#182f60');
  const wave=601+number%8*2+turns*3;
  for(let j=0;j<3;j++){
    g.beginPath();g.moveTo(-20,760);
    for(let i=-20;i<=445;i+=3)g.lineTo(i,wave+j*21+7*Math.sin(i*.046+t*2+j*4));
    g.lineTo(445,760);fill((night?['#4ebdca','#3872ac','#243a76']:['#b0fbff','#36cce3','#108bc0'])[j]);stroke(j?'#86f3ff':white,3);
  }
}
function pulley(x,y,r,t){
  local(x,y,()=>{
    oval(0,0,r,r,navy,'#05263e',2);
    oval(0,0,r-4,r-4,'#3782a8','#aed3d8',2);
    for(let i=0;i<4;i++)local(0,0,()=>box(-2,-r+6,4,r-6,2,navy),i*Math.PI/2);
    oval(0,0,5,5,gold,navy,2);
  },t);
}
function rope(x,y,a,b){
  line(x,y,a,b,'#644024',7);line(x,y,a,b,'#ffcb75',4);
  g.setLineDash([2,6]);line(x,y,a,b,'#b3753a',3);g.setLineDash([]);
}
function seal(y,t,win,anchor=161){
  const bounce=win?Math.abs(Math.sin(t*6))*7:Math.sin(t*3)*2;
  rope(75,anchor,75,y-96);
  local(75,y,()=>{
    path('M-51 -15L0 -98L51 -15',null,'#6a432c',5);
    path('M-51 -15L0 -98L51 -15',null,'#ffdf8a',2.5);
    oval(0,-98,7,7,'#327194',navy,2);
    oval(0,-15,54,19,'#d84530',navy,3);
    local(0,-50-bounce,()=>{
      oval(0,16,32,33,'#cedfec',navy,2.6);
      oval(0,19,24,25,white);
      oval(0,13,29,8,'#ef5341',navy,2);
      path('M16 11Q43 6 43 30L28 27Z','#ff6046',navy,2);
      path('M-37 -6C-37 -53 33 -59 37 -7C46 24 -46 24 -37 -6Z',gradient(-42,62,white,'#f1f8fe','#bdd5ea'),navy,2.7);
      oval(-24,1,7,4,'#ffada6');oval(24,1,7,4,'#ffada6');
      for(const k of [-1,1]){
        if(win||t%4<.11)path('M'+(k*16-5)+' -5q5 -9 10 0',null,navy,2.8);
        else{oval(k*16,-7,5.3,6.5,'#102b41');oval(k*16+1,-9,2,2,white)}
        for(let j=0;j<2;j++)line(k*26,4+j*3,k*40,3+j*6,navy,1.3);
      }
      oval(0,3,13,9,white);oval(0,-1,5,3.5,navy);
      path('M-6 4Q-4 8 0 3Q4 8 6 4',null,navy,1.7);
      local(-8,-39,()=>{
        path('M-22 1C-22 -32 21 -31 21 1Z','#ffb42f',navy,2.3);
        oval(0,-24,7,7,'#fe673f',navy,2);
        box(-25,-6,49,11,5,'#ff7141',navy,2);line(-17,-2,-5,-2,'#ffc685',2);
      },-.2);
    },Math.sin(t*2)*.046);
    path('M-51 -16Q0 7 51 -16',null,navy,22);
    path('M-51 -16Q0 7 51 -16',null,'#ff6337',17);
    for(const k of [-1,1]){
      line(k*21,-6,k*34,-10,white,17);
      local(k*32,-25-(win?13+Math.sin(t*9)*6:0),()=>oval(0,0,10,17,'#e7f3fc',navy,2),k*(win?.64:-.64));
    }
    line(-6,-7,6,-7,'#ffba76',3);
  });
}
const skins={B:['#62e7ff','#039ace','#04659d','蓝色波纹'],A:['#ffb589','#ff654e','#bf3831','红色三角'],C:['#b2fc96','#41cb87','#11855e','绿色方框'],X:['#efb5ff','#b972f4','#7d39c2','横向闪电']};
function tile(x,y,k,glow,spin=0,s=1){
  const [hi,mid,lo]=skins[k];
  local(x,y,()=>{
    box(-22,-20,44,44,10,lo,'#103655',2);
    box(-21,-22,42,41,10,gradient(-22,40,hi,mid),glow?'#fff78a':'#d8ffff',glow?3:1.5);
    oval(0,-1,15,15,lo,hi,1.5);oval(0,-3,14,14,mid);
    local(0,-3,()=>{
      if(k==='B')path('M-8 -3Q-4 -7 0 -3T8 -3M-8 4Q-4 0 0 4T8 4',null,white,3);
      if(k==='A')path('M0 -8L8 6H-8Z',null,white,3.3);
      if(k==='C')box(-6,-6,12,12,2,'transparent',white,3.2);
      if(k==='D')path('M0 -9L7 0L0 9L-7 0Z',null,white,3.2);
      if(k==='X')path('M3 -12L-9 1H-2L-4 12L9 -2H2Z',gold,'#fff6a9',1.8);
    },spin);
    line(-14,-18,-7,-18,'#ffffff98',2.5);
    if(glow)box(-23,-24,46,49,10,'#fff8cd24','#ffdc46',2.6);
  },0,s);
}
skins.D=['#e1b3ff','#ad60ec','#6a31ba','紫色菱形'];
const cx=c=>176+c*48,clamp=n=>Math.max(0,Math.min(1,n));
let audioCtx;
function tone(hz,end,duration=.13){
  if(isMuted()||!window.AudioContext)return;
  try{
  audioCtx??=new AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume().catch(e=>console.warn('音频未启用',e.name));
  const o=audioCtx.createOscillator(),vol=audioCtx.createGain(),now=audioCtx.currentTime;
  o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);
  vol.gain.setValueAtTime(.065,now);vol.gain.exponentialRampToValueAtTime(.0001,now+duration);
  o.connect(vol).connect(audioCtx.destination);o.start();o.stop(now+duration);
  }catch(error){console.warn('当前设备无法播放音效',error.name)}
}
function button(x,y,w,h,name,fn){
  const b=document.createElement('button');
  b.style.cssText='left:'+x/4.2+'%;top:'+y/7.5+'%;width:'+w/4.2+'%;height:'+h/7.5+'%';
  b.setAttribute('aria-label',name);b.onclick=fn;$('main').appendChild(b);return b;
}
function topBar(points,number,level,steps,menuTitle){
  box(0,0,420,61,0,'#0a395a');
  local(30,30,()=>{
    oval(0,0,17,17,'#ff633b',white,3);oval(0,0,8,8,navy,white,2);
    for(let i=0;i<4;i++)local(0,0,()=>box(-4,-17,8,9,1,white),i*Math.PI/2+.6);
  });
  label(menuTitle||'拉我一把！',59,31,23,white,900,'left');
  if(menuTitle){
    box(163,13,139,36,17,'#106586','#51b7ce',1.4);
    label(String(number+1).padStart(2,'0')+' · '+level.name,223,31,15,white);
    path('M278 28h12l-6 7Z',white);
  }else{
    box(183,18,112,26,13,'#12547a');label('0'+(number+1)+' · '+level.name,239,31,13,'#c5faff');
  }
  for(const x of [332,382])oval(x,31,19,19,'#1b5676','#367595',1.5);
  path('M321 28H325L331 23V39L325 34H321Z',white);
  path(isMuted()?'M335 28L342 35M335 35L342 28':'M335 27Q340 31 335 35M339 24Q346 31 339 38',null,white,2);
  path('M375 27A9 9 0 1 1 374 35M375 22V28H381',null,white,3);
  box(17,73,114,38,19,navy);label('剩余 '+steps+' 步',74,92,17,steps===1?gold:white);
  if(level.targets)return;
  box(143,73,260,38,19,navy);
  if(level.pearls?.length)label('配重',164,92,14,gold);
  else ball(164,92,.96);
  box(185,85,125,14,7,'#031f33');
  if(points>0)box(185,85,125*Math.min(1,points/level.goal),14,7,gold);
  label(Math.round(points)+' / '+level.goal,355,92,18);
}
return {$,g,dialog,navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,tone,button,topBar};
}

'use strict';
const TideState=(()=>{
  const key='seal.tide.v2',legacy='seal.tide.v1';
  /** 迁移 8/16/20 关存档，忽略无效星级和关号。 */
  function restore(raw,size){
    const saved={best:Array(size).fill(0),current:0,silent:false};
    let data;
    try{data=JSON.parse(raw)}catch(error){console.warn('存档格式异常，使用初始进度',error.name)}
    if(!Array.isArray(data?.best))return saved;
    saved.best=saved.best.map((_,i)=>[1,2,3].includes(data.best[i])?data.best[i]:0);
    if(Number.isInteger(data.current)&&data.current>=0&&data.current<size)saved.current=data.current;
    const end=data.best.length;
    if([8,16,20].includes(end)&&end<size&&saved.best[end-1])saved.current=end;
    saved.silent=data.silent===true;
    if(Array.isArray(data.cup))saved.cup=data.cup;
    if(data.port&&typeof data.port==="object")saved.port=data.port;
    return saved;
  }
  /** 按可选分流方向查表，优先步数最少的方案，同长保留当前方向。 */
  function hint(T,table,l,board,hammer,left,side){
    let best=null;
    for(const dir of T.routes(l,board,side)){
      const line=table[dir+':'+Number(hammer)+board];
      if(line&&line[0]<=left&&(!best||line[0]<best.steps)){
        best={side:dir,steps:line[0],action:line.slice(1)};
      }
    }
    return best;
  }
  // v1 仅有前 24 关，旧编号永久映射到发布时的 ID。
  function decode(raw,levels){
    const s=restore(null,levels.length);
    if(!raw)return s;
    let d;
    try{d=JSON.parse(raw)}catch{return s}
    if(d?.version!==2){
      const old=restore(raw,24);
      const id=i=>'bay-'+String(i+1).padStart(4,'0');
      const next=old.current===23&&old.best[23]&&levels.some(l=>l.id===id(24));
      d={...old,currentId:id(next?24:old.current),bestById:Object.fromEntries(old.best.map((v,i)=>[id(i),v]))};
    }
    const known=d.bestById||{};
    s.best=levels.map(l=>[1,2,3].includes(known[l.id])?known[l.id]:0);
    s.current=Math.max(0,levels.findIndex(l=>l.id===d.currentId));
    s.silent=d.silent===true;
    s.cup=d.cup;s.port=d.port;s.voyage=d.voyage;
    // 只为旧版已通关的末站推进一次，保留主动回玩的关号。
    const next=levels.findIndex(l=>l.id==='bay-0041');
    if(!d.voyage&&next>=0&&d.currentId==='bay-0040'&&s.best[s.current]&&!s.best[next])s.current=next;
    s.archived=Object.fromEntries(Object.entries(known).filter(([id,v])=>[1,2,3].includes(v)));
    return s;
  }
  function encode(saved,levels){
    const bestById={...saved.archived};
    levels.forEach((l,i)=>{if(saved.best[i])bestById[l.id]=saved.best[i]});
    return JSON.stringify({version:2,currentId:levels[saved.current].id,bestById,
      silent:saved.silent,cup:saved.cup,port:saved.port,voyage:saved.voyage});
  }
  function readSlot(storage,slot,levels,progress){
    const raw=storage.getItem(progress.key(key,slot))??storage.getItem(progress.key(legacy,slot));
    return raw===null?null:decode(raw,levels);
  }
  return {key,legacy,decode,encode,readSlot,restore,hint};
})();
if(typeof module!=='undefined')module.exports=TideState;

'use strict';
/** 主线目录、星数口径和本机档案。目录接受显式 ID，不以显示顺序作为 ID。 */
const Progression=(()=>{
  const players=['蓝鲸','赤狐','海鸥','绿龟'];
  const activeKey='seal.crew.active.v1';
  function key(root,slot){
    if(!Number.isInteger(slot)||slot<0||slot>=players.length)throw RangeError('无效档位');
    return slot===0?root:root+'.crew.'+slot;
  }
  function active(storage){
    const id=storage.getItem(activeKey);
    return players.findIndex((_,i)=>String(i)===id)>0?Number(id):0;
  }
  function select(storage,slot){
    key('',slot);
    storage.setItem(activeKey,String(slot));
  }
  /** 同星同名次，通关数只展示。0 星档留在末尾，不发排名。 */
  function rank(rows){
    const sorted=rows.map(({slot,best})=>{
      let stars=0,cleared=0;
      for(const n of best)if([1,2,3].includes(n)){stars+=n;cleared++}
      return {slot,stars,cleared};
    }).sort((a,b)=>b.stars-a.stars||a.slot-b.slot);
    let place=0;
    return sorted.map((r,i)=>{
      if(!i||r.stars!==sorted[i-1].stars)place=i+1;
      return {...r,place:r.stars?place:null};
    });
  }
  const tiers=['入门','普通','进阶','挑战'];
  /** 分章分页，单页最多八个航标。只处理目录，不载入棋盘或提示表。 */
  function catalog(entries){
    const ids=new Map(),pages=[],chapters=[];
    let last;
    for(const e of entries){
      if(!e.id||ids.has(e.id)||!e.chapter||!tiers.includes(e.tier))throw Error('目录异常 '+e.id);
      if(!Number.isInteger(e.baskets)||e.baskets<1||e.baskets>3)throw Error('槽位数异常 '+e.id);
      if(e.chapter!==last){
        chapters.push([e.chapter,ids.size]);last=e.chapter;
      }
      if(!pages.length||pages.at(-1).chapter!==last||pages.at(-1).ids.length===8){
        pages.push({chapter:last,ids:[]});
      }
      ids.set(e.id,{entry:e,page:pages.length-1});
      pages.at(-1).ids.push(e.id);
    }
    return {chapters,pages,find:id=>ids.get(id)};
  }
  return {players,active,select,key,rank,catalog,tiers};
})();
if(typeof module!=='undefined')module.exports=Progression;

'use strict';
/** 平台适配边界。当前版本没有外部提供方。社交数据由平台绘制，禁止返回好友名单。 */
const Channels=(()=>{
  const off=()=>({status:'unavailable'});
  function create({social,commerce}={}){
    async function call(fn,allowed){
      try{
        const result=await fn();
        return allowed.includes(result?.status)?{status:result.status}:off();
      }catch{return off()}
    }
    return {
      async showBoard(scope,consent=false){
        if(!['friends','group'].includes(scope)||!social)return off();
        if(consent!==true)return {status:'denied'};
        return call(()=>social.showBoard({scope,board:'free-main-v1'}),['shown','denied','unavailable']);
      },
      async publishScore(summary,consent=false){
        if(!social)return off();
        if(consent!==true)return {status:'denied'};
        const {stars,cleared,levelCount}=summary;
        if(![stars,cleared,levelCount].every(Number.isSafeInteger)||levelCount<1||
          cleared<0||cleared>levelCount||stars<cleared||stars>3*cleared)return {status:'invalid'};
        return call(()=>social.publishScore({board:'free-main-v1',stars,cleared,levelCount}),['published','denied']);
      },
      async access(pack){
        if(pack?.kind==='free')return {status:'granted'};
        if(!commerce||pack?.kind!=='expansion'||!pack.productId)return off();
        return call(()=>commerce.entitlement(pack.productId),['granted','locked','pending','revoked']);
      },
      async checkout(pack,confirmed=false){
        if(!commerce||pack?.kind!=='expansion'||!pack.productId)return off();
        if(confirmed!==true)return {status:'cancelled'};
        const state=await this.access(pack);
        if(state.status!=='locked')return state;
        // 客户端支付成功也不发放关卡。订单未明时只允许查单。
        return call(()=>commerce.begin(pack.productId),['pending','cancelled','failed']);
      }
    };
  }
  return {create};
})();
if(typeof module!=='undefined')module.exports=Channels;

'use strict';
/** 港口的材料来源、建造支出和居民人数均可从进度重算。 */
const Port=(()=>{
  const projects=[['木栈桥',1],['暖炉小屋',4],['引航灯塔',6],['远航帆船',9]];
  const ornaments=[['彩旗',1],['鲸鱼风筝',5],['金色风向标',10],['极光夜景',20]];
  const daily=[
    ['迎潮','..........ACCDDAACDBCCDCDBADBC'],
    ['海风','..........AADBDBDADBACDBDAACAB'],
    ['蓝礁','..........DBCABDDCACBBABAACDAB'],
    ['锤音','..........CDBACBDCBCABABBADACA'],
    ['融雪','..........DAABAAaDBABBACDBBAAC'],
    ['逐浪','..........BDBABAABCA3DCCDDBDDA'],
    ['启航','..........ADBBACDBDDCBDDBAD1CD']
  ].map(([name,board],i)=>({
    name,board,balls:[2,1,2,1,2],start:0,par:i?3:2,moves:i?4:3,
    goal:i<3?4:5,hammer:i>=3,pearls:i>=4?[2]:[],
    tip:i>=4?'今日挑战 · 粉珠值两点，收集 5 点':i===3?'今日挑战 · 试试用破冰锤开路':'今日挑战 · 收集 4 颗金球',
    clue:'看看下落后是否能再连成一组。'
  }));
  // 风暴杯独立计分，gold 为限步内通关路线可达的单步消除峰值。
  const cup=[
    ['星浪初鸣','..........ABDAB2DBCAEACDABCBCC',6,2,15,'交换左侧浮标和海星，发动三排浪潮','先交换左边的两件道具，再看底排。'],
    ['双星漩涡','..........CHGACBABBABACBACBCCD',4,2,11,'交换相邻海星，引爆两颗星周围两格','先让紫、绿海星合击，再看左下角。'],
    ['交叉航标','..........BCDCCD31DABBAACCABCA',6,2,13,'双浮标扫行穿列，先铺一步能打出更高分','先交换第五行最右两块，保留双浮标。'],
    ['逆流相遇','.....EABCBBbCAC4CDCACDCBCCBADB',8,3,13,'先消除两件道具之间的方块，让它们靠拢','先交换第四列中间偏下的两块。'],
    ['暗礁蓄势','ADDAACACC4DCBCADAAFDAACBCADbDG',8,3,16,'留住海星与浮标，给最后一击铺路','第二行最左两格连续交换两次，注意新落点。'],
    ['风暴之眼','AGBABBABA3BACBCCD2CDDbDCDADADB',8,4,14,'最短解未必夺金，留一步给合击','从第三行最右两块开始，试着把道具送到底部。']
  ].map(([name,board,goal,par,gold,tip,clue],index)=>({
    name,board,goal,par,gold,tip,clue,index,storm:true,turtle:true,hammer:false,
    moves:par+1,start:0,balls:[2,1,2,1,2],pearls:[1,3]
  }));
  const medals=s=>s.cup.filter(r=>r.gold).length;
  function record(s,l,peak,assisted){
    const r=s.cup[l.index],improved=peak>r.best,newGold=!r.gold&&!assisted&&peak>=l.gold;
    r.best=Math.max(r.best,peak);r.gold=r.gold||newGold;
    return {improved,newGold};
  }
  /** 用本地日历日期换算日序，夏令时不会改变连续天数。 */
  function day(date=new Date()){
    return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  }
  const index=d=>(d%7+7)%7;
  const stars=s=>s.best.filter(v=>v===3).length;
  const cleared=s=>s.best.filter(Boolean).length;
  const levels=typeof TideLevels==='undefined'?require('./tide-levels'):TideLevels;
  const pairs=levels.flatMap((l,i)=>l.targets?[i]:[]);
  const residents=s=>cleared(s)+pairs.filter(i=>s.best[i]).length;
  const capacity=s=>s.best.length+pairs.filter(i=>i<s.best.length).length;
  const lamps=s=>levels.reduce((n,l,i)=>n+Number(l.beacon!=null&&!!s.best[i]),0);
  const reefOpen=s=>s.best.length>=24&&s.best.slice(20,24).every(Boolean);
  const cost=n=>projects.slice(0,n).reduce((sum,p)=>sum+p[1],0);
  const balance=s=>cleared(s)+s.port.earned-cost(s.port.built)-s.port.shows;
  const streak=(s,now)=>s.port.last>=now-1?s.port.streak:0;
  const reward=n=>1+(n%7===0?3:n%7===3?1:0);
  /** 保留老版本关卡和三星记录。验证费用，防止异常数据导致负余额。 */
  function restore(s){
    const p=s.port||{};
    const nat=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000?v:0;
    s.cup=cup.map((l,i)=>{
      const r=s.cup?.[i],best=nat(r?.best)<=l.gold?nat(r?.best):0;
      return {best,gold:best===l.gold&&r?.gold===true};
    });
    const built=Math.min(projects.length,nat(p.built));
    const earned=nat(p.earned);
    s.port={built:0,earned,shows:0,last:Number.isSafeInteger(p.last)?p.last:-1,
      streak:nat(p.streak),todayStars:Math.min(3,nat(p.todayStars)),night:p.night!==false};
    if(cost(built)<=balance(s))s.port.built=built;
    if(s.port.built===projects.length)s.port.shows=Math.min(balance(s),nat(p.shows));
    return s;
  }
  /** 同一日只发一次，重复挑战保留当日最高星。 */
  function complete(s,d,score){
    const p=s.port;
    if(d<p.last)return 0;
    if(d===p.last){p.todayStars=Math.max(score,p.todayStars);return 0}
    p.streak=p.last===d-1?p.streak+1:1;
    p.last=d;p.todayStars=score;
    const bonus=reward(p.streak);p.earned+=bonus;
    return bonus;
  }
  function build(s){
    const p=s.port,price=projects[p.built]?.[1]??1;
    if(balance(s)<price)return false;
    if(p.built<projects.length)p.built++;
    else p.shows++;
    return true;
  }
  return {projects,ornaments,daily,cup,medals,record,day,index,stars,cleared,residents,capacity,lamps,reefOpen,balance,streak,reward,restore,complete,build};
})();
if(typeof module!=='undefined')module.exports=Port;


'use strict';
/** 珊瑚海的水下舞台和回港伙伴。以脚下水面为局部坐标原点。 */
function createReef(view){
  const {box,oval,path,line,gradient,local,shine,navy,white,gold,rope}=view;
  function coral(x,y,s,c){
    local(x,y,()=>{
      for(const [color,w] of [['#163c5c',12],[c,8],['#ffdeaa9c',2]]){
        path('M0 0Q-6 -14 0 -32L-3 -58M-1 -22Q-26 -22 -23 -43M0 -32Q18 -30 19 -49M-18 -25L-31 -27M11 -35L12 -60',null,color,w);
      }
    },0,s);
  }
  function sea(t){
    box(0,0,420,750,0,gradient(45,620,'#b6ffdd','#25cece','#0484ab','#104477'));
    for(let i=0;i<6;i++){
      local(i*100+20*Math.cos(t*.6+i),0,()=>path('M0 53H39L-48 564H-165Z',gradient(52,500,'#fffed656','#9dffee00')));
      local(22+81*i,125,()=>path('M-43 0Q-18 10 0 0T43 0',null,'#d3fff48a',3));
    }
    path('M0 366Q54 324 55 409T157 394L420 461V730H0Z','#07638d91');
    for(let j=0;j<3;j++)local(145-(t*16+j*37)%180,309+17*j+5*Math.sin(t*2+j),()=>{
      path('M-13 0Q-4 -11 9 -2L15 -7V7L9 2Q-4 11 -13 0Z','#20c2c8');
      oval(-7,-1,1.7,1.7,navy);
    },0,.83-.12*j);
    for(let j=0;j<26;j++){
      const x=(j*79)%420+6*Math.sin(t+j),y=659-((t*19+47*j)%515),r=2+j%5;
      oval(x,y,r,r,'#96ffed26','#acfff591',1);oval(x-r*.35,y-r*.4,r*.24,r*.24,white);
    }
    path('M0 580Q43 621 138 596T420 591V750H0Z',gradient(580,160,'#ffdb91','#ff9d74','#477393'),navy,2);
    for(const [x,y,s] of [[6,599,1.7],[126,614,1.4],[418,622,1.9],[100,644,.95],[43,641,.72]]){
      local(x,y,()=>path('M0 0Q-33 -27 -26 -62Q-4 -40 0 0Q0 -54 22 -73Q25 -22 0 0','#1da9a2',navy,2),0,s);
      coral(x,y,s,x>110?'#ff7760':'#ff9abe');
      oval(x,y,24*s,10*s,'#277c99',navy,2);
    }
    for(let i=0;i<8;i++)oval(i*58,654,38,24,i%2?'#215081':'#193d62',navy,2);
  }
  function turtle(t,safe){
    const wave=Math.sin(t*(safe?8:3));
    local(0,-41+wave*(safe?4:2),()=>{
      for(const k of [-1,1]){
        local(k*25,20,()=>oval(0,0,10,14,'#46b990',navy,2),k*-.7);
        local(k*28,3,()=>{
          path('M0 -9Q31 -11 30 17Q6 23 -3 6Z','#51dc97',navy,2.6);
          oval(16,4,4,3,'#14a583');oval(22,10,3,2,'#14a583');
        },(k<0?Math.PI:0)+k*(wave*.36-(safe?.85:.15)));
      }
      oval(0,7,34,31,'#137a70',navy,3);
      oval(0,11,28,25,gradient(-10,46,'#fff9be','#ffbd5e'),navy,2);
      path('M-22 14Q0 21 22 14M-15 26Q0 30 15 26',null,'#e49842',2);
      path('M-26 -6Q0 8 26 -6L25 4Q0 16 -25 4Z','#ff6f58',navy,2);
      oval(0,-22,36,30,gradient(-52,60,'#acff93','#55e2a3','#2ab5a1'),navy,3);
      oval(0,-12,26,13,'#d2ffb7');
      for(const k of [-1,1]){
        oval(k*12,-42,5,3,'#41c690');oval(k*24,-14,6,3,'#ffa697');
        if(safe||Math.cos(t*1.7)>.985)local(k*16,-23,()=>path('M-6 1Q0 -7 6 1',null,navy,3));
        else{oval(k*16,-24,6,8,navy);oval(k*16-2,-27,2.4,3,white)}
        oval(k*3,-15,1,1,navy);
      }
      path('M-8 -10Q0 -3 8 -10',null,navy,2);
      local(25,-43,()=>{
        for(let j=0;j<5;j++)local(0,0,()=>oval(0,-6,4.4,5,'#ff7163','#aa4145',1),j*1.256);
        oval(0,0,4,4,gold);
      },.2*wave);
    });
  }
  function rescue(y,t,safe){
    rope(75,158,75,y-107);
    local(75,y,()=>{
      path('M-52 -10L0 -108L52 -10',null,navy,6);
      path('M-52 -10L0 -108L52 -10',null,'#ffd67b',3);
      oval(0,-108,6,6,gold,navy,2);
      oval(0,-9,56,15,'#ff634a',navy,3);
      turtle(t,safe);
      path('M-55 -11Q0 6 55 -11L49 2Q0 17 -49 2Z','#ff7857',navy,2.5);
      for(const x of [-32,32])line(x,-4,x,4,white,9);
      if(safe)shine(48,-77,8,gold);
    });
  }
  function star(x,y,scale,angle=0){
    local(x,y,()=>{
      path('M0 -14L4 -5L14 -4L7 3L9 13L0 8L-9 13L-7 3L-14 -4L-4 -5Z','#ff893f',navy,3);
      path('M0 -11L3 -4L11 -3L5 2L7 10L0 6L-7 10L-5 2L-11 -3L-3 -4Z',gold,'#fff8be',1.8);
      oval(-2.6,0,1.3,2,navy);oval(2.6,0,1.3,2,navy);
    },angle,scale);
  }
  return {sea,turtle,rescue,star,coral};
}

'use strict';
/** 只读取规则返回的合击类型与命中集合。所有计分在规则和控制器中完成。 */
function createStormView(view){
  const {g,box,local,oval,line,path,gradient,shine,label,navy,white,gold,clamp}=view;
  const names={cross:'双标十字',nova:'双星漩涡',tide:'三排浪潮'};
  const hues={cross:'#60f6ff',nova:'#ff91ed',tide:'#ffde50'};
  function sky(t){
    box(0,0,420,750,0,gradient(60,610,'#151941','#563197','#dd67a0','#244f98','#082349'));
    for(let j=0;j<40;j++)shine((j*101)%423,96+(j*157)%434,2.3+1.3*Math.cos(t*2+j),'#fffbe8');
    oval(66,281,50,50,'#ffacb22e');oval(66,281,40,40,gradient(240,80,'#fffcc7','#ff9f76'));
    for(let j=0;j<3;j++)local(0,366+j*44,()=>{
      path('M0 -15L26 -42L40 -32L87 -75L151 -9L280 -60L420 -22V94H0Z',['#784595','#463883','#222c69'][j]);
    });
    box(0,442,420,308,0,gradient(440,225,'#7657b2','#22387a','#081d43'));
    for(let k=0;k<36;k++){
      const x=(k*83+8*t)%470-32,y=445+k*6;
      line(x,y,x+12+k%19,y,k%3?'#66cfeb88':'#ff9aaa99',2);
    }
    for(let j=0;j<3;j++)local(0,606+j*19,()=>{
      g.beginPath();g.moveTo(0,120);
      for(let i=0;i<=420;i+=3)g.lineTo(i,9*Math.sin(t*2+i/24+j));
      g.lineTo(420,120);g.fillStyle=['#2851a8','#17487e','#082451'][j];g.fill();
      g.strokeStyle='#73e5fd';g.lineWidth=2;g.stroke();
    });
    for(let k=0;k<17;k++){
      const x=(k*67+58*t)%450,y=(k*115+112*t)%570+85;
      line(x,y,x-5,y-11,'#c6eaff5c',1.5);
    }
  }
  function banner(title,sub,progress,color){
    local(74,205,()=>{
      const s=1+.13*Math.sin(Math.PI*clamp(progress*3));
      local(0,0,()=>{
        path('M-57 -23L57 -23L51 -4L59 21L0 27L-59 21L-51 -4Z','#171f55',color,2);
        label(title,0,-6,17,color);
        label(sub,0,12,13,white);
        for(const k of [-1,1])shine(50*k,-19,6+3*Math.sin(progress*13),white);
      },-.05,s);
    });
  }
  function effect(round,u,X,Y){
    const p=clamp(u/.51),color=hues[round.fusion];
    if(!color||p>=1)return;
    const [a,b]=round.pair,x=(X(a)+X(b))/2,y=(Y(a)+Y(b))/2;
    g.save();
    g.beginPath();g.rect(149,163,248,344);g.clip();
    g.globalAlpha=1-p;
    for(const i of round.hit)box(X(i)-21,Y(i)-21,42,42,10,color+'44',color,2);
    if(round.fusion==='tide'){
      for(const dy of new Set(round.hit.map(Y))){
        const dx=118*Math.sqrt(p);
        line(272-dx,dy,272+dx,dy,color,10);line(272-dx,dy,272+dx,dy,white,4);
        for(const k of [-1,1])local(272+k*dx,dy,()=>path('M-7 -15L6 0L-7 15',null,white,5),k===1?0:Math.PI);
      }
    }
    for(let j=0;j<18;j++){
      const rot=j*Math.PI/9+(round.fusion==='nova'?p*2:0),r=18+122*p;
      local(x,y,()=>{
        line(0,r*.68,0,r,j%2?white:color,2);
        shine(0,r,6+4*Math.sin(j),color);
      },rot);
    }
    oval(x,y,114*p,114*p,'transparent',color,4);
    g.restore();
  }
  function reward(t,n){
    if(n<1)return;
    for(let j=0;j<(n>=3?5:1);j++){
      const f=(t*.32+j*.23)%1,x=445-510*f,y=101+f*71+j*13;
      line(x,y,x+44,y-6,'#fff4b772',3);shine(x,y,6,gold);
    }
    if(n<6)return;
    local(134+49*Math.sin(t*.45),135+5*Math.sin(t*1.6),()=>{
      line(-11,8,-6,22,navy,2);line(11,8,6,22,navy,2);
      box(-8,19,16,10,3,'#ff8c49',navy,2);
      oval(0,-2,31,18,gold,navy,2);
      oval(0,-2,20,18,'#fa6643',navy,1.4);
      oval(0,-2,9,18,'#fff0b8',navy,1.4);
      path('M25 -8L40 -15V9L25 4Z','#ff8153',navy,2);
      shine(-3,-6,8,white);
    });
  }
  return {names,hues,sky,banner,effect,reward};
}

'use strict';
/** 只读的演出数据。每格在一次命中里只计一次，冰罩破碎不算移除。 */
const RescueFx=(()=>{
  function scores(rounds,smash){
    let removed=0;
    return rounds.map((r,i)=>{
      removed+=r.hit.length-r.cracked.length;
      return {chain:i+1-Number(smash),removed,gain:r.to-r.from};
    });
  }
  function region(chapter){
    return ({浮桥湾:'bridge',星沙群岛:'sand',远航灯港:'haven'})[chapter]||(chapter==='回声湾'?'echo':chapter==='引潮群岛'?'isles':'');
  }
  function chapterScore(levels,saved,chapter,previous,stars){
    let total=0,max=0;
    levels.forEach((l,i)=>{if(l.chapter===chapter){total+=saved.best[i];max+=3}});
    const gain=Math.max(0,stars-previous);
    return {total,max,gain,complete:total===max&&gain>0};
  }
  return {scores,region,chapterScore};
})();
if(typeof module!=='undefined')module.exports=RescueFx;

/** 在同一画布内绘制海岸、碎片、配重反馈。时间沿用当前操作的秒数，不创建异步任务。 */
function createRescueFx(view){
  const {g,box,oval,local,line,path,gradient,shine,label,clamp,skins,white,navy,gold}=view;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const palettes={
    bridge:['#147fba','#50d2de','#ffffbb','#1495b5','#09567b'],
    sand:['#452a80','#da6997','#ffd098','#6354aa','#173d78'],
    haven:['#061b4e','#185aa2','#72eed0','#246693','#082349'],
    echo:['#534687','#fd9382','#ffe6a5','#468ba9','#10476b'],
    isles:['#151440','#493379','#b969a1','#26559a','#09264e']
  };
  function lantern(x,y,s,t){
    local(x,y,()=>{
      oval(0,0,22,24,'#ffbf4725');oval(0,0,14,17,'#ffe5943b');
      line(0,6,0,16,'#ff9e4c',1.6);
      oval(0,0,9,10,'#ff7c48','#ffc363',1);
      oval(0,0,5,10,'#ffdc65');oval(0,-2,3,5,'#fff8c8');
      for(const h of [-10,8])box(-5,h,10,3,1,'#87304c');
    },Math.sin(t*1.4+x)*.12,s);
  }
  function coast(kind,t){
    const night=['isles','haven','sand'].includes(kind),c=palettes[kind];
    box(0,0,420,750,0,gradient(60,370,c[0],c[1],c[2]));
    const x=night?42:58,y=night?242:270;
    oval(x,y,65,65,'#fffbb41c');oval(x,y,48,48,'#fffbb433');
    oval(x,y,36,36,gradient(y-36,72,'#fffcdc',night?'#ffe6ab':'#ffc05e'));
    if(night){
      for(let i=0;i<32;i++)shine(i*107%420,116+i*43%178,1.8+Math.sin(t*1.4+i),'#fff0ce');
      for(let j=0;j<3;j++)oval(x-12+j*8,y-18+j*6,2+j,2+j,'#ffc86b66');
    }else{
      for(let i=0;i<7;i++){
        const dx=(t*4+i*101)%530-65,dy=176+26*i;
        oval(dx,dy,47,4,'#fff9cd99');oval(dx-13,dy-5,16,7,'#fff6e288');
      }
      for(let i=0;i<3;i++)local(29+25*i+8*Math.sin(t*.45),205+i%2*16,()=>{
        const wing=-5+3*Math.cos(t*3+i);
        path('M-10 '+wing+'Q-4 -5 0 1Q4 -5 10 '+wing,null,'#543b61',2);
      },-.14,.74+i*.12);
    }
    path('M0 379L24 334L41 353L88 306L144 361L280 297L422 353V437H0Z',night?'#563b86':'#ca7778');
    path('M0 410L33 366L62 390L94 356L175 395L330 337L420 370V435H0Z',night?'#362875':'#855885');
    box(0,423,420,327,0,gradient(423,240,c[3],c[4]));
    for(let j=0;j<28;j++){
      const y=430+j*7.4,dx=x+6*Math.sin(t*1.9+j*1.35);
      const w=(16+j*.7)*(.7+.3*Math.sin(t*2+j));
      line(dx-w,y,dx+w,y,j%2?'#ffd99196':'#ffeebe66',2.5);
      const u=(j*133+t*8)%463-30;
      line(u,y+2,u+22,y+2,'#bffbfc58',1.6);
    }
    // 双层海岬和引航灯塔
    local(113,421,()=>{
      path('M-63 7L-45 -9L-21 -13L-12 -23L11 -24L47 7Z','#223665');
      path('M-17 -18L-9 -79H9L17 -18Z','#fff2db','#462e59',2);
      path('M-12 -60L10 -69L12 -55L-14 -45ZM-15 -32L14 -44L16 -30L-16 -19Z','#ed555d');
      box(-12,-93,24,17,2,'#ffce53',navy,2);box(-6,-91,12,13,2,'#fff8be');
      path('M-16 -94L0 -107L16 -94Z','#ff6b5e',navy,2);
      line(-16,-77,16,-77,navy,4);
      local(-4,-84,()=>path('M0 0L-160 -19V20Z','#fff6b755'),.21*Math.sin(t*.67));
    },0,.78);
    if(night){
      for(let j=0;j<7;j++)lantern(12+j*19+4*Math.sin(t*.7+j),425-((j*87+t*9)%274),.44+.14*(j%3),t);
      path('M-5 559Q67 623 150 559',null,'#18234c',3);
      for(let j=0;j<6;j++)lantern(8+j*24,579+23*Math.sin(.25+j*.51),.94,t);
    }else{
      for(let j=0;j<3;j++)local(63,471+j*42,()=>{
        const u=(t*.55+j*.33)%1;
        oval(0,0,8+51*u,2+8*u,'transparent','rgba(183,245,255,'+(1-u)*.8+')',2);
      });
      for(let j=0;j<8;j++)local(4+j*17,583+Math.sin(t+j)*5,()=>{
        line(0,0,0,35,'#17647b',4);
        path('M0 14L-12 2M0 21L11 10',null,'#62d8c1',5);
        oval(0,0,5,10,j%2?'#ffa667':'#ff7883',navy,1.5);
      },.28*Math.cos(t+j));
    }
    for(let j=0;j<3;j++){
      g.beginPath();g.moveTo(0,750);
      for(let i=0;i<=420;i+=7)g.lineTo(i,618+j*14+6*Math.sin(i/20+t*1.5+j));
      g.lineTo(420,750);g.fillStyle=['#2785ae','#126295','#0c456b'][j];g.fill();
      g.strokeStyle='#98e6f9a8';g.lineWidth=2;g.stroke();
    }
  }
  /** 每轮只在命中格旁绘制带初速度和重力的彩色碎片。 */
  function shards(r,u,X,Y){
    const p=clamp(u/.43);
    if(reduce.matches||p>=1)return;
    g.save();g.beginPath();g.rect(144,162,260,354);g.clip();
    for(const i of r.hit){
      if(r.cracked.includes(i))continue;
      const [hi,mid]=skins[Tide.color(r.before[i])],x=X(i),y=Y(i);
      g.globalAlpha=(1-p)**2;
      oval(x,y,17+16*p,17+16*p,'transparent',hi,3);
      g.globalAlpha=1-p*p;
      for(let j=0;j<3;j++){
        const a=j*2.094+i*2.4,d=(28+(i*3+j*7)%19)*p;
        const dx=Math.sin(a)*d,dy=Math.cos(a)*d-47*p+59*p*p;
        local(x+dx,y+dy,()=>{
          path('M-5 -3L3 -5L6 2L-2 5Z',j===2?white:mid,hi,1.4);
          line(-3,-1,1,-3,white,1.4);
        },a+p*6,1-p*.85);
      }
    }
    g.restore();
  }
  function splash(x,y,u,color){
    if(reduce.matches||u<.52||u>.86)return;
    const p=(u-.52)/.34;
    g.save();g.globalAlpha=1-p;
    oval(x,y,10+25*p,3+6*p,'transparent',color,3);
    for(let j=-2;j<=2;j++){
      const h=33-6*Math.abs(j);
      oval(x+j*p*17,y-4*p*(1-p)*h,2.6,4,j%2?color:white);
    }
    g.restore();
  }
  function meter(score,u,below=false){
    if(!score||score.chain<2)return;
    const color=score.chain>=3?'#ffe76e':'#95fff6';
    local(below?210:274,below?664:136,()=>{
      box(-127,-17,254,34,14,'#132655',color,2);
      box(-124,-14,94,28,12,color);
      label(score.chain+' 连消',-77,0,18,navy,900);
      label('累计消除 '+score.removed+' 块',45,0,16,white);
      shine(109,0,7,color);
    },0,below?.86:reduce.matches?1:1+.035*Math.sin(Math.PI*clamp(u/.18)));
  }
  return {coast,shards,splash,meter,reduce};
}

'use strict';
/** 港口与棋盘共用同一张画布。入口负责保存和恢复棋盘状态。 */
function createPortView(view,s,{resume,challenge,cup,persist,select,storage,ranking,deck,player}){
  const {g,box,oval,path,line,gradient,label,local,shine,ball,button,tone,white,navy,gold,$}=view;
  const {projects,ornaments}=Port,ink='#113853',mint='#89f9db';
  const reef=createReef(view),storm=createStormView(view);
  const controls=[],animals=[];
  let open=false,note='',until=0,effect=-10,active=-1,jump=-10,now=0,lastDate=-1;
  const p=s.port;
  const name=i=>i<20?'海豹':i<24?'企鹅':'海龟';
  // 名册保留全部成员，港景只绘制各类最近航段的代表。
  const display=Array(28).fill(-1);
  const earned=i=>display[i]>=0;
  function populate(){
    const seals=[],penguins=[],turtles=[];
    TideLevels.forEach((l,i)=>{
      if(!s.best[i])return;
      (l.turtle?turtles:seals).push(i);
      if(l.targets)penguins.push(i);
    });
    display.fill(-1);
    for(const [list,first,size] of [[seals,0,20],[penguins,20,4],[turtles,24,4]]){
      const later=list.filter(i=>i>=24).slice(-size);
      for(const i of list)if(i<24)display[first+(first===0?i:i%4)]=i;
      later.forEach((v,i)=>display[first+i]=v);
    }
  }
  const pos=i=>i<20?[38+i%10*38,401+Math.floor(i/10)*46]:i<24?[70+(i-20)*93,305]:[65+(i-24)*96,359];
  function hot(x,y,w,h,title,fn){
    const el=button(x,y,w,h,title,fn);el.className='port-control';el.hidden=true;
    controls.push(el);return el;
  }
  function tell(text,duration=3){
    note=text;until=performance.now()/1000+duration;$('#status').textContent=text;
  }
  hot(235,682,173,55,'风暴杯',cup);
  const back=hot(12,682,216,55,'继续救援',resume);
  const build=hot(15,503,390,66,'建造',()=>{
    if(performance.now()/1000-effect<1.1)return;
    const i=p.built;
    if(!Port.build(s)){
      tell('还差 '+((projects[i]?.[1]??1)-Port.balance(s))+' 份建材 · 首通新关或完成每日挑战');
      tone(285,175);return;
    }
    active=i;effect=performance.now()/1000;persist();refresh();
    tone(330,1080,.45);
    tell(i===4?'庆典烟花已点燃！':'建好了'+projects[i][0]+'！点场景里的伙伴打个招呼');
  });
  const daily=hot(15,580,390,86,'每日挑战',()=>challenge(Port.day()));
  hot(6,6,136,50,'返回首页',deck);
  hot(270,6,142,50,'星星榜',ranking);
  hot(12,65,194,43,'查看居民',()=>select());
  hot(213,65,194,43,'三星装饰',()=>{
    const stars=Port.stars(s);
    if(stars>=20){p.night=!p.night;persist();tell(p.night?'极光亮起了':'已切换到日照模式');return}
    const [title,count]=ornaments.find(o=>o[1]>stars);
    tell('再拿 '+(count-stars)+' 个三星关，解锁'+title);
  });
  for(let i=0;i<display.length;i++){
    const [x,y]=pos(i);
    const pet=hot(x-19,y-34,38,43,'和'+name(i)+(i<20?i+1:i<24?i-19:i-23)+'互动',()=>{
      jump=performance.now()/1000;
      friend=i;tone(i<20?420:610,i<20?810:1170,.22);
      tell('第 '+(display[i]+1)+' 关获救的'+name(i)+(i<20?'在顶球！':i<24?'在拍翅膀！':'在吐泡泡！'));
    });
    animals.push(pet);
  }
  let friend=-1;
  function refresh(){
    for(const el of controls)el.hidden=!open;
    animals.forEach((el,i)=>el.hidden=!open||!earned(i));
    build.setAttribute('aria-label',projects[p.built]?'建造'+projects[p.built][0]:'燃放庆典烟花');
    lastDate=Port.day();
    daily.setAttribute('aria-label','每日挑战 '+Port.daily[Port.index(lastDate)].name);
  }
  function show(text){
    populate();friend=-1;open=true;document.body.classList.add('port-open');
    refresh();tell(text||'点伙伴互动 · 首通每关获得 1 份建材');
    if(document.activeElement?.matches(':focus-visible'))back.focus({preventScroll:true});
  }
  function hide(){open=false;document.body.classList.remove('port-open');refresh()}
  function cloud(x,y,size){
    local(x,y,()=>{
      oval(0,0,43,7,'#ffffffb8');oval(-14,-6,17,10,'#ffffffb8');oval(7,-10,17,15,'#ffffffb8');
    },0,size);
  }
  function pole(x,y){
    box(x-5,y,10,28,4,'#8b5644',ink,1.8);
    oval(x,y,6,3,'#ffdf9e',ink,1.4);
  }
  function dock(){
    for(const x of [44,142,274,375])pole(x,348);
    path('M22 338H397V355H22Z','#ab5a36',ink,2);
    for(let i=0;i<19;i++)box(20+i*20,332,20,16,2,i%2?'#ffb560':'#ffcb83',ink,1.3);
    for(const x of [24,397])pole(x,325);
    oval(209,353,15,15,'#f05336',ink,2);oval(209,353,7,7,'#1476a0',white,3);
    for(let i=0;i<4;i++)local(209,353,()=>line(0,8,0,13,white,4),i*Math.PI/2);
  }
  function cottage(){
    const smoke=now%3;
    for(let i=0;i<3;i++){
      const f=(smoke+i)%3;
      oval(180+6*Math.sin(f*2),207-f*13,4+f*2,4+f*2,'rgba(255,255,255,'+(.75-f*.23)+')');
    }
    box(173,208,14,35,2,'#974632',ink,2);box(169,204,22,8,2,'#fd9459',ink,2);
    box(82,238,121,58,3,'#ffd790',ink,3);
    for(let j=0;j<4;j++)line(85,253+j*11,199,253+j*11,'#e59c63',1.4);
    path('M68 249L104 205H175L215 249Z','#ee5940',ink,3);
    for(let j=0;j<5;j++)line(103+15*j,210,81+24*j,244,'#b7402e',2);
    path('M75 249L117 209L158 249Z','#fff1c9',ink,3);
    path('M72 247L117 205L161 247',null,white,7);
    oval(117,232,8,8,'#43b8cb',ink,2);
    box(106,257,24,39,3,'#2e839b',ink,2);
    oval(123,278,2.5,2.5,gold);
    box(152,258,34,24,2,'#fff582',ink,2);
    line(169,259,169,281,ink,2);line(153,270,185,270,ink,2);
    path('M103 296H134L162 321H71Z','#e4a263',ink,1.6);
    for(let i=0;i<4;i++)line(103-6*i,299+i*6,135+6*i,299+i*6,'#a56542',1.5);
  }
  function lighthouse(){
    const y=201+38*Math.sin(now*1.5);
    path('M287 171L0 '+(y-27)+'V'+(y+28)+'Z','#ffffb547');
    path('M268 183H300L315 290H253Z','#fff5d5',ink,3);
    path('M264 214L302 196L305 220L261 241ZM258 263L308 239L311 263L255 286Z','#f05a41');
    box(275,269,17,22,6,'#174762',ink,2);
    box(266,155,37,29,3,'#ffd83d',ink,2);
    oval(284,168,25,25,'#fff8a147');oval(284,168,9,9,'#ffffea');
    box(257,181,55,8,3,'#315575',ink,2);
    path('M258 155L284 135L310 155Z','#f75d48',ink,2.5);
    line(284,136,284,122,ink,3);oval(284,122,4,4,gold,ink,1);
    for(let i=0;i<2;i++)oval(285,205+37*i,5,7,'#16698c',ink,2);
    shine(284,168,10+3*Math.sin(now*3));
  }
  function ship(){
    local(361,312+3*Math.sin(now*2),()=>{
      line(0,0,0,-73,ink,3);
      path('M-2 -67L-35 -10H-2Z',white,ink,2);
      path('M3 -61L30 -10H3Z','#ff9840',ink,2);
      path('M-37 -4H39L23 11H-21Z','#dc5a32',ink,2);
      line(-31,1,30,1,white,3);
      path('M0 -73L19 -66L0 -61Z','#f65b41',ink,1);
    },.047*Math.sin(now*2));
  }
  function decor(n){
    if(n>=1){
      line(13,179,13,282,ink,2);line(214,169,214,296,ink,2);
      const y=x=>178-x*.045+Math.sin(x/201*Math.PI)*22;
      for(let i=0;i<10;i++){
        const x=13+i*20;
        line(x,y(x-13),x+20,y(x+7),ink,1.8);
        local(x,y(x-13),()=>path('M0 0L15 1L9 15Z',['#ff6f49',gold,'#13c9af',white][i%4],ink,1.2),Math.sin(now*3+i)*.12);
      }
    }
    if(n>=5)local(354+8*Math.cos(now),158+6*Math.sin(now),()=>{
      path('M-9 6Q-21 40 -1 65Q12 76 8 113',null,white,1.6);
      path('M-24 0C-20 -22 7 -19 18 -4L29 -12L26 8L15 3Q-12 23 -24 0Z','#2774ab',ink,2);
      path('M-22 0Q-7 6 13 3Q-11 19 -22 0Z',white);
      oval(-13,-4,2,2,ink);shine(5,-10,4);
    },.15*Math.sin(now*2));
    if(n>=10){
      line(229,157,229,248,ink,3);
      local(229,167,()=>{
        for(let i=0;i<4;i++)local(0,0,()=>path('M0 0L-9 -19L4 -23Z',gold,ink,1.4),i*Math.PI/2);
        oval(0,0,4,4,white,ink,2);
      },now*.85);
    }
  }
  function resident(i){
    const [x,y]=pos(i),puff=i>=20;
    const t=i===friend?Math.min(1,(now-jump)/1.7):1;
    const bounce=t<1?Math.abs(Math.sin(t*Math.PI*3)):0;
    local(x,y+Math.sin(now*2+i)*1.7-bounce*9,()=>{
      if(i>=24){
        oval(0,0,25,6,'#a4fffba6');
        local(0,5,()=>reef.turtle(now,t<1),0,.43);
        if(t<1)for(let j=0;j<4;j++){
          const u=(t+j/4)%1;
          oval(8+8*Math.sin(10*u),-18-37*u,2+u*4,2+u*4,'#befbff80',white,1.4);
        }
      }else if(puff){
        oval(0,-7,19,24,'#163251',ink,2);oval(0,-3,14,17,white);
        for(const k of [-1,1]){
          oval(6*k,-12,9,10,white);oval(7*k,-12,2.4,3,ink);
          local(18*k,-3,()=>oval(0,0,5,12,navy,ink,1),k*(-.36-bounce*1.9));
          oval(k*8,15,8,4,'#ffb332',ink,1.3);
        }
        path('M-6 -8L0 -12L6 -8L0 -4Z','#ff9b22',ink,1);
        box(-17,-24,34,6,3,mint,ink,1.2);
      }else{
        oval(0,1,17,6,'#aefbffab');
        oval(0,-8,15,14,'#e5f5ff',ink,1.7);
        oval(-2,-10,12,10,white);
        for(const k of [-1,1]){
          oval(7*k,-10,2.1,2.8,ink);oval(10*k,-6,3.1,1.6,'#ffb3ae');
        }
        oval(0,-7,2.8,1.9,ink);
        path('M-4 -4Q-2 -1 0 -4Q2 -1 4 -4',null,ink,1);
        const hat=['#ff8353','#74e6bb','#fece4e','#d39cf2'][i%4];
        box(-10,-24,20,6,3,hat,ink,1.2);oval(0,-26,5,4,hat,ink,1.2);
        if(t<1)ball(0,-38-bounce*21,.74);
      }
      if(t<1)shine(20,-26,7,gold);
    },.045*Math.sin(now+i));
  }
  function scene(time){
    now=time;
    if(lastDate!==Port.day())refresh();
    const n=Port.stars(s),night=n>=20&&p.night;
    box(0,0,420,750,0,gradient(70,245,...(night?['#102652','#515bb6','#faa5bb']:['#369eda','#90e2ff','#fff1ba'])));
    if(night){
      for(let j=0;j<2;j++){
        g.beginPath();g.moveTo(0,99);
        for(let x=0;x<=420;x+=4)g.lineTo(x,130+23*j+23*Math.sin(x/42+now*.5+j));
        g.lineTo(420,99);g.fillStyle=gradient(95,80,'#79faff00','#7efcdd91');g.fill();
      }
      for(let i=0;i<38;i++)shine((i*131)%420,100+(i*47)%133,2+Math.sin(now*2+i));
    }
    oval(58,147,25,25,night?'#fff9df':'#ffed91');
    if(!night)for(let j=0;j<5;j++)cloud((now*4+j*166)%510-50,142+j*14,.68+j*.1);
    path('M0 244L56 189L100 221L160 172L246 237L312 198L420 243V320H0Z','#6cbbcc');
    path('M93 228L160 172L207 209L167 193L159 202L144 192Z',white);
    box(0,269,420,480,0,gradient(270,260,night?'#4667a3':'#48d9d6','#1677a4','#104667'));
    for(let i=0;i<60;i++){
      const x=(i*109+now*6)%460-30,y=274+i*3.3;
      line(x,y,x+12+i%21,y,'#d8ffff66',2);
    }
    path('M0 274Q52 231 144 256Q302 232 325 294Q313 327 177 327Q45 325 0 302Z','#76b677',ink,2);
    path('M0 277Q70 251 141 267Q290 240 321 291Q255 320 0 297Z','#bae487');
    path('M0 295Q177 321 321 291Q291 333 163 339Q32 336 0 304Z','#ffda98',ink,2);
    for(const [x,y] of [[44,239],[72,252],[235,248],[247,263],[28,247]]){
      line(x,y+10,x,y+34,'#854832',6);
      path('M'+x+' '+(y-22)+'l-21 44h42Z','#138579',ink,1.6);
      path('M'+x+' '+(y-23)+'l-15 28 15 -5 14 5Z','#46c687',ink,1.3);
    }
    const lit=Port.lamps(s);
    if(lit){
      local(61,177+Math.sin(now*2)*3,()=>{
        path('M-46 0H46L33 16H-28Z','#da6844',ink,2);
        path('M-30 -1V-29Q0 -12 30 -29V-1',null,ink,2);
        for(let i=0;i<8;i++){
          const x=i*9-31.5,y=-24+7*Math.cos(x/21);
          if(i<lit)oval(x,y,7,8,'#fff5a666');
          oval(x,y,3.6,5,i<lit?'#ffe768':'#567896',ink,1);
        }
        if(lit===8)shine(0,-34,8+Math.sin(now*3)*2,gold);
        label('灯船 '+lit+'/8',0,7,12,white);
      });
    }
    decor(n);storm.reward(now,Port.medals(s));
    const elapsed=now-effect;
    [dock,cottage,lighthouse,ship].forEach((draw,i)=>{
      if(i>=p.built)return;
      const [x,y]=[[209,353],[145,296],[284,291],[360,316]][i];
      const f=i===active?Math.max(0,Math.min(1,(elapsed-.12)/.46)):1;
      local(x,y,()=>local(-x,-y,draw),0,f+.12*Math.sin(f*Math.PI));
      if(f<1)for(let k=0;k<6;k++)shine(x+52*Math.sin(k),y-31-46*Math.cos(k),9,gold);
    });
    if(!p.built&&!s.best.slice(16).some(Boolean)){
      box(114,284,205,34,16,navy);label('第一站 · 修好木栈桥',216,301,15);
    }
    if(Port.reefOpen(s)){
      for(const x of [15,118,207,306,404]){
        reef.coral(x,366,.5,x%2?'#ff7460':'#ffacbe');
        oval(x,368,19,5,'#238db2',ink,1.5);
      }
    }
    for(let i=0;i<display.length;i++)if(earned(i)&&i!==friend)resident(i);
    if(friend>=0&&earned(friend))resident(friend);
    if(!Port.residents(s)){
      box(51,369,318,51,23,'#084568ac');
      label('完成第一次救援，接小海豹回家',210,395,16);
    }
    if(elapsed<2)for(let z=0;z<4;z++){
      const f=Math.min(1,Math.max(0,(elapsed-z*.24)/1.22));
      if(f<=0||f>=1)continue;
      for(let j=0;j<14;j++){
        const a=j*Math.PI/7,r=72*Math.sqrt(f);
        shine(76+90*z+r*Math.sin(a),175+z%2*56+r*Math.cos(a)+f*f*56,8*(1-f),[gold,mint,white,'#ff805e'][j%4]);
      }
    }
    box(0,0,420,62,0,navy);
    box(9,10,130,42,19,'#205b7e');label('‹ 首页 · '+player,74,32,17);
    box(147,13,109,37,17,'#185572');label('建材 '+Port.balance(s),201,32,16,gold);
    box(268,10,140,42,19,'#205b7e','#ffdf80',1.8);
    label('★ '+s.best.reduce((a,b)=>a+b,0)+'  星星榜 ›',338,32,17,gold);
    for(let j=0;j<2;j++)box(13+200*j,68,194,34,17,'#0c3856e6');
    label('伙伴 '+Port.residents(s)+' / '+Port.capacity(s)+'  ›',110,85,16);
    label('三星装饰 '+ornaments.filter(([,m])=>n>=m).length+' / 4  ›',310,85,16);
    box(0,460,420,290,0,'#0d4865');
    const hint=!storage()?'存档不可用 · 进度仅本次有效':now<until?note:'点小动物互动 · 首次过关可获得建材';
    label(hint,210,481,hint.length>22?13:15,'#d2faff');
    const project=projects[p.built]||['庆典烟花',1];
    box(15,504,390,67,16,'#ffe7af',ink,2);
    label((p.built===4?'全港竣工':'建设 '+p.built+'/4')+' · '+project[0],29,523,17,ink,900,'left');
    label(p.built===4?'已燃放 '+p.shows+' 场庆典':'需要 '+project[1]+' 份建材',29,549,14,'#935231',700,'left');
    box(273,514,121,46,12,Port.balance(s)>=project[1]?'#ffbc29':'#efce90',ink,1.6);
    label(p.built===4?'燃放 · 1 份':Port.balance(s)>=project[1]?'立即建造':'还差 '+(project[1]-Port.balance(s))+' 份',334,538,16,ink);
    const done=p.last===lastDate,st=Port.streak(s,lastDate);
    box(15,581,390,83,16,'#d6f6fa',ink,2);
    label('每日挑战 · '+Port.daily[Port.index(lastDate)].name,29,606,17,ink,900,'left');
    label('连续 '+st+' 天 · '+(done?'今日已领  '+'★'.repeat(p.todayStars):'通关 +'+Port.reward(st+1)+' 建材'),29,637,15,'#196179',700,'left');
    box(273,598,121,47,13,'#6be4c4',ink,1.6);label(done?'再挑战':'今日出航',334,622,17,ink);
    box(14,683,212,52,17,'#ffcf40',ink,2);label('继续救援 · 第 '+(s.current+1)+' 关',120,709,18,ink);
    box(235,683,171,52,17,gradient(683,52,'#865def','#5634ac'),mint,2);
    shine(252,707,9,gold);label('风暴杯  '+Port.medals(s)+'/6  ›',326,709,18,white);
  }
  return {show,hide,scene,get open(){return open}};
}


'use strict';
const Chart=(()=>{
  // 仅为无效关保留地图位置，不能把畸形篮数传给目录，也不能改变关号。
  const catalog=Progression.catalog(TideLevels.map(l=>TideLevelIssues.has(l.id)?{...l,baskets:1}:l));
  const pages=catalog.pages,chapters=catalog.chapters;
  const chapterOf=n=>catalog.find(TideLevels[n].id).page;
  const next=n=>{
    const l=TideLevels[n+1],i=chapters.findIndex(([,index])=>index===n+1);
    return (i<0?'下一关':'第'+('一二三四五六七八九'[i]??(i+1))+'章')+' · '+(i<0?l.name:l.chapter);
  };
  // 航标和路径共用坐标，触控与键盘都使用原生按钮。
  function draw(nav,points,chapter){
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=960;canvas.setAttribute('aria-hidden','true');
    nav.appendChild(canvas);
    const g=canvas.getContext('2d');g.scale(3,3);g.lineCap='round';g.lineJoin='round';
    const gradient=g.createLinearGradient(0,0,0,320);
    const [a,b]=[['#80ebff','#168bcc'],['#293782','#19a9ac'],['#ffc888','#1eb2c0'],['#7bead7','#038cae'],['#6c81e7','#2db8c6'],['#352e72','#a24899'],['#16b7b6','#1761a6'],['#f69f8c','#784ca8'],['#283989','#187d88']][chapter%9];
    gradient.addColorStop(0,a);gradient.addColorStop(1,b);
    g.fillStyle=gradient;g.fillRect(0,0,320,320);
    function shape(d,c,stroke,w=1.6){
      const p=new Path2D(d);
      if(c){g.fillStyle=c;g.fill(p)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
    }
    function oval(x,y,w,h,c){
      g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    const ink='#10516a',snow='#fffcdf';
    for(let i=0;i<68;i++){
      const x=(i*97)%326,y=(i*53)%317;
      shape('M'+x+' '+y+'q4 4 8 0t8 0',null,'#eeffff64',1.3);
    }
    const island=(x,y,s,kind)=>{
      g.save();g.translate(x,y);g.scale(s,s);
      oval(0,2,52,18,'#ccffff88');oval(0,0,46,15,'#138fa4');
      oval(0,-4,42,14,chapter<2?'#eeffff':'#ffe1a4');
      if(kind==='palm'){
        oval(1,-9,31,8,'#5cc977');
        shape('M-4 -7Q-12 -26 1 -47Q-5 -26 5 -7Z','#e08749',ink);
        shape('M1 -42Q-25 -59 -33 -31L-9 -41Q-21 -34 -17 -21L1 -40Q22 -14 25 -25L10 -41L34 -32Q29 -54 6 -45Q15 -63 24 -58Q3 -72 1 -42Z','#1fb684',ink);
        oval(-2,-42,5,5,'#ffd245');oval(6,-40,4,4,'#ff933d');
        shape('M-32 -8l4 -8l4 8M19 -6l8 -12l6 10','#169e89',ink);
      }else if(kind==='tower'){
        shape('M-14 -8L-8 -48H8L14 -8Z',snow,ink);
        shape('M-10 -35L9 -42L11 -32L-12 -23ZM-12 -18L12 -26L13 -16L-8 -8H-13Z','#ff6956');
        shape('M-8 -48V-59H8V-48ZM-14 -47H14','#ffd957',ink,3);
        shape('M-13 -59L0 -72L13 -59Z','#ff5c48',ink);
        oval(0,-54,4,4,snow);
      }else{
        shape('M-37 -7L-8 -51L12 -19L22 -35L38 -7Z','#70cdda',ink);
        shape('M-24 -27L-8 -50L4 -30L-8 -34ZM14 -22L22 -33L31 -20Z',snow);
      }
      g.restore();
    };
    if(points.length===4){
      island(244,61,.84,chapter===3?'palm':'tower');
      island(67,151,.72,chapter===3?'tower':'peak');
      island(250,225,.81,chapter===3?'palm':'tower');
    }else{island(1,121,.53,'peak');island(318,240,.55,'tower')}
    if(chapter>=4){
      for(let i=0;i<14;i++){
        const x=6+(i*107)%304,y=7+i*23;
        oval(x,y,5,5,'#ffed8255');oval(x,y,2,2,'#ffe679');
      }
      island(158,69,.35,chapter===4?'palm':'tower');
      island(161,252,.38,chapter===4?'tower':'palm');
    }
    let path='M'+points[0].join(' ');
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i],[px,py]=points[i-1];
      const bend=y===py?18:points.length===4?0:x<160?-45:45;
      path+=' Q'+((x+px)/2+(y===py?0:bend))+' '+((y+py)/2+(y===py?bend:0))+' '+x+' '+y;
    }
    shape(path,null,'#00688d77',7);g.setLineDash([4,7]);shape(path,null,'#fffbd1',3.5);g.setLineDash([]);
    g.save();g.translate(158,points.length===4?163:164);g.rotate(-.12);
    shape('M0 -28V0M-17 -2H19L12 6H-10Z','#ff7654',ink,2);
    shape('M-2 -25L-15 -6H-2Z',snow,ink);
    shape('M3 -20L15 -6H3Z','#ffcb40',ink);
    g.restore();
  }
  function show({dialog,openPanel,help,chapter,number,ls,saved,storageOK,load,map,cup,onDeck}){
    const total=saved.best.reduce((a,b)=>a+b,0);
    openPanel('已获 '+total+' / '+ls.length*3+' 星'+(storageOK?'':' · 未持久保存'),'救援航海图','',[[onDeck?'返回首页':'返回本关',()=>{}],['玩法说明',help]]);
    const header=dialog.querySelector('h2');
    const invite=document.createElement('button');invite.className='cup-invite';
    invite.textContent='风暴杯  '+Port.medals(saved)+'/6  ›';
    invite.onclick=()=>{dialog.close();cup()};
    header.appendChild(invite);
    const tabs=document.createElement('div');tabs.className='chapters';
    const pad=n=>String(n).padStart(2,'0');
    const page=pages[chapter];
    const startOf=p=>ls.findIndex(l=>l.id===p.ids[0]);
    const start=startOf(page),list=ls.slice(start,start+page.ids.length);
    const go=i=>{dialog.close();load(i)};
    const missing=saved.best.findIndex((v,i)=>v>0&&v<3&&i>=start&&i<start+list.length);
    const target=missing>=0?missing:saved.best.findIndex(v=>v>0&&v<3);
    const cap=dialog.querySelector('b');
    if(target>=0){
      const hunt=document.createElement('button');hunt.className='hunt';
      hunt.textContent='补星 · 第 '+(target+1)+' 关  ›';
      hunt.onclick=()=>go(target);cap.appendChild(hunt);
    }
    // 每个航站最多八关，最多同时展示九个航站。
    const begin=Math.max(0,Math.min(chapter-4,pages.length-9));
    pages.slice(begin,begin+9).forEach((p,j)=>{
      const i=begin+j,first=startOf(p);
      const tab=document.createElement('button');
      tab.textContent=p.chapter+' '+pad(first+1)+'–'+pad(first+p.ids.length);
      tab.setAttribute('aria-pressed',String(chapter===i));
      tab.onclick=()=>{if(chapter!==i){dialog.close();map(i);dialog.querySelector('.chapters [aria-pressed=true]').focus({preventScroll:true})}};
      tabs.appendChild(tab);
    });
    header.after(tabs);
    const nav=document.createElement('nav');
    nav.setAttribute('aria-label',page.chapter);
    const points=list.map((l,i)=>list.length===4?[i%2?232:88,42+78*i]:[[81,239,239,81][i%4],40+80*Math.floor(i/2)]);
    draw(nav,points,chapter);
    list.forEach((l,j)=>{
      const i=j+start,[x,y]=points[j],el=document.createElement('button');
      el.style.left=x/3.2+'%';el.style.top=y/3.2+'%';
      el.textContent=pad(i+1)+' · '+l.name;
      if(i===number)el.setAttribute('aria-current','step');
      if(l.challenge)el.className='trial';
      if(saved.best[i]&&saved.best[i]<3)el.classList.add('partial');
      const sub=document.createElement('span');
      sub.textContent='★'.repeat(saved.best[i])+'☆'.repeat(3-saved.best[i])+' '+(l.challenge==='noHammer'?'无锤 ':l.clearStars?'清星 ':l.beacon!=null?'灯珠 ':l.split?'分球 ':l.reserve?'暂存 ':l.tier+' ')+l.par+'步';
      if(TideLevelIssues.has(l.id)){el.disabled=true;sub.textContent='暂不可用'}
      el.appendChild(sub);nav.appendChild(el);el.onclick=()=>{dialog.close();load(i)};
    });
    tabs.after(nav);
    const link=document.createElement('a');link.textContent='试玩原版拆扣';link.href='index.html';dialog.appendChild(link);
  }
  return {show,chapterOf,next};
})();

'use strict';
/** 航海日志只记录本期有效的主线 ID。结算、领奖和展示各自按当前日期复核。 */
const Voyage=(()=>{
  const jobs=[
    {key:'day',title:'每日救援',goal:2,prize:1,verb:'通关',reset:'每日零点更新'},
    {key:'week',title:'每周挑战',goal:5,prize:3,verb:'三星通过',reset:'周一零点更新'}
  ];
  const monday=d=>d-((d+3)%7+7)%7;
  function restore(s,levels,now){
    const valid=new Set(levels.map(l=>l.id)),raw=s.voyage||{};
    const v=s.voyage={badge:typeof raw.badge==='string'?raw.badge:''};
    for(const {key,goal} of jobs){
      const r=raw[key],period=key==='day'?now:monday(now);
      const ids=Array.isArray(r?.ids)?[...new Set(r.ids.filter(id=>valid.has(id)))].slice(0,goal):[];
      v[key]=Number.isSafeInteger(r?.period)&&r.period>=period?
        {period:r.period,ids,paid:r.paid===true}:{period,ids:[],paid:false};
    }
    return v;
  }
  function status(s,levels,now){
    const v=restore(s,levels,now);
    return jobs.map(j=>{
      const {period,ids,paid}=v[j.key],blocked=period>(j.key==='day'?now:monday(now));
      const ready=!blocked&&!paid&&ids.length>=j.goal;
      const next=levels.findIndex((l,i)=>!ids.includes(l.id)&&s.best[i]<(j.key==='day'?1:3));
      return {...j,count:ids.length,ready,paid,blocked,next:next<0?levels.findIndex(l=>!ids.includes(l.id)):next};
    });
  }
  function record(s,levels,index,stars,now){
    const earned=[];
    for(const j of status(s,levels,now)){
      if(j.paid||j.blocked||j.ready||stars<(j.key==='day'?1:3))continue;
      const ids=s.voyage[j.key].ids,id=levels[index].id;
      if(!ids.includes(id)){
        ids.push(id);
        if(ids.length===j.goal)earned.push(j.title);
      }
    }
    return earned;
  }
  function claim(s,levels,key,now){
    const j=status(s,levels,now).find(j=>j.key===key);
    if(!j?.ready)return 0;
    s.voyage[key].paid=true;s.port.earned+=j.prize;
    return j.prize;
  }
  function album(s,levels){
    const species=['海豹','企鹅','海龟'].map(name=>({name,total:0,count:0})),chapters=new Map();
    levels.forEach((l,i)=>{
      for(const k of l.targets?[0,1]:[l.turtle?2:0]){
        species[k].total++;if(s.best[i])species[k].count++;
      }
      if(!chapters.has(l.chapter))chapters.set(l.chapter,{name:l.chapter,total:0,count:0,next:-1});
      const c=chapters.get(l.chapter);c.total++;
      if(s.best[i])c.count++;else if(c.next<0)c.next=i;
    });
    return {species,chapters:[...chapters.values()]};
  }
  return {monday,restore,status,record,claim,album};
})();
if(typeof module!=='undefined')module.exports=Voyage;

'use strict';
function createVoyageView(view,s,{slot,reef,penguin,save,openPanel,load,map,visitPort,resume,port,resetInput,storage,active}){
  const {$,dialog,g,box,line,oval,path,label,local,seal,gradient,white,navy,gold,shine,ball}=view;
  const levels=TideLevels,root=document.createElement('section');
  root.id='deck';root.hidden=true;$('main').append(root);
  const node=(parent,tag,cls,text)=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text||'';parent.append(el);return el;
  };
  const action=(parent,cls,title,fn)=>{
    const el=node(parent,'button',cls,title);el.onclick=fn;return el;
  };
  const symbols=['❄','✦','⚓','✿','☾','☼','≋','★','♜'];
  const title=node(root,'h1','deck-title','冰湾三消');
  node(title,'span','','浮 桥 远 航');
  const identity=action(root,'identity','',album),score=action(root,'points','',()=>visitPort());
  const play=action(root,'sail','',()=>{hide();resume()});
  const links=node(root,'div','deck-links');
  function link(name,d,fn){
    const button=action(links,'','',fn);button.setAttribute('aria-label',name);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
    const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);svg.append(p);button.append(svg);
    node(button,'strong','',name);return node(button,'small');
  }
  const chart=link('航海图','M3 7L12 3L20 7L29 3V25L20 29L12 25L3 29ZM12 3V25M20 7V29',()=>map());
  const pets=link('伙伴图鉴','M7 23Q7 19 12 15Q16 11 20 15Q25 19 25 23Q25 29 17 26Q16 25 15 26Q7 29 7 23ZM3 14a2 3 0 1 0 4 0a2 3 0 1 0-4 0M10 7a2 3 0 1 0 4 0a2 3 0 1 0-4 0M18 7a2 3 0 1 0 4 0a2 3 0 1 0-4 0M25 14a2 3 0 1 0 4 0a2 3 0 1 0-4 0',album);
  const missions=link('任务中心','M11 6H5V29H27V6H21M11 3H21V9H11ZM10 18L14 22L22 14',()=>log());
  const harbor=link('救援港','M16 10V29M11 14H21M3 18Q5 27 16 29Q27 27 29 18M3 18L8 20M29 18L24 20M12 6a4 4 0 1 0 8 0a4 4 0 1 0-8 0',()=>visitPort());
  const note=node(root,'div','deck-note');
  let day;
  function refresh(){
    day=Port.day();
    const jobs=Voyage.status(s,levels,day),{chapters}=Voyage.album(s,levels);
    const badge=chapters.findIndex(c=>c.next<0&&c.name===s.voyage.badge);
    identity.textContent=Progression.players[slot]+'  ·  '+(badge<0?'见习船长':symbols[badge]+' '+chapters[badge].name);
    score.textContent='★ '+s.best.reduce((a,b)=>a+b,0)+' / '+levels.length*3+'  ›';
    play.textContent=(active()?'继续本局':Port.cleared(s)?'继续闯关':'开始救援')+'  ›';
    node(play,'small','','第 '+(s.current+1)+' 关  ·  '+levels[s.current].name);
    chart.textContent=Port.cleared(s)+' / '+levels.length+' 关';
    pets.textContent=Port.residents(s)+' / '+Port.capacity(s);
    missions.textContent=jobs.some(j=>j.ready)?'领取建材':jobs.every(j=>j.paid)?'已完成':jobs[0].paid?'本周 '+jobs[1].count+'/5':'今日 '+jobs[0].count+'/2';
    missions.classList.toggle('ready',jobs.some(j=>j.ready));
    harbor.textContent='建材 '+Port.balance(s);
    note.textContent=!storage()?'未允许存档 · 进度仅本次有效':active()?'本局已暂停 · 选新关将结束本局':badge<0?'集齐一章伙伴，在图鉴佩戴章徽':'已佩戴  ·  '+s.voyage.badge+'章徽';
  }
  function mode(open){
    root.hidden=!open;document.body.classList.toggle('on-deck',open);
    try{history.replaceState({deck:open},'')}catch{}
  }
  function show(){
    port.hide();resetInput();refresh();mode(true);
    $('#status').textContent='冰湾三消首页，'+play.textContent;
  }
  function hide(){mode(false)}
  function book(header,name,text){
    openPanel(header,name,text,[['返回首页',()=>{}]]);
    dialog.classList.add('book');
    const body=document.createElement('div');
    dialog.querySelector('button').before(body);return body;
  }
  function log(note){
    const body=book('本档建材  ·  '+Port.balance(s),'任务中心',note||'每关本期只计一次，重玩也算。到期前记得领奖。');
    for(const j of Voyage.status(s,levels,Port.day())){
      const block=node(body,'div','job');
      node(block,'strong','',j.title+'　'+j.count+' / '+j.goal);
      node(block,'p','',j.verb+' '+j.goal+' 个不同主线关 · 建材 +'+j.prize);
      const bar=node(block,'div','job-bar');node(bar,'i').style.width=j.count/j.goal*100+'%';
      node(block,'small','',j.reset);
      const title=j.blocked?'检查设备日期':j.paid?'已领取':j.ready?'领取建材 +'+j.prize:'去第 '+(j.next+1)+' 关';
      const el=action(block,'',title,()=>{
        dialog.close();
        if(!j.ready){load(j.next);return}
        const n=Voyage.claim(s,levels,j.key,Port.day());save();refresh();
        log(n?'建材 +'+n+'，已送到救援港。':'任务已更新，请检查当前进度。');
      });
      el.disabled=j.blocked||j.paid;
    }
  }
  function album(){
    const {species,chapters}=Voyage.album(s,levels);
    const body=book('已收藏 '+chapters.filter(c=>c.next<0).length+' / '+chapters.length+' 枚章徽','伙伴图鉴','点章节去救援，集齐后可佩戴章徽。');
    const row=node(body,'div','species');
    for(const [i,a] of species.entries()){
      const card=node(row,'div');
      const avatar=node(card,'canvas');avatar.width=288;avatar.height=288;
      const ctx=avatar.getContext('2d');ctx.scale(3,3);ctx.translate(48,48);
      const dot=(x,y,w,h,c)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fillStyle=c;ctx.fill()};
      dot(0,0,47,47,['#96deff','#83dcca','#fde19e'][i]);
      dot(0,3,36,34,navy);dot(0,3,33,31,[white,navy,'#66de9c'][i]);
      for(const k of [-1,1]){
        if(i===1)dot(k*10,5,18,21,white);
        if(!i)dot(k*8,12,12,9,'#caeaff');
        dot(k*14,0,4,6,navy);dot(k*14-1,-2,1.7,2,white);dot(k*23,9,5,3,'#ffa592');
      }
      dot(0,7,i===1?10:5,4,i===1?'#f89320':navy);
      if(i===1){dot(0,-25,28,9,'#20c3c5');dot(0,-35,6,6,white)}
      if(i===2)for(const k of [-1,0,1])dot(k*9,-18+Math.abs(k)*5,3,3,'#1ca57e');
      node(card,'strong','',a.name);node(card,'small','',a.count+' / '+a.total);
    }
    const grid=node(body,'div','badges');
    chapters.forEach((c,i)=>{
      const worn=c.name===s.voyage.badge,done=c.next<0;
      const btn=action(grid,worn?'worn':done?'lit':'',symbols[i],()=>{
        dialog.close();
        if(!done){load(c.next);return}
        s.voyage.badge=c.name;save();refresh();album();
      });
      node(btn,'strong','',c.name);node(btn,'small','',done?worn?'已佩戴':'佩戴':c.count+' / '+c.total);
    });
  }
  function draw(t){
    if(day!==Port.day())refresh();
    box(0,0,420,750,0,gradient(0,400,'#1363b8','#45c7f4','#fff7c7'));
    oval(340,251,90,90,'#fff8ae44');oval(340,251,64,64,'#fffad6');
    for(let i=0;i<8;i++){
      const x=(i*137+6*t)%565-80,y=71+i*30;
      oval(x,y,54,7,'#ffffff6e');oval(x-9,y-6,23,10,'#ffffff70');
    }
    path('M0 335L39 248L76 300L113 275L186 356L318 318L392 263L420 292V400H0Z','#60b6cf');
    path('M13 306L39 248L69 291L42 280L32 294L28 285ZM363 285L392 263L420 292L391 281L387 288Z',white);
    box(0,342,420,410,0,gradient(342,403,'#40e4d6','#0789bd','#075080','#063053'));
    for(let i=0;i<40;i++){
      const x=(i*101+12*t)%490-40,y=350+i*8;
      line(x,y,x+12+i%6*5,y,'#b6fffb66',2.4);
    }
    local(210,380+4*Math.sin(2*t),()=>{
      oval(0,13,180,25,'#03739e88');
      local(-120,0,()=>penguin(t,true),-.15,1.16);
      local(119,1,()=>reef.turtle(t,true),.18,1.32);
      local(-105,-3,()=>seal(0,t,true,-96),0,1.4);
      path('M-189 -9Q-14 16 189 -9L159 23Q0 45 -159 23Z','#e8ffff',navy,3);
      path('M-165 7Q0 25 164 7L153 19Q0 39 -153 19Z','#75ddeb');
      for(const x of [-64,0,64])ball(x,13,1.18);
    },.014*Math.sin(t*1.5));
    for(let i=0;i<16;i++)shine((i*127)%420,73+i*24,4+2*Math.sin(t*2+i),white);
  }
  return {get open(){return !root.hidden},show,hide,draw};
}

'use strict';
// 自动生成，请运行 node build-hints.cjs 更新。
const TideHints=[{"0:0...............BAA.CBAC.ACBC.C":[1,25,26],"0:0...............BABACBACBACBCBC":[2,17,18],"0:0................ABAC.ACBA.CCBC":[1,17,18]},{"0:0...................B...BCC..BB":[1,23,24],"0:0..................BBCACBCCCAAB":[2,21,26],"0:0..................B.CACC.CCAA.":[1,21,26],"0:0...............CAABBAACBCCCAAB":[2,21,26],"0:0...............A..BBA..BCC..AB":[1,23,24],"0:0...............CA.BBAC.BCCC.AB":[2,15,16],"0:0................A.BB.A.BC.C.AB":[1,28,29],"0:0...............CA.B.AC.C.CC.A.":[1,15,16],"0:0...............CA..BAC..CCC..A":[1,15,16],"0:0...............CAAB.AACC.CCAA.":[1,22,27],"0:0...............C....A....CAAB.":[1,20,25],"0:0...............C.ABBA.CBCC.CAB":[1,28,29],"0:0...............CAA.BAAC.CCCA.A":[1,26,27]},{"0:0...............C...ADC..DCB.CC":[1,20,21],"0:0..........C....DC..AAADADCBACC":[2,22,27],"0:0..........CDBDADCDBBAADADCBACC":[2,22,27],"0:0..............ACD.DBDC.BDCB.CC":[1,20,21]},{"0:0...............CC..ADC..CCA..B":[1,25,26],"0:0...............CC.DADC.CDCA.DB":[2,23,24],"0:0...............C..DAD..CDA..DB":[1,23,24],"0:0..........CCADADCACDAACABCADDB":[3,22,23]},{"0:1....................AD...DB.B.":[1,28],"0:1..........AAC.ACCA.BADC.ADBCBA":[2,12,17],"0:0..........AAC.ACCA.BADC.ADBC.A":[1,12,17],"0:1..........AADCACCADBADCDADBCBA":[3,12,13],"0:1...............C....AC.C.DCCD.":[1,28],"0:1.............C.CCDD.ADCD.DBCBB":[2,26,27],"0:1.............CACCDDBADCDADBCBA":[2,28],"0:1.............CAC..DBA..DAB..BA":[1,19],"0:1.............CACD.DBAD.DADB.BA":[2,25,26],"0:0.............C.CD.D.AD.D.DB.B.":[1,25,26],"0:0.............C.CCDD.ADCD.DBCB.":[2,16,17],"0:0..............ACCDCBADCDADBCDA":[1,17,18],"0:1..........AADC.CCAD.ADCD.DBCBB":[3,12,17],"0:1.............CA.A.DB.C.DA.B.BA":[1,19],"0:1...........A.CA.C.DB.D.DADBDBA":[2,21,26],"0:0...........A.C..C.D..D.D.DBDB.":[1,21,26],"0:0...........A..A.C.CB.D.DADBDDA":[1,21,26],"0:1..........AA.CACA.DBAD.DADBDBA":[3,15,16],"0:1.............CAAA.DBCA.DAAB.BA":[2,20,21],"0:1.............CAA..DBC..DAB..BA":[1,19],"0:0.............C.AA.D.CA.D.AB.B.":[1,20,21],"0:0..........AA.C.CA.D.AD.D.DBDB.":[2,15,16],"0:0..........AA..ACA.CBAD.DADBDDA":[2,15,16],"0:0..........AADC.CCAD.ADCD.DBCB.":[3,12,17],"0:0..........AAD.ACCACBADCDADBCDA":[2,12,17]},{"0:0.........A....D..D.DBDB.CDBD.A":[1,21,26],"0:0.......DBA.DBBD.AADDBDDACDBDBA":[2,18,23],"0:1......DDBA.ABBD.DADDBBDACDCDBA":[3,26],"0:1.....CDDBACABBDDCADDBBDACDCDBA":[3,22],"0:0..........CD...CA..ADC..DDCD.C":[1,15,16],"0:1.....CD...CAD.ADCB.DBBA.CDCDAA":[2,27],"0:1.....CD...CADBADCBBDBBAACDCDBA":[3,23,28],"0:1...............C....A...AD.D.C":[1,27],"0:1..........CD...CA...DCD.ADCD.C":[2,15,16],"0:0..........CD...CA...DC..ADCD.C":[1,15,16],"0:0.....CD...CA.BADCBBDBBAACDCDBA":[2,24,29],"0:0..........C..BAA..BDD.DACDDABA":[1,23,28],"0:0..........CD.BACA.BDDCDACDCABA":[2,15,16],"0:0.....CD.BACABBDDCADDBBDACDCDBA":[3,17,22],"0:0.....CD.BACADBDDCBDDBBAACDCDBA":[2,24,29],"0:0.............BAC..BDA..ACD.ABA":[1,23,28],"0:0..........CD.BACA.BDDCAACDCDBA":[2,15,16],"0:0..........CD..ACA..DDCA.CDCDAA":[1,15,16]},{"0:0.......CA..BAB..BDB..DBCC.CBBA":[1,16,17],"0:0.....B.CA.CBAB.BCDB.CDBCCCCBBA":[2,15,16],"0:1.....BBCA.CCAB.BDDB.CDBCCCCBBA":[3,16],"0:0.......CA..BAB..BDB..DBCC.DBBA":[1,16,17],"0:0.......CA...AB...DB...DCC.DBBA":[1,26,27],"0:0.....B.CA.CBAB.BCDB.CDBCCCDBBA":[2,15,16],"0:1.....BBCACCCABABDDCBCDBCCCCBBC":[4,18,19],"0:0...........B..C.D..A.D..C.CAAC":[1,14,19],"0:0...........B.AC.D.BA.D.CB.CABC":[2,23,24],"0:0.......CAC.BABA.BDCB.DBCC.CBBC":[2,18,19],"0:0.....B.CACCBABABCDCBCDBCCCCBBC":[3,15,16],"0:0.............BC...CB...CC.BCBC":[1,27,28],"0:0...........BCBC.BDCB.DBCC.DBBC":[2,16,17],"0:0.....B....CBCBCBCDCBCDBCCCDBBC":[3,15,16],"0:0.....B....C....B.CB.C.CB.C.BC.":[1,27,28],"0:0.....B....CBCB.BCDB.CDBC.CDBB.":[2,16,17],"0:0.....B.CACCBABABCDCBCDBCCCDBBC":[3,15,16],"0:0.......CAC.BABA.BDCB.DBCC.DBBC":[2,18,19],"0:0..............C....A....C.BAAC":[1,14,19],"0:0.............AC...BA...CB.BABC":[2,23,24],"0:0.......CAC..ABA..DCB..DCC.DBBC":[2,18,19]},{"0:1.....B....B....D....B....C...C":[1,29],"0:1....CB..CDB.ABDD.BDAB.CACCBBAB":[2,18,19],"0:0.....B..CDB.ABDD.BDAB.CACCBBAB":[1,18,19],"0:1....CB..CDBBABDDABDABACACACBAB":[3,25,26],"0:0.....B..CDBBABDDABDABACACACBAB":[2,25,26],"0:1B...CBBDCDDDABDDABDABACACACBAB":[4,7,12],"0:0B....BBDCDDDABDDABDABACACACBAB":[3,7,12],"0:1ABAACBBDCDDDABDDABDABACACACBAB":[4,18,19],"0:0.....A....B....D.A..A.A..AABAC":[1,27,28],"0:0.....A....BB...DBA..BAA..AABAC":[2,20,21],"0:0..........A....BB...DB...BA...":[1,25,26],"0:1.....AB...BB...DAA..BAA..ACBAC":[3,26],"0:1...ACABACDBBABDDABDABACACACBAB":[4,18,19],"0:0...ACA.ACDBBABDDBBDABACACAABAB":[3,18,19],"0:0...ACA.ACDB.ABDD.BDAA.CACAABAB":[2,18,19],"0:1AB...BB...DDA..DAD..BAA..ACBAC":[3,26],"0:0ABAA.BBDCDDDABDDABDABACACACBAB":[4,0,1],"0:0A.AACBBDCDDBABDDDBDABACACAABAB":[3,18,19]},{"0:1.................B....A..C.A..":[1,25],"0:1.................CB...AC.C.AC.":[1,25],"0:1.................CBB..ACBC.ABC":[2,28,29],"0:0.................CBB..ACB..ABC":[1,28,29],"0:1...............BcCBBCBACBCBABC":[3,15,16],"0:1...................B..ABB..ABC":[1,28,29],"0:0...................B...BB..ABC":[1,28,29],"0:0...................B..A.B..ABC":[1,28,29],"0:1...............BC..BCBABBCBABC":[2,15,16],"0:0...............BC...CA...CBABB":[1,26,27],"0:1...............BC...CA..BCBABC":[2,29],"0:1...............BC...CBAB.CBAC.":[1,15,16],"0:0...............BC...CB.B.CBAC.":[1,15,16],"0:0...............BC...CBA..CBAC.":[1,15,16],"0:0...............BC...CBA..CBAB.":[1,15,16],"0:0...............BC..BCB.BBCBABC":[2,15,16],"0:0...............BC..BCBA.BCBABC":[2,15,16],"0:0...............BC...CBABBCBABB":[2,21,22],"0:1...............BcCB.CBAC.CBAC.":[2,15,16],"0:1...............BcB..CBA..CBA..":[2,15,16],"0:0....................B..B.CCAC.":[1,27,28],"0:0...............Bc.B.CBCC.CBAC.":[2,16,21],"0:0..................BB...ABBBABC":[1,27,28],"0:0..................BBBCCABCBABC":[2,20,25],"0:0...............B.CBBCcACBCBABC":[3,22,23],"0:0...................BB..BBCCABC":[2,28,29],"0:0...............Bc.BBCBCCBCBABC":[3,16,21],"0:0...............BcCB.CBACBCBABB":[3,18,23]},{"0:1.............DC...BC...BDB.DDC":[1,24,29],"0:1.............DCCB.BCbC.BDBCDDC":[2,15,16],"0:1...............CB.D.bC.B.BC.B.":[1,15,16],"0:1..........CB.DCAC.BCbAABDBCDDC":[3,15,20],"0:1..........CBaDCAACBCbAABDBCDDC":[3,24,29],"0:1................CAD..ACB.BCAB.":[1,21,22],"0:0................CA...ACB.BCAB.":[1,21,22],"0:0................CA...ACD.BCAB.":[1,21,22],"0:0................CAD..ACB..CAB.":[1,21,22],"0:1...............CBAD.bACB.BCAB.":[2,15,16],"0:0...............CB...bC.B.BC.B.":[1,15,16],"0:0...............CB...bC.D.BC.B.":[1,15,16],"0:0...............CBA..bACB.BCAB.":[2,15,16],"0:0...............CBA..bACD.BCAB.":[2,15,16],"0:0..........CBa.CAACBCbAABDBCDDC":[3,24,29],"0:0..........CBa.CAACDCbAABDBCDDC":[3,24,29]},{"0:1...................B.BBDD.DDBd":[1,23,28],"0:1...............C...BCBBDDDCDBd":[2,25,26],"0:1...............CB.BBCBbDDDCDBd":[3,18,23],"0:1................B....B.BB.DbBd":[1,26],"0:1...............CB...CB.BBDCbBd":[2,25,26],"0:1...................B.B..D.DBBD":[1,26],"0:1...............C...BCB..DDCBBD":[2,25,26],"0:1................B.BB.BbDD.DDBd":[2,18,23],"0:0..................BB.BbDD.BDBd":[1,22,27],"0:0................B.B..BbDB.DDBD":[1,23,28],"0:0...............C....CB...DCB..":[1,25,26],"0:0...............CB.B.CBbDBDCDBD":[2,23,28],"0:1..........CB...AABABCBbDDDCDBd":[4,17,18],"0:0..........CB...AABA.CBbDBDCDBD":[3,17,18],"0:1..........CBBDDAADABCBbDDDCDBd":[4,14,19],"0:1................B....B..B.DBDD":[1,26,27],"0:1................BB...Bb.B.DDBD":[2,27,28],"0:0................BB...Bb...DDBB":[1,22,27],"0:1...............CBB..CBb.BDCDBD":[3,25,26],"0:1...............CB...CB..BDCBDD":[2,25,26],"0:0...............CBB..CBD..DCB..":[1,25,26],"0:0...............CBB..CBb..DCDBB":[2,22,27],"0:1..........CBBD.AADA.CBbDBDCDBD":[3,23,28],"0:0...............CBB..CAD..DCB..":[1,25,26],"0:1..........C....ABB..CAD..DCB..":[2,15],"0:0...............C....CBB..DCB..":[1,25,26],"0:0...............CBBD.CBbDBDCDBD":[2,23,28],"0:0................BBD..BbDB.DDBD":[1,23,28],"0:0..........CBB..AADA.CBbDBDCDBD":[3,17,18],"0:0...........BBD.CADA.CBbDBDCDBD":[2,23,28],"0:0...........BBD..ADA..BbDB.DDBD":[1,23,28],"0:0.............D.CB.B.CBbDBDCDBD":[2,23,28],"0:0.............D..B.B..BbDB.DDBD":[1,23,28],"0:0..........CB.D.AABA.CBbDBDCDBD":[3,17,18],"0:0..........CBBD.AADA.CBbD.DCDBB":[3,17,18],"0:1..............DCBB.BCBb.DDCDBd":[3,25,26],"0:1..............D.BB.B.Bb.D.DDBd":[2,27,28],"0:1..............D.B..B.B..D.DBDd":[1,26,27],"0:0................B..B.B..D.DBDd":[1,26,27],"0:0................B....B....DBDD":[1,26,27],"0:0................B..D.B..B.DBDd":[1,26,27],"0:0................B..D.B..B.DBDD":[1,26,27],"0:1..............D....B..B.D.BB.D":[1,19],"0:1..............D....B.BB.D.BbDB":[2,28,29],"0:0...................D.BB.D.BbDB":[1,28,29],"0:0................BB.B.Bb.D.DDBd":[2,27,28],"0:0................BB...Bb...DDBD":[2,27,28],"0:0................BB.D.Bb.B.DDBd":[2,27,28],"0:0................BB.D.Bb.B.DDBD":[2,27,28],"0:1..............DCB..BCB..DDCBDd":[2,25,26],"0:0...............CB..BCB..DDCBDd":[2,25,26],"0:0...............CB...CB...DCBDD":[2,25,26],"0:0...............CB..DCB..BDCBDd":[2,25,26],"0:0...............CB..DCB..BDCBDD":[2,25,26],"0:0...............CBB.BCBb.DDCDBd":[3,25,26],"0:0...............CBB..CBb..DCDBD":[3,25,26],"0:0...............CBB.DCBb.BDCDBd":[3,25,26],"0:0...............CBB.DCBb.BDCDBD":[3,25,26],"0:0..........CBB.DAADABCBbDDDCDBd":[4,14,19],"0:0..............DCBBDBCBbDDDCDBd":[3,14,19],"0:0...............C....C....DCB..":[1,25,26],"0:0...............C....CBbD.DCDBD":[2,23,28],"0:0.....................BbD..DDBD":[1,23,28],"0:0..............D.BBDB.BbDD.DDBd":[2,14,19],"0:0..........CBBD.AADABCBbDDDCDBd":[4,17,18],"0:0...........BBDDCADABCBbDDDCDBd":[3,14,19],"0:0...........BBDD.ADAB.BbDD.DDBd":[2,14,19],"0:0..........CB.DDAABABCBbDDDCDBd":[4,14,19],"0:0.............DDCB.BBCBbDDDCDBd":[3,14,19],"0:0..............D...DB.BBDD.DDBd":[1,23,28],"0:0..............DC..DBCBBDDDCDBd":[2,25,26],"0:0.............DD.B.BB.BbDD.DDBd":[2,14,19],"0:0...............CBB..CBbD.DCDBD":[2,23,28],"0:0................BB...BbD..DDBD":[1,23,28],"0:0................B....B.D..DBDD":[1,26,27],"0:0...............CB...CB.D.DCBDD":[2,25,26],"0:0..........CBB.DAADDBCBbDDDCDBd":[3,14,19],"0:0..........CBBD.AADA.CBbD.DCDBD":[4,17,18],"0:0................B....B.A..DBDD":[1,26,27],"0:0................BB...BbA..DDBD":[2,27,28],"0:0...............CBB..CBbA.DCDBD":[3,25,26],"0:0...............CB...CB.A.DCBDD":[2,25,26],"0:0..........CBB.DAADDBCBbADDCDBd":[4,14,19],"0:0..........CBBD.AADADCBbDBDCDBd":[4,17,18],"0:0..........CBBD.AADADCBbDBDCDBD":[4,13,18]},{"0:1.........A....d..ADA..DBC..CDa":[1,22,23],"0:1.........A....d.CADA.DCBC.CCDa":[2,21,22],"0:1.........ADCA.dBBCDADDBBCDCCDa":[3,17,22],"0:1.....DCA.AAAC.dBBADADDBBCDCCDa":[4,12,17],"0:1.........ADCA.dAACDADDABCDCCDa":[3,17,22],"0:0.........A....d...DA..DBC..CDa":[1,22,23],"0:0.........A....d.C.DA.DCBC.CCDa":[2,21,22],"0:0.........A....d...DA..DBC..ADa":[1,22,23],"0:0.........A....d.C.DA.DCBC.CADa":[2,21,22],"0:0.........ADC..dBBCDADDBBCDCCDa":[3,17,22],"0:1.....DCDAAAACddBBADADDBBCDCCDa":[4,12,17],"0:1........AA...DD...DA..DBC..CDa":[1,22,23],"0:1........AA...DD.C.DA.DCBC.CCDa":[2,21,22],"0:1........AADC.DDBBCDADDBBCDCCDa":[3,17,22],"0:1.....DC.AAAACDDBBADADDBBCDCCDa":[4,12,17],"0:1........AADC.DDAACDADDABCDCCDa":[3,17,22],"0:0.........A...DD...DA..DBC..CDa":[1,22,23],"0:0........A....DD...DA..DBC..CDa":[1,22,23],"0:0........A....DA...DA..DBC..CDa":[1,22,23],"0:0........A....DA...DD..DBC..CDa":[1,22,23],"0:0........A....DA...DD..DBA..CDa":[1,22,23],"0:0........A....DA...DD..DBA..CDC":[1,22,23],"0:0.........A...DD.C.DA.DCBC.CCDa":[2,21,22],"0:0........A....DD.C.DA.DCBC.CCDa":[2,21,22],"0:0........A....DA.C.DA.DCBC.CCDa":[2,21,22],"0:0........A....DA.C.DD.DCBC.CCDa":[2,21,22],"0:0........A....DA.C.DD.DCBA.CCDa":[2,21,22],"0:0........A....DA.C.DD.DCBA.CCDC":[2,21,22],"0:0.........ADC.DDBBCDADDBBCDCCDa":[3,17,22],"0:0........A.DC.DDBBCDADDBBCDCCDa":[3,17,22],"0:0........A.DC.DABBCDADDBBCDCCDa":[3,17,22],"0:0........A.DC.DABBCDDDDBBCDCCDa":[3,17,22],"0:0........A.DC.DABBCDDDDBBADCCDa":[3,17,22],"0:0........A.DC.DABBCDDDDBBADCCDC":[3,17,22],"0:0.........ADC.DDAACDADDABCDCCDa":[3,17,22],"0:0........A.DC.DDAACDADDABCDCCDa":[3,17,22],"0:0........A.DC.DAAACDADDABCDCCDa":[3,17,22],"0:0........A.DC.DAAACDDDDABCDCCDa":[3,17,22],"0:0........A.DC.DAAACDDDDABADCCDa":[3,17,22],"0:0........A.DC.DAAACDDDDABADCCDC":[3,17,22],"0:0.....DCD.AAACddBBADADDBBCDCCDa":[4,12,17],"0:0.....DCDA.AACddBBADADDBBCDCCDa":[4,12,17]},{"0:1..........A...DB..ACA..CCB..CB":[1,18,19],"0:1..........A....B..A.A..C.B..BD":[1,29],"0:0..............DB..ACA..CCB..CB":[1,18,19],"0:0..........A....B..ACA..CCB..CB":[1,18,19],"0:0..............DA..ACA..CCB..CB":[1,18,19],"0:0..............DA..ACB..CCB..CB":[1,18,19],"0:0..............DA..ACB..CCA..CB":[1,18,19],"0:1..........A...DB.BACA.BCCB.CBB":[2,27,28],"0:0..............DB.BACA.BCCB.CBB":[2,27,28],"0:0..........A....B.BACA.BCCB.CBB":[2,27,28],"0:0..............DA.BACA.BCCB.CBB":[2,27,28],"0:0..............DA.BACB.BCCB.CBB":[2,27,28],"0:0..............DA.BACB.BCCA.CBB":[2,27,28],"0:1..........AABADCBBCCACCBCBCAAB":[3,15,16],"0:1..........AA.ADCB.CCAC.CCBCAAB":[2,15,16],"0:0...........A.ADCB.CCAC.CCBCAAB":[2,15,16],"0:0..........AA.A.CB.CCAC.CCBCAAB":[2,15,16],"0:0..........AA.A.CB.D.AC.C.BCAA.":[1,15,16],"0:0..........AA.A.CB.CDAC.CCBCAAC":[2,18,19],"0:0...........ABADCBBCCACCBCBCAAB":[3,15,16],"0:0..........AABA.CBBCCACCBCBCAAB":[3,15,16],"0:0..........A....B.BA.A.BD.B.CB.":[1,27,28],"0:0..........AABA.CBBD.ACCB.BCAA.":[2,15,16],"0:0..........AABA.CBBCDACCBCBCAAC":[3,18,19]},{"0:0..............CB..ADC.CADC.BCA":[1,28,29],"0:1.............ACB..ADC.CDDC.BCA":[2,23],"0:0..............CB..ADC.CADC.BDA":[1,28,29],"0:1...........D.ACcDCADBCCDDCDBCA":[2,23,28],"0:0..............CC..ADB.CADC.BCA":[1,28,29],"0:1.............ACC..ADB.CDDC.BCA":[2,23],"0:0..............CC..ADB.CADC.BDA":[1,28,29],"0:0..............C...ADc.CADB.BCA":[1,28,29],"0:1.............AC...ADc.CDDB.BCA":[2,23],"0:0..............C...ADc.CADB.BDA":[1,28,29],"0:1..............C...ADc..ADB..DA":[1,28,29],"0:1.............ACc.CADB.CDDCCBCA":[2,22,27],"0:0..............C...ADc..ADB.CDA":[1,28,29],"0:1..............Cc..ADB.CADC.BDA":[1,28,29],"0:0...............c..ADB.CADC.BDA":[1,28,29],"0:0..............C...ADB.CADC.BDA":[1,28,29],"0:0...............c..ACB.CADC.BDA":[1,28,29],"0:0..............C...ADc.CADC.BDA":[1,28,29],"0:0..............Cc..ADB..ADC.BDA":[1,28,29],"0:0..............Cc..ADB..ADC.CDA":[1,28,29],"0:0...........D.A.cDCADBCCDDCDBCA":[2,23,28],"0:0...........D.AC.DCADBCCDDCDBCA":[2,23,28],"0:0...........D.ACcD.ADBCCDDCDBCA":[2,23,28],"0:0...........D.A.cDCACBCCDDCDBCA":[2,23,28],"0:0...........D..CcDCADBCCADCDBCA":[2,15,20],"0:0...........D..CcDC.DBCC.DCDB.C":[1,15,20],"0:0...........D.ACcD.ADBCCDDCDCCA":[2,21,26],"0:0...........D..CcDCADBCCADCDBDA":[2,15,20],"0:0...........D...cDC..BCC..CDB.C":[1,15,20],"0:1..........cDDACDdCADBCCDDCDBCA":[3,12,17],"0:1...............c...CD.C.DBDB.C":[1,26],"0:1...............c..ACD.CADBDBCA":[2,28,29],"0:0...............c..ACD.CADB.BCA":[1,28,29],"0:1.............ACc.DADD.CDDBDBCA":[3,17,22],"0:0.............ACc.DADD.CDDB.BCA":[2,17,22],"0:1...............c....D....BD..C":[1,26],"0:1..............Cc..ADD..ADBD.DA":[2,28,29],"0:0..............Cc..ADD..ADB..DA":[1,28,29],"0:1..........c.DACD.CADBDCDDCCBCA":[2,27],"0:0..........c.DACD.CADB.CDDCCBCA":[2,22,27],"0:0..............Cc..ADD.DADB.CDA":[1,28,29],"0:0..........c...CD..ADB..ADC..BA":[1,28,29],"0:0..........c..ACD..ADB..DDCDDBA":[2,23,28],"0:1..........cD.ACDd.ADBC.DDCDDBA":[3,21],"0:0...........DDACDdCADBCCDDCDBCA":[3,12,17],"0:0..........cDDA.DdCADBCCDDCDBCA":[3,12,17],"0:0..............C...ADc..ADB..DA":[1,28,29],"0:0.............ACc..ADB.CDDCCBCA":[2,22,27],"0:0..........cDDA.DdCACBCCDDCDBCA":[3,12,17],"0:0..........c.DACD.CADB.CDDCDBCA":[3,27,28],"0:0..........cDD.CDdCADBCCADCDBCA":[3,12,17],"0:0..........cDD.CDdC.DBCC.DCDB.C":[2,12,17],"0:0..........c....D..ACB..ADC.BCA":[1,28,29],"0:0..........c.D..DDCACBCDADCCBCA":[2,16,17],"0:0..........c.D..DDC.CBCD.DCCB.C":[1,16,17],"0:0..........c.DACDDCADBdCDDCCBCA":[3,21,22],"0:0..............CcD.ADBD.ADDCCDA":[2,25,26],"0:0...............cD...BD...DCC.C":[1,25,26],"0:0..........cDD.CDdCADBCCADCDBDA":[3,12,17],"0:0..........cDD..DdC..BCC..CDB.C":[2,12,17]},{"0:1................D.CD.C.AC.A.AC":[1,18,19],"0:0..................CD.C.AC.A.AC":[1,18,19],"0:0..................CD.D.AC.A.AC":[1,18,19],"0:0..................CD.D.AC.C.AC":[1,18,19],"0:1................DCDD.CDAC.ADAC":[2,17,18],"0:0.................CDD.CDAC.ADAC":[2,17,18],"0:0.................CDD.DDAC.ADAC":[2,17,18],"0:0.................CDD.DDAC.CDAC":[2,17,18],"0:1..........ADCDDBCDACAADACA2BDA":[3,10,15],"0:1..........AD.CDBC.ACAA.ACA2BDA":[2,10,15],"0:1..........AD.D.BC.A.AA.A.A2BDA":[1,10,15],"0:1..........AD...BC...AA...A2BDD":[1,10,15],"0:0..........A..D.BC.A.AA.A.A2BDA":[1,10,15],"0:0..........AD...BC.A.AA.A.A2BDA":[1,10,15],"0:0..........A..D.BD.A.AA.A.A2BDA":[1,10,15],"0:0..........AD...BC.D.AA.A.A2BDA":[1,10,15],"0:0..........A..D.BD.A.AC.A.A2BDA":[1,10,15],"0:0..........AD...BC.D.AA.A.A2BAA":[1,10,15],"0:0..........AD.D.BC.A.AA.A.A2BD.":[1,10,15],"0:1..........AD..DBC..CAA..CA2BCD":[1,10,15],"0:0..........A...DBC..CAA..CA2BCD":[1,10,15],"0:0..........AD...BC..CAA..CA2BCD":[1,10,15],"0:0..........A...DBD..CAA..CA2BCD":[1,10,15],"0:0..........AD...BC..DAA..CA2BCD":[1,10,15],"0:0..........A...DBD..CAC..CA2BCD":[1,10,15],"0:0..........AD..DBC..CAA..CA2B.D":[1,10,15],"0:0..........AD...BC..DAA..CA2BCC":[1,10,15],"0:0..........A..CDBC.ACAA.ACA2BDA":[2,10,15],"0:0..........AD..DBC.ACAA.ACA2BDA":[2,28,29],"0:0..........AD.C.BC.ACAA.ACA2BDA":[2,28,29],"0:0..........A..CDBD.ACAA.ACA2BDA":[2,10,15],"0:0..........AD.C.BC.ADAA.ACA2BDA":[2,28,29],"0:0..........A..CDBD.ACAC.ACA2BDA":[2,10,15],"0:1................C..C.A..CB2..D":[1,25],"0:1................C.AC.A.ACB2.DA":[2,28,29],"0:0................C.AC.A.AC.2.DA":[1,28,29],"0:1..........A....BC.ACAA.ACA2.DA":[2,28,29],"0:1..........A....BC..CAA..CA2..D":[1,15],"0:0...............AC..CBA..CA2..D":[1,20,21],"0:0................C.AC.B.AC.2.DA":[1,28,29],"0:0...............AC.ACBA.ACA2.DA":[2,20,21],"0:1...........D..D.C..C.A..CB2CDB":[1,26],"0:1...........D.DD.C.AC.A.ACB2CBA":[2,28,29],"0:1..........AD.DDBC.ACAA.ACA2CBA":[3,10,15],"0:1..........AD..DBC..CAA..CA2CDB":[2,10,15],"0:1................DC.D.CD.C.AD.C":[1,16,17],"0:0................DC...CD.C.AD.C":[1,16,17],"0:0................DC...CD.D.AD.C":[1,16,17],"0:1..........ADC.DBCD.CAAD.CA2BDD":[2,10,15],"0:1..........AC..DBC..CAA..CA2BDD":[1,10,15],"0:0..........A...DBC..CAA..CA2BDD":[1,10,15],"0:0..........AC...BC..CAA..CA2BDD":[1,10,15],"0:0..........AC...BC..DAA..CA2BDD":[1,10,15],"0:0..........A...DBC..CAC..CA2BDD":[1,10,15],"0:0..........AC..DBC..CAA..CA2B.D":[1,10,15],"0:0..........AC...BC..DAA..CA2BDC":[1,10,15],"0:1...........D..D.C..C.A..CB2CBD":[1,27,28],"0:1..........AD..DBC..CAA..CA2CBD":[2,10,15],"0:0..........ADC..BCD.CAAD.CA2BDD":[2,10,15],"0:0..........ADC..BCD.DAAD.CA2BDD":[2,10,15],"0:0................DC.D.CD.C.AD.C":[1,16,17],"0:0..........ADC.DBCD.CAAD.CA2B.D":[2,10,15],"0:0..........ADC..BCD.DAAD.CA2BDC":[2,10,15],"0:0..........A.CDDBCDACAADACA2BDA":[3,10,15],"0:0..........AC..DBC.ACAA.ACA2BDA":[2,28,29],"0:0..........ADC.DBCDACAADACA2BDA":[3,11,12],"0:0..........AC.D.BC.ACAA.ACA2BDA":[2,28,29],"0:0..........ADCD.BCDACAADACA2BDA":[3,11,12],"0:0...........DCDD.CDAC.ADAC.2BDA":[2,11,12],"0:0..........A.CDDBDDACAADACA2BDA":[3,10,15],"0:0..........AC.D.BC.ADAA.ACA2BDA":[2,28,29],"0:0..........ADCD.BCDADAADACA2BDA":[3,11,12],"0:0...........DCDDACDACBADACA2BDA":[3,11,12],"0:0...........DCDD.CDAC.BDAC.2BDA":[2,11,12],"0:0..........A.CDDBDDACACDACA2BDA":[3,10,15]},{"0:1......B....1.A..C.B..ABB.ABAA.":[1,21,26],"0:1......B...D1.A.AC.B.DABB.DBAA.":[2,10,15],"0:1..........D....AB...D1.A.DC.B.":[1,15],"0:0......B....1.A..C.B..ABB..BAA.":[1,21,26],"0:1.....DB...A1.A.CACB.DcBB.DBAA.":[3,16,21],"0:0......B...D1.A.CACB.DcBB.DBAA.":[2,16,21],"0:0...........B....C.B..ABB..BAA.":[1,21,26],"0:0..........DB...CACB.DcBB.DBAA.":[2,16,21],"0:1.....DB.A.A1CBCCABBCDcADDDBDAC":[4,22,27],"0:0......B.A.D1CBCCABBCDcADDDBDAC":[3,22,27],"0:1.....DBCACA1BBCCADBDDcAdDDBDAC":[4,22,27],"0:0...........1.A..C.B..ABB.ABAA.":[1,21,26],"0:0...........B....C.B..ABB.ABAA.":[1,21,26],"0:0......B....1....C.B..ABB.ABAA.":[1,21,26],"0:0...........B.A..1.B..ABB.ABAA.":[1,21,26],"0:0......B....1....C.A..ABB.ABAA.":[1,21,26],"0:0......B....1.A..C.B..A.B.ABAA.":[1,21,26],"0:0......B....1....C.A..ABB.ABAB.":[1,21,26],"0:1................B....1.A.AC.B.":[1,25],"0:0..........D1.A.AC.B.DABB.DBAA.":[2,10,15],"0:0......B...D1...AC.B.DABB.DBAA.":[2,10,15],"0:0..........DB.A.A1.B.DABB.DBAA.":[2,10,15],"0:0......B...D1...AC.A.DABB.DBAA.":[2,10,15],"0:0......B...D1.A.AC.B.DA.B.DBAA.":[2,10,15],"0:0......B...D1...AC.A.DABB.DBAB.":[2,10,15],"0:0..........DB...A1...DC.A.DAAB.":[1,10,15],"0:0..........D....CB...D1.A.DcCB.":[1,10,15],"0:1.....D....A....CB...D1.A.DcCB.":[2,10],"0:1.....D....AB...C1.A.DACB.DcAA.":[3,21,26],"0:0...........B....1.A..ACB.CcAA.":[1,21,26],"0:0..........DB...C1.A.DACB.DcAA.":[2,10,15],"0:0.....D....A1.A.CACB.DcBB.DBAA.":[3,16,21],"0:0......B....1.A..ACB..cBB.CBAA.":[2,21,26],"0:0................B....ACB.CcAA.":[1,21,26],"0:0...........B....ACB..cBB.CBAA.":[2,21,26],"0:0..........D....CB...DACB.DcAA.":[2,10,15],"0:0..........D....C....DB...DcCB.":[1,10,15],"0:0.....DB...A1...CACB.DcBB.DBAA.":[3,16,21],"0:0...........B.A..C.B..1BB.ABAA.":[1,21,26],"0:0..........DB.A.AC.B.D1BB.DBAA.":[2,10,15],"0:0.....D....AB.A.C1CB.DcBB.DBAA.":[3,16,21],"0:0.....DB...A1...CACA.DcBB.DBAA.":[3,16,21],"0:0.....DB...A1...CACA.DcBB.DBAB.":[3,16,21],"0:0.....D.CACA1BBCCADBDDcAdDDBDAC":[4,22,27],"0:0.....DBC.CA1BBCCADBDDcAdDDBDAC":[4,22,27],"0:0......BCAC.1BBC.ADBD.cAdDCBDAC":[3,22,27],"0:0......BCACD1BBCCADBDDcAdDDBDAC":[3,22,27],"0:0.....DBC.CA1BACCADBDDcAdDDBDAC":[4,22,27]},{"0:1................CABB.BACB.CBBA":[1,28,29],"0:0.................ABB.BACB.CBBA":[1,28,29],"0:0................C.BB.BACB.CBBA":[1,28,29],"0:0................CA.B.BACB.CBBA":[1,28,29],"0:0.................ABB.CACB.CBBA":[1,28,29],"0:0................CA.B.BABB.CBBA":[1,28,29],"0:0................C.BB.BACB.CABA":[1,28,29],"0:1...............ACABBBAACBACBBA":[2,20,21],"0:1...............ACAB.BAAC.ACBA.":[1,20,21],"0:0................CAB.BAAC.ACBA.":[1,27,28],"0:0...............A.AB.BAAC.ACBA.":[1,20,21],"0:0...............AC.B.BAAC.ACBA.":[1,20,21],"0:0...............ACA..BAAC.ACBA.":[1,20,21],"0:0...............A.AB.BCAC.ACBA.":[1,27,28],"0:0...............ACA..BAAB.ACBA.":[1,20,21],"0:0...............A.AB.BCAC.AABA.":[1,22,27],"0:0...............AC.B.BAAC.ACAA.":[1,20,21],"0:0...............ACA..BAAB.ACBC.":[1,20,21],"0:0................CABBBAACBACBBA":[2,28,29],"0:0...............A.ABBBAACBACBBA":[2,20,21],"0:0...............AC.BBBAACBACBBA":[2,20,21],"0:0...............ACA.BBAACBACBBA":[2,20,21],"0:0...............A.ABBBCACBACBBA":[2,28,29],"0:0...............ACA.BBAABBACBBA":[2,20,21],"0:0...............A..BBBC.CBAB.BA":[1,28,29],"0:0...............A.ABBBCACBAABBA":[2,26,27],"0:0...............AC.BBBAACBACABA":[2,20,21]},{"1:1................D.C..B.C.BB.A.":[1,25],"1:1................D.CB.B.CBBB.BA":[2,28,29],"1:0................D.CB.B.CB.B.BA":[1,28,29],"1:1...........DCCB.BACB.ADAABBCBA":[3,17,22],"1:0...........DCCB.BACB.ADAA.BCBA":[2,17,22],"1:1..........BDCCBBAACBAADAAABCBA":[3,17,22],"1:1................D.CB.A.CB.A.BA":[1,28,29],"1:0..................CB.A.CB.A.BA":[1,28,29],"1:0................D..B.A.CB.A.BA":[1,28,29],"1:0..................CB.D.CB.A.BA":[1,28,29],"1:1...............BD.CBBA.CBAB.BA":[2,25,26],"1:1...............BD.C.BA.C.AB.A.":[1,25,26],"1:0...............B..C.BA.C.AB.A.":[1,25,26],"1:0...............BD...BA.C.AB.A.":[1,25,26],"1:0...............B..C.BD.C.AB.A.":[1,25,26],"1:0...............BD...BA.C.AB.C.":[1,25,26],"1:0...............B..CBBA.CBAB.BA":[2,25,26],"1:0...............BD..BBA.CBAB.BA":[2,25,26],"1:0...............B..CBBD.CBAB.BA":[2,25,26],"1:0...........DCCBBAACBAADAAABCBA":[3,15,16],"1:0..........B.CCBBAACBAADAAABCBA":[3,17,22],"1:0................D.CB.A.CB.A.BA":[1,28,29],"1:0...............BD.CBBA.CBAB.BA":[2,25,26],"1:0...............BD.C.BA.C.AB.A.":[1,25,26],"1:0..........BD.CBBAACBAADAAABCBA":[3,17,22],"1:0..........BDC.BBAACBAADAAABCBA":[3,17,22],"1:0..........B.CCBBDACBAADAAABCBA":[3,17,22],"1:0...........DCCBBAACBBADAAABCBA":[3,17,22],"1:0..........BDCC.BAACBAADABABCBA":[3,17,22],"1:0..........BDCC.BAAC.AADA.ABCA.":[2,17,22]},{"0:1..........B...ACA..BBA..CAD..A":[1,25,26],"0:0..............ACA..BBA..CAD..A":[1,25,26],"0:0..........B....CA..BBA..CAD..A":[1,25,26],"0:0..............ABA..BBA..CAD..A":[1,25,26],"0:0..........B....CA..ABA..CAD..A":[1,25,26],"0:0..............ABA..BCA..CAD..A":[1,25,26],"0:0..........B....CA..ABA..BAD..A":[1,25,26],"0:0..........B....CA..ABA..BAD..C":[1,25,26],"0:1..........BA..ACA..BBD..CACCAC":[2,28,29],"0:0...........A..ACA..BBD..CACCAC":[2,28,29],"0:0..........BA...CA..BBD..CACCAC":[2,28,29],"0:0...........A..ABA..BBD..CACCAC":[2,28,29],"0:0..........BA...CA..ABD..CACCAC":[2,28,29],"0:0...........A..ABA..BCD..CACCAC":[2,28,29],"0:0..........BA...CA..ABD..BACCAC":[2,28,29],"0:1..........BACDACACDBBDDCCACcAC":[3,22,23],"0:1..........B....C...AB...BD.D.C":[1,27],"0:1..........B....CA..ABA..BADD.C":[2,25,26],"0:1..........B.C..CAC.ABAD.BADC.C":[2,25,26],"0:1..........B.C..C.C.AB.D.BD.C.C":[1,22],"0:0..........B...AC.CDBB.CDCD.DCA":[1,27,28],"0:1..........B.C.AC.CDBB.DDCD.CCA":[2,27],"0:1..........B.C.ACACDBBADDCADCCA":[3,25,26],"0:0..........B...ACACDBBACDCADDCA":[2,25,26],"0:0..........B...ACA..BBA..CAD..A":[1,25,26],"0:0...........ACDACACDBBDDCCACcAC":[3,22,23],"0:0..........BA..ACA..BBD..CACCAC":[2,28,29],"0:0..........BA.DACACDBBDDCCACcAC":[3,22,23],"0:0..........BACD.CACDBBDDCCACcAC":[3,22,23],"0:0...........ACDABACDBBDDCCACcAC":[3,22,23],"0:0..........BACD.CACDABDDCCACcAC":[3,22,23],"0:0...........ACDABACDBCDDCCACcAC":[3,22,23],"0:0..........BACD.CACDABDDCBACcAC":[3,22,23]},{"1:1...................A..D.D.DADD":[1,22,27],"1:0......................D.D.DADD":[1,22,27],"1:0......................D.A.DADD":[1,22,27],"1:1........A....CA..DCD..AAC.DADD":[2,23,24],"1:0........A....C...DCD..AAC.DADD":[2,23,24],"1:0........A....C...DCA..AAC.DADD":[2,23,24],"1:0..............A....D..DAA.DADD":[1,22,27],"1:0........A....CA...CD..DAC.DADD":[2,23,24],"1:1........AAADDCDD2BcBAABACABADD":[3,21,22],"1:0...................A..D.D.DADD":[1,22,27],"1:0.........AADD.DD2B.BAABAAABADD":[2,21,22],"1:1.........AADD.DD2BABAABCAABADD":[3,23],"1:0........A.ADDCDD2BcBAABACABADD":[3,21,22],"1:0........A.ADDCAD2BcBAABACABADD":[3,21,22],"1:0........A....CA..DCD..AAC.DADD":[2,23,24],"1:0........AA.DDCD.2BcB.ABAC.BADD":[3,21,22],"1:0........A.ADDCAD2BcDAABACABADD":[3,21,22],"1:1.....ADDAAD2BCDAABcBACAACCBCDD":[4,21,26],"1:0...........D....A..D.C..BCBCCD":[1,21,26],"1:1...........D....A..D.C.CBCBCDD":[2,28],"1:1.....AD...D2D.AAAB.DACBCBCBCDD":[3,11,12],"1:0.....AD...D2D.AAAB.DACB.BCBCCD":[2,11,12],"1:1.....ADD.AD2B.DAABABACACACBCDD":[3,28],"1:0......DD.AA2B.DDABABACACAABCDD":[3,22,27],"1:0.....ADDA.D2BCDAABcBACAACCBCDD":[4,21,26],"1:0......DDAA.2BCD.ABcB.CAACCBCDD":[4,21,26],"1:0.....ADDA.D2BCAAABcBACAACCBCDD":[4,21,26],"1:0.....ADDA.D2BCAAABcDACAACCBCDD":[4,21,26],"1:0......DDAAA2BCDDABcBACAACABCDD":[4,23,24]},{"0:1...................B....AB...C":[1,25],"0:1...............AAGCBCCACABBCAC":[2,17,22],"0:1...............A....C....BA..B":[1,29],"0:1...............AA...CC...BBGCB":[2,21,26],"0:0...............AA...CC...BBGC.":[1,21,26],"0:1...............AAG.BCCA.ABBA.C":[2,17,22],"0:1...................B....AB...A":[1,25],"0:1...............AAG.BCCA.ABBC.A":[2,17,22],"0:0...............AAGC.CCACABBCAC":[2,23,28],"0:0..................CB.AGCAABAAC":[1,21,26],"0:0................AGCBACACACBCAC":[2,21,26]},{"0:1...............B....B....C..B.":[1,28],"0:1..........B.AB.B.CA.C.EA.CBC2C":[2,17,18],"0:0..........B.A..B.CA.C.EA.CBC2C":[1,17,18],"0:1..........B.ABCB.CABC.EBACBC2B":[3,23,24],"0:0..........B.A.CB.CABC.EBACBC2B":[2,23,24],"0:1..........ABABCBACABCAEBACBC2B":[3,11,12],"0:1...............A....B....C...C":[1,29],"0:1..........A....B.CACC.EBACBC2B":[2,18,23],"0:0..........A....B.CA.C.EBACBC2B":[1,18,23],"0:1..........A.BBCB.CABC.EBACBC2B":[2,18,23],"0:1...............A.BBCB.CABC.EBA":[2,23,28],"0:0...............A.BB.B.CABC.EBA":[1,23,28],"0:0..........A.BB.B.CABC.EBACBC2B":[1,18,23],"0:1...............ABABCBACABCAEBA":[3,16,17],"0:1...................CA..CBCAEBA":[1,25],"0:1...............A...CBBCBBCAEBA":[2,22,23],"0:0...............ABAB.BACABCAEBA":[2,16,17],"0:0..........ABA.CBACABCAEBACBC2B":[3,10,11],"0:0..........ABAB.BACABCAEBACBC2B":[2,11,12]},{"0:0.....BB...BA..AADADEAABHBBACBC":[1,11,16],"0:0.....BB...BAADAADBHEABABbBACBC":[2,21,22],"0:0.....BBADABCACCADBHEABABbBACBC":[3,11,12],"0:0..........BB...BC.D.ADAE.BACHA":[1,21,26],"0:0..........BB..ABC.DCADACEBACHC":[2,23,24],"0:0.....BB..ABCADCADACEAABHBBACBC":[3,23,28]},{"0:1..............H....A....A....D":[1,14],"0:1.........H....ABEE.ACDBDDDBDBB":[2,21,26],"0:0...............BEE.ACDBDDDBDBB":[1,21,26],"0:1.........HBEE.ACDB.AABADDDADBB":[3,21,26],"0:0..........BEE..CDB.AABADDDADBB":[2,21,26],"0:1.....BEECHCDBDAABACAABA3dDADBB":[4,8,13],"0:1........CHBEEDACDBCAABA3dDBDBB":[3,8,13]},{"0:1...................C.CBCA.AACE":[1,28,29],"0:1...............C...CCCBCAACACE":[2,25,26],"0:1...............CCAACCABCAACACE":[2,18,19],"0:1...............CCA..CAB..ACA..":[1,20,21],"0:0................CA..CAB..ACA..":[1,20,21],"0:0...............C.A..CAB..ACA..":[1,21,22],"0:0...............CC...CAB..ACA..":[1,20,21],"0:0...............C.A..CCB..ACA..":[1,25,26],"0:0...............CC...CAA..ACA..":[1,20,21],"0:0................CA..CAB..CCA..":[1,20,21],"0:0...............CC...CAA..ACB..":[1,20,21],"0:1...............C....A.BCCA.ACE":[1,29],"0:1...............CC...CABCCACACE":[2,20,21],"0:1................C....ABCC.AACE":[1,28,29],"0:1...............C.AACA.BCAA.ACE":[1,18,19],"0:0.................AACA.BCAA.ACE":[1,18,19],"0:0...............C..ACA.BCAA.ACE":[1,18,19],"0:0.................AACC.BCAA.ACE":[1,18,19],"0:0...............C..ACA.ACAA.ACE":[1,18,19],"0:0...............C..ACA.ACAA.BCE":[1,18,19],"0:1...............CC.ACCB.CAAC.CE":[1,18,19],"0:1...............C..ACB..CAA..CE":[1,18,19],"0:1................C.AC.B.CA.A.CE":[1,18,19],"0:0................C.ACCB.CAAC.CE":[1,18,19],"0:0...............C..ACCB.CAAC.CE":[1,18,19],"0:0...............C..ACCC.CAAC.CE":[1,18,19],"0:0................C.ACCB.CACC.CE":[1,18,19],"0:0...............C..ACCC.CAAB.CE":[1,18,19],"0:1..................AC...AACCBCE":[1,27,28],"0:1..................ACCCACACCBCE":[2,22,23],"0:1.................CAC..BCA..ACE":[1,17,18],"0:1................CAAC.ABCA.AACE":[1,18,19],"0:0.................AAC.ABCA.AACE":[1,18,19],"0:0................C.AC.ABCA.AACE":[1,18,19],"0:0................CAA..ABCA.AACE":[1,28,29],"0:0.................AAC.CBCA.AACE":[1,18,19],"0:0................C.AC.AACA.AACE":[1,18,19],"0:0................CAA..ABCC.AACE":[1,28,29],"0:0................C.AC.AACA.ABCE":[1,18,19],"0:0................CAACCABCAACACE":[2,18,19],"0:0...............C.AACCABCAACACE":[2,18,19],"0:0...............CC.ACCABCAACACE":[2,18,19],"0:0...............CCAA.CABCAACACE":[2,25,26],"0:0...............C.AACCCBCAACACE":[2,18,19],"0:0...............CC.ACCAACAACACE":[2,18,19],"0:0...............CCAA.CABCCACACE":[2,25,26],"0:0................CAACCABCACCACE":[2,18,19],"0:0.................AACA.BCAC.ACE":[1,18,19],"0:0...............CC.ACCAACAACBCE":[2,18,19]},{"0:1..........D....B....C....ABC.4":[1,29],"0:1..........D.FC.B.BD.C.DB.ABCD4":[2,22,23],"0:1..........D.FCAB.BADC.DBAABCD4":[3,18,19],"0:1..........DBFCACBBADCCDBAACCD4":[3,18,19],"0:1..........DBFC.CBBD.CCDB.ACCD4":[2,20,25],"0:1....................D..C.CBFD.":[1,27],"0:1..........D....CBFC.CCDD.ACCD4":[2,20,25],"0:0..........D....CBF..CCDC.ACCD4":[1,22,27],"0:1...............D....C....AC..4":[1,29],"0:1..........D....C....CC...ACC.4":[2,20,25],"0:1.....................C...DAC.4":[1,29],"0:1...........BFC..BBD..CDB.DACD4":[2,22,23],"0:0................B.C..BFD..CBB.":[1,23,28],"0:0..........DBF..CBBC.CCDB.ACCD4":[2,18,23],"0:0...............DB.C.CBFD.CCBB.":[1,23,28],"0:1...................A.BFCD.CCAA":[1,22],"0:1..............A.BFCD.CDAADACD4":[2,22,27],"0:1..........D...ACBFCDCCDAAACCD4":[3,25,26],"0:1...........BFCA.BBAD.CDBADACD4":[2,27],"0:1................BFCA.BBAD.CCBA":[2,23,28],"0:0................B.CA.BFAD.CCBA":[1,23,28],"0:0................B.CA.BFAD.CBBA":[1,23,28],"0:0...........B.CA.BFAD.CDBADACD4":[2,22,27],"0:0..........DB.CACBFADCCDBAACCD4":[3,25,26],"0:0...............DB.CACBFADCCBBA":[2,23,24]},{"0:0...........C....DCH..HDB.DBBA.":[1,18,23],"0:0...........CCH..DDB..HCA.DBBCC":[1,25,26],"0:0..........DCCH.DADB.AHCA.ABBCC":[2,15,16],"0:0............CH...DB...CA..CBCC":[1,22,27],"0:0..........DC...DACH.AHDB.ABBA.":[2,15,16],"0:0..........DCCHADADBCAHCAAABBCA":[3,14,19],"0:0...........CCHA.DDBC.HCAADBBCA":[2,14,19],"0:0............CHA..DBC..CAA.CBCA":[2,14,19]},{"0:0...............D..ADDGCDCBABCA":[1,23,28],"0:1..............DD..ACDGCDDBABCA":[2,24],"0:0...............D..ADDGCDCBABCD":[1,23,24],"0:1..........D...DDGAACAACDDBABCA":[3,17,22],"0:0..........D....DGAADAACDCBABCA":[2,17,22],"0:0..........D....DGAADAACDCBABCD":[2,17,22],"0:0..........D....DGAA.AACC.BABC.":[1,17,22],"0:1..........DBBDBDGAACAACDDBABCA":[3,17,22],"0:1..............B...DC...AD...DA":[1,23,24],"0:0..................DC...AD...DA":[1,23,24],"0:0..................DB...AD...DA":[1,23,24],"0:1.............DBDBBACDGCDDBABCA":[2,23,28],"0:0.............D.DBBACDGCDDBABCA":[2,23,28],"0:0..............B...DC...AD...DA":[1,23,24],"0:0.............DB.BBACDGCDDBABCA":[2,23,28],"0:0.............DBD.BACDGCDDBABCA":[2,23,28],"0:0.............DBDB.ACDGCDDBABCA":[2,23,28],"0:0.............D.DBBABDGCDDBABCA":[2,23,28],"0:0...............D..DADGCDCBABCA":[1,23,28],"0:0.............D.DBBABDGCDCBABCA":[1,23,28],"0:0.............DB.BBACDGCDDDABCA":[2,23,28],"0:0.............DBD.BACDBCDDBGBCA":[2,21,26],"0:0...............D..DADGCDCBABCD":[1,23,28],"0:0.............D.DBBABDGCDCBABCD":[1,23,28],"0:0..................DB...AD...CD":[1,18,19],"0:0...........BBDBDGAACAACDDBABCA":[3,17,22],"0:0..........D.BDBDGAACAACDDBABCA":[3,17,22],"0:0..........DB.DBDGAACAACDDBABCA":[3,17,22],"0:0..........DBBD.DGAACAACDDBABCA":[3,17,22],"0:0..........DBBD.DGAABAACDDBABCA":[3,17,22],"0:0..........DBBD.DGAABAACDCBABCA":[2,17,22],"0:0..........DBBD.DGAABAACDCBABCD":[2,17,22]},{"1:1..........A....A....C..A.CA1CB":[1,28],"1:1..........A....A....C.1ACCACcB":[2,24,29],"1:1..........AA...BA...CB1ACCBCcB":[3,15,16],"1:1..........AA...BA...CB.A.CB1CB":[2,15,16],"1:0..........AA...BA...CB...CB1AB":[1,15,16],"1:1..........AADGCBACDDCB1ACCBCcB":[3,15,16],"1:1..........A.DGCA.CDDC.1ACCACcB":[2,25,26],"1:1..........A....A..G.C.CACCA1CB":[1,18,23],"1:1..........A..G.A.DDCC.CADCA1CB":[2,19,24],"1:0...............A....A.DGCC.CDD":[1,22,27],"1:1..........A....A..GCC.CACA.1CB":[1,18,23],"1:1..................GC..CACC.1CB":[1,18,23],"1:1..........A....A....C....A.1.B":[1,27],"1:1..........A....A....C..GCA.1AB":[1,23],"1:0...............A..GCC.CACA.1CB":[1,18,23],"1:0..........A....A..G.C.CACA.1CB":[1,18,23],"1:0..................GC..CAC..1CB":[1,18,23],"1:0...............A..GCA.CACC.1CB":[1,18,23],"1:0...............A....A..GCC.CAC":[1,23,28],"1:0..........A....A..G.C.CACA.1CC":[1,18,23],"1:0............DGCA.CDDC.1ACCACcB":[2,25,26],"1:0..........A.DG.A.CDDC.1ACCACcB":[2,25,26],"1:0............DGCA.CDDA.1ACCACcB":[2,25,26],"1:0...............A.D.CA.CGDC.CDC":[1,19,24],"1:0..........A.D.CA.CGDC.1DCCACAB":[2,22,27],"1:1...............A....B....B...B":[1,29],"1:1...............A....B....CBCCB":[2,25,26],"1:0...............A....B....CBCC.":[1,25,26],"1:1...............A.DGCB.CDDCBCcB":[2,25,26],"1:1...............A....B....B..GB":[1,28],"1:1...............A....B..GCB.CCB":[1,23],"1:0...............A....B...CB.CGB":[1,24,29],"1:1..........AA.G.BADDCCBCADCB1CB":[3,15,16],"1:1..........AA...BA.G.CBCACCB1CB":[2,15,16],"1:0..........AA...BADGCCBCDDCB1AB":[2,15,16],"1:1..........A....BA...CA...BB1.B":[1,26,27],"1:0...............BA...CA...BB1.B":[1,26,27],"1:0...............AA...CA...BB1.B":[1,26,27],"1:0...............AA...BA...BB1.B":[1,26,27],"1:0...............AA...BA...CB1.B":[1,26,27],"1:0..........A....BA...CA...BB1..":[1,26,27],"1:1..........A....BA.GCCACACBB1CB":[2,22,23],"1:1...............A....B....C..GC":[1,28],"1:1..........A....BA...CA.GCBB1AB":[2,26,27],"1:0..........A....BA...CA..CBB1GB":[1,26,27],"1:1...............A....B..GCC.CAC":[1,23,28],"1:0....................B..GCC.CAC":[1,23,28],"1:0....................A..GCC.CAC":[1,23,28],"1:0...............A....B..G.C.CAC":[1,23,28],"1:0....................A..GCB.CAC":[1,23,28],"1:1...............A....B..G.C.CA.":[1,23],"1:1..........A....BA.G.CACA.BB1B.":[2,26,27],"1:0..........A....BA...CA...BB1B.":[1,26,27],"1:0...............BA.GCCACACBB1CB":[2,22,23],"1:0...............AA.GCCACACBB1CB":[2,22,23],"1:0..........A....BA...CA...BB1CB":[1,26,27],"1:0..........A....BA...CA...BB1.B":[1,26,27],"1:0..........A....BA.G.CACACBB1CB":[2,22,23],"1:0...............AA.GCBACACBB1CB":[2,22,23],"1:0..........A....BA.GCCA.ACBB1CB":[2,23,24],"1:0...............AA.GCBACACCB1CB":[2,22,23],"1:0..........A....BA...CA...BB1.C":[1,26,27],"1:0..........A....BA.G.CACACBB1CC":[2,22,23],"1:0...........ADGCBACDDCB1ACCBCcB":[3,15,16],"1:0..........AADG.BACDDCB1ACCBCcB":[3,15,16],"1:0...........ADGCAACDDCB1ACCBCcB":[3,25,26],"1:0..........AA...BA.GCCB1ACCBCcB":[3,25,26],"1:0..........A...CBADGDCACACBB1CB":[2,22,23],"1:0..........AAD.CBACGDCB1ACCBCcB":[3,25,26],"1:0...........ADGCAACDDBB1ACCBCcB":[3,25,26],"1:0..........A...CBADGDCACDCBB1CB":[2,22,23],"1:0..........AAD.CBACGDCB1DCCBCcB":[3,25,26],"1:0..........AAD.CBACGDCB1DCCBCAB":[3,15,16]},{"0:1........................B.B..B":[1,26],"0:1.....E....A.BDBDDC4ADCDCCABBDB":[2,16,21],"0:1.....ED...ACBDBDCC4ADBDCCAcBDB":[3,21,26],"0:0...........ABDB.CC4AECDCCABBDB":[1,17,22],"0:0.....E....ADBDBDCC4ADCDCCABBDB":[2,10,11],"0:1.....EDBDBACC4ADCDAADBACCAcBDB":[3,21,26],"0:1........DBE.B4AA.CAADCACCABBDB":[2,17,22],"0:0.......BDB.AC4A.CDAAECACCABBDB":[2,17,22],"0:0.....E.BDBADC4ADCDAADCACCABBDB":[3,10,11]},{"0:1...............CACBFDBDBCACFDD":[1,22,27],"0:0................ACBFDBDBCACFDD":[1,22,27],"0:0...............C.CBFDBDBCACFDD":[1,22,27],"0:0...............CA.BFDBDBCACFDD":[1,22,27],"0:0...............CAC.FDBDBCACFDD":[1,22,27],"0:0................ACBFCBDBCACFDD":[1,22,27],"0:0...............CA.BFDBCBCACFDD":[1,22,27],"0:0...............CACB.DBDBFACFDD":[1,22,27],"0:0................ACBFCBDBCDCFDD":[1,22,27],"0:0...............C.CBFDADBCABFDD":[1,22,27],"0:0...............CAC.FDBDBCACFBD":[1,22,27],"0:0...............CACB.DBDBFACFDC":[1,22,27],"0:1..........BCDC3CACBFDBDBCACFDD":[2,11,12],"0:1...............B...3D...FA..CC":[1,24],"0:1.............C3BADBFDBDBCACFDD":[2,22,27],"0:1...............BA...DB..3AC.CF":[1,29],"0:0..............3BADBFDBDBCACFDD":[1,22,27],"0:0...............BADBFDBDBCACFDD":[1,22,27],"0:0..............3BADCFDBDBCACFDD":[1,22,27],"0:0.............C.BADB3DBDBFACFDD":[1,22,27],"0:0..............3BADCFDBDBCACFBD":[1,22,27],"0:0.............C.BADB3DBDBFACFDC":[1,22,27],"0:1..........B....C....D...3AD..F":[1,26],"0:1..........B....C...3D...FACDCC":[2,26,27],"0:0...............CACBFDBDBCACFDD":[1,22,27],"0:0...........CDC3CACBFDBDBCACFDD":[2,11,12],"0:0...............CADBFDBDBCACFDD":[1,22,27],"0:0..........B.DC3CACBFDBDBCACFDD":[2,12,17],"0:0..........BCD.3CACBFDBDBCACFDD":[2,11,16],"0:0...............BACBFDBDBCACFDD":[1,22,27],"0:0...........CDC3BACBFDBDBCACFDD":[2,11,12],"0:0...............BCD.FDBDBCACFDD":[1,22,27],"0:0..........BCD.3CACCFDBDBCACFDD":[2,14,19],"0:0..........B...3ACD.FDBDBCACFDD":[1,22,27],"0:0...............CACF.DBDB.ACFDD":[1,22,27],"0:0..........BC...CAD.3DBDBFACFDD":[1,22,27],"0:0...............BACBFCBDBCACFDD":[1,22,27],"0:0...........CDC3BACBFCBDBCACFDD":[2,11,12],"0:0...............B..C3DADBFACFBC":[1,22,27],"0:0.............C3B.DBFDADBCACFDD":[2,22,27],"0:0..........BCDC.CACB3DBDBFACFDD":[2,11,16],"0:0..........B....CADB3DBDBFACFDD":[1,22,27],"0:0...............BCDB.DBDBFACFDD":[1,22,27],"0:0...............BACBFCBDBCDCFDD":[1,22,27],"0:0...........CDC3BACBFCBDBCDCFDD":[2,11,12],"0:0...............BCD.FDBDBCACFBD":[1,22,27],"0:0..........BCD.3CACCFDBDBCACFBD":[2,14,19],"0:0..........B...3ACD.FDBDBCACFBD":[1,22,27],"0:0..........BC...CAD.3DBDBFACFBD":[1,22,27],"0:0..........BCDC.CACB3DBDBFACFDC":[2,11,16],"0:0..........B....CADB3DBDBFACFDC":[1,22,27],"0:0...............BCDB.DBDBFACFDC":[1,22,27]},{"1:1......................BD..CDHB":[1,28],"1:1...............E....DABD.ACDHB":[2,20,21],"1:0...............E....DA...AC...":[1,20,21],"1:1..........E...CDABDCCBCCbACDHC":[3,24,29],"1:1.....E...CDABDCCBCBbD2BCAACDHC":[4,18,23],"1:1.....EDBDCDADDCCBCBbD2BCAACDHC":[4,10,11],"1:1..........E...CADBDCCBCCbACDHC":[2,24,29],"1:1.....E...CADBDCCBCBbD2BCAACDHC":[3,18,23],"1:1..........EDBDCDADDCCBCCbACDHC":[3,15,16],"1:1..........................CB..":[1,27],"1:1...............ED...DA...ACB..":[2,20,21],"1:0...............ED...DA...AC...":[1,20,21],"1:0..........ED.DCDADDCCBCCbACDHC":[2,24,29],"1:0..........ED.DCDABDCCBCCbACDHC":[2,24,29],"1:0.....ED.DCDADDCCBCBbD2BCAACDHC":[3,18,23],"1:0.....ED.DCDABDCCBCBbD2BCAACDHC":[3,18,23]},{"0:1..................DCA.CFDA.CAC":[1,23],"0:1.............DCADCFDDACACB4BCB":[2,20,21],"0:1....................A..DCA.CFD":[1,28],"0:1...............AD.DCDACFDB4BAB":[2,20,21],"0:1...............AD...DA...B4.DC":[1,20,21],"0:0...............AD...DA...B4...":[1,20,21],"0:0...............AD...DA...B4..C":[1,20,21],"0:1..................DCA..FDA..AC":[1,23],"0:1.............DCAD.FDDA.ACB4.BB":[2,20,21],"0:0...............AD...DA...B4.BB":[1,20,21],"0:0...............AD...DA...B4BCB":[1,20,21],"0:1..........AACDCADAFDDACACB4BCB":[3,11,16],"0:1..........A....D....D....B4CDC":[1,25,26],"0:1..........A....D.CDCD.AFDB4BAB":[2,23,28],"0:1......................CDCA.AFD":[1,28],"0:0..........A....D....D....B4...":[1,25,26],"0:0..........A....D....D....B4C.C":[1,25,26],"0:1..........A.CDCD.AFDD.CACB4BCB":[2,25,26],"0:1.................CDC..AFDA.CAC":[1,23],"0:0..........A....D....D....B4BCB":[1,25,26],"0:1..........A....A....D....B4CDC":[1,26],"0:1..........A....A.CDCD.DFDB4BAB":[2,23,28],"0:1..........A.CDCA.DFDD.CACB4BCB":[3,23,28],"0:1...................C..CDD..CFC":[1,28],"0:1.................CDC..AFD.ACAC":[2,22,27],"0:1..........AA...ADCDCDAAFDB4BAB":[3,15,16],"0:0..........AA...AD...DA...B4...":[2,15,16],"0:0..........AA...AD...DA...B4C.C":[2,15,16],"0:0..........AA...AD...DA...B4BCB":[2,15,16],"0:0.................CD...AF..ACA.":[1,22,27],"0:0..........AACD.ADAF.DACA.B4BB.":[2,20,21],"0:0..........AACD.ADAFCDACACB4BCB":[3,28,29]},{"0:1...............b....CA...DB..C":[1,29],"0:1..............Cb.BADCABCBDBAFC":[2,23,28],"0:0...............b.BADCABCBDBAFC":[1,23,28],"0:0...............b.BACCABCBDBAFC":[1,23,28],"0:1..........b.B.CCABADAACABDBAFC":[3,22,23],"0:0..........b.B..CABADAACABDBAFC":[2,22,23],"0:0..........b.B..CABACAACABDBAFC":[2,22,23],"0:1..........bABACCAbBDABCABDBAFC":[3,19,24],"0:0..........bA...CABACABBADDBAFC":[1,23,28],"0:1..........bAB..CABACABCADDBAFC":[2,22],"0:0..........bA...CABACABBADDBCFC":[1,23,28],"0:0..........bABA.CAbBDABCABDBAFC":[3,16,21],"0:0..........bABA.CAbBCABCABDBAFC":[3,16,21]},{"0:1................A.A..B.C.2C.BA":[1,25],"0:1......ACA..BAC..bCC.AABAA2CBBA":[2,16,17],"0:1......ACAB.BACB.bCCAAABAB2CBBA":[2,23,24],"0:1................A....B.A.2bCC.":[1,25],"0:1.....AACAB2BACBbDCCADABABDCBBA":[3,15,16],"0:1.....AACA.2BAC.bDCC.DABAADCBBA":[3,15,16]},{"0:1..............B...BC.DDED.BCGB":[1,23],"0:1..............B.DDBC.BCEDDDGDB":[2,27,28],"0:0..............B.D.BC.BDEDDDGDB":[1,22,27],"0:1..........CACCBADDBCABCEDDDGDB":[2,12,17],"0:1...............C....A....AA.CB":[1,29],"0:1...........C....DDBB.BCEDDDGDB":[1,23],"0:1..........CA...ADDBBABCEDDDGDB":[1,23],"0:1...............CA.BBADDEDABCGB":[1,23],"0:0..........CA...AD.BBABDEDDDGDB":[1,22,27],"0:1.............CBCACBCADDEDABCGB":[2,13,18],"0:1.............CB.CCBC.DDED.BCGB":[1,13,18],"0:0...............CA...AD...AB.CB":[1,15,16],"0:0.............C.CACBBADDECABCGB":[1,24,29],"0:0.............C.CACBBADDECABCGD":[1,24,29],"0:0...........CC.B.DDBC.BCEDDDGDB":[1,12,17],"0:0..........CAC.BADDBCABCEDDDGDB":[2,10,11],"0:0..........CACC.ADDBCABCEDDDGDB":[1,12,17],"0:0...........CC.B.DDCC.BCEDDDGDB":[1,27,28],"0:0..........CAC.BADDCCABCEDDDGDB":[2,10,11],"0:0..........CA...ADC.BABDEDDDGDB":[1,22,27],"0:0..........CACC.ADDBBABCEDDDGDB":[1,12,17],"0:0...........C.CB.DCBC.BDEDDDGDB":[1,22,27],"0:0..........CA.CBADCBCABDEDDDGDB":[2,10,11],"0:0..........CACC.ADDBBABCECDDGDB":[1,12,17],"0:0..........CACC.ADDBBABCECDDGDD":[1,12,17]},{"1:1..................C..D.D..bD1.":[1,27],"1:1...........D....bDC..FAD.BDB1.":[1,25,26],"1:0................bDC..FAD.BDB1.":[1,25,26],"1:0...........D....b.C..FAD.BDB1.":[1,21,26],"1:0...........D....bD...FAD.BDB1.":[1,25,26],"1:0...........D....b.C..FDD.BDB1.":[1,21,26],"1:0...........D....bD...FAC.BDB1.":[1,25,26],"1:0...........D....bDC..FAD..DB1.":[1,26,27],"1:0...........D....b.C..FDD.BDA1.":[1,25,26],"1:1...........DCCB.bDCC.FADBBDB1B":[2,12,17],"1:1.............C....C..D.D..BC1C":[1,28],"1:1.............CB...CC.D.DB.BC1B":[2,14,19],"1:0............CCB.bDCC.FADBBDB1B":[2,12,17],"1:0...........DC.B.bDCC.FADBBDB1B":[2,12,17],"1:0.....................FAC.BDB1.":[1,21,26],"1:0............CCB.DDCC.FADBBDB1B":[2,18,23],"1:0...........DC.B.bDCC.FACBBDB1B":[2,12,17],"1:0...........DCCB.bDCC.FADB.DB1B":[2,12,17],"1:1..........ADCCBBbDCCAFADBADB1B":[3,10,15],"1:1..........AD...BbDC.AFAD.ADB1.":[2,10,15],"1:1..................C..D.D.AB.1.":[1,25],"1:0...........D...BbDC.AFAD.ADB1.":[1,26,27],"1:0..........A....BbDC.AFAD.ADB1.":[2,10,15],"1:0..........AD...Bb.C.AFAD.ADB1.":[2,10,15],"1:0..........AD...BbD..AFAD.ADB1.":[2,10,15],"1:0...........D...AbDC.BFAD.ADB1.":[1,22,27],"1:0..........AD...Bb.C.AFDD.ADB1.":[2,10,15],"1:0..........A....BD...Ab.C.AFB1.":[1,10,15],"1:0..........AD...BbD..AFAC.ADB1.":[2,10,15],"1:0..........A....B....AbAC.AFB1.":[1,10,15],"1:0..........A....BDDC.AbAD.AFB1.":[2,18,23],"1:0..........AD...Bb.C.AFDD.ADA1.":[2,10,15],"1:1.............C....C..D.D.ABC1C":[1,28],"1:1.............CB...CC.D.DBABC1B":[2,14,19],"1:0...........DCCBBbDCCAFADBADB1B":[2,12,17],"1:0..........A.CCBBbDCCAFADBADB1B":[3,10,15],"1:0..........ADC.BBbDCCAFADBADB1B":[3,10,15],"1:0..........A.CCBBDDCCAFADBADB1B":[3,10,15],"1:0..........A....B....AFAC.ADB1.":[2,10,15],"1:0...........DCCBAbDCCBFADBADB1B":[2,12,17],"1:0..........ADC.BBbDCCAFACBADB1B":[3,10,15],"1:0..........A.CCBBDDCCAbADBAFB1B":[2,18,23]},{"0:0..............D...DA...DB...BD":[1,28,29],"0:1.............DD...DA...CB...BD":[2,23],"0:0..............D...DA...DB...CD":[1,28,29],"0:1...........A.DDDABDACBECBBCDBD":[3,21,22],"0:0...........A..DDABDACBEDBBCDBD":[2,21,22],"0:0...........A..DDAB.ACBE.BBCB.D":[1,21,22],"0:0...........A..DDAB.ACBE.BBCD.B":[1,21,22],"0:0...........A..DDABDACBEDBBCDCD":[2,21,22],"0:0...........A..DDAB.ACBE.BBCC.D":[1,21,22],"0:0...........A..DDAB.ACBE.BBCD.C":[1,21,22],"0:1......A.DDDABDACBECBAC1BABCDAD":[4,23,28],"0:0......A..DDABDACBEDBAC1BABCDAD":[3,23,28],"0:0......A..DDABDACBEDBAC1CABCDAD":[3,23,28],"0:1.....DABDDCAEDACB1CBAcCBABCDAD":[4,18,23],"0:1..............D...DA...DB...AD":[1,28,29],"0:1...........A..D.ABDA.BEDBBCDAD":[2,21,22],"0:1...........A..D.AB.A.BE.BBCA.D":[1,21,22],"0:1...........A..D.AB.A.BE.BBCD.A":[1,21,22],"0:1......A..D.ABDA.BEDBDA1BABCDAD":[2,23,28],"0:1...........A..D.AB.A.BE.BBCD.D":[1,21,22],"0:0...........A....AB.A.BE.BBCD.D":[1,21,22],"0:0...........A..D.A..A.BE.BBCD.D":[1,21,22],"0:0...........A....AB.D.BE.BBCD.D":[1,21,22],"0:0...........A....AB.D.BE.ABCD.D":[1,21,22],"0:0...........A..D.AB.A.BE.B.CD.D":[1,21,22],"0:0...........A....AB.D.BE.ABCD.B":[1,21,22],"0:0......A....ABDA.BEDBDA1BABCDAD":[2,23,28],"0:0......A..D.A.DA.BEDBDA1BABCDAD":[2,23,28],"0:0...........A..D.AB.A.BE.BBCD.D":[1,21,22],"0:0......A..D.AB.A.BEDBDA1BABCDAD":[2,23,28],"0:0......A....ABDD.BEDBDA1BABCDAD":[2,23,28],"0:0......A....ABDD.BEDADA1BABCDAD":[2,23,28],"0:0......A..D.ABDA.BEDB.A1BABCDAD":[2,23,28],"0:0..............D...DA...DB...AD":[1,28,29],"0:0...........A..D.ABDA.BEDBBCDAD":[2,21,22],"0:0...........A..D.AB.A.BE.BBCA.D":[1,21,22],"0:0...........A..D.AB.A.BE.BBCD.A":[1,21,22],"0:0...........A..D.AB.A.BE.BDCD.D":[1,21,22],"0:0......A..D.ABDA.BEDB.A1BADCDAD":[2,23,28],"0:1.....DA..DCABDACBEDBAC1BABCDAD":[3,20,21],"0:1..............D....A....BD...B":[1,25],"0:1..............D...DA...DBD..BD":[2,28,29],"0:1..........DA..DCABDACBEDBBCDBD":[3,21,22],"0:1..............D...DA...DB...BD":[1,28,29],"0:1...........A..D.ABDA.BEDBDBDBD":[2,21,22],"0:1...........A..D.AB.A.BE.BDBB.D":[1,21,22],"0:1...........A..D.AB.A.BE.BDBD.B":[1,21,22],"0:1..............D....A....BD...D":[1,25],"0:1..........DA..DCAB.ACBE.BBCB.D":[2,21,22],"0:0...........A..DCAB.ACBE.BBCB.D":[1,21,22],"0:0...........A..DDAB.ACBE.BCCB.D":[1,21,22],"0:1..........DA..DCAB.ACBE.BBCD.B":[2,21,22],"0:0...........A..DCAB.ACBE.BBCD.B":[1,21,22],"0:0...........A..DDAB.ACBE.BCCD.B":[1,21,22],"0:0...........A..DCABDACBEDBBCDBD":[2,21,22],"0:0...........A..DDABDACBEDBCCDBD":[2,21,22],"0:0......A..DCABDACBEDBAC1BABCDAD":[3,20,21],"0:0.....DA...CABDACBEDBAC1BABCDAD":[3,20,21],"0:0.....DA..DCA.DACBEDBAC1BABCDAD":[3,20,21],"0:0.....DA..DCAB.ACBEDBAC1BABCDAD":[3,20,21],"0:0.....DA...CABDDCBEDBAC1BABCDAD":[3,20,21],"0:0.....DA...CABDDCBEDAAC1BABCDAD":[3,20,21],"0:0......A..DDABDACBEDBCC1BABCDAD":[3,23,28],"0:0...........A..D.ABDA.BEDBDBDAD":[2,21,22],"0:0...........A..D.AB.A.BE.BDBA.D":[1,21,22],"0:0...........A..D.AB.A.BE.BDBD.A":[1,21,22],"0:0..........DA..DCABDACBEDBBCDAD":[3,25,26],"0:0..........DA..DCAB.ACBE.BBCA.D":[2,25,26],"0:0..........DA..DCAB.ACBE.BBCD.A":[2,25,26],"0:0...........A..DDABDACBEDBACDBD":[2,21,22],"0:0...........A..DDAB.ACBE.BACB.D":[1,21,22],"0:0...........A..DDAB.ACBE.BACD.B":[1,21,22],"0:0......A..DDABDACBEDBCC1BAACDAD":[3,23,28],"0:0...........A..D.AB.ADBE.BBCD.D":[1,21,22],"0:0......A.DD.ABDADBECBCA1BABCDAD":[2,23,28],"0:1......ABDD.AEDADB1CBCACBABCDAD":[3,22],"0:0...........A..D.AB.ADBE.BBCC.D":[1,21,22],"0:0......A.DD.ABDADBECBCA1BABCCAD":[2,23,28],"0:0......ABDDCAEDACB1CBAcCBABCDAD":[4,18,23],"0:0.....DA.DDCAEDACB1CBAcCBABCDAD":[4,18,23],"0:0.....DAB.DCAEDACB1CBAcCBABCDAD":[4,18,23],"0:0.....DABD.CAEDACB1CBAcCBABCDAD":[4,18,23],"0:0......ABDDDAEDACB1CBAcCBABCDAD":[4,18,23],"0:0.....DABD.CAEDDCB1CBAcCBABCDAD":[4,18,23],"0:0.....DAB.DCAEDACB1DBAcCBABCDAD":[4,15,20],"0:0.....DABD.CAEDDCB1CAAcCBABCDAD":[4,18,23],"0:0.....DA.DDCABDACBECBAc1BABCDAD":[3,20,21],"0:0.....DA.DDCABDACBECBAc1BABCCAD":[3,20,21]},{"0:0..........C....C.CAAD.DCGDDGDB":[1,22,27],"0:0..........C.BBAC.CABD.DCGDDGDB":[2,14,19],"0:0..........ACBBACACABDADCGDDGDB":[3,10,11],"0:0...............AA.AADADCGDDGDB":[1,22,27],"0:0.............BAAABABDADCGDDGDB":[2,13,18],"0:0..........AC...CACAADADCGDDGDB":[2,10,11],"0:0...............AC...CA...DA...":[1,15,16]},{"1:1...............C....A....B.B..":[1,27],"1:1...............AC...AA...BAB..":[2,15,16],"1:0...............AC...AA...BA...":[1,15,16],"1:1.........BAC.EDBCDA3AABDCBADAH":[3,23,28],"1:1.....AC..BBBDEDBCBA3AABDCBADAH":[4,11,16],"1:1.....AcCBCBBDEDBCBA3AABDCBADAH":[4,9,14],"1:1...............c..B.A.CE.B.DAH":[1,23],"1:1...............Ac.B.AACE.BADAH":[2,15,16],"1:0...............Ac...AA...BA...":[1,15,16],"1:1..........AcCB.BBDE.AABDDBADAH":[3,17,22],"1:1...............c..C.A.DE.B.BAH":[1,23],"1:1...............Ac.C.AADE.BABAH":[2,15,16],"1:1..........Ac...BBCB.AADE.BABAH":[3,17,18],"1:1...............c..B.A.CE.B.BAH":[1,23],"1:1.............B.c.CE.A.BDDB.DAH":[1,28],"1:1...............c....A.CB.B.BE.":[1,28],"1:1.............B.AcCE.AABDDBADAH":[2,15,16],"1:1...............Ac.B.AACE.BABAH":[2,15,16],"1:1...............Ac...AACB.BABE.":[2,15,16],"1:1........BCAcCEDBCDA3AABDCBADAH":[3,9,14],"1:1...............c....A....B.B..":[1,27],"1:1...............Ac...AA...BAB..":[2,15,16]},{"0:1........................B...BC":[1,28],"0:1...............ACABBFBCBCACBCC":[2,22,27],"0:1.......................AB..BBC":[1,29],"0:1...............AC...FBABBACBBC":[2,22,23],"0:1............................BC":[1,28],"0:1...............AA..BFB..CAC..C":[1,20],"0:1...............ACA.BFBC.CACC.C":[2,16,17],"0:0...............ACA.BFBCBCACBCC":[1,22,27],"0:0...............ACAB.FBCBBACBCC":[1,22,27]},{"1:1....................A....2B..C":[1,25],"1:1..................CCABACA2CCAC":[2,23,28],"1:1...............ABBCCBBACA2CCAC":[2,23,28],"1:1....................A....BB...":[1,26],"1:0...............A.BCCBBACA2CCAC":[1,23,28],"1:0...............AB...BB...2CBC.":[1,15,16],"1:0...............ABBC.BBACC2CCAA":[2,22,27]},{"0:1..................B....A....DA":[1,29],"0:1..................B.BEDA.ACADA":[2,21,26],"0:1.......................B....DA":[1,29],"0:1....................BE.B.ACDD.":[1,21],"0:0..................B.BEDA.ACAD.":[1,21,26],"0:1.............BBBEDBAABDA2ACADA":[3,18,19],"0:1............................DB":[1,28],"0:1....................BED..ACADB":[2,21,26],"0:0....................BED..ACA.B":[1,21,26],"0:0....................BED..ACAD.":[1,21,26],"0:1....................BE.B.ABDA.":[1,21],"0:1...............BE.BBABDBAACDD2":[2,23,24],"0:1....................BE..BABD.A":[1,21],"0:0..................BB...BAACDD2":[1,23,24],"0:0.............B.BEDBAABDA2ACADA":[2,23,24],"0:0..................BB...BAAC.D2":[1,23,24],"0:0.............BB...BA...A2ACADA":[2,23,28],"0:1..........CCBCBBEDBAABDA2ACADA":[3,18,19],"0:1.............C....B....2..CBAB":[1,23,28],"0:1............BC...DB...D2..CADB":[2,27,28],"0:1............BCB..DBA..DA2.CADA":[3,23,24],"0:1.............CB...BA...A2.CBAA":[2,23,24],"0:1...............CCBC.BEDA.ACADA":[2,22,27],"0:1.......................C....DA":[1,29],"0:1...............CC...BEBC.ACDD.":[1,21],"0:0...............CCBC.BEDA.ACAD.":[1,22,27],"0:1..........CCBC.BEDB.ABD2.ACADB":[3,12,13],"0:1..........CC.C.BE.B.AB.2.ACBAB":[2,15,16],"0:1...............CC.C.BE.B.AB.A.":[1,21],"0:0.............C....B....2.ACBAB":[1,23,28],"0:0.............C....B....2.C.BDB":[1,23,28],"0:0..........C.BC.BCDB.AED2.ACADB":[2,22,27],"0:0..........C.BC.BCDB.AED2.ABADB":[2,22,27],"0:0..........CCBC.BEDB.ABD2.ACAD.":[2,12,13],"0:1....................CC.C.AEDA.":[1,27,28],"0:1...............CC.CBAEDBAACDD2":[2,23,24],"0:0..................CB...BA...D2":[1,23,24],"0:1..........CC...BEBCBABDBAACDD2":[2,23,24],"0:1...............CC...BEBC.ABDA.":[1,21],"0:0..................CB...BAACDD2":[1,23,24],"0:1..........CC.CBBE.BAAB.A2ACBAA":[3,15,16],"0:0.............CB...BA...A2ACBAA":[2,23,24],"0:0..........CCBC.BEDBAABDA2ACADA":[3,12,13],"0:0..................CB...BAAC.D2":[1,23,24],"0:0.............CB...BA...A2ACADA":[2,23,28],"0:0..........C.BCBBCDBAAEDA2ACADA":[3,23,24],"0:0..........C.BCBBCDBAAEDA2ABADA":[3,23,24]},{"1:1.................BD...GC.BACB.":[1,22],"1:1............BDA..GCA..CBDBADDA":[2,24,29],"1:1..........BABDAaDGCADACBDDADDA":[3,15,16],"1:1..........B....a.BD.D.GC.DDCB.":[1,22],"1:1..........BA...aDBD.DAGC.DACB.":[2,11,16]},{"0:1..........D...CF...AD...ACBCCB":[1,25,26],"0:0..............CF...AD...ACBCCB":[1,25,26],"0:0..........D....F...AD...ACBCCB":[1,25,26],"0:0..............C....A....ACBCCB":[1,25,26],"0:0..........D....F...CD...ACBCCB":[1,25,26],"0:0..............CD...AF...ACBCCB":[1,25,26],"0:0..........D....F...CD...ACBCCA":[1,25,26],"0:1..........DADBCFAEBADBADACBCCB":[2,11,12],"0:1..........D...CF...BD...ACBCCB":[1,25,26],"0:0..............CF...BD...ACBCCB":[1,25,26],"0:0..........D....F...BD...ACBCCB":[1,25,26],"0:0..............C....B....ACBCCB":[1,25,26],"0:0..............CD...BF...ACBCCB":[1,25,26],"0:0..........D....F...CD...BCBCCB":[1,25,26],"0:0..........D....F...CD...BCBCCA":[1,25,26],"0:1..........D...CF.DBAD.EBAB.BDB":[1,22],"0:1..........D.DBCF.EBAD.BDACBCCB":[2,25,26],"0:0..........D...CF...AD...ACBCCB":[1,25,26],"0:1..........D...CFADBADAEBABBADB":[1,16,17],"0:1..........D...CFAD.ADAE.ABBA.D":[1,16,17],"0:0..............CFADBADAEBABBADB":[1,16,17],"0:0..........D....FADBADAEBABBADB":[1,16,17],"0:0..........D...CF.DBADAEBABBADB":[1,23,24],"0:0..........D...CFA.BADAEBABBADB":[1,23,24],"0:0..........D...CFAD.ADAEBABBADB":[1,16,17],"0:0..........D....FADBCDAEBABBADB":[1,16,17],"0:0..............CDADBAFAEBABBADB":[1,16,17],"0:0..............CDADBAFAEBADBADB":[1,16,17],"0:0..........D...CF.DBADAEBABAADB":[1,23,24],"0:0..........D...CFAD.ADAEBABBABB":[1,16,17],"0:0..........D....FADBCDAEBABBADA":[1,16,17],"0:0...........ADBCFAEBADBADACBCCB":[2,11,12],"0:0..........D...CF...BD...ACBCCB":[1,25,26],"0:0..........D.DBCFAEBADBADACBCCB":[2,18,19],"0:0..........DA.BCFAEBADBADACBCCB":[2,18,19],"0:0..........DAD.CFAEBADBADACBCCB":[2,11,12],"0:0..........DADB.FAEBADBADACBCCB":[2,11,12],"0:0..........DADB.FAEBCDBADACBCCB":[2,11,12],"0:0...........ADBCDAEBAFBADACBCCB":[2,11,12],"0:0..........D.DBCFAEBADAADACBCCB":[2,18,19],"0:0..........DA.BCFADBADBEDACBCCB":[1,21,22],"0:0..........DAD.CFAEBADBABACBCCB":[2,11,12],"0:0..........DA.BCFADBADBEDACBACB":[1,21,22],"0:0..........DADB.FAEBCDBADACBCCA":[2,11,12]},{"0:0...........BB.C.AD.D.HA.ABCDDE":[1,21,22],"0:0...........BBDC.ADBD.HAABBCDBE":[2,23,24],"0:0..........ABBDCAADBDBHAABACDBE":[3,20,25],"0:0..............C....DAHD.AACDDE":[1,21,26],"0:0..............CABB.DBHD.AACDDE":[2,15,20],"0:0..........ABB.CAAD.DBHA.AACDDE":[2,20,25],"0:0..........A...CA...DB...AABB.E":[1,20,25]},{"1:0................B....DB..BBC2A":[1,22,27],"1:1...........B....D....BB..BAC2A":[2,26],"1:0...........B....D....B...BAB2A":[1,21,26],"1:1...........BBAA.DA2A.BcHBBADCD":[3,23,28],"1:0................B....B...BCB..":[1,21,26],"1:0................B....BB..BACAA":[2,26,27],"1:0............BAA.BA2A.DcHBBBDCD":[2,23,28],"1:1..........BDBAADDA2ADBcHBBADCD":[3,23,28],"1:0..........BD...DD...DB...BAB2A":[1,21,26],"1:1..........BD...DD...DBB..BAC2A":[2,27],"1:1..........BD...DDB2ADBcHBBADCD":[3,23,28],"1:0..........B....D....B....BAB2A":[1,25,26],"1:1..........B....D....B.B..BAC2A":[2,27],"1:1..........B.BAAD.A2AB.cHBBADCD":[3,23,28],"1:1................B....D....AC2A":[1,28],"1:1...............BD...DD...DAC2A":[2,15,16],"1:1...............B....D....A.C2A":[1,28],"1:0...............BD...DD...DB...":[1,15,16],"1:0................D.AA.DAHA.ADCD":[1,22,27],"1:0...............BD.AADBAHABADCD":[2,20,21],"1:0..........BD.AADDB2ADBAHBBADCD":[3,19,24]},{"0:1.........................D...B":[1,25],"0:1....................D.C.BDDCDC":[2,27,28],"0:0......................C.BDDCDC":[1,27,28],"0:1..............B..CDCD.CBDDDBDF":[3,23,28],"0:0..............B..CDC..CBDDDBDF":[2,23,28],"0:1............CDB..CBCDAADADDBDF":[4,23,24],"0:0............CDB..CBC.AADADDBDF":[3,23,24],"0:1.....BCCDBGBCBCC1BBADAADADDBDF":[4,8,9],"0:1...................D....CD1C.A":[1,26],"0:1.........D....C..C.AD1B.DDDBDF":[2,27,28],"0:1.....BCC.DGBC.CC1B.ADAADADDBDF":[3,23,24],"0:0...............BC..DGBC.CD1C.A":[1,16,21],"0:0.........DBCC.CGBC.AD1B.DDDBDF":[2,27,28],"0:0......CC.DBBC.CG1B.ADAADADDBDF":[3,23,24],"0:0...............BC..DGBC.CC1C.A":[1,16,21],"0:0.........DBCC.CGBC.AC1B.DDDBDF":[2,27,28],"0:0......CC.DBBC.CG1B.ACAADADDBDF":[3,23,24],"0:1........................BD1CBC":[1,26],"0:1....................D1C.BDDBDC":[2,27,28],"0:1.........B...DC..CBAD1BBDDDBDF":[3,24,29],"0:1...................B....CD1.CA":[1,26],"0:1...................BD1..CDDCDA":[2,27,28],"0:0......CCDBBBCBCG1BBADAADADDBDF":[4,8,9],"0:0...............BC...GBC.BD1CBC":[1,16,21],"0:0..........BC...GBC..D1C.BDDBDC":[2,27,28],"0:0.........BBCCDCGBCBAD1BBDDDBDF":[3,24,29],"0:0......CCDBBBCBCG1BBACAADADDBDF":[4,8,9],"0:0..............B..CDC..CBADDBDF":[2,23,28],"0:0.........BBCCDCGBCBAC1BBDDDBDF":[3,10,11],"0:0...............BC...GBC.BC1CBC":[1,16,21],"0:0..........BC...GBC..C1C.BDDBDC":[2,27,28],"0:0...............BC..BGB..CC1CCA":[1,15,16],"0:0..........BC...GB..BC1C.CDDCDA":[2,27,28]},{"2:1...................B...BG...CC":[1,24],"2:1..................BBEABAGBCACC":[2,22,27],"2:1...............CCBCBEABAGBCACC":[2,22,23],"2:1..................CB..BBG..ACC":[1,23,24],"2:0..................C...BBG..ACC":[1,23,24],"2:0..................CB...BG..ACC":[1,23,24],"2:0..................CB...BG..BCC":[1,23,24],"2:1...................B...CG...CC":[1,24],"2:1...............CC...EA...BC...":[1,20],"2:0..................CB..BBG..ACC":[1,23,24],"2:0................CBCBEABAGBCACC":[2,22,23],"2:0...............C.BCBEABAGBCACC":[2,22,23],"2:0...............CC.CBEABAGBCACC":[2,22,23],"2:0...............CCBC.EABAGBCACC":[2,22,23],"2:0.................BCB..BAG..ACC":[1,23,24],"2:0...............CC.CBEABAGBCBCC":[2,22,23]},{"2:1......................CAA.CACC":[1,22,27],"2:1..........CC...F1...BBCAACBACC":[2,25,26],"2:1..........CC...FC1CCBBCAACBACC":[2,25,26],"2:1.........................C.1CC":[1,27],"2:1..........CC...FC...BB...CB1CC":[2,15,16],"2:1..........................C1CC":[1,27],"2:1.................1CC..CAA.CACC":[1,22,27],"2:1......................1CC.ACAA":[1,22,27],"2:0......................CAA.CACC":[1,22,27],"2:0.................1.C..CAA.CACC":[1,22,27],"2:0.................1C...CAA.CACC":[1,22,27],"2:0.................1CC..CAA.CACC":[1,22,27],"2:0...........C...FC1CCBBCAACBACC":[2,25,26],"2:0..........C....FC1CCBBCAACBACC":[2,25,26],"2:0..........CC...FC1.CBBCAACBACC":[2,25,26],"2:0..........CC...FC1C.BBCAACBACC":[2,25,26],"2:1..........CC1CCFACAABBCAACBACC":[3,16,17],"2:1...............CC...FA...BB...":[1,20],"2:1..........CC...FA...BB1CCCBCAA":[2,22,27],"2:1......................1CC.CCAA":[1,22,27],"2:1.............................C":[1,29],"2:0......................1C..CCAA":[1,23,28],"2:0......................1CC..CAA":[1,22,27],"2:0......................1CC.CCAA":[1,22,27],"2:0...........C...FA...BB1CCCBCAA":[2,25,26],"2:0..........C....FA...BB1CCCBCAA":[2,25,26],"2:0......................1CCCBCAA":[1,22,27],"2:0..........C....FC...BB1CCCBCAA":[2,25,26],"2:0..........C....FC...BA1CCCBCAA":[2,25,26],"2:0..........CC...FA...BB1C.CBCAA":[2,25,26],"2:0......................CAA..ACC":[1,22,27],"2:0......................CA..CACA":[1,22,27],"2:1............1CC..CAA..CAA.CACC":[2,12,17],"2:0.................1.A..CAA.CACC":[1,22,27],"2:0............1.C..CCA..CAA.CACC":[2,14,19],"2:0.................1A...CAA.CACC":[1,22,27],"2:0............1C...CAC..CAA.CACC":[2,13,18],"2:0............1CC..CAA..CAA..ACC":[2,12,17],"2:0.................1A...CAA.CACA":[1,22,27],"2:0............1C...CAC..CAA.CACA":[2,13,18],"2:0...........C1CCFACAABBCAACBACC":[3,16,17],"2:0............1CC..CAA..CAA.CACC":[2,12,17],"2:0..........C.1CCFACAABBCAACBACC":[3,16,17],"2:0...............FC...BBCAACBACC":[2,25,26],"2:0...............FACAABBCAACBACC":[3,16,17],"2:0..........CC1.CFACAABBCAACBACC":[3,16,17],"2:0..........CC1C.FACAABBCAACBACC":[3,16,17],"2:0............1CC..CAA..CAACBACC":[2,22,27],"2:0..........C.1CCFCCAABBCAACBACC":[3,22,27],"2:0..........CC...FA1.ABBCAACBACC":[2,25,26],"2:0..........CC1.CFACCABBCAACBACC":[3,14,19],"2:0..........CC1C.FACACBBCAACBACC":[3,25,26],"2:0..........C.1CCFCCAABACAACBACC":[3,25,26],"2:0..........CC...FA1C.BBCACCBCCA":[2,25,26],"2:0..........CC1C.FACACBBCAACBACA":[3,22,27]},{"0:1..............C....A....cAC2CB":[1,27],"0:1.............CC...AD...DcAC2DB":[2,18,19],"0:1..........CGDCCCBCADBDBDcAC2DB":[3,11,16],"0:1..............CCGA.DCDC.cAC2CB":[1,16,21],"0:1..............C....D....cAC2CB":[1,27],"0:1..............C....D....cA.2CB":[1,27],"0:1..............C....DCGA.cAD2CB":[1,21],"0:1..............CC...DCGA.cAD2.B":[1,21],"0:0...............CGA.DCDC.cAC2CB":[1,16,21],"0:0..............C.GA.DCDC.cAC2CB":[1,16,21],"0:0..............CCG..DCDC.cAC2CB":[1,16,21],"0:0...............CGA.CCDC.cAC2CB":[1,16,21],"0:0...............CGA.CCDC.DAC2CB":[1,16,21],"0:0..............C.GA.DCDC.cCC2CB":[1,16,21],"0:0...................CCGA.DCDC.c":[1,21,26],"0:0..............CCGA.DCDC.cAC2.B":[1,16,21],"0:0...............CGA.CCDC.DAC2Cc":[1,16,21],"0:1.............CCCGDADCDCDcAC2DB":[2,17,18],"0:1..............CCGD.ACDC.cAC2CB":[1,16,21],"0:1..............C....A....cA.2CB":[1,27],"0:1..............C....ACGD.cAD2CB":[1,21],"0:1..............CC...ACGD.cAD2.B":[1,21],"0:0...............CGD.ACDC.cAC2CB":[1,16,21],"0:0..............C.GD.ACDC.cAC2CB":[1,16,21],"0:0..............CCG..ACDC.cAC2CB":[1,16,21],"0:0...............CGD.CCDC.cAC2CB":[1,16,21],"0:0...............CGD.CCDC.AAC2CB":[1,16,21],"0:0..............C.GD.ACDC.cCC2CB":[1,16,21],"0:0...................CCGD.ACDC.c":[1,21,26],"0:0..............CCGD.ACDC.cAC2.B":[1,16,21],"0:0...............CGD.CCDC.AAC2Cc":[1,16,21],"0:1.............CC...AD...DcA.2DB":[2,18,19],"0:1.............CC...ADCGDDcAD2DB":[2,18,19],"0:1..............C...CD.GCAc.A2DB":[1,18,23],"0:1.............CC.GDAD.DCDc.A2DB":[2,17,22],"0:0..............CCGDADCDCDcAC2DB":[2,17,18],"0:0.............C.CGDADCDCDcAC2DB":[2,17,18],"0:0.............CC.GDADCDCDcAC2DB":[2,17,18],"0:0.............CCCG.ADCDCDcAC2DB":[2,18,19],"0:0..............CCGDCDCDCDcAC2DB":[1,17,22],"0:0...............CGD..CDC.CAC2.B":[1,16,21],"0:0.............C.CGDACCDCDcAC2DB":[2,17,18],"0:0.............C.CGDACCDCDDAC2DB":[2,17,18],"0:0.............CC.GDADCDCDcCC2DB":[2,17,18],"0:0.............C.CGDACCDCDDAC2Dc":[2,17,18],"0:1..........CGD.CCBC.ABDB.cAC2CB":[2,11,16],"0:0...........GD.CCBC.ABDB.cAC2CB":[2,16,21],"0:0..........CG..CCBC.ABDB.cAC2CB":[2,16,21],"0:0..........CGD..CBC.ABDB.cAC2CB":[2,16,21],"0:0..........CGD..CBC.CBDB.cAC2CB":[2,16,21],"0:0..........CGD..CBC.CBDB.AAC2CB":[2,16,21],"0:0...............CGD.CCBC.ABDB.c":[1,16,21],"0:0..........CGD.CCBC.ABDB.cAC2.B":[2,16,21],"0:0..........CGD..CBC.CBDB.AAC2Cc":[2,16,21],"0:0...........GDCCCBCADBDBDcAC2DB":[3,16,21],"0:0..........CG.CCCBCADBDBDcAC2DB":[3,16,21],"0:0..........CGD.CCBCADBDBDcAC2DB":[3,16,21],"0:0..........CGDC.CBCADBDBDcAC2DB":[3,16,21],"0:0..........CGD.CCBCCDBDBDcAC2DB":[2,16,21],"0:0..........CGD..CBC..BDB.CAC2.B":[2,16,21],"0:0..........CGDC.CBCACBDBDcAC2DB":[3,16,21],"0:0..........CGDC.CBCACBDBDDAC2DB":[3,16,21],"0:0..........CGDC.CBCACBDBDDAC2Dc":[3,16,21],"2:1..............C....A....cAC2CB":[1,27],"2:1.............CC...AD...DcAC2DB":[2,18,19],"2:1..........CGDCCCBCADBDBDcAC2DB":[3,11,16],"2:1..............CCGA.DCDC.cAC2CB":[1,16,21],"2:1..............C....D....cAC2CB":[1,27],"2:1..............C....D....cA.2CB":[1,27],"2:1..............C....DCGA.cAD2CB":[1,21],"2:1..............CC...DCGA.cAD2.B":[1,21],"2:0...............CGA.DCDC.cAC2CB":[1,16,21],"2:0..............C.GA.DCDC.cAC2CB":[1,16,21],"2:0..............CCG..DCDC.cAC2CB":[1,16,21],"2:0...............CGA.CCDC.cAC2CB":[1,16,21],"2:0...............CGA.CCDC.DAC2CB":[1,16,21],"2:0..............C.GA.DCDC.cCC2CB":[1,16,21],"2:0...................CCGA.DCDC.c":[1,21,26],"2:0..............CCGA.DCDC.cAC2.B":[1,16,21],"2:0...............CGA.CCDC.DAC2Cc":[1,16,21],"2:1.............CCCGDADCDCDcAC2DB":[2,17,18],"2:1..............CCGD.ACDC.cAC2CB":[1,16,21],"2:1..............C....A....cA.2CB":[1,27],"2:1..............C....ACGD.cAD2CB":[1,21],"2:1..............CC...ACGD.cAD2.B":[1,21],"2:0...............CGD.ACDC.cAC2CB":[1,16,21],"2:0..............C.GD.ACDC.cAC2CB":[1,16,21],"2:0..............CCG..ACDC.cAC2CB":[1,16,21],"2:0...............CGD.CCDC.cAC2CB":[1,16,21],"2:0...............CGD.CCDC.AAC2CB":[1,16,21],"2:0..............C.GD.ACDC.cCC2CB":[1,16,21],"2:0...................CCGD.ACDC.c":[1,21,26],"2:0..............CCGD.ACDC.cAC2.B":[1,16,21],"2:0...............CGD.CCDC.AAC2Cc":[1,16,21],"2:1.............CC...AD...DcA.2DB":[2,18,19],"2:1.............CC...ADCGDDcAD2DB":[2,18,19],"2:1..............C...CD.GCAc.A2DB":[1,18,23],"2:1.............CC.GDAD.DCDc.A2DB":[2,17,22],"2:0..............CCGDADCDCDcAC2DB":[2,17,18],"2:0.............C.CGDADCDCDcAC2DB":[2,17,18],"2:0.............CC.GDADCDCDcAC2DB":[2,17,18],"2:0.............CCCG.ADCDCDcAC2DB":[2,18,19],"2:0..............CCGDCDCDCDcAC2DB":[1,17,22],"2:0...............CGD..CDC.CAC2.B":[1,16,21],"2:0.............C.CGDACCDCDcAC2DB":[2,17,18],"2:0.............C.CGDACCDCDDAC2DB":[2,17,18],"2:0.............CC.GDADCDCDcCC2DB":[2,17,18],"2:0.............C.CGDACCDCDDAC2Dc":[2,17,18],"2:1..........CGD.CCBC.ABDB.cAC2CB":[2,11,16],"2:0...........GD.CCBC.ABDB.cAC2CB":[2,16,21],"2:0..........CG..CCBC.ABDB.cAC2CB":[2,16,21],"2:0..........CGD..CBC.ABDB.cAC2CB":[2,16,21],"2:0..........CGD..CBC.CBDB.cAC2CB":[2,16,21],"2:0..........CGD..CBC.CBDB.AAC2CB":[2,16,21],"2:0...............CGD.CCBC.ABDB.c":[1,16,21],"2:0..........CGD.CCBC.ABDB.cAC2.B":[2,16,21],"2:0..........CGD..CBC.CBDB.AAC2Cc":[2,16,21],"2:0...........GDCCCBCADBDBDcAC2DB":[3,16,21],"2:0..........CG.CCCBCADBDBDcAC2DB":[3,16,21],"2:0..........CGD.CCBCADBDBDcAC2DB":[3,16,21],"2:0..........CGDC.CBCADBDBDcAC2DB":[3,16,21],"2:0..........CGD.CCBCCDBDBDcAC2DB":[2,16,21],"2:0..........CGD..CBC..BDB.CAC2.B":[2,16,21],"2:0..........CGDC.CBCACBDBDcAC2DB":[3,16,21],"2:0..........CGDC.CBCACBDBDDAC2DB":[3,16,21],"2:0..........CGDC.CBCACBDBDDAC2Dc":[3,16,21]},{"1:1..........C....C....A.AB.A.AG.":[1,28],"1:1..........C....C.ABBA.AGBaBD2D":[1,23],"1:1..........CB...DCABBADAGBaDD2D":[2,15,16],"1:1..........CCBCCDCABBADAGBaDD2D":[3,11,12],"1:1..........C....C.ACCA.AGBaCD2D":[1,23],"1:1..........CC...DCACCADAGBaDD2D":[2,15,16],"1:1....................C.AGBACD2D":[1,23],"1:1..........CC...DA...ADAGBaDD2D":[2,15,16],"1:1..........C.BCCC.ABBA.AGBaCD2D":[2,12,17],"2:1..........C....C....A.AB.A.AG.":[1,28],"2:1..........C....C.ABBA.AGBaBD2D":[1,23],"2:1..........CB...DCABBADAGBaDD2D":[2,15,16],"2:1..........CCBCCDCABBADAGBaDD2D":[3,11,12],"2:1..........C....C.ACCA.AGBaCD2D":[1,23],"2:1..........CC...DCACCADAGBaDD2D":[2,15,16],"2:1....................C.AGBACD2D":[1,23],"2:1..........CC...DA...ADAGBaDD2D":[2,15,16],"2:1..........C.BCCC.ABBA.AGBaCD2D":[2,12,17]},{"0:1.........................DA3BD":[1,27],"0:1..........DA3..BBD..DAD..AHCBD":[2,21,26],"0:1..........D....B....DA...AB3.D":[1,27],"0:0...............BBD..DAD..AHCBD":[1,21,26],"0:1..........DA3BABBDBDDADCEAHCAA":[2,17,18],"0:1...............DA3..DAD..AHCBD":[1,21,26],"0:1.............BADA3DDDADCEAHCAA":[1,21,26],"0:1...............DA...DA3..AHC..":[1,25,26],"0:1.............BA..3DD..DCE..CAA":[1,17,22],"0:0..............ADA3DDDADCEAHCAA":[1,21,26],"0:0.............B.DA3DDDADCEAHCAA":[1,21,26],"0:0.............BA.A3DDDADCEAHCAA":[1,21,26],"0:0.............BAD.3DDDADCEAHCAA":[1,21,26],"0:0....................DAD..AHC..":[1,21,26],"0:0..............ADA3BDDADCEAHCAA":[1,21,26],"0:0...............DA3..DAD..AHCB.":[1,21,26],"0:0..............ADA3BDDADDEAHCAA":[1,21,26],"0:0...............DA3..DAD..AHCBA":[1,21,26],"0:0.............BA.A3DDDADCEDHCAA":[1,21,26],"0:0..............ADA3BDDADDEAHCCA":[1,21,26],"0:0.............B.DA3DADADCDAHCAE":[1,21,26],"0:1.............BA...BD...CEDA3AA":[1,27],"0:1..................BA...BDD3.CE":[1,26],"0:1..........D...AB...DDA.BEAB3BA":[2,14,19],"0:0...........A3BABBDBDDADCEAHCAA":[2,17,18],"0:0..........D.3BABBDBDDADCEAHCAA":[2,17,18],"0:0..................DDDADCEAHCAA":[1,21,26],"0:0...............BBDBDDADCEAHCAA":[1,21,26],"0:0..........DA3.ABBDBDDADCEAHCAA":[2,17,18],"0:0..........DA3B.BBDBDDADCEAHCAA":[2,17,18],"0:0.............BADA.3DDADCEAHCAA":[1,21,26],"0:0..........DA.BABB3BDDADCEAHCAA":[1,21,26],"0:0..............ADA3DDDADBEAHCAA":[1,21,26],"0:0..........DA3.ABBDBDDADBEAHCAA":[2,17,18],"0:0.............BADA.3DDADCEAHDAA":[1,21,26],"0:0..........DA.BABB3BDDADCEAHDAA":[1,21,26],"0:0..............ADA3DDDADBEAHCCA":[1,21,26],"0:0..........DA3.ABBDBDDADBEAHCCA":[2,17,18],"0:0..........DA3B.BBDBADADCDAHCAE":[2,17,18]},{"2:0....................CAE..EBABB":[1,26,27],"2:0...............CA3..CCE..EBABB":[2,16,21],"2:0.............BACA3CACCEACEBACB":[3,23,24],"2:0..........CA3BACCECAEBBACBBACB":[3,23,24],"2:0...............CAE..EBB..BBABB":[2,20,25],"2:0...............CA...EBE..BAB..":[1,16,21],"2:0..........CA3..CCE..EBB..BBABB":[2,26,27]},{"2:1.............................A":[1,29],"2:1...............AA...FCBBA3ACCB":[2,20,21],"2:1...............AA...FC...3ACCA":[1,20],"2:0...............AA...FCBB.3ACCB":[1,20,21],"2:0...............AA...FCBB.3ACCA":[1,20,21],"2:1..........AA...FCB..3ABBABBCCB":[3,22,27],"2:1..........AA...FC...3AB..BBCCA":[2,22,27],"2:0..........AA...FCB..3ABB.BBCCB":[2,22,27],"2:0..........AA...FCB..3ABB.BBCCA":[2,22,27],"2:1..........ACACGFCBAA3ABBABBCCB":[3,12,17],"2:1...............AC...FB...3ACCB":[1,20],"2:1..........AC...FB...3AB..BBCCB":[2,22,27],"2:1..........AC...FCBCG3ABBABBCCB":[2,15],"2:1....................A....F....":[1,25],"2:1...............A....F.BCGBBCCB":[2,22,27],"2:0....................A.BCGFBCCB":[1,22,27],"2:1........................G...CA":[1,24],"2:1...............AC.CGFCBBA3ACCB":[2,20,21],"2:1...............AC...FC...3A...":[1,20],"2:1..........AC...FC...3ABCGBBCCA":[2,22,27],"2:0......................BCGBBCCB":[1,22,27],"2:1...............A.ACGF.BAABBCCB":[3,17,22],"2:1....................A..CGF.CCB":[2,24,29],"2:0.......................CG..CCB":[1,24,29],"2:0.................ACGA.BAAFBCCB":[2,17,22],"2:1...............AC...FC.CG3ACCA":[2,24,29],"2:1...............AC...FA...3ACCA":[1,20],"2:1..........AC...FA...3AB..BBCCA":[2,22,27],"2:1..........AC...FCACG3ABAABBCCA":[3,16,17],"2:0.................ACG..BAABBCCB":[2,17,22]},{"2:0.....................EE...ACAA":[1,22,27],"2:0..............A....C.EE.C.ACCA":[2,28,29],"2:1..............A....C.EECC.ACBA":[3,28],"2:1..............A.EECC.BBCB.ACBA":[4,23,24],"2:0..............A.EE.C.BBCB.ACCA":[3,23,24],"2:1.....CEECACBBCCACAAB3BBCABACBA":[4,15,20],"2:1.............................C":[1,29],"2:1............E....B..A.B..AECBC":[2,27,28],"2:0............E....B..A.B..AECB.":[1,27,28],"2:1...........EE...BB..ABB..BACBC":[2,26],"2:1...........E....B...AB...BAECC":[2,25,26],"2:0...........E....B...AB...BAEC.":[1,25,26],"2:0............E...EB..ABB..BBCBC":[1,27,28],"2:0...........EE...BB..ABB..BACB.":[2,25,26],"2:1...........EE.A.BB.CABB.ABACBA":[3,14,19],"2:1............E.A..B.CA.B.AAECBA":[2,27,28],"2:1..............A....C....A....A":[1,19],"2:1...........E..A.B..CAB..ABAECA":[2,25,26],"2:0............E.A.EB.CABB.ABBCBA":[2,14,19],"2:1.............................A":[1,29],"2:1..........C....CEE..ACA.A3ACBC":[2,20,21],"2:0..........C....CEE..ACA..3ACBC":[1,20,21],"2:0..........C....CEE..ACA..3ACBA":[1,20,21],"2:1.....C....CEE..ACA..3BB.ABACBC":[3,20,25],"2:0.....C....CEE..ACA..3BB..BACBC":[2,20,25],"2:0.....C....CEE..ACA..3BB..BACBA":[2,20,25],"2:1.....CEEC.CBBC.ACAB.3BBCABACBC":[3,20,25],"2:1...........................A..":[1,27],"2:1...........E....BE...AC...AA..":[2,11,16],"2:1..........................A...":[1,26],"2:0...........E....B....AE...AA..":[1,11,16],"2:0...........E....B....AE...AC..":[1,11,16],"2:1...........EEC..BBC..AAB..ACBC":[3,17,18],"2:1.....................EE..AACBC":[2,22,27],"2:0.....................EE..AACB.":[1,22,27],"2:0..........CE...CB...ACE..3ACCA":[1,21,26],"2:0.....CE...CB...ACE..3BB..BACCA":[2,20,25],"2:1.....CE...CBE..ACB..3BA..BACCA":[3,22],"2:0..........CE...CB...ACE..3AACA":[1,21,26],"2:0.....CE...CB...ACE..3BB..BAACA":[2,20,25],"2:1..........C....C....AE.C.3CECB":[1,20],"2:1.....C....C....AE...3BEC.BCBCB":[2,21,26],"2:1.....C....CE...ABEC.3CBC.BAABA":[3,28,29],"2:0.....................EEC.AACBC":[1,23,28],"2:0..........C....CEEC.ACACA3ACBC":[2,20,25],"2:0..........C....CE...ACEC.3AABA":[1,20,21],"2:0.....CEE..CBBC.ACAB.3BBCABACBC":[3,20,25],"2:0..........C..C.CEEC.ACBB.3AABA":[1,20,21],"2:0........C.C.EC.CEBB.ACACA3ACBC":[2,23,28],"2:0.....C.EC.CEBC.ACAB.3BBCABACBC":[3,20,25],"2:0..........CE.C.CB.C.ACEB.3AABA":[1,21,26],"2:0........C.CE.C.CBEB.ACACA3ACBC":[2,23,28],"2:0.....CE.C.CBEC.ACAB.3BBCABACBC":[3,20,25],"2:0..........CE.C.CB.C.ACEB.3ABBA":[1,21,26],"2:0........C.CE.C.CBEB.ACBCA3ACBC":[2,23,28],"2:0.....CE.C.CBEC.ACBB.3BBCABACBC":[3,20,25],"2:0...............CE...ABE..BAA..":[1,16,21],"2:0..........CE...CBE..ACC..BAA..":[2,15,20],"2:0..........CEEC.CBBC.ACAB.BACBC":[3,17,18],"2:0...............C....CEEC.AACBC":[1,23,28],"2:0..........C....CEE..ABBC.BACBC":[2,20,25],"2:0.....C....CEE..ABBC.3CACABACBC":[3,22,23],"2:0.....CEEC.CBBC.ACAB.3BBC.BACBC":[2,20,25],"2:0...............C....CEE..ABAC.":[1,20,25],"2:0..........C....CEE..ABB..BBAC.":[2,20,25],"2:0.....C.EC.CEBC.ABAB.3CBCABBCBC":[3,22,23],"2:0.............C...EC..EBB.ACBCC":[1,26,27],"2:0........C.C.EC.CEBB.ABACA3CBCC":[2,20,25],"2:0.....CEEC.CBBC.ACAB.3BBC.BACBA":[2,20,25],"2:1............E.A..B.CA.BAAAECBA":[2,27,28],"2:0............E....B..A.BA.AECB.":[1,27,28],"2:1...........EE.A.BB.CABBAABACBA":[3,25,26],"2:1...........E..A.B..CAB.AABAECA":[2,25,26],"2:0...........E....B...AB.A.BAEC.":[1,25,26],"2:0...........EE...BB..ABBA.BACB.":[2,25,26],"2:1.....CEE.ACBB.CACA.B3BBAABACBA":[4,15,20],"2:0................EE..ACA..BACA.":[1,22,27],"2:1..............A.EE.CACA.ABACAA":[2,19],"2:1.....C...ACEE.CABB.B3CA.ABACAA":[3,15,20],"2:0.....C....CEE.AABB.B3CA.ABACAA":[2,15,20],"2:0.....C....CEE.AABB.C3CA.ABACAA":[2,15,20],"2:0..........CEE..CBB..ACAA.3ACBB":[1,21,26],"2:0.....CEE..CBB..ACA..3BBA.BACBB":[2,20,25],"2:0.....CEE..CBB.AACA.B3BBAABACBA":[3,14,19],"2:0..........CEE..CBB..ACAA.3ACBC":[1,21,26],"2:0.....CEE..CBB..ACA..3BBA.BACBC":[2,20,25],"2:0.....CEE..CBB.AACA.C3BBAABACBA":[3,14,19],"2:1........CACEECCCBBABACACA3ACBA":[3,18,19],"2:0...................C....C.AACA":[1,28,29],"2:0.............C..EECA.BBAC.AACA":[2,18,19],"2:1.............CA.EECC.BBAB.AACA":[3,24],"2:1..................C..EEC.AACBC":[1,23,28],"2:1..............A...CC.EECAAACBA":[2,14,19],"2:0..............A....C.EECAAACCA":[1,14,19],"2:1.............CA.EECC.BBABAACBA":[3,23,24],"2:0.........ACEECCCBBABACACA3ACBA":[3,18,19],"2:0........C.CEECCCBBABACACA3ACBA":[2,18,19],"2:0........C.CEEC.CBBA.ACAC.3ACBB":[2,18,23],"2:0........C.CEECACBBABACACA3ACBA":[2,18,19],"2:0..........C....CEE..ACA..3ACB.":[1,20,21],"2:0........CAC.ECCCEBABACACA3ACBA":[3,18,19],"2:0........CACE.CCCBEABACACA3ACBA":[3,18,19],"2:0....................ACAA.3ACBA":[1,21,26],"2:0..............C....CACACA3ACBA":[2,23,24],"2:0........C.CEECACBBACACACA3ACBA":[3,13,14],"2:0........C.CEEC.CBBA.ACAC.3ACBC":[2,18,23],"2:0........CACE.CCCBEABACBCA3ACBA":[3,18,19],"2:0................EEC..BBC.AACBC":[1,23,28],"2:0...........EE...BBC.ABBC.BACBC":[2,20,25],"2:0................E...ABE..BABC.":[1,16,21],"2:0...........EE.A.BBCCABBCABACBA":[3,14,19],"2:0..............A.EECC.BBCAAACBA":[2,14,19],"2:0..............A.EE.CABBCABACCA":[2,14,19],"2:0.....CEE.ACBBCCACAAB3BBCABACBA":[4,15,20],"2:0.....CEEC.CBBCCACAAB3BBCABACBA":[3,18,19],"2:0.....C.ECACEBCCACAAB3BBCABACBA":[4,18,19],"2:0.....CE.CACBECCACAAB3BBCABACBA":[4,18,19],"2:0.....CEEC.CBBCAACAAB3BBCABACBA":[3,15,20],"2:0.....C....CEE..ACA..3BB..BACB.":[2,20,25],"2:0.....CEEC.CBBC.ACAB.3BBC.BACB.":[2,20,25],"2:0.....CE.CACBECCACBAB3BBCABACBA":[4,18,19],"2:0.....CEEC.CBBCAACAAC3BBCABACBA":[3,15,20],"2:0................EEC.ACAC.BACB.":[1,22,27],"2:0................EECAACAACBACBA":[2,23,24],"2:0.....C....CEECAABBCC3CAACBACBA":[3,15,20],"2:0.....CEEC.CBBCAACAAC3BBCBBACBA":[4,23,24],"2:0............E...EB..ACB..BBCBC":[1,27,28],"2:0............E.A.EB.CACB.ABBCBA":[2,14,19],"2:0.....C.ECACEBCCABAAB3CBCABBCBA":[3,15,20],"2:0........CAC.ECCCEBABABACA3CBCA":[3,18,19]},{"1:1..........A....D..D.A2HB.DBAC.":[1,21],"1:1..........A...BD..BDA2HBBDBACB":[2,18,19],"1:1..........A..CBDCCBDA2HBBDBACB":[3,13,18],"1:1..........A..C.DCCD.A2HB.DBAC.":[2,13,18],"1:1..........aCACBDACBDA2HBBDBACB":[3,12,17],"1:1..........D....A..D.A2HB.DBAC.":[1,21],"1:1..........D...BA..BDA2HBBDBACB":[2,18,19],"1:1..........a...BDAABDA2HBBDBACB":[2,18,19],"1:1................DAD.A2HB.DBAC.":[1,21],"1:1..............B.DABDA2HBBDBACB":[2,18,19],"1:1...............a..D.D2HB.DBAC.":[1,21],"1:1..............Ba..BDD2HBBDBACB":[2,18,19],"1:1..........a....DAAD.A2HB.DBAC.":[1,21],"1:1...........CACB.DCBDA2HBBDBACB":[3,12,17],"1:1...........CAC..DCD.A2HB.DBAC.":[2,12,17],"1:1..........aCAC.DACD.A2HB.DBAC.":[2,12,17],"2:1..........A....D..D.A2HB.DBAC.":[1,21],"2:1..........A...BD..BDA2HBBDBACB":[2,18,19],"2:1..........A..CBDCCBDA2HBBDBACB":[3,13,18],"2:1..........A..C.DCCD.A2HB.DBAC.":[2,13,18],"2:1..........aCACBDACBDA2HBBDBACB":[3,12,17],"2:1..........D....A..D.A2HB.DBAC.":[1,21],"2:1..........D...BA..BDA2HBBDBACB":[2,18,19],"2:1..........a...BDAABDA2HBBDBACB":[2,18,19],"2:1................DAD.A2HB.DBAC.":[1,21],"2:1..............B.DABDA2HBBDBACB":[2,18,19],"2:1...............a..D.D2HB.DBAC.":[1,21],"2:1..............Ba..BDD2HBBDBACB":[2,18,19],"2:1..........a....DAAD.A2HB.DBAC.":[1,21],"2:1...........CACB.DCBDA2HBBDBACB":[3,12,17],"2:1...........CAC..DCD.A2HB.DBAC.":[2,12,17],"2:1..........aCAC.DACD.A2HB.DBAC.":[2,12,17]},{"0:0..............CB...DB...CH2AAD":[1,25,26],"0:0..........BBE.CAAC.DBCC.CH2AAD":[2,12,17],"0:0..........BBEACAABCDBCCBCH2ABD":[3,17,18],"0:0...............B....B....H2AAD":[1,25,26],"0:0..........BBE..AAD..BCC..H2AAD":[2,12,17],"0:0..........BBEA.AABD.BCCB.H2ABD":[3,17,18],"2:0..............CB...DB...CH2AAD":[1,25,26],"2:0..........BBE.CAAC.DBCC.CH2AAD":[2,12,17],"2:0..........BBEACAABCDBCCBCH2ABD":[3,17,18],"2:0...............B....B....H2AAD":[1,25,26],"2:0..........BBE..AAD..BCC..H2AAD":[2,12,17],"2:0..........BBEA.AABD.BCCB.H2ABD":[3,17,18]},{"2:1.........................A....":[1,25],"2:1....................A..F.AA2CB":[2,23,28],"2:0.......................F.AA2CB":[1,23,28],"2:1..................F.AA2C.CACCB":[3,25,26],"2:0..................F..A2C.CACCB":[2,25,26],"2:1..............B...AFAA2CACACCA":[4,18,19],"2:0..............B...AF.A2CACACCA":[3,18,19],"2:1.....ABCAAAGACBBCBAFAA2CACACCA":[4,15,20],"2:1.............................A":[1,29],"2:1..............A....B....FC..2A":[2,28,29],"2:0...................B....FC..2A":[1,28,29],"2:1.........AABC.BAGA.FBCB2ACACAA":[3,26,27],"2:0..........ABC.BAGA.FBCB2ACACAA":[2,26,27],"2:1.....ABC.AAGA.BBCB.FAA2AACACAA":[4,22,23],"2:0.....ABC..AGA.BBCB.FAA2AACACAA":[3,22,23],"2:1..................A....FAAA2CB":[1,23],"2:1...........BCA..GAC.BCBFAAA2CB":[2,12,17],"2:1............................A.":[1,28],"2:0...........BC...GAC.BCBFAAA2CB":[1,20,21],"2:0...........BC...GAA.BCBFAAA2CB":[1,20,21],"2:1......BCA..GAC..CBF.BA2CACACCB":[3,25,26],"2:0......BC...GAC..CBF.BA2CACACCB":[2,25,26],"2:0......BC...GAA..CBF.BA2CACACCB":[2,25,26],"2:1......BCAA.GACB.CBAFBA2CACACCA":[3,19],"2:0......BC.A.GACB.CBAFBA2CACACCA":[3,18,19],"2:0......BC.A.GAAB.CBAFBA2CACACCA":[3,18,19],"2:0...........B....GC...CA..CACCA":[1,25,26],"2:0......BC...GA...CB..BA2AACACCA":[2,21,22],"2:1..........ABC..AGA..BCB2ACACFB":[1,21,26],"2:1...............AB...AGC..CAA..":[1,20,25],"2:0...........BC..AGA..BCB2ACACFB":[1,21,26],"2:0..........A.C..AGA..BCB2ACACFB":[1,21,26],"2:0..........AB...AGA..BCB2ACACFB":[1,21,26],"2:0..........AB...AGC..BCB2ACACFB":[1,21,26],"2:0...........BC..AGA..ACB2ACACFB":[1,21,26],"2:0..........ABC..AGA..BCB2.CACFB":[1,21,26],"2:0...............AB...AGC..CAA..":[1,20,25],"2:1.....ABC..AGA..BCB..AA2AACACFB":[2,22,23],"2:1...............AB...AGC..BCB..":[1,21],"2:1..........AB...AGC..BCA..AAB..":[2,22,27],"2:0......BC..AGA..BCB..AA2AACACFB":[2,22,23],"2:0.....A.C..AGA..BCB..AA2AACACFB":[2,22,23],"2:0.....AB...AGA..BCB..AA2AACACFB":[2,22,23],"2:0.....AB...AGC..BCB..AA2AACACFB":[2,22,23],"2:0.....ABC..AGA..BCB..AA2A.CACFB":[2,22,23],"2:1.....ABCA.AGAC.BCBF.AA2CACACCB":[3,13,18],"2:1..................A....FABA2CB":[1,23],"2:1...........BCA..GAC.ACBFABA2CB":[2,12,17],"2:0................B....GC..ACAA.":[1,25,26],"2:1.....A....ABCA.BGAC.ACBFAAA2CB":[3,10,15],"2:0.....A....ABC..BGAC.ACBFAAA2CB":[2,15,20],"2:0.....A....ABC..BGAA.ACBFAAA2CB":[2,15,20],"2:0......BCA.AGAC.BCBF.AA2CACACCB":[3,13,18],"2:0.....A.CA.AGAC.BCBF.AA2CACACCB":[3,13,18],"2:0.....AB.A.AGAC.BCBF.AA2CACACCB":[3,13,18],"2:0.....ABC..AGAC.BCBF.AA2CACACCB":[3,15,20],"2:0.....ABC..AGAA.BCBF.AA2CACACCB":[3,15,20],"2:0.....ABCA.AGAC.BCBF.AA2C.CACCB":[3,13,18],"2:0......BCAAAGACBBCBAFAA2CACACCA":[4,18,19],"2:0.....A.CAAAGACBBCBAFAA2CACACCA":[4,18,19],"2:0.....AB.AAAGACBBCBAFAA2CACACCA":[4,18,19],"2:0.....ABC.AAGACBBCBAFAA2CACACCA":[4,15,20],"2:0.....ABCA.AGACBBCBAFAA2CACACCA":[4,13,18],"2:0.....ABC.AAGAABBCBAFAA2CACACCA":[4,15,20],"2:0......BCAA.GACB.CBAF.A2CACACCA":[4,7,12],"2:0.....ABC..AGA..BCB..AA2AACACCA":[3,15,20],"2:0.....AB...AGC..BCA..A2B..CACCA":[2,15,20]},{"2:1...............C....E....1..AC":[1,20],"2:1..........CA...EB...1A...BABAC":[2,11,16],"2:1.....CA...EB...1A...CCB..BACAC":[3,22,27],"2:1.....CACACEBCBB1ABCCCCbAFBACAB":[4,12,13],"2:1.............................C":[1,29],"2:1..........CA...EC...1ACACBABBC":[2,25,26],"2:1.....CA...EC...1AC..CCBACBACBC":[3,22,27],"2:1.....CAC..EBC..1AB..CCbACBACBC":[3,27,28],"2:1..........CAC..EBC..1ABACBAbBC":[3,16,17],"2:1..........CA...EB...1ACACBABCC":[2,11,16],"2:1...............C....E....1.BA.":[1,20],"2:1..........CA...EB...1A.A.BAbB.":[2,11,16],"2:1...........................B..":[1,27],"2:1.....CA...EB...1A...CCbA.BACB.":[3,22,27],"2:1.....CA.ACEB.BB1A.BCCCbAFBACAB":[4,18,19],"2:1........ACCA.BBEB.BC1A.AFBAbAB":[3,18,19]},{"0:0...............AC.B.AA.D.BA.BC":[1,25,26],"0:0..............DAC.DBAA.DDBA.BC":[1,25,26],"0:0..........ACCDDAACDBCCDCDBADBC":[2,17,22],"0:0...............AC.D.AA.B.BA.BC":[1,25,26],"0:0..........ACCD.AACB.CCDC.BADBC":[2,17,22],"0:0...............AC..DAA..BBA.BC":[1,25,26]},{"0:0..................B.B..D.ACDCD":[1,23,28],"0:0...............B..B.ACDD.AACAD":[2,27,28],"0:0..............DB..BBACDBDAACAB":[3,23,24],"0:0..............D...BBB..BDACDCB":[2,23,24],"0:0..........AADBDBDADBACDBDAACAB":[3,16,17],"0:0..........A....BA...ACAB.AACA.":[1,15,16],"0:0..........AA...BDAB.ACDD.AACA.":[2,16,21],"0:0..........AA...BDABBACDBDAACAB":[3,23,24],"0:0...............AA...BA...AC.CB":[1,20,21],"0:0..........AA...BA...AC...AACAB":[2,27,28],"0:0..........AA.BDBA.DBAC.BDAACAB":[2,27,28],"0:0.............B.AA.D.BA.D.AC.CD":[1,20,21],"0:0..........AA.B.BA.D.AC.D.AACAD":[2,27,28],"0:0.............BDAA.DBBA.BDAC.CB":[1,20,21],"0:0..............DA...BBA.BDAC.BB":[1,20,21],"0:0...............A....BA.D.AC.BD":[1,20,21],"0:0..........A...DBADBBACABDAACAB":[2,22,27],"0:0...............A....BA.B.AC.DD":[1,20,21],"0:0..........A....BADB.ACAD.AACAD":[2,22,27],"0:0..........AAD..BDA..ACD..AACAB":[3,16,17],"0:0...............AAD..BDA..ACDCB":[2,21,22],"0:0...............A....BC.B.AACA.":[1,27,28],"0:0...............A....BA.B.ACCA.":[1,20,21],"0:0...............A....BA.B.ACAC.":[1,20,21],"0:0..........AA...BDDBDACABBAACAB":[2,18,19],"0:0..........AADB.BDAD.ACDD.AACAD":[3,12,17],"0:0.............B.AADD.BDAD.ACDCD":[2,17,22],"0:0.............BD...DBBDDBDACDCB":[2,23,24],"0:0.............BDAADDBBDABDACDCB":[2,21,22]},{"0:0..........DB...DDCA.BBCC.ACDA.":[1,26,27],"0:0..........DB...DDCABBBCBCACDAB":[2,23,24],"0:0..........DB...DD.ABBB.BCAD.AB":[1,23,24],"0:0..........DBCABDDCACBBABAACDAB":[3,18,23],"0:0..............BDB..CDD..AAD..B":[1,15,16],"0:0..............BDBC.CDDC.AACD.B":[2,26,27],"0:0...............DB..BDD..CAD..B":[1,15,16],"0:0...............DBC.BDDC.CACD.B":[2,26,27]},{"0:0..........CD...BDB..AACA.ADAA.":[1,22,27],"0:1..........CD...BDBA.AACB.ADAA.":[2,23],"0:0..........CD...BDB..AACA.ADAB.":[1,22,27],"0:1..........CD...BDBACAACBCADACA":[3,28,29],"0:0...............C...CB...CA..CA":[1,28,29],"0:0..........CD...BDB.CAACACADACA":[2,22,27],"0:1..........CDBACBDCBCABABBADACA":[3,17],"0:0..........C....B..ACA..BCA..CA":[1,28,29],"0:0..........CD.ACBDBBCABABBADACA":[2,17,22],"0:0..........CDB.CBDCACABABBADACA":[3,21,22],"0:0..........CD.ACBDBBCABCBBADACA":[2,17,22]},{"0:0................A..ADA.BABB.AC":[1,28,29],"0:0..............ADAABAAaDADBBAAC":[2,22,23],"0:0..........DAA.AAaDBABBABDBBAAC":[3,22,23],"0:1..........DAABAAaDBABBACDBBAAC":[3,24],"0:0..........DAAB.AaDB.BBAC.BBAC.":[1,12,17],"0:0..........DAAB.AaDBABBACABBAAC":[2,28,29],"0:0..........DAAB.AaDB.BBAC.BBAD.":[1,12,17],"0:0..........DAAB.AaDBABBACABBAAD":[2,28,29]},{"0:1...............BDBB.AABC.DBDD.":[1,26,27],"0:0................DBB.AABC.DBDD.":[1,26,27],"0:0...............B.BB.AABC.DBDD.":[1,26,27],"0:0...............BDB..AABC.DBDD.":[1,26,27],"0:0................DBB.BABC.DBDD.":[1,26,27],"0:0...............B.BB.ADBC.DBDD.":[1,26,27],"0:0...............BDB..AABB.DBDD.":[1,26,27],"0:0................DBB.BABC.ABDD.":[1,26,27],"0:0...............BDB..AABB.DBDC.":[1,26,27],"0:1...............BDBABAABCADBDDA":[2,18,19],"0:1...............BD.ABAA.CADD.DA":[1,18,19],"0:0................D.ABAA.CADD.DA":[1,18,19],"0:0...............B..ABAA.CADD.DA":[1,18,19],"0:0................D.ABBA.CADD.DA":[1,18,19],"0:0...............B..ABAD.CADD.DA":[1,18,19],"0:0................D.ABBA.CAAD.DA":[1,18,19],"0:0...............B..ABAD.CADA.DA":[1,18,19],"0:0................DBABAABCADBDDA":[2,18,19],"0:0...............B.BABAABCADBDDA":[2,18,19],"0:0................DBABBABCADBDDA":[2,18,19],"0:0...............B.BABADBCADBDDA":[2,18,19],"0:0...................BBDBBADBDDA":[1,21,26],"0:0...............BDB.BAABAADBDDA":[2,22,23],"0:0................DBABBABCAABDDA":[2,18,19],"0:0...................BBDBBADBDCA":[1,21,26],"0:0...............BDB.BAABAADBDCA":[2,22,23],"0:1..........BDBABAABCA3DCCDDBDDA":[3,20,21],"0:1..........BD...AABB.3DBC.DBCC.":[1,26,27],"0:0...........D...AABB.3DBC.DBCC.":[1,26,27],"0:0..........B....AABB.3DBC.DBCC.":[1,26,27],"0:0...........D...BABB.3DBC.DBCC.":[1,26,27],"0:0..........B....ADBB.3DBC.DBCC.":[1,26,27],"0:0..........BD...AAB..3DBC.DBCC.":[1,26,27],"0:0..........B....ADBB.3ABC.DBCC.":[1,26,27],"0:0..........BD...AAB..3DBB.DBCC.":[1,26,27],"0:0...........D...BABB.ADBC.3BCC.":[1,26,27],"0:1..........BD...AABAB3DBCADBCCA":[2,18,19],"0:1..........BD...AA.AB3D.CADC.CA":[1,18,19],"0:0...........D...AA.AB3D.CADC.CA":[1,18,19],"0:0..........B....AA.AB3D.CADC.CA":[1,18,19],"0:0...........D...BA.AB3D.CADC.CA":[1,18,19],"0:0..........B....AD.AB3D.CADC.CA":[1,18,19],"0:0..........B....AD.AB3A.CADC.CA":[1,18,19],"0:0...........D...BA.ABAD.CA3C.CA":[1,18,19],"0:0..........B....AD.AB3A.CADD.CA":[1,18,19],"0:0...........D...AABAB3DBCADBCCA":[2,18,19],"0:0..........B....AABAB3DBCADBCCA":[2,18,19],"0:0...........D...BABAB3DBCADBCCA":[2,18,19],"0:0..........B....ADBAB3DBCADBCCA":[2,18,19],"0:0..........B....ADBAB3ABCADBCCA":[2,18,19],"0:0...........D...BABABADBCA3BCCA":[2,18,19],"0:0...........DBABAABCA3DCCDDBDDA":[3,20,21],"0:0..........B.BABAABCA3DCCDDBDDA":[3,20,21],"0:0...........DBABBABCA3DCCDDBDDA":[3,20,21],"0:0..........B.BABADBCA3DCCDDBDDA":[3,20,21],"0:0..............BBDBBA3DCCDDBDDA":[2,20,21],"0:0..........BDB.BAABAA3DCCDDBDDA":[3,17,18],"0:0...............BDBB.AABC.DBDD.":[1,26,27],"0:0...............BDBABAABCADBDDA":[2,18,19],"0:0...............BD.ABAA.CADD.DA":[1,18,19],"0:0..........B.BABADBCA3ACCDDBDDA":[3,20,21],"0:0...........DBABBABCAADCCD3BDDA":[3,24,29],"0:0..............BBDBBA3DCCDDBDCA":[2,20,21],"0:0..........BDB.BAABAA3DCCDDBDCA":[3,17,18]},{"0:1..........A..B.C..D.C..B.A.1CA":[1,27],"0:1..........A..BAC..DDC..DBA.1CD":[2,23,24],"0:1..........A...AC...DC...BA.1BC":[1,27],"0:1..........ADBBACDBDDCBDDBAD1CD":[3,21,22],"0:1..........AB...CD...CB...AD1CA":[1,27],"0:1..........ADB..CDD..CBD..AD1CA":[2,11,12],"0:1..........AD...CD...CB...A1BCA":[1,26],"0:0...............ADB..CDD..CBD..":[1,16,17],"0:1..........ADBB.CDBD.CBDB.AD1CA":[2,21,22],"0:1..........A..B.C..D.C..D.AB1CA":[1,27],"0:1..........A.BB.C.BD.C.DB.AB1CA":[2,22,23],"0:0...............A.BB.C.BD.C.DB.":[1,27,28],"0:1..........AD.B.CD.D.CB.D.AD1CA":[1,27],"0:0...............ADBB.CDBD.CBDB.":[1,26,27],"0:1..........ADB.ACDB.DCBD.BAD1BC":[2,21,22],"0:0...............ADB.ACDB.DCBD.B":[1,26,27]},{"0:0...............A....ED.ABBA.DA":[1,25,26],"0:0...............ADDABEACDABCBCC":[2,22,27],"0:0..........ABDAB2DBCAEACDABCBCC":[2,15,20],"0:0.........................BCBCC":[1,26,27],"0:0..........ABDB.2DBC.EACD.BCBCC":[2,15,20],"0:0...............AB.AB2DDCAEACDA":[1,20,25],"0:0..........AB...2DDABEABCABBCDA":[2,22,27]},{"0:0...................AB..BACBCCD":[1,25,26],"0:0..........CHGACBABBABACBACBCCD":[2,11,12],"0:0....................B..B.CBCCD":[1,25,26],"0:0..........CHGC.BABB.BACB.CBCCD":[2,11,12],"0:0................HGC..ABB.CACBD":[1,16,17],"0:0..............C.HGAA.ABBACACBD":[1,16,17]},{"0:0..........BD...D31D.BBAC.CABC.":[1,16,17],"0:0..........BD...D31DABBAACCABCA":[2,23,24],"0:0..........BCDCCD31DABBAACCABCA":[2,16,17],"0:0...............B..CCB..ACC..CA":[1,23,24],"0:0..........B...CDCD.AB31.DCBB.A":[1,21,22],"0:0..........B...CDCDCAB31DCCBBCA":[2,23,24],"0:0...............B...CDCD.AC31.C":[1,26,27],"0:0.............CCBCDDAD31ACCAACA":[2,23,28],"0:0..........BCDC.D31D.BBAC.CABCC":[1,16,17]},{"0:0..............BEA.CC4B.AACBABB":[1,15,20],"0:0......A...EB.CB4CCACCDDBACBADB":[2,23,28],"0:0......A.CBEBCAC4CDCACDCBCCBADB":[3,18,23],"0:0.....EABCBBbCAC4CDCACDCBCCBADB":[3,18,23],"0:0...............EA..B4B.CCCA.AA":[1,15,20]},{"0:0................A..A.C..4.AbAG":[1,24,29],"0:0...........A....C..A.ADA4.DbDG":[2,22,27],"0:0A...AADDA4DCBCADAAFDAACBCADbDG":[3,5,6],"0:0................C..A.A.A4.DbDG":[1,24,29],"0:0....AA..A4ACBCADAAFDAACBCADbDG":[2,10,15],"0:0...........D....C..AAD.A4AADBG":[1,24,29],"0:0....A.DDA4.CBCAADAFDAACBCDDbDG":[2,27,28],"0:0A....A....D....D...AADDA4DCDBG":[1,24,29],"0:0A...AA.DA4D.BCAD.AFDADCBCDCbDG":[2,27,28],"0:0......A....C....A..A.ADA4.DDBG":[1,24,29],"0:0A....AD...DC...DA..AAADA4ADDBG":[2,5,6],"0:0ADDAACACC4DCBCADAAFDAACBCADbDG":[3,6,11],"0:0.....A....D....D...AA.DA4A.DBG":[1,24,29],"0:0....AA.DA4D.BCAD.AFDA.CBCA.bDG":[2,27,28],"0:0...............A...ACADA4ADbDG":[1,24,29],"0:0A....C....D....D...AADDA4ADbDG":[2,20,21],"0:0A...AC.DA4D.BCAD.AFDADCBCADbDG":[2,27,28],"0:0....A..DA4..BCAA.AFDCACBCADbDG":[2,12,13],"0:0...............A...ACADA4ADDBG":[1,24,29],"0:0.....A....C....D...AA..A4ADDBG":[1,24,29],"0:0A....C....D....D...AADDA4ADDBG":[1,24,29],"0:0...........D....A..AAD.A4CADBG":[1,24,29],"0:0....A.DDA4.ABCAADAFDCACBCDDbDG":[2,27,28],"0:0.DDAA.ACC4.CBCAADAFDCACBCDDbDG":[2,27,28],"0:0...........D....A.AA.C.C4CDDBG":[1,24,29],"0:0...AA.DDC4.ACCA.CBFDCDCBCDDbDG":[2,27,28],"0:0......D....A....C.AAADDC4CACBG":[1,24,29],"0:0..........A....D...AD..A4A.DBG":[1,24,29],"0:0....A...A4A.DCAD.BFDD.CBCA.bDG":[2,27,28],"0:0...AAADDC4CACCADCBFDDACBCADbDG":[3,11,16],"0:0......D....A....C.AAAADC4CADBG":[1,24,29],"0:0...AA.DDC4.ACCA.CBFDAACBCCAbDG":[2,27,28],"0:0.....AD...CA...DC.AADADC4ADDBG":[2,25,26],"0:0..................AAADDC4CCDBG":[1,24,29],"0:0...AA..DC4..CCA..BFDADCBCCCbDG":[2,27,28],"0:0A.DAAC.CC4D.BCADDAFDAACBCDCbDG":[2,27,28],"0:0...............ADDAACACC4ACbDG":[1,24,29],"0:0..DAA..CC4..BCAADAFDCACBCACbDG":[2,12,13],"0:0...............ADDAACACC4ACDBG":[1,24,29],"0:0.....A....C....D...AA..A4DADBG":[1,24,29],"0:0.....A....C....D..AAAACC4DCDBG":[1,24,29],"0:0AD...CA...DC...DADAAAACC4ADDBG":[2,6,11]},{"0:0.......B....B..A.CABBG2A3CADBB":[1,21,22],"0:0....B..B.3..B.BA.CADBG2ADCADDB":[2,28,29],"0:0....BA.B.3B.B.BB.CADCG2ADbADDB":[3,20,25],"0:0.....A.B..B.B..B.CABCG2A3bADBB":[2,20,25],"0:0AGB.BBAB.3BAC.BCD2ADDbDADADADB":[4,20,21],"0:0AGB..BAB..BAC..CD2ABDbDA3ADABB":[3,20,21],"0:0AGBABBABA3BACBCCD2CDDbDCDADADB":[4,21,22],"0:0...ABA.BA3B.BBCB.CCDCG2CDbADDB":[4,13,14],"0:0............B....C.BBG2ACCADBB":[1,21,22],"0:0........A...BB...CDBBG2CDCADDB":[2,23,24],"0:0........A.B.BB.B.CDBCG2CDbADDB":[3,20,25],"0:0..........B.B..B.C.BCG2ACbADBB":[2,20,25],"0:0...AB..BA3..BBCA.CCDBG2CDCADDB":[3,13,14],"0:0............B..A.C.BBG2ACCADBB":[1,21,22],"0:0........A...BB.A.CDBBG2CDCADDB":[2,23,24],"0:0...A...BA...BB.A.CCBBG2C3CADBC":[2,28,29],"0:0...A.A.BA.B.BB.B.CCBCG2C3bADBC":[3,20,25],"0:0...A....A....B....CBA..23B..BC":[1,18,19],"0:0...AB...A3...BC...CDA..2DB..DB":[2,28,29],"0:0...ABA.BA3B.BBCB.CCDCG2CDDAbDB":[3,22,23],"0:0...A.A.BA.B.BB.B.CCBCG2C3DAbBC":[2,22,23],"0:0AGBA.BABA.BACB.CD2CBDbDC3ADABC":[3,21,22]}];
if(typeof module!=='undefined')module.exports=TideHints;

'use strict';
(()=>{
let number=0,level,board,historySteps=[],anim=null,hinted=[],message='',muted=false,buttons=[],finished=false;
const remaining=()=>level.moves-historySteps.length;
const view=createBayView(()=>muted);
const reef=createReef(view),storm=createStormView(view);
const {$,g,dialog,navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,tone,button,topBar}=view;
const T=Tide,ls=TideLevels, row=i=>Math.floor(i/5), X=i=>cx(i%5),Y=i=>238+row(i)*48;
const ballY=(b,c)=>238+48*(6-T.height(b,c))-37;
const mix=(a,b,f)=>a+(b-a)*f, smooth=x=>x*x*(3-2*x);
const fx=createRescueFx(view);
let coast="";
const S=TideState,animals=['海豹','企鹅'],colors=['#ff994c','#4bebe0'];
let side=0,storageOK=true,raw=null,slot=0;
function offline(e){
  if(storageOK)console.warn('浏览器未允许存档，成绩仅本局有效',e.name);
  storageOK=false;
}
try{
  slot=Progression.active(localStorage);
  raw=S.readSlot(localStorage,slot,ls,Progression);
}catch(e){offline(e)}
// 当前页面始终写回启动时的档位，其他标签换人不影响本页。
const saveKey=Progression.key(S.key,slot);
const saved=Port.restore(raw||S.restore(null,ls.length));
let dailyDay=null,checkpoint=null;
muted=saved.silent;
Voyage.restore(saved,ls,Port.day());
const routes=['全给海豹','全给企鹅','各送一颗'];
function save(){
  if(storageOK)try{const encoded=S.encode(saved,ls);
    localStorage.setItem(saveKey,encoded);
    if(localStorage.getItem(saveKey)!==encoded)throw Error('写入后校验失败')}catch(e){offline(e)}
}
function summary(b){
  return T.loads(level,b,side).map((n,i)=>animals[i]+n+'/'+level.targets[i]).join(' · ');
}
const canRoute=()=>T.canRoute(level,board);
function acceptState(l,s){
  const problem=T.validateState(l,s)[0];
  if(problem)openPanel('对局检查','无法恢复这一步',problem+'。已获奖励保留。',[['重新开始本关',()=>l===level?replay():load(saved.current)]]);
  return !problem;
}
let hammer=false,armed=false,drag=null,selected=-1,usedHint=false,combo=0,basket=[];
const unit=()=>level.targets||level.pearls.length?' 点':' 颗';
const special=k=>T.star(k)?'海星':T.ice(k)?'薄冰':T.buoy(k)?'浮标':'';
// 方块说明独立于解题提示，不触发求解、扣步或星级变化。
const tileTip=$('#tile-tip');
let tipOwner=-1;
function tileInfo(k){
  const name=special(k);
  if(!name)return null;
  if(T.ice(k))return [name+' · 先破冰，再消除',hammer?'首次命中只碎冰，锤击可直接清除':'首次命中只碎冰，方块会留下'];
  if(level.storm)return [name+(T.star(k)?' · 九格爆破':' · 横扫整行'),'与相邻海星或浮标交换可合击'];
  const trigger=hammer?'同色三消、锤击或连锁都能触发':'同色三消或连锁命中时触发';
  return [name+(T.star(k)?' · 引爆周围 3×3 格':' · 横扫所在整行'),trigger];
}
function hideTileTip(){tileTip.hidden=true;tipOwner=-1}
function showTileTip(i,hover=false){
  if(anim||finished||drag||dialog.open||port.open)return;
  const info=tileInfo(board[i]);
  if(!info){hideTileTip();return}
  // 悬停贴近目标格。选中或键盘聚焦时固定在棋盘上沿，留出整盘供观察。
  const docked=!hover||selected>=0;
  tileTip.classList.toggle('docked',docked);
  tileTip.style.top=(docked?179:Y(i)-38)/7.5+'%';
  tileTip.style.setProperty('--pin',(X(i)-144)/2.56+'%');
  tileTip.querySelector('strong').textContent=(docked?skins[T.color(board[i])][3].slice(0,2):'')+info[0];
  tileTip.querySelector('span').textContent=info[1];
  tipOwner=i;tileTip.hidden=false;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTileTip()});
window.addEventListener('blur',hideTileTip);
$('main').addEventListener('pointerdown',hideTileTip,true);
function theme(){
  coast=RescueFx.region(level.chapter);
  document.body.dataset.coast=coast;
  document.body.classList.toggle('night',number>=8&&!level.targets&&!level.turtle);
  document.body.classList.toggle('dawn',!!level.targets);
  document.body.classList.toggle('reef',!!level.turtle&&!level.storm);
  document.body.classList.toggle('storm',!!level.storm);
}
const starsDue=()=>level.clearStars&&T.starsLeft(board);
const lampText=b=>level.beacon==null?'':T.height(b,level.beacon)?'第 '+(level.beacon+1)+' 列灯珠待送':'灯珠已入篮';
const tasks=b=>[lampText(b),level.clearStars?'海星剩 '+T.starsLeft(b)+' 颗':''].filter(Boolean).join(' · ');
const targetText=()=>[lampText(board),level.goal>T.count(level,board)?'还差 '+(level.goal-T.count(level,board))+unit():'配重已满',starsDue()?'剩 '+starsDue()+' 颗海星':''].filter(Boolean).join(' · ');
function say(s){
  message=s;
  $('#status').textContent=level.name+'，剩余'+remaining()+'步，'+(level.targets?summary(board):'入篮'+T.count(level,board)+unit())+(lampText(board)?'，'+lampText(board):'')+(starsDue()?'，海星剩余'+starsDue()+'颗':'')+(level.storm?'，单步最高'+combo+'块，金牌目标'+level.gold+'块':'')+'。'+s;
}
function resetInput(){hideTileTip();drag=null;selected=-1;armed=false;hinted=[]}
function sync(){
  buttons.forEach((el,i)=>{
    el.disabled=!!anim||finished||board[i]==='.';
    const info=tileInfo(board[i]);
    if(info)el.setAttribute('aria-description',info.join('。'));
    else el.removeAttribute('aria-description');
    if(board[i]==='.')el.removeAttribute('aria-label');
    else el.setAttribute('aria-label',(row(i)+1)+'行'+(i%5+1)+'列 '+special(board[i])+skins[T.color(board[i])][3]);
  });
  menu.setAttribute('aria-label',level.storm?'风暴杯选关':dailyDay===null?'选择关卡':'挑战说明');
  gate.hidden=!level.targets;
  gate.disabled=!!anim||finished||!canRoute();
  gate.setAttribute('aria-label',level.reserve?(canRoute()?(side<0?'分配金球':'改派金球'):'清空中列后暂存'):'中列分给'+animals[side]+(canRoute()?'，点击切换':'，已固定'));
  tool.setAttribute('aria-label',level.hammer?(armed?'取消破冰锤':hammer?'破冰锤':'破冰锤已用'):'玩法');
  tool.setAttribute('aria-pressed',String(armed));
  undo.disabled=!!anim||finished||!historySteps.length;
  for(const b of [guide,menu,tool,restart,home])b.disabled=!!anim||finished;
  audioButton.setAttribute('aria-label',muted?'开启声音':'关闭声音');
}
// 失败时尚未必有棋盘，不能调用依赖 level 的 say，也不能误存失败关号。
function unavailable(next,reason){
  const valid=i=>ls[i]&&!TideLevelIssues.has(ls[i].id);
  const fallback=valid(saved.current)?saved.current:ls.findIndex((_,i)=>valid(i));
  const keep=level&&!finished;
  const back=()=>{
    if(!keep)load(fallback);
    else if(dailyDay!==null)visitPort();
    deck.show();
  };
  const actions=fallback<0?[['重新加载',()=>location.reload()]]:[
    keep?['返回当前页面',()=>{}]:['打开第 '+(fallback+1)+' 关',()=>load(fallback)],
    ['返回首页',back]
  ];
  openPanel(next?.name||'救援航线','本关暂不可用',reason+'。已获得的星星和奖励会保留。',actions);
  dialog.oncancel=e=>{e.preventDefault();dialog.querySelector('button').click()};
  return false;
}
function load(n,day=null){
  const next=day==='cup'?Port.cup[n]:day===null?ls[n]:Port.daily[Port.index(day)];
  const problems=T.validate(next);
  if(problems.length)return unavailable(next,problems[0]);
  deck.hide();port.hide();
  dailyDay=day;
  if(day===null)checkpoint=null;
  number=n;level=next;board=level.board;hammer=level.hammer;side=level.start;
  theme();
  historySteps=[];anim=null;finished=false;usedHint=false;combo=0;basket=[];
  resetInput();if(day===null){saved.current=n;save()}
  if(day===null&&!n)hinted=[17,18];
  if(day===null&&n===8)hinted=[16,15];
  if(day===null&&n===16)hinted=[20,21];
  if(level===ls[20])hinted=[17,22];
  if(level.id==='bay-0025')hinted=[18,19];
  if(level.storm&&n<2)hinted=n?[11,12]:[15,20];
  say(level.tip);sync();return true;
}
function rewind(){
  if(anim||!historySteps.length||!acceptState(level,historySteps.at(-1)))return;
  ({board,hammer,combo,basket,side}=historySteps.pop());finished=false;resetInput();say('已撤回 · 棋盘、步数和工具已恢复');sync();
}
function advise(){
  if(anim||finished)return;
  resetInput();
  if(level.reserve&&canRoute()){
    const d=T.destinations(level).find(i=>T.won(level,board,i));
    if(d!=null){usedHint=true;say('点暂存槽，选择'+routes[d]+'即可获救');sync();return}
  }
  const plan=S.hint(T,TideHints[level.storm?ls.length+Port.daily.length+number:dailyDay===null?number:ls.length+Port.index(dailyDay)],level,board,hammer,remaining(),side);
  if(!plan){
    say('这条路无法获救，请撤回换条路');sync();return;
  }
  usedHint=true;
  if(level.reserve&&canRoute()&&plan.side!==side){
    say('点暂存槽，选择'+routes[plan.side]+'，再点提示');sync();return;
  }
  if(!level.reserve&&plan.side!==side){
    say('先点分流板，把中列转向'+animals[plan.side]+'，再点提示');sync();return;
  }
  hinted=plan.action;armed=hinted.length===1;
  say(armed?'点金框里的方块，用破冰锤开路':'沿箭头交换，之后还需 '+(plan.steps-1)+' 步');sync();
}
function choose(i){
  if(finished||anim||board[i]==='.')return;
  hideTileTip();
  if(armed){perform([i]);return}
  if(selected===i){selected=-1;say(level.tip);return}
  if(selected>=0&&T.near(selected,i)){perform([selected,i]);return}
  selected=i;hinted=[];showTileTip(i);
  say(special(board[i])?'点相邻块交换 · 再点原块取消 · 查看不扣星':'再点上、下、左、右任意一块，交换位置');
}
function perform(action,offset=0){
  if(anim||finished)return;
  const result=T.move(board,action,hammer,level.storm);
  resetInput();
  if(!result){
    const [i,j]=action;
    if(T.near(i,j)&&board[i]!=='.'&&board[j]!=='.')anim={reject:true,action,offset,start:performance.now(),duration:.26};
    say(level.storm?'同色三连或相邻道具合击 · 不扣步':'要横竖连成至少 3 块同色 · 不扣步');tone(227,131);sync();return;
  }
  const smash=action.length===1;
  let time=smash?.2:.15,cargoOrder=basket;
  for(const round of result.rounds){
    round.basket=cargoOrder;
    for(let c=0;c<5;c++)if(T.height(round.before,c)&&!T.height(round.after,c))cargoOrder=cargoOrder.concat(c);
    round.from=T.count(level,round.before);round.to=T.count(level,round.after);
    round.begin=time;round.duration=round.to>round.from?.87:.53;
    time+=round.duration;
  }
  if(!acceptState(level,{board:result.board,hammer:result.hammer,combo,basket:cargoOrder,side}))return;
  historySteps.push({board,hammer,combo,basket,side});
  anim={...result,scores:RescueFx.scores(result.rounds,smash),action,offset,smash,basket:cargoOrder,start:performance.now(),duration:time,seen:-1};
  if(!level.storm)combo=Math.max(combo,result.rounds.length-Number(smash));
  say(smash?'破冰锤 · 开路！':'交换成功');tone(smash?210:410,smash?90:680);sync();
}
function openPanel(header,title,text,actions,won=false){
  hideTileTip();
  dialog.replaceChildren();dialog.classList.remove('arrival','prize','cup-list','cup-result','rank-panel','book','dispatch');dialog.classList.toggle('won',won);
  const add=(tag,str)=>{const el=document.createElement(tag);el.textContent=str;dialog.appendChild(el);return el};
  add('b',header);add('h2',title);if(text)add('p',text);
  for(const [name,fn] of actions){
    const el=add('button',name);el.onclick=()=>{dialog.close();fn()};
  }
  dialog.oncancel=e=>{e.preventDefault();if(finished)dialog.querySelector('button:last-of-type').click();else dialog.close()};
  dialog.showModal();
}
function help(){
  if(level.storm){
    openPanel('风暴杯 · 组合技','相邻道具直接交换','不必凑三连。海星配浮标，横扫海星落点及上下两排。双海星各自炸开两格内的菱形区域。双浮标同时清掉各自的行和列。清空整列让金球和珍珠入篮，达标救出海龟。',[['继续比赛',()=>{}],['风暴杯选关',()=>cupList()]]);
    const note=document.createElement('p');
    note.textContent='金牌目标 · 在一次交换及连消中清掉 '+level.gold+' 块，并在限步内获救。碎冰不算消除。提示只指向最短通关路线，本局使用后不能夺金。';
    dialog.insertBefore(note,dialog.querySelector('button'));return;
  }
  openPanel('冰湾三消 · 救援手册',level.turtle?'海星连锁，救出海龟':'清空整列，拉起伙伴','', [['继续救援',()=>{}],['选择关卡',()=>map()]]);
  const p=document.createElement('div');p.className='intro';
  for(const str of level.reserve?[
    '清空中列，金球先落在暂存槽。可以立刻分配，也可等其他列落球后再决定。',
    '点槽位可免费改派。'+(level.split?'各送一颗会给两篮各加 1 点。':'两颗球要一起送。'),
    '两篮分别达标才能上岸。不看提示，在 '+level.par+' 步内过关得三星。'
  ]:level.turtle?[
    '交换相邻方块，把带海星的方块和同色块连成一排。海星会炸开以自己为中心的 3×3 范围。',
    '锤击、浮标和其他海星也能引爆海星。范围重叠时，冰块只碎一层。',
    '清空整列让金球（1 点）和粉珠（2 点）入篮。第 23 关不能用锤，第 24 关还需清空海星。',
    '本关不用提示，'+level.par+' 步内过关得三星。撤回不扣星。'
  ]:level.targets?['左两列进橙篮救海豹，右两列进青篮救企鹅，两边分别达标。','第 18 关起，点棋盘下方的分流板，切换中列去向。改道不花步数。','中列落球后不能改道，撤回到落球前可以重选。金球 1 点，粉珠 2 点。','滑动或点两块交换，锤子花一步。不用提示，在 '+level.par+' 步内获救可得三星。']:['滑动或先后点相邻方块。横竖三连消除，四连穿列，五连或交叉清十字。','05 起每局一锤，花一步直接敲掉一块，包括冰罩。','09 起雪花块首次被消只碎冰。13 起粉色珍珠值 2 点，金球值 1 点。','15 起金色双箭头浮标被消或被锤，横扫所在行，也能震碎薄冰。','通关一星，不看提示二星，再用 '+level.par+' 步以内通关得三星。撤回不扣星。']){
    const item=document.createElement('p');item.textContent=str;p.appendChild(item);
  }
  if(level.beacon!=null||level.clearStars){
    const goal=document.createElement('p');
    goal.textContent=[level.beacon!=null?'金环中的灯珠值 2 点，必须清空第 '+(level.beacon+1)+' 列，让它入篮。':'',level.clearStars?'还要引爆棋盘上所有海星。':''].join('');
    p.prepend(goal);
  }
  const tip=document.createElement('p');
  tip.textContent='悬停或轻点特殊块查看效果，不扣步、不扣星。再点原块取消选择。用锤时轻点会直接敲击。';
  p.appendChild(tip);
  dialog.insertBefore(p,dialog.querySelector('button'));
}
function map(chapter=Chart.chapterOf(number)){
  Chart.show({dialog,openPanel,help,chapter,number,ls,saved,storageOK,load,map,onDeck:deck.open,cup:cupList});
}
// 每日题和风暴杯共享临时主线快照，在同一场比赛中重试或换题不覆盖它。
function suspendMain(){
  checkpoint={number,level,board,historySteps,hammer,combo,basket,side,usedHint,message};
}
function startCup(i){
  if(dailyDay===null)suspendMain();
  load(i,'cup');
}
function cupList(){
  const n=Port.medals(saved),inCup=!!level.storm,done=finished;
  const prize=n===6?'已解锁港口金色飞艇':n>=3?'再夺 '+(6-n)+' 金解锁金色飞艇':n?'再夺 '+(3-n)+' 金解锁流星雨':'首金点亮港口流星';
  const actions=inCup?[[done?'再战本场':'继续比赛',done?replay:()=>{}],['返回救援港',()=>visitPort()]]:
    [[port.open?'返回救援港':'返回本关',()=>{}]];
  openPanel('风暴杯  ·  金牌 '+n+' / 6','合击挑战',prize,actions);
  dialog.classList.add('cup-list');
  const grid=document.createElement('div');grid.className='cup-grid';
  Port.cup.forEach((l,i)=>{
    const r=saved.cup[i],btn=document.createElement('button');
    const emblem=document.createElement('i');
    emblem.setAttribute('aria-hidden','true');emblem.textContent=r.gold?'★':['≋','✦','✛','❄','✧','ϟ'][i];
    btn.appendChild(emblem);
    btn.className=r.gold?'champion':'';
    for(const [tag,text] of [['small',(r.gold?'金牌':r.best?'已通关':'第 '+(i+1)+' 场')+'  ·  '+l.moves+' 步'],['strong',l.name],['span','单步 '+r.best+' / '+l.gold+' 块']]){
      const el=document.createElement(tag);el.textContent=text;btn.appendChild(el);
    }
    btn.onclick=()=>{dialog.close();startCup(i)};
    grid.appendChild(btn);
  });
  const note=document.createElement('div');note.className='cup-note';
  note.textContent='海星或浮标相邻就能合击。单步消除达标且不用提示通关，赢得金牌。';
  dialog.querySelector('p').after(grid,note);
}
function cupWin(){
  const {newGold,improved}=Port.record(saved,level,combo,usedHint);
  const n=Port.medals(saved),next=Port.cup.slice(number+1).concat(Port.cup.slice(0,number)).find(l=>!saved.cup[l.index].gold);
  save();
  const unlock=newGold&&({1:'港口流星已点亮',3:'港口流星雨已点亮',6:'金色飞艇已抵港'})[n];
  const title=usedHint?'练习通关':combo>=level.gold?'金牌救援！':'救援成功！';
  const note=unlock||(usedHint?'不看提示再冲金':combo<level.gold?'单步再多消 '+(level.gold-combo)+' 块可夺金':improved?'刷新了个人纪录':'已达到金牌目标');
  const again=['再战本场',replay],more=next?['挑战 · '+next.name,()=>startCup(next.index)]:['查看风暴杯',cupList];
  const retry=usedHint||combo<level.gold;
  openPanel('风暴杯  ·  金牌 '+n+' / 6',title,'本局单步最高 '+combo+' / '+level.gold+' 块 · '+historySteps.length+' 步获救',
    [retry?again:more,retry?more:again,['返回救援港',()=>visitPort(unlock||'风暴杯 · 已获 '+n+' 枚金牌')]],true);
  dialog.classList.add('prize','cup-result');
  const info=document.createElement('div');info.className='loot';info.textContent=note;
  dialog.insertBefore(info,dialog.querySelector('button'));
}
function visitPort(text){
  if(anim)return;
  deck.hide();
  if(dailyDay!==null){
    if(checkpoint){
      if(!acceptState(checkpoint.level,checkpoint))return;
      ({number,level,board,historySteps,hammer,combo,basket,side,usedHint,message}=checkpoint);
      dailyDay=null;finished=false;checkpoint=null;
      theme();
    }else load(saved.current);
  }else if(finished)load(saved.current);
  resetInput();sync();port.show(text);
}
function depart(day){
  suspendMain();
  load(Port.index(day),day);
}
function resume(){
  port.hide();sync();say(historySteps.length?message:level.tip);
}
function ranking(){
  const players=Progression.players,rows=[{slot,best:saved.best}];
  if(storageOK)try{
    players.forEach((_,i)=>{
      if(i===slot)return;
      const data=S.readSlot(localStorage,i,ls,Progression);
      if(data)rows.push({slot:i,best:data.best});
    });
  }catch(e){offline(e)}
  const list=Progression.rank(rows);
  const empty=players.findIndex((_,i)=>!list.some(r=>r.slot===i));
  openPanel('同机挑战  ·  '+ls.length+' 关 / '+ls.length*3+' 星','星星榜',
    storageOK?'每关只计最高星，同星并列。点其他队员可换人。':'存档不可用，仅显示当前成绩，暂时无法换人。',
    [['返回救援港',()=>{}]]);
  dialog.classList.add('rank-panel');
  const box=document.createElement('div');box.className='standings';
  dialog.querySelector('p').before(box);
  for(const r of list){
    const own=r.slot===slot,el=document.createElement('button');
    el.disabled=own||!storageOK;el.className=own?'mine':'';
    for(const [tag,text] of [['b',r.place??'–'],['strong',players[r.slot]+(own?' · 我':'')],['span','通关 '+r.cleared],['em','★ '+r.stars]]){
      const part=document.createElement(tag);part.textContent=text;el.appendChild(part);
    }
    el.onclick=()=>switchPlayer(r.slot);
    box.appendChild(el);
  }
  if(empty>=0&&storageOK){
    const add=document.createElement('button');
    add.className='add-player';add.textContent='＋ 新队员 · '+players[empty]+'（'+rows.length+'/'+players.length+'）';
    add.onclick=()=>switchPlayer(empty);
    box.appendChild(add);
  }
}
function switchPlayer(id){
  dialog.close();
  openPanel('同机挑战','换成'+Progression.players[id]+'出航？',
    '已结算的星星、港口和金牌会保留。切换将结束当前未完成的一局。',[
      ['确认换人',()=>{
        try{
          Progression.select(localStorage,id);
          location.reload();
        }catch(e){offline(e);ranking()}
      }],['取消',ranking]
    ]);
}
function roster(page=Math.floor(saved.current/16)){
  const end=Math.ceil(ls.length/16),first=page*16;
  openPanel('伙伴 '+Port.residents(saved)+' / '+Port.capacity(saved),'救援名册','金色为已获救伙伴 · 点关号重新出航',[['返回港口',()=>{}]]);
  const grid=document.createElement('div');grid.className='roster';
  ls.slice(first,first+16).forEach((l,j)=>{
    const i=first+j;
    const el=document.createElement('button');el.textContent=String(i+1).padStart(2,'0')+' '+(saved.best[i]?(l.targets?'双伴':l.turtle?'海龟':'海豹'):'待救');
    if(saved.best[i])el.className='rescued';
    el.onclick=()=>{dialog.close();load(i)};grid.appendChild(el);
  });
  const pages=document.createElement('div');pages.className='harbor-pages';
  for(const d of [-1,1]){
    if(d===1)pages.append((page+1)+' / '+end);
    const el=document.createElement('button');el.textContent=d<0?'上一页':'下一页';
    el.disabled=page+d<0||page+d>=end;
    el.onclick=()=>{dialog.close();roster(page+d)};pages.appendChild(el);
  }
  dialog.querySelector('p').after(grid,pages);
}
function replay(){load(number,dailyDay)}
/** 结算时只读已保存的最高星。按钮立即可用，切换面板后旧动画自动销毁。 */
function celebrate(stars,previous){
  const stats=RescueFx.chapterScore(ls,saved,level.chapter,previous,stars);
  dialog.classList.add('arrival');
  const before=dialog.querySelector('h2'),header=dialog.querySelector('b');
  const node=(tag,cls,text='')=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  };
  header.className='result-label';
  header.textContent=String(number+1).padStart(2,'0')+'  ·  '+level.name;
  const sky=node('div','award-sky');
  const row=node('div','award-stars');
  row.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)row.appendChild(node('i',i<stars?'earned':'empty'));
  header.appendChild(node('span','star-text','★'.repeat(stars)+'☆'.repeat(3-stars)));
  sky.appendChild(row);
  if(stars===3){
    for(let i=0;i<16;i++){
      const bit=node('i','confetti');
      bit.style.cssText='--x:'+(3+i*29%94)+'%;--d:'+(i*131%460)+'ms;--paint:'+['#fe9f64','#a2fff5','#fff78c','#ff91b5'][i%4];
      sky.appendChild(bit);
    }
  }
  before.before(sky);
  const chapter=node('div','chapter-score');
  const title=node('div','chapter-line');
  title.append(node('span','',level.chapter+(stats.complete?' · 全章三星！':'')),
    node('span','', (stats.gain?'+'+stats.gain+' ★  ·  ':'')+stats.total+' / '+stats.max+' 星'));
  const track=node('div','progress-track');
  const bar=node('div','progress-fill');
  bar.style.setProperty('--before',String((stats.total-stats.gain)/Math.max(1,stats.total)));
  bar.style.width=(stats.total/stats.max*100)+'%';
  track.appendChild(bar);chapter.append(title,track);
  dialog.querySelector('button').before(chapter);
  if(combo>=2){
    const detail=dialog.querySelector('p');
    detail.prepend(node('span','peak',combo+' 连消 · '));
  }
}
function dispatchPanel(){
  resetInput();
  const forced=!remaining()||!T.options(board,hammer).next().value;
  const actions=T.destinations(level).map(d=>{
    const [a,b]=T.loads(level,board,d);
    return [routes[d]+'　'+a+'/'+level.targets[0]+' · '+b+'/'+level.targets[1],()=>{
      if(!canRoute()||!acceptState(level,{board,hammer,combo,basket,side:d}))return;
      anim={dispatch:true,from:side,to:d,start:performance.now(),duration:.48};
      tone(490,1130);sync();
    }];
  });
  actions.push(forced?['撤回上一步',rewind]:[side<0?'稍后分配':'保持原分配',()=>{}]);
  openPanel('浮桥暂存槽 · 2 颗金球',side<0?'送给谁？':'重新分配',summary(board)+'。下方是分配后的配重，左海豹，右企鹅。改派不扣步。',actions);
  dialog.classList.add('dispatch');
  dialog.oncancel=e=>{e.preventDefault();dialog.close();if(forced)rewind()};
}
function settleTide(){
  const a=anim;anim=null;
  if(a.reject){sync();return}
  if(a.dispatch)side=a.to;
  else{board=a.board;hammer=a.hammer;basket=a.basket}
  if(level.reserve&&canRoute()&&side<0){
    say('暂存 2 颗金球 · 点暂存槽分配');sync();
    if(!a.dispatch&&(!remaining()||!T.options(board,hammer).next().value||T.height(historySteps.at(-1).board,2))){
      dispatchPanel();return;
    }
  }
  if(level.storm)combo=Math.max(combo,a.cleared);
  const points=T.count(level,board),win=T.won(level,board,side);
  const noMoves=!T.options(board,hammer,level.storm).next().value;
  if(!win&&level.reserve&&canRoute()&&T.destinations(level).some(d=>T.won(level,board,d))){
    say('两篮还没配平 · 点暂存槽改派就能上岸');sync();
    if(!remaining()||noMoves)dispatchPanel();
    return;
  }
  if(win||!remaining()||noMoves){
    finished=true;sync();tone(win?540:316,win?1170:138,.38);
    if(win){
      if(level.storm){say('救援成功，单步最高 '+combo+' 块');cupWin();return}
      const stars=usedHint?1:historySteps.length<=level.par?3:2;
      if(dailyDay!==null){
        const award=Port.complete(saved,dailyDay,stars);save();
        const text=award?'建材 +'+award+' · 连续救援 '+saved.port.streak+' 天':'本日奖励已领取 · 可继续练习';
        openPanel('每日挑战 · '+level.name+'  '+'★'.repeat(stars),'今日救援成功！',text,
          [['返回救援港',()=>visitPort(text)],['再次挑战',replay]],true);
        return;
      }
      const previous=saved.best[number],first=!previous,newStar=stars===3&&saved.best[number]<3;
      const last=number===ls.length-1;
      saved.best[number]=Math.max(saved.best[number],stars);
      const earned=Voyage.record(saved,ls,number,stars,Port.day());
      const badge=first&&ls.every((l,i)=>l.chapter!==level.chapter||saved.best[i]);
      if(!last&&!TideLevelIssues.has(ls[number+1].id))saved.current=number+1;save();
      const reefOpen=first&&level.chapter==='珊瑚海'&&Port.reefOpen(saved);
      const unlock=newStar&&Port.ornaments.find(([,threshold])=>Port.stars(saved)===threshold);
      const lamp=first&&level.beacon!=null?(Port.lamps(saved)===8?'灯船已点亮！':'灯船 '+Port.lamps(saved)+'/8'):'';
      const reward=[lamp,badge?'获得'+level.chapter+'章徽':'',earned.length?'首页任务可领奖':'',previous&&stars>previous?'补星成功 +'+(stars-previous)+' ★':'',reefOpen?'珊瑚礁长成啦':'',first?'建材 +1 · 伙伴 +'+(level.targets?2:1):'',unlock?'解锁'+unlock[0]:''].filter(Boolean).join(' · ');
      say(level.targets?'两位伙伴都上岸啦！':level.turtle?'海龟获救！':'海豹获救！');
      openPanel(level.name+'　'+'★'.repeat(stars)+'☆'.repeat(3-stars),level.targets?'双舟救援成功！':level.turtle?'小海龟上岸啦！':'小海豹上岸啦！',
        (level.targets?summary(board):historySteps.length+' 步 · '+points+unit()+'入篮')+' · '+(stars===3?'三星救援！':usedHint?'不看提示再来一次吧':'再省一步可拿三星'),
        [[last?'查看航站与星级':Chart.next(number),()=>last?mapAfterWin():load(number+1)],['回港建设',()=>visitPort(reward||'欢迎回港')],[saved.best[number]<3?'补星 · 再试本关':'重玩本关',replay]],true);
      dialog.classList.add('prize');
      if(reward){
        const info=document.createElement('div');info.className='loot';info.textContent=reward;
        dialog.insertBefore(info,dialog.querySelector('button'));
      }
      celebrate(stars,previous);
    }else{
      say(level.targets?[summary(board),tasks(board)].filter(Boolean).join(' · '):targetText());
      openPanel(level.targets?level.name:level.name+' · '+points+' / '+level.goal,noMoves?'没有可交换的方块了':'绞盘停住了',
        message+'。'+level.clue,[['撤回上一步',rewind],['重新挑战',replay]]);
    }
    return;
  }
  if(level.targets){
    if(level.reserve&&canRoute()){
      say((side<0?'点暂存槽分配':routes[side]+' · 可改派')+' · '+(tasks(board)||summary(board)));sync();return;
    }
    const locked=level.switchable&&!T.height(board,2);
    const routeLost=locked&&level.targets.some((goal,i)=>goal>level.balls.reduce((v,_,c)=>v+(T.lane(c,side)===i?T.weight(level,c):0),0));
    const chain=a.scores.at(-1);
    say(routeLost?'中列送错了，撤回到放球前重新分流':(chain.chain>1?chain.chain+' 连消 · ':'')+(tasks(board)||summary(board)+(locked?' · 中列已入篮':'')));
    sync();return;
  }
  if(starsDue()&&points>=level.goal){
    say('配重已满 · 还需引爆 '+starsDue()+' 颗海星'+(hammer?'，试试破冰锤':''));
    sync();return;
  }
  const gain=points-a.rounds[0].from;
  if(level.storm){
    const fused=a.rounds[0].fusion;
    if(level.index===0&&fused&&historySteps.length===1){
      say('一击清掉三排！再消底排，清空整列');sync();return;
    }
    say((fused?storm.names[fused]+' · ':'')+'消除 '+a.cleared+' 块 · '+targetText());sync();return;
  }
  const chain=a.scores.at(-1);
  const feedback=a.rounds.some(r=>r.bursts.length)?'海星爆破':a.rounds.some(r=>r.waves.length)?'浮标横扫':a.rounds.some(r=>r.cracked.length)?'薄冰碎了，里面的方块还在':'清空整列才能入篮';
  say((chain.chain>1?chain.chain+' 连消 · ':'')+(gain?'入篮 +'+gain+unit():feedback)+' · '+targetText()+(hammer&&!T.options(board,false,level.storm).next().value?'，试用锤子':''));
  sync();
}
function mapAfterWin(){load(number);map()}
function pointerMove(e){
  if(!drag||e.pointerId!==drag.id)return;
  const factor=420/$('canvas').getBoundingClientRect().width;
  const dx=(e.clientX-drag.x)*factor,dy=(e.clientY-drag.y)*factor;
  const dist=Math.max(Math.abs(dx),Math.abs(dy)),i=drag.i;
  const j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):5*Math.sign(dy));
  drag.moved=dist>9;drag.to=drag.moved&&T.near(i,j)&&board[j]!=='.'?j:null;
  drag.frac=drag.to!==null?clamp(dist/48):0;
  if(drag.last!==drag.to){
    drag.last=drag.to;
    drag.preview=drag.to===null?null:T.move(board,[i,drag.to],hammer,level.storm)?.rounds[0];
  }
}
for(let i=0;i<30;i++){
  const b=button(X(i)-24,Y(i)-24,48,48,'',e=>{if(e.detail===0)choose(i)});
  b.className='cell';
  b.onpointerenter=e=>{if(e.pointerType!=='touch'&&!e.buttons)showTileTip(i,true)};
  b.onpointerleave=e=>{if(e.pointerType!=='touch'&&tipOwner===i)hideTileTip()};
  b.onfocus=()=>{if(b.matches(':focus-visible'))showTileTip(i)};
  // 触屏松手后才可能触发上一个按钮的 blur，不能关掉新格子的说明。
  b.onblur=()=>{if(tipOwner===i)hideTileTip()};
  b.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||drag||anim||finished)return;
    b.setPointerCapture(e.pointerId);drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,frac:0,to:null};
  };
  b.onpointermove=pointerMove;
  b.onpointerup=e=>{
    if(!drag||e.pointerId!==drag.id)return;
    pointerMove(e);const {to,moved,frac}=drag;drag=null;
    if(!moved){choose(i);return}
    if(armed){say('请轻点要敲碎的方块，或再次点锤取消');return}
    if(to===null){say('只能和上下左右相邻的方块交换');return}
    perform([i,to],frac);
  };
  b.onpointercancel=b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
  buttons.push(b);
}
const gate=button(146,516,252,48,'切换中列',()=>{
  if(!canRoute()||anim||finished)return;
  if(level.reserve){dispatchPanel();return}
  if(!acceptState(level,{board,hammer,combo,basket,side:1-side}))return;
  resetInput();side=1-side;tone(380,670);
  say('中列 '+T.weight(level,2)+' 点给'+animals[side]+' · 切换不扣步');sync();
});
const menu=button(160,7,143,48,'选择关卡',()=>{
  if(level.storm){cupList();return}
  if(dailyDay===null){map();return}
  openPanel('每日挑战 · '+level.name,'连续救援奖励','悬停或轻点特殊块可查看效果，不影响星级。每天首次挑战成功得 1 份建材。每连续七天，第 3 天额外得 1 份，第 7 天额外得 3 份。重玩只更新今日最高星。',[['继续挑战',()=>{}],['返回救援港',()=>visitPort()]]);
});
const home=button(4,6,151,49,'我的救援港',()=>visitPort());
const port=createPortView(view,saved,{resume,deck:()=>deck.show(),challenge:depart,cup:cupList,persist:save,select:roster,storage:()=>storageOK,ranking,player:Progression.players[slot]});
const audioButton=button(309,8,46,47,'关闭声音',()=>{muted=!muted;saved.silent=muted;save();tone(490,670);sync()});
const restart=button(359,8,47,47,'重玩本关',replay);
const undo=button(14,681,114,54,'撤回',rewind);
const tool=button(136,681,148,54,'玩法',()=>{
  if(!level.hammer){help();return}
  if(!hammer){say('本关锤子已用完 · 撤回可恢复');return}
  const on=!armed;resetInput();armed=on;
  say(on?'点要敲掉的方块 · 消耗一步 · 再点锤取消':level.tip);sync();
});
const guide=button(292,681,114,54,'提示',advise);
function drawTool(x,y){
  local(x,y,()=>{
    box(-3,-6,6,20,2,'#e69237',navy,2);
    box(-11,-11,22,10,2,'#94dfec',navy,2);
    line(-7,-8,6,-8,white,2);
  },.64);
}
function footer(){
  const score=anim?.scores?.[anim.seen];
  if(!level.storm&&(level.targets||level.turtle)&&score?.chain>1)fx.meter(score,0,true);
  else{box(9,651,402,25,12,'#0b597bd9');label(message,210,664,message.length>23?13:14)}
  for(let i=0;i<3;i++){
    const x=[14,136,292][i],w=[114,148,114][i],mid=x+w/2;
    const off=i===0&&!historySteps.length||i===1&&level.hammer&&!hammer;
    box(x,686,w,48,15,i===2?'#cd7f19':'#15608f',navy,2);
    box(x,681,w,48,15,off?'#93cbd9':i===2?'#ffda4f':i===1&&armed?'#ffb64b':'#e0f9ff',navy,2);
    line(x+18,686,x+w-18,686,i===2?'#fff2a6':white,2.5);
    const title=i===0?'撤回':i===2?'提示':level.hammer?(hammer?(armed?'取消锤击':'破冰锤 ×1'):'已用完'):'玩法';
    label(title,mid+14,706,title.length>4?16:18,navy);
    local(mid-(title.length>3?41:title.length===3?32:22),705,()=>{
      if(!i)path('M-10 -2Q11 -12 9 8M-4 -9L-11 -2L-3 3',null,navy,3);
      else if(i===2)path('M-4 5C-4 1 -9 1 -9 -4A9 9 0 1 1 9 -4C9 1 4 1 4 5ZM-3 9H3',null,navy,2.6);
      else if(level.hammer)drawTool(0,0);
      else{oval(0,0,10,10,navy);label('?',0,1,16)}
    });
  }
}
function arrow(i,j,t){
  local((X(i)+X(j))/2,(Y(i)+Y(j))/2,()=>{
    local(Math.sin(t*5)*3,0,()=>{
      path('M-16 -4H0V-11L16 0L0 11V4H-16Z',gold,navy,2);
      line(-13,-2,0,-2,'#fff4b0',2);
    })
  },Math.atan2(Y(j)-Y(i),X(j)-X(i)));
}
function tank(t,b,run){
  box(143,165,260,353,18,'#10496a',navy,3);
  const water=coast==='isles'?['#6e509d','#483579','#201d53']:coast==='echo'?['#429caa','#256693','#193b60']:['#39839e','#20577b','#133b60'];
  box(147,161,252,350,16,gradient(160,345,...water),coast==='isles'?'#ffdea0':'#d7fcff',3);
  for(let c=0;c<5;c++){
    const done=!T.height(b,c);
    box(cx(c)-21,170,42,332,13,done?'#22857588':'#08335370',done?'#7fffb7ab':'#88dff544',1.5);
    for(let r=0;r<6;r++)path('M'+(cx(c)-6)+' '+(236+r*48)+'l6 6 6 -6',null,done?'#a3ffcc':'#a3e8fa4a',3);
  }
  for(const x of [151,395])oval(x,170,3,3,'#d6fcff');
  if(!level.targets)path('M153 519L185 540H359L391 519Z','#d3ffff8f','#114f69',2);
  const top=Math.min(...level.balls.map((n,c)=>ballY(b,c)-26*(n-1)));
  if(!run&&!anim&&top>=264&&!level.targets){
    const intro=number===0&&!historySteps.length;
    const heading=level.beacon!=null&&!T.height(b,level.beacon)?'灯珠已入篮':level.beacon!=null?'清空金环灯珠下方的整列':level.storm?(/[E-H1-4]/.test(b)?'相邻道具可直接交换':'金球 1 点 · 粉珠 2 点'):level.turtle?(level.clearStars?'引爆全部海星':level.challenge?'无锤挑战':number===20?'海星也能参加同色三消':/[1-4]/.test(b)?'海星能引爆浮标':'海星能炸开周围九格'):dailyDay!==null?'每日挑战 · '+level.name:number>=8?(level.pearls.length?'珍珠 2 点 · 金球 1 点':'薄冰 · 首次消除只碎冰'):intro?'滑动方块 · 同色三连':number===1&&!historySteps.length?'下落也能触发连消':number===2&&!historySteps.length?'四连 · 打穿一列':number===3&&!historySteps.length?'交叉消除 · 十字清场':'救援目标';
    box(157,175,230,74,14,'#082e4bd9','#75cfe278',1.5);
    label(heading,272,198,17,gold);
    label('清空整列，收集 '+level.goal+unit()+(level.pearls.length?'':'金球'),272,226,15,white);
  }
}
function piece(x,y,k,lit,angle,s){
  tile(x,y,T.color(k),lit,angle,s);
  if(T.star(k))local(x,y,()=>{
    box(-22,-22,44,45,10,'transparent',lit?'#fff':gold,2.5);
    reef.star(11,-11,.92,angle-.22);
  },0,s);
  if(T.ice(k))local(x,y,()=>{
    path('M-22 -12L-12 -22H13L22 -11V13L11 22H-14L-22 12Z','#bbfaff45',lit?gold:'#bdfbff',3);
    path('M-21 -10L-12 -21H12L-21 5ZM-7 21L21 -3V11L11 21Z','#eefeff80');
    local(13,-13,()=>{
      oval(0,0,10,10,'#1073a7',white,1.4);
      for(let i=0;i<6;i++)local(0,0,()=>path('M0 0V-7M-2 -5L0 -3L2 -5',null,white,1.4),i*Math.PI/3);
    });
  },0,s);
  if(T.buoy(k))local(x,y,()=>{
    box(-23,-23,46,46,10,'transparent',gold,3);
    box(-19,6,38,15,6,navy,gold,1.5);
    path('M-14 13H14M-8 9L-14 13L-8 17M8 9L14 13L8 17',null,gold,2.5);
  },0,s);
}
function pearl(x,y,s=1){
  local(x,y,()=>{
    oval(0,0,12,12,gradient(-12,24,'#fffaff','#ffb1ed','#a35ace'),'#832e8b',1.6);
    oval(0,0,10.5,10.5,'transparent',white,1.4);
    label('2',0,.5,16,'#6d2683',900);
    shine(-8,-7,5);
  },0,s);
}
function cargo(c,k,x,y,s=1){
  if(!k&&level.beacon===c){
    const r=16*s;
    oval(x,y,r,r,'#ffef8288','#97521d',3*s);
    oval(x,y,r,r,'transparent','#ffe467',2*s);
    shine(x+r*.74,y-r*.74,5*s,gold);
  }
  (k===0&&level.pearls.includes(c)?pearl:ball)(x,y,s);
}
function drawBoard(t,b,pair,f,r,u){
  const q=clamp(u/.23),fall=clamp((u-.20)/.29);
  if(r){
    if(q<1){
      for(const i of r.hit){
        if(!r.cracked.includes(i))piece(X(i),Y(i),b[i],true,q*4,.96*(1-q*q));
        if(!r.cracked.includes(i))shine(X(i),Y(i),15*(1-q),white);
      }
      for(const {i,cross} of r.beams){
        line(X(i),177,X(i),503,'#fbdf58',15*(1-q));line(X(i),177,X(i),503,white,6*(1-q));
        if(cross){line(152,Y(i),392,Y(i),'#fbd44f',15*(1-q));line(152,Y(i),392,Y(i),white,6*(1-q))}
      }
    }
    for(const {i,to} of r.drops){
      const settle=i===to?0:Math.sin(Math.PI*clamp((u-.45)/.08))*2;
      piece(X(i),mix(Y(i),Y(to),fall*fall)-settle,r.after[to],false,0,.96);
    }
    fx.shards(r,u,X,Y);
    if(r.fusion)storm.effect(r,u,X,Y);
    const burst=clamp(u/.43);
    if(burst<1){
      for(const i of r.bursts){
        local(X(i),Y(i),()=>{
          const radius=11+56*Math.sqrt(burst);
          g.globalAlpha=1-burst;
          box(-radius,-radius,radius*2,radius*2,14,'#fff59566',gold,6);
          oval(0,0,radius,radius,'transparent',white,3);
          for(let k=0;k<5;k++)local(0,0,()=>reef.star(0,-radius,.78,burst*4),k*Math.PI*.4);
        });
      }
      for(const i of r.cracked){
        for(let k=0;k<8;k++){
          const a=k*Math.PI/4,d=13+burst*33;
          local(X(i)+d*Math.cos(a),Y(i)+d*Math.sin(a)+burst*burst*14,
            ()=>path('M-4 -7L5 1L-2 9Z','#95efff',white,1.5),a+burst*4,1-burst);
        }
      }
      for(const y of r.waves){
        const cy=Y(5*y);
        line(151,cy,394,cy,'#3ddcf4',24*(1-burst));line(151,cy,394,cy,white,7*(1-burst));
        for(const dir of [-1,1])local(272+dir*burst*116,cy,()=>path('M-7 -9L4 0L-7 9',null,gold,5),dir===1?0:Math.PI);
      }
    }
    return;
  }
  for(let i=0;i<30;i++)if(b[i]!=='.'&&!pair?.includes(i)){
    const lit=drag?.moved?drag.preview?.hit.includes(i):selected===i||hinted.includes(i)||drag?.i===i;
    piece(X(i),Y(i),b[i],lit,0,lit?.955+.04*Math.sin(t*7):.96);
  }
  if(pair){
    const [i,j]=pair;
    for(const [a,d] of [[j,i],[i,j]])piece(mix(X(a),X(d),f),mix(Y(a),Y(d),f),b[a],drag?drag.preview?.hit.includes(d):a===i,0,.98);
    if(drag&&!drag.preview)for(const k of pair)box(X(k)-22,Y(k)-22,44,44,10,'#ff525233','#ff6d62',3);
    if(drag?.preview?.fusion){
      const k=drag.preview.fusion;
      storm.banner(storm.names[k],'松手发动',.5,storm.hues[k]);
    }
  }else if(hinted.length===2)arrow(...hinted,t);
  else if(hinted.length===1)drawTool(X(hinted[0])+12,Y(hinted[0])-14+Math.sin(t*6)*4);
}
/** 双舟港单独绘制两套升降动画，配重和路线始终取自规则层。 */
function penguin(t,safe){
  const bob=2*Math.sin(t*3);
  local(0,bob,()=>{
    oval(0,-44,37,43,'#173253',navy,3);
    oval(0,-31,28,31,white);
    for(const k of [-1,1]){
      oval(k*12,-52,17,20,white);
      oval(k*12,-56,4,5,navy);oval(k*11,-57,1.5,1.5,white);
      oval(k*21,-46,6,3,'#ffa496');
      local(36*k,safe?-40:-25,()=>oval(0,0,10,23,'#1c4667',navy,2),k*(safe?1.1+Math.sin(t*7)*.35:-.5));
    }
    path('M-10 -46Q0 -53 10 -46L0 -37Z','#ffa129','#b76327',2);
    path('M-32 -70C-29 -102 32 -103 32 -70Z','#30dccc',navy,3);
    oval(2,-95,8,8,white,navy,2);
    box(-35,-79,70,11,5,'#8fffde',navy,2);
    path('M-27 -30Q0 -21 28 -30',null,'#f9b233',9);
    oval(0,-8,53,13,'#00b7b2',navy,3);
    oval(0,-11,44,7,'#80fff0');
    oval(-15,-11,11,6,'#ffaf36',navy,2);oval(15,-11,11,6,'#ffaf36',navy,2);
  });
}
function lift(i,amount,t){
  const top=163+241*i,c=colors[i],p=clamp(amount/level.targets[i]),y=top+200-93*p;
  box(12,top,118,222,22,'#133450b0',navy,2);
  const bg=coast==='isles'?['#65418f','#d57e91','#4591aa','#24407b']:coast==='echo'?['#ffb477','#ffe8a6','#53c7ca','#146a98']:['#fff8db','#ffdb98','#63d6d4','#1994ad'];
  box(16,top+4,110,214,18,gradient(top,218,...bg));
  box(15,top+38,112,3,1,'#fffbdf');
  for(let j=0;j<3;j++){
    const wave=top+200+j*6;
    path('M18 '+wave+'q13 -7 26 0t26 0t26 0t25 0',null,'#bdfff8',2);
  }
  for(let k=0;k<5;k++)line(25,top+110+k*20,31,top+110+k*20,navy,2);
  pulley(71,top+19,14,-p*6);
  if(i===0)local(71-.78*75,y,()=>seal(0,t,p===1,(top+23-y)/.78),0,.78);
  else{
    rope(71,top+23,71,y-62);
    local(71,y,()=>penguin(t,p===1),0,.84);
  }
  box(18,top+105,106,9,4,navy);
  box(20,top+106,102,5,2,p>=1?c:'#ffffffc2');
  if(p>=1){
    box(22,top+159,98,32,15,navy,c,2);
    label('已上岸',71,top+175,15,gold);
  }
  if(p>=1)for(let z=0;z<4;z++)shine(29+z*28,top+50+15*Math.cos(t*3+z),6,white);
}
function drawHarbor(t,b,pair,frac,r,u,bank,a,dt){
  const sending=anim?.dispatch,route=sending?anim.to:side;
  if(sending)bank=smooth(clamp(dt/anim.duration));
  const left=T.loads(level,b,side),right=sending?T.loads(level,b,route):r?T.loads(level,r.after,side):left;
  const loads=left.map((v,i)=>mix(v,right[i],bank));
  if(coast)fx.coast(coast,t);
  else{
  box(0,0,420,750,0,gradient(0,580,'#ff957a','#ffeac0','#79d3d7','#238dac'));
  oval(78,132,43,43,'#fff5bf');
  path('M0 287L79 180L142 278L302 185L420 272V515H0Z','#57b5bf');
  path('M0 314L115 268L245 325L420 270V650H0Z','#2086a3');
  for(let z=0;z<32;z++)line((z*153+9*t)%450-20,320+z*11,(z*153+9*t)%450+8,320+z*11,'#b1f8ed90',3);
  }
  for(let i=0;i<2;i++)lift(i,loads[i],t);
  topBar(0,number,level,remaining(),'冰湾三消');
  for(let i=0;i<2;i++){
    const x=144+132*i,c=colors[i];
    box(x,73,125,38,18,navy);
    oval(x+15,92,6,6,c);label(animals[i]+' '+Math.round(loads[i])+'/'+level.targets[i],x+69,92,17,white);
  }
  box(18,122,106,29,14,navy);label(level.chapter,71,137,16,gold);
  box(147,122,254,29,14,navy);
  label(tasks(r&&bank>.5?r.after:b)||'左两列给海豹　右两列给企鹅',274,137,15,gold);
  tank(t,b,r);
  if(!anim&&Math.max(...level.balls.map((n,c)=>T.height(b,c)*48+26*(n-1)))<236){
    box(158,176,228,61,12,'#103553e8');
    label(level.reserve?(T.height(b,2)?'中列清空后 · 金球暂存':'点暂存槽 · 免费改派'):number===16?'两边都要达到目标':'中列可分流 · 入篮后锁定',272,195,16,gold);
    label('金球 1 点 · 粉珠 2 点',272,220,14);
  }
  drawBoard(t,b,pair,frac,r,u);
  if(a?.smash&&dt<.25)local(X(a.action[0]),Y(a.action[0])-30+dt*145,()=>drawTool(0,0),-1+dt*5,2);
  for(let c=0;c<5;c++){
    const i=T.lane(c,side);
    box(cx(c)-19,505,38,7,3,colors[i]||gold,navy,1.3);
  }
  const open=level.switchable&&T.height(b,2);
  const centers=[207,337],ys=loads.map((n,i)=>583+16*clamp(n/level.targets[i]));
  const slots=[0,0];
  const seat=(i,k)=>[centers[i]-36+k%4*24,ys[i]+23-Math.floor(k/4)*18];
  for(let i=0;i<2;i++){
    const x=centers[i],y=ys[i];
    for(const dx of [-49,49])rope(x+dx,515,x+dx,y);
    box(x-58,y-7,116,44,12,navy,colors[i],3);
    box(x-58,y+27,116,14,6,colors[i],navy,2);
    for(let n=0;n<5;n++)line(x-43+n*22,y+30,x-49+n*22,y+37,'#12375188',4);
  }
  if(level.reserve){
    const ready=!T.height(b,2);
    box(148,521,248,39,15,navy,gold,2);
    if(!ready||side>=0)label(!ready?'暂存槽':routes[side],207,541,16,gold);
    box(264,525,127,31,12,ready?gold:'#32576d');
    label(!ready?'清空中列':side<0?'分配金球 ›':'改派金球 ›',327,541,15,ready?navy:white);
  }else{
  const dir=side?'→':'←';
  box(148,521,248,39,15,navy,colors[side],2);
  label((T.height(b,2)?'中列 ':'已送 ')+dir+' '+animals[side],209,541,16,colors[side]);
  box(274,525,117,31,12,open?gold:'#32576d');
  label(open?'点此换向 ⇄':level.switchable?'已入篮':'固定分流',332,541,15,open?navy:white);
  path('M272 561L'+centers[side]+' 574',null,colors[side],4);
  }
  const place=(c,k,d,used)=>{
    const i=c===2&&d===2?k:T.lane(c,d);
    return i<0?[192+k*32,541]:seat(i,used[i]++);
  };
  const oldSlots=[0,0];
  for(const c of r?.basket??basket){
    for(let k=0;k<level.balls[c];k++){
      const [x,y]=place(c,k,route,slots),[ox,oy]=place(c,k,side,oldSlots);
      cargo(c,k,mix(ox,x,bank),mix(oy,y,bank)-(sending&&c===2?30*Math.sin(bank*Math.PI):0),.8);
    }
  }
  for(let c=0;c<5;c++){
    if(!T.height(b,c))continue;
    const i=T.lane(c,side);
    for(let k=0;k<level.balls[c];k++){
      const y=ballY(b,c)-26*k,land=r&&!T.height(r.after,c);
      const p=clamp((u-.20-k*.025)/(land?.34:.29));
      if(land){
        const [dx,dy]=place(c,k,side,slots);
        const py=mix(y,dy,p*p);
        cargo(c,k,mix(cx(c),dx,smooth(clamp((py-505)/(dy-505)))),py,1-p*.2);
        if(k===0)fx.splash(dx,dy-8,u,colors[i]||gold);
      }else cargo(c,k,cx(c),r?mix(y,ballY(r.after,c)-26*k,p*p):y);
    }
  }
  if(r&&r.to>r.from&&bank>0){
    for(let i=0;i<2;i++)if(right[i]>left[i])label('+'+(right[i]-left[i]),centers[i],580-10*bank,18,gold);
  }
}
const burstTitle=r=>r.waves.length?'星浪连锁':r.bursts.length>1?'海星连爆':'海星爆破';
function scene(t,dt){
  const a=anim&&!anim.reject&&!anim.dispatch?anim:null;
  let pair=null,frac=0,r=null,u=0,b=board;
  if(a){
    const index=a.rounds.findLastIndex(s=>s.begin<=dt);
    if(index>=0){
      r=a.rounds[index];u=dt-r.begin;b=r.before;
      if(a.seen!==index){
        a.seen=index;
        const n=index+1-Number(a.smash);
        const type=r.fusion?storm.names[r.fusion]:r.bursts.length?burstTitle(r):r.waves.length?'浮标横扫':r.cracked.length?'薄冰碎裂':r.beams.some(x=>x.cross)?'十字清场':r.beams.length?'四连穿透':n>1?n+' 连消！':n?'三消':'破冰';
        say((n>1&&!type.includes('连消')?n+' 连消 · ':'')+type+' · '+(level.reserve&&T.height(b,2)&&!T.height(r.after,2)?'金球进入暂存槽':r.to>r.from?'入篮 +'+(r.to-r.from)+unit():'消除 '+(r.hit.length-r.cracked.length)+' 块'));
        if(r.fusion)tone(180,1560,.47);
        else if(r.bursts.length)tone(1400,180,.39);
        else if(r.waves.length)tone(120,880,.36);
        else if(r.cracked.length)tone(1650,670,.17);
        else tone(470+index*90,760+index*100);
      }
    }else if(!a.smash){pair=a.action;frac=mix(a.offset,1,smooth(clamp(dt/.15)))}
  }else if(anim?.reject){pair=anim.action;frac=anim.offset?anim.offset*(1-smooth(clamp(dt/.26))):Math.sin(Math.PI*clamp(dt/.26))*.87}
  else if(drag&&drag.to!==null&&!armed){pair=[drag.i,drag.to];frac=drag.frac}
  const bank=r?smooth(clamp((u-.54)/.22)):0;
  const points=r?mix(r.from,r.to,bank):T.count(level,b);
  if(r&&r.to>r.from&&bank>0&&!r.heard){r.heard=true;tone(840,1340,.23)}
  if(level.targets){
    drawHarbor(t,b,pair,frac,r,u,bank,a,dt);
    footer();return;
  }
  const livePeak=level.storm&&r?Math.max(combo,a.rounds.slice(0,a.seen+1).reduce((n,v)=>n+v.hit.length-v.cracked.length,0)):combo;
  const starCount=level.clearStars?T.starsLeft(r&&u>.23?r.after:b):0;
  // 终关留最后一段升程给海星，纯爆破也会触发升降。
  const removingLast=level.clearStars&&r&&T.starsLeft(b)&&!T.starsLeft(r.after);
  const clearFraction=removingLast?smooth(clamp((u-.16)/.35)):Number(!starCount);
  const progress=Math.min(1,points/level.goal)*(level.beacon!=null&&T.height(b,level.beacon)?.8+.2*(r&&!T.height(r.after,level.beacon)?bank:0):1)*(level.clearStars?.77+.23*clearFraction:1),by=548+59*progress;
  if(coast)fx.coast(coast,t);
  else if(level.storm)storm.sky(t);
  else if(level.turtle)reef.sea(t);
  else backdrop(t,number,historySteps.length);
  rope(75,161,75,144);rope(96,123,289,123);rope(309,144,309,by);
  pulley(96,144,21,-13*progress);pulley(289,144,21,-13*progress);
  if(level.turtle){
    reef.rescue(585-progress*279,t,progress>=1);
    box(147,117,254,37,15,navy);
    label(level.beacon!=null?lampText(r&&bank>.5?r.after:b)+(level.hammer?'':' · 无锤'):level.storm?'单步最高 '+livePeak+' / '+level.gold+' 块  ·  '+(usedHint?'练习中':livePeak>=level.gold?'可夺金':'冲金'):level.clearStars?'清星挑战  ·  剩余 '+starCount+' 颗海星':level.challenge?'无锤挑战  ·  仅靠交换过关':level.chapter+'  ·  海星爆破 3 × 3',274,136,16,gold);
  }else seal(585-progress*279,t,progress>=1);
  if(progress>=1)for(let i=0;i<5;i++)shine(15+i*28,203-14*Math.sin(i*4+t*4),6+3*Math.sin(i+t*5),i%2?white:gold);
  tank(t,b,r);
  drawBoard(t,b,pair,frac,r,u);
  if(a?.smash&&dt<.25)local(X(a.action[0]),Y(a.action[0])-30+dt*145,()=>drawTool(0,0),-1+dt*5,2);
  for(const x of [167,377])rope(x,515,x,by+12);
  box(159,by-10,226,51,13,navy,navy,2);
  let slot=0;
  const bx=i=>188+i%6*34,sy=i=>by+24-Math.floor(i/6)*20;
  for(const c of r?.basket??basket){
    for(let k=0;k<level.balls[c];k++){
      cargo(c,k,bx(slot),sy(slot),.9);slot++;
    }
  }
  for(let c=0;c<5;c++){
    if(!T.height(b,c))continue;
    for(let k=0;k<level.balls[c];k++){
      const y=ballY(b,c)-26*k,land=r&&!T.height(r.after,c);
      const p=clamp((u-.20-k*.025)/(land?.34:.29));
      if(land){
        cargo(c,k,mix(cx(c),bx(slot),clamp((p*p-.71)/.29)),mix(y,sy(slot),p*p),1-p*.1);
        if(k===0)fx.splash(bx(slot),sy(slot)-10,u,level.beacon===c?'#ffa2e2':gold);
        slot++;
      }else cargo(c,k,cx(c),r?mix(y,ballY(r.after,c)-26*k,p*p):y);
    }
  }
  box(154,by-11,236,9,4,'#ffbf38',navy,2);
  box(154,by+29,236,14,5,'#ffac23',navy,2);
  for(let j=0;j<9;j++)line(168+j*25,by+32,161+j*25,by+39,'#bc5b1b',4);
  if(r&&level.storm&&(r.fusion||a.seen>Number(a.smash))){
    const count=a.seen+1-Number(a.smash);
    const removed=a.rounds.slice(0,a.seen+1).reduce((n,v)=>n+v.hit.length-v.cracked.length,0);
    storm.banner(r.fusion?storm.names[r.fusion]:count+' 连消','已消 '+removed+' 块',u/.5,storm.hues[r.fusion]||gold);
  }else if(r&&a.scores[a.seen].chain>1){
    if(!level.turtle)fx.meter(a.scores[a.seen],u);
  }else if(r&&(r.bursts.length||r.cracked.length||r.waves.length||r.beams.length||a.seen>=1||r.to>r.from)){
    const chain=a.seen+1-Number(a.smash);
    const text=r.bursts.length?burstTitle(r):r.waves.length?'浮标横扫':r.cracked.length?'薄冰碎裂':chain>1?chain+' 连消':r.beams.length?r.beams.some(x=>x.cross)?'十字爆破':'四连穿透':'+'+(r.to-r.from)+unit();
    box(13,179,118,35,17,'#083651e6');label(text,72,197,17,gold);
  }
  topBar(points,number,level,remaining(),'冰湾三消');footer();
}
const deck=createVoyageView(view,saved,{slot,reef,penguin,save,openPanel,load,map,visitPort,
  resume,port,resetInput,storage:()=>storageOK,active:()=>historySteps.length>0});
function tick(now){
  if(!level||deck.open){deck.draw(fx.reduce.matches?0:now*.001);requestAnimationFrame(tick);return}
  if(port.open){port.scene(now*.001);requestAnimationFrame(tick);return}
  // 系统减少动态效果模式下保留操作结果与文字反馈，省去中间演出。
  if(fx.reduce.matches&&anim)settleTide();
  const dt=anim?(now-anim.start)*.001:0;
  scene(fx.reduce.matches?0:now*.001,dt);
  box(2,3,154,54,15,navy);box(10,10,142,41,18,'#126482','#4dacc1',1.2);
  path('M22 31L35 19L48 31H44V42H26V31Z',gold);
  box(32,33,6,9,1,navy);label(slot?Progression.players[slot]+' · 港口':'救援港',91,31,slot?15:18);
  if(Port.balance(saved)>=(Port.projects[saved.port.built]?.[1]??Infinity))oval(134,21,5,5,'#ff7553',white,1);
  if(dailyDay!==null){
    box(161,8,146,45,15,navy);
    label((level.storm?'杯赛':'每日')+' · '+level.name+(level.storm?' ▾':''),234,31,level.storm?14:16,gold);
  }
  if(anim&&dt>=anim.duration)settleTide();
  requestAnimationFrame(tick);
}
function followLink(){
  const cup=/^#cup([1-6]?)$/.exec(location.hash);
  const front=location.hash==='#home';
  const rank=location.hash==='#rank',harbor=rank||location.hash==='#port';
  const n=front||harbor||cup?saved.current:Number(location.hash.slice(1))-1;
  if(!Number.isInteger(n)||!ls[n])return false;
  dialog.close();
  if(load(n)){
    if(front)deck.show();if(harbor)visitPort();if(rank)ranking();
    if(cup){if(cup[1])startCup(Number(cup[1])-1);else cupList()}
  }
  try{history.replaceState({deck:front},'',location.pathname+location.search)}catch(error){console.warn('无法移除直达关号',error.name)}
  return true;
}
window.addEventListener('hashchange',followLink);
if(!followLink()){
  const front=history.state?.deck!==false;
  if(load(saved.current)&&front)deck.show();
}
requestAnimationFrame(tick);
})();

})();
