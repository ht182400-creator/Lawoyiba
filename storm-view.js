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
