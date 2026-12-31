// 自动生成，修改 bay-view.js / demo-app.js 后运行 node bundle.cjs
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
function topBar(points,number,level,steps,menuTitle,levelLabel=String(number+1).padStart(2,'0')+' · '+level.name){
  box(0,0,420,61,0,'#0a395a');
  local(30,30,()=>{
    oval(0,0,17,17,'#ff633b',white,3);oval(0,0,8,8,navy,white,2);
    for(let i=0;i<4;i++)local(0,0,()=>box(-4,-17,8,9,1,white),i*Math.PI/2+.6);
  });
  label(menuTitle||'拉我一把！',59,31,23,white,900,'left');
  if(menuTitle){
    box(163,13,139,36,17,'#106586','#51b7ce',1.4);
    label(levelLabel,223,31,15,white);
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
(()=>{
let number=0,level,board,historySteps=[],anim=null,hinted=[],message='',muted=false,buttons=[],finished=false;
const remaining=()=>level.moves-historySteps.length;
const {$,g,dialog,navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,tone,button,topBar}=createBayView(()=>muted);
let hover=[];
const cy=r=>282+r*48;
function announce(s){
  message=s;$('#status').textContent=level.name+'，剩余'+remaining()+'步，'+score(level,board)+'颗。'+s;
}
function refresh(){
  buttons.forEach((b,i)=>{
    b.disabled=board[i]==='.'||!!anim||finished;
    if(!b.disabled)b.setAttribute('aria-label',(Math.floor(i/5)+1)+'行'+(i%5+1)+'列 '+skins[board[i]][3]+'，拆'+removeGroup(board,i).length+'颗扣');
  });
}
function start(n){
  number=n;level=levels[n];board=level.rows.join('');historySteps=[];anim=null;finished=false;hover=[];hinted=n===0?removeGroup(board,0):[];announce(level.tip);refresh();
}
function back(){
  if(anim)return;
  if(!historySteps.length){announce('还没拆扣，试着点一片同色扣');return}
  board=historySteps.pop();finished=false;hinted=[];hover=[];announce('已撤回，换一组试试');refresh();
}
function hint(){
  if(anim||finished)return;
  const solution=solve(level,board,remaining());
  if(solution.points<level.goal){
    hinted=[];announce('这条路最多收 '+solution.points+' 颗，撤回再选');return;
  }
  const i=solution.steps[0];hinted=removeGroup(board,i);
  announce('试试'+skins[board[i]][3]+'，可以拆掉 '+hinted.length+' 颗扣');
}
function act(i){
  if(anim||finished||board[i]==='.')return;
  const before=board,group=removeGroup(board,i);
  historySteps.push(before);board=play(before,i);hinted=[];hover=[];
  const from=score(level,before),to=score(level,board);
  const moving=[];
  for(let c=0;c<5;c++){
    const a=topRow(before,c),b=topRow(board,c);
    if(a===b)continue;
    for(let j=0;j<level.balls[c];j++){
      const slot=from+moving.filter(x=>x.bank).length;
      moving.push({x:cx(c),y:cy(a)-36-j*26,endX:b===5?cx(0)+12+slot%6*34:cx(c),endY:cy(b)-36-j*26,bank:b===5,delay:.17+j*.055+c*.016,slot});
    }
  }
  anim={before,group,from,to,moving,start:performance.now(),dur:to>from?1.16:moving.length?.81:.52,heard:0};
  tone(before[i]==='X'?800:410,120);
  announce(before[i]==='X'?'闪电横扫！':'拆下 '+group.length+' 颗扣');refresh();
}
function settle(){
  const {from,to,before,group}=anim;anim=null;
  const win=to>=level.goal,last=!remaining();
  if(win||last){
    finished=true;refresh();
    if(win)tone(523,1047,.45);else tone(330,165,.45);
    const final=number===levels.length-1;
    $('dialog b').textContent='第 '+(number+1)+' 关 · '+level.name+'　'+to+' / '+level.goal;
    dialog.classList.toggle('won',win);
    $('dialog h2').textContent=win?(final?'冰湾全员获救！':'小海豹上岸啦！'):'绞盘停住了';
    $('dialog p').textContent=win?(final?'三次救援圆满完成。试着不看提示再救一次。':'金球压下配重篮，救生圈升到了安全线。下一站 · '+levels[number+1].name):'还差 '+(level.goal-to)+' 颗。'+['清空整列，金球才会落进篮子。','左边三列刚好 8 颗，右下的单扣可以不拆。','先拆左侧整片蓝扣，再用闪电。'][number];
    const [a,b]=dialog.querySelectorAll('button');
    a.textContent=win?(final?'从头再救一次':'下一关'):'重新挑战';
    b.textContent=win?'重玩本关':'撤回上一步';
    a.onclick=()=>{dialog.close();start(win?(number+1)%levels.length:number)};
    b.onclick=()=>{dialog.close();if(win)start(number);else back()};
    announce(win?'小海豹上岸啦！':'还差 '+(level.goal-to)+' 颗');dialog.showModal();return;
  }
  const split=before[12]==='X'&&group.includes(12)&&before[10]==='B';
  announce(split?'闪电把蓝扣切成两片了，试试撤回':to>from?(number===0&&remaining()===2?'入篮 +'+(to-from)+' 颗！相邻同色一起拆，继续吧':'入篮 +'+(to-from)+' 颗！还差 '+(level.goal-to)+' 颗'):'球还在挡板上，打通整列才能入篮');refresh();
}

dialog.oncancel=e=>{e.preventDefault();dialog.querySelectorAll('button')[1].click()};
for(let i=0;i<25;i++){
  const b=button(cx(i%5)-24,cy(Math.floor(i/5))-24,48,48,'',()=>act(i));
  b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!anim)hover=removeGroup(board,i)};
  b.onpointerleave=()=>hover=[];b.onfocus=()=>{if(b.matches(':focus-visible'))hover=removeGroup(board,i)};b.onblur=()=>hover=[];buttons.push(b);
}
const sound=button(309,8,46,47,'关闭声音',()=>{muted=!muted;sound.setAttribute('aria-label',muted?'开启声音':'关闭声音');tone(490,670)});
button(359,8,47,47,'重玩本关',()=>start(number));
button(20,680,183,53,'撤回',back);button(217,680,183,53,'提示',hint);
function machine(t,points,dt){
  const progress=Math.min(1,points/level.goal);
  const basketY=548+progress*59;
  rope(75,161,75,144);rope(96,123,289,123);rope(309,144,309,basketY);
  pulley(96,144,21,-progress*13);pulley(289,144,21,-progress*13);
  seal(585-progress*279,t,progress>=1);
  if(progress>=1)for(let i=0;i<5;i++)shine(15+i*28,203-14*Math.sin(i*4+t*4),6+3*Math.sin(i+t*5),i%2?white:gold);
  box(143,165,260,353,18,'#10496a',navy,3);
  box(147,161,252,350,16,gradient(160,345,'#508ca7','#225374','#133b60'),'#d7fcff',3);
  for(let c=0;c<5;c++){
    box(cx(c)-21,171,42,332,13,'#0833536b','#88dff544',1.5);
    for(let r=0;r<5;r++){
      const i=r*5+c,x=cx(c),y=cy(r);
      path('M'+(x-6)+' '+(y-2)+'l6 6 6 -6',null,'#a3e8fa66',3);
      if(board[i]!=='.'){
        const lit=(hover.length?hover:hinted).includes(i);
        tile(x,y,board[i],lit,0,lit?.958+.038*Math.sin(t*7):.96);
      }
    }
  }
  for(const x of [151,395])oval(x,170,3,3,'#d6fcff');
  path('M153 519L185 540H359L391 519Z','#d3ffff8f','#114f69',2);
  for(let c=0;c<5;c++){
    const r=topRow(board,c);
    if(r===5||anim&&topRow(anim.before,c)!==r)continue;
    for(let j=0;j<level.balls[c];j++)ball(cx(c),cy(r)-36-j*26);
  }
  for(const x of [167,377])rope(x,515,x,basketY+12);
  box(159,basketY-10,226,51,13,'#0c3856',navy,2);
  for(let j=0;j<(anim?anim.from:Math.round(points));j++)ball(188+j%6*34,basketY+24-Math.floor(j/6)*20,.9);
  if(anim){
    const p=clamp(dt/.36);
    for(const i of anim.group){
      const x=cx(i%5),y=cy(Math.floor(i/5));
      if(p<1)tile(x,y+85*p*p-35*p,anim.before[i],false,p*10,1-p*p);
      for(let j=0;j<5;j++){
        const u=clamp(dt/.49);
        if(u<1)shine(x+Math.sin(j*5)*u*37,y+Math.cos(j*5)*u*32+u*u*48,6*(1-u),j%2?white:gold);
      }
    }
    if(anim.before[12]==='X'&&p<1)line(152,378,392,378,'#ffe78c',(1-p)*11);
    for(const m of anim.moving){
      const k=clamp((dt-m.delay)/(m.bank?.48:.3)),u=k*k;
      const dest=m.bank?basketY+24-Math.floor(m.slot/6)*20:m.endY;
      ball(m.x+(m.endX-m.x)*clamp((u-.72)/.28),m.y+(dest-m.y)*u-(k===1?Math.sin(clamp((dt-m.delay-(m.bank?.48:.3))/.12)*Math.PI)*6:0),m.bank?1-.1*k:1);
      if(k===1&&m.bank&&dt-m.delay<.67)shine(m.endX,dest-12,10);
    }
  }
  box(154,basketY-11,236,9,4,'#ffbf38',navy,2);
  box(154,basketY+29,236,14,5,'#ffac23',navy,2);
  for(let j=0;j<9;j++)line(168+j*25,basketY+32,161+j*25,basketY+39,'#bc5b1b',4);
  if(anim&&dt>.62&&anim.to>anim.from){
    label('+'+(anim.to-anim.from),76,sealTextY(progress,dt),25,gold);
  }
}
function sealTextY(progress,dt){return 585-progress*279-120-22*(dt-.62)}
function hud(points){
  topBar(points,number,level,remaining());
  box(15,651,390,25,12,'#0b597ba8');label(message,210,664,14,white);
  for(const x of [20,217]){
    const undo=x===20;
    box(x,685,183,50,16,undo?'#156593':'#bb6921',navy,2);
    box(x,680,183,49,16,undo?'#dbf8ff':'#ffd647',navy,2);
    line(x+18,685,x+165,685,undo?white:'#fff2a6',3);
    label(undo?'撤回':'提示',x+105,705,19,navy);
    local(x+66,704,()=>{
      if(undo)path('M-10 -2Q11 -12 9 8M-4 -9L-11 -2L-3 3',null,navy,3);
      else{path('M-4 5C-4 1 -9 1 -9 -4A9 9 0 1 1 9 -4C9 1 4 1 4 5ZM-3 9H3',null,navy,2.6)}
    });
  }
}
function frame(now){
  const t=now*.001,dt=anim?(now-anim.start)/1000:0;
  let points=score(level,board);
  if(anim){
    points=anim.from;
    let landed=0;
    for(const m of anim.moving)if(m.bank){
      const k=clamp((dt-m.delay-.48)/.18);
      points+=k*k*(3-2*k);if(k>0)landed++;
    }
    if(landed>anim.heard){tone(400+landed*58,600+landed*79);anim.heard=landed}
  }
  backdrop(t,number,historySteps.length);machine(t,points,dt);hud(points);
  if(anim&&dt>=anim.dur)settle();
  requestAnimationFrame(frame);
}
start(0);requestAnimationFrame(frame);
})();

})();
