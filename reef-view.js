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
