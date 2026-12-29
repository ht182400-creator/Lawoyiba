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
