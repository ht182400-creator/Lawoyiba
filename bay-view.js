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
