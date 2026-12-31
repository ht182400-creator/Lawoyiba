// 从网页项目同步，修改后请运行 node wx-source/build.cjs
'use strict';const {round,trace}=require('./paths');
function createView(g,isMuted){g.lineJoin='round';g.lineCap='round';
const navy='#0c3856',white='#f6ffff',gold='#ffd449';
const fill=color=>{g.fillStyle=color;g.fill()};
function stroke(c,w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function box(x,y,w,h,r,c,line,sw=1){
  g.beginPath();round(g,x,y,w,h,r);fill(c);if(line)stroke(line,sw);
}
function oval(x,y,w,h,c,line,sw=1){
  g.beginPath();g.save();g.translate(x,y);g.scale(w,h);g.arc(0,0,1,0,Math.PI*2);g.restore();fill(c);if(line)stroke(line,sw);
}

function path(d,c,line,w=1){trace(g,d);if(c)fill(c);if(line)stroke(line,w)}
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
  const glow=g.createRadialGradient?g.createRadialGradient(32,168,15,32,168,48):g.createLinearGradient(32,120,32,216);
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
  if(turns>=0)box(5,324,61,26,13,'#0c526edb');
  if(turns>=0)label('安全线',35,337,14);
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
  if(g.setLineDash)g.setLineDash([2,6]);line(x,y,a,b,'#b3753a',3);if(g.setLineDash)g.setLineDash([]);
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

return {g,navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,topBar};}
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

function createRescueFx(view,Tide){
  const {g,box,oval,local,line,path,gradient,shine,label,clamp,skins,white,navy,gold}=view;
  const reduce={matches:false};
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

function stage(g,isMuted){
const view=createView(g,isMuted),reef=createReef(view),storm=createStormView(view);
const {navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,topBar}=view;
let T;const fx=createRescueFx(view,{color:k=>T.color(k)});
function draw(state,t,dt){
const {number,level,board,historySteps,anim,hinted,message,side,hammer,armed,drag,selected,usedHint,combo,basket,lab,won,tone,say}=state;
T=state.T;const coast=RescueFx.region(level.chapter),dailyDay=state.mode==="daily"?number:null;
const remaining=()=>level.moves-historySteps.length,showingWin=()=>won;
const summary=b=>T.loads(level,b,side).map((n,i)=>animals[i]+n+"/"+level.targets[i]).join(" · ");
const animals=['海豹','企鹅'],colors=['#ff994c','#4bebe0'];
const routes=['全给海豹','全给企鹅','各送一颗'];

const unit=()=>level.targets||level.pearls.length?' 点':' 颗';

const lampText=b=>level.beacon==null?'':T.height(b,level.beacon)?'第 '+(level.beacon+1)+' 列灯珠待送':'灯珠已入篮';
const tasks=b=>[lampText(b),level.clearStars?'海星剩 '+T.starsLeft(b)+' 颗':''].filter(Boolean).join(' · ');

const row=i=>Math.floor(i/5), X=i=>cx(i%5),Y=i=>238+(row(i)-(lab?.frame??0))*48;
const ballY=(b,c)=>lab?Math.max(201,Y((level.rows-T.height(b,c))*5)-37):238+48*(6-T.height(b,c))-37;
const mix=(a,b,f)=>a+(b-a)*f, smooth=x=>x*x*(3-2*x);

const occupied=(b,i)=>!!b?.[i]&&b[i]!=='.'&&!T.queued(b[i]);

function drawTool(x,y){
  local(x,y,()=>{
    box(-3,-6,6,20,2,'#e69237',navy,2);
    box(-11,-11,22,10,2,'#94dfec',navy,2);
    line(-7,-8,6,-8,white,2);
  },.64);
}

function footer(){
  if(showingWin()){
    const result=level.targets?summary(board):'配重 '+T.count(level,board)+' / '+level.goal;
    box(14,654,392,78,20,navy,gold,2);
    label(level.next?'第一湾救援成功':level.stage===2?'两只海龟都上岸啦！':'救援成功！',210,679,23,gold);
    label(result+'  ·  用了 '+historySteps.length+' 步',210,710,16,white);
    for(const x of [51,369])shine(x,682,10,gold);
    return;
  }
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
  if(!showingWin()&&!lab&&!run&&!anim&&top>=264&&!level.targets){
    const intro=number===0&&!historySteps.length;
    const heading=level.beacon!=null&&!T.height(b,level.beacon)?'灯珠已入篮':level.beacon!=null?'清空金环灯珠下方的整列':level.storm?(/[E-H1-4]/.test(b)?'相邻道具可直接交换':'金球 1 点 · 粉珠 2 点'):level.turtle?(level.clearStars?'引爆全部海星':level.challenge?'无锤挑战':number===20?'海星也能参加同色三消':/[1-4]/.test(b)?'海星能引爆浮标':'海星能炸开周围九格'):dailyDay!==null?'每日挑战 · '+level.name:number>=8?(level.pearls.length?'珍珠 2 点 · 金球 1 点':'薄冰 · 首次消除只碎冰'):intro?'滑动方块 · 同色三连':number===1&&!historySteps.length?'下落也能触发连消':number===2&&!historySteps.length?'四连 · 打穿一列':number===3&&!historySteps.length?'交叉消除 · 十字清场':'救援目标';
    box(157,175,230,74,14,'#082e4bd9','#75cfe278',1.5);
    label(heading,272,198,17,gold);
    label('清空整列，收集 '+level.goal+unit()+(level.pearls.length?'':'金球'),272,226,15,white);
  }
}
function piece(x,y,k,lit,angle,s){
  if(T.queued(k)){
    local(x,y,()=>{
      box(-21,-21,42,42,9,'#152e58','#91dcff',1.6);
      tile(0,-5,T.color(k),false,0,.59);
      path('M-7 11L0 16L7 11',null,gold,3);
    },0,s);
    return;
  }
  tile(x,y,T.color(k),lit,angle,s);
  if(T.inner(k))local(x,y,()=>{
    box(-21,-22,42,44,10,'transparent',gold,3);
    box(1,1,23,23,6,navy,gold,2);
    tile(12,12,T.inner(k),false,0,.43);
  },angle,s);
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
  if(lab?.lower){
    g.save();g.beginPath();g.rect(145,214,256,288);g.clip();
    drawPieces(t,b,pair,f,r,u);g.restore();
  }else drawPieces(t,b,pair,f,r,u);
}
function drawPieces(t,b,pair,f,r,u){
  if(pair&&(!occupied(b,pair[0])||!occupied(b,pair[1])))pair=null;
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
      const cover=u<.18&&(T.inner(b[i])||T.queued(b[i]));
      piece(X(i),mix(Y(i),Y(to),fall*fall)-settle,cover?b[i]:r.after[to],false,0,.96);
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
  for(let i=0;i<b.length;i++)if(b[i]!=='.'&&!pair?.includes(i)){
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
  topBar(0,number,level,remaining(),"首页");
  for(let i=0;i<2;i++){
    const x=144+132*i,c=colors[i];
    box(x,73,125,38,18,navy);
    oval(x+15,92,6,6,c);label(animals[i]+' '+Math.round(loads[i])+'/'+level.targets[i],x+69,92,17,white);
  }
  box(18,122,106,29,14,navy);label(level.chapter,71,137,16,gold);
  box(147,122,254,29,14,navy);
  label(tasks(r&&bank>.5?r.after:b)||'左两列给海豹　右两列给企鹅',274,137,15,gold);
  tank(t,b,r);
  if(!showingWin()&&!anim&&Math.max(...level.balls.map((n,c)=>T.height(b,c)*48+26*(n-1)))<236){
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
    const index=a.rounds.reduce((last,s,i)=>s.begin<=dt?i:last,-1);
    if(index>=0){
      r=a.rounds[index];u=dt-r.begin;b=r.before;
      if(a.seen!==index){
        a.seen=index;
        const n=index+1-Number(a.smash);
        const type=r.fusion?storm.names[r.fusion]:r.bursts.length?burstTitle(r):r.waves.length?'浮标横扫':r.cracked.some(i=>T.inner(r.before[i]))?'彩贝换色':r.cracked.length?'薄冰碎裂':r.beams.some(x=>x.cross)?'十字清场':r.beams.length?'四连穿透':n>1?n+' 连消！':n?'三消':'破冰';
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
  lab?.drawFrame(r,u);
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
    if(lab)lab.preview(r&&u>.45?r.after:b,piece);
    else{
      box(147,117,254,37,15,navy);
      label(level.beacon!=null?lampText(r&&bank>.5?r.after:b)+(level.hammer?'':' · 无锤'):level.storm?'单步最高 '+livePeak+' / '+level.gold+' 块  ·  '+(usedHint?'练习中':livePeak>=level.gold?'可夺金':'冲金'):level.clearStars?'清星挑战  ·  剩余 '+starCount+' 颗海星':level.challenge?'无锤挑战  ·  仅靠交换过关':level.chapter+'  ·  海星爆破 3 × 3',274,136,16,gold);
    }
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
    const text=r.bursts.length?burstTitle(r):r.waves.length?'浮标横扫':r.cracked.some(i=>T.inner(r.before[i]))?'彩贝换色':r.cracked.length?'薄冰碎裂':chain>1?chain+' 连消':r.beams.length?r.beams.some(x=>x.cross)?'十字爆破':'四连穿透':'+'+(r.to-r.from)+unit();
    box(13,179,118,35,17,'#083651e6');label(text,72,197,17,gold);
  }
  topBar(points,number,level,remaining(),"首页",state.mode==="main"?undefined:level.name);footer();
}

scene(t,dt);box(12,10,135,41,19,"#126482","#52b9df",1.4);label("‹  返回首页",79,31,17,white);
}return {draw,view,reef,storm}}
module.exports={stage,RescueFx};
