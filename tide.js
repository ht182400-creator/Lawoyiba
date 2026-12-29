'use strict';
(()=>{
const T=Tide,ls=TideLevels, row=i=>Math.floor(i/5), X=i=>cx(i%5),Y=i=>238+row(i)*48;
const ballY=(b,c)=>238+48*(6-T.height(b,c))-37;
const mix=(a,b,f)=>a+(b-a)*f, smooth=x=>x*x*(3-2*x);
const key='seal.tide.v1';
let saved={best:Array(ls.length).fill(0),current:0,silent:false};
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(Array.isArray(data?.best)){
    saved.best=saved.best.map((_,i)=>[1,2,3].includes(data.best[i])?data.best[i]:0);
    saved.current=Number.isInteger(data.current)&&ls[data.current]?data.current:0;
    if(data.best.length===8&&saved.best[7])saved.current=8;
    saved.silent=data.silent===true;
  }
}catch{}
muted=saved.silent;
function save(){try{localStorage.setItem(key,JSON.stringify(saved))}catch{}}
let hammer=false,armed=false,drag=null,selected=-1,usedHint=false,combo=0,basket=[];
const unit=()=>level.pearls.length?' 点':' 颗';
const special=k=>T.ice(k)?'薄冰':T.buoy(k)?'浮标':'';
const stages=['冰湾救援','极光航线'];
function say(s){
  message=s;
  $('#status').textContent=level.name+'，剩余'+remaining()+'步，入篮'+T.count(level,board)+unit()+'。'+s;
}
function resetInput(){drag=null;selected=-1;armed=false;hinted=[]}
function sync(){
  buttons.forEach((el,i)=>{
    el.disabled=!!anim||finished||board[i]==='.';
    if(board[i]!=='.')el.setAttribute('aria-label',(row(i)+1)+'行'+(i%5+1)+'列 '+special(board[i])+skins[T.color(board[i])][3]);
  });
  tool.setAttribute('aria-label',level.hammer?(armed?'取消破冰锤':hammer?'破冰锤':'破冰锤已用'):'玩法');
  tool.setAttribute('aria-pressed',String(armed));
  undo.disabled=!!anim||finished||!historySteps.length;
  for(const b of [guide,menu,tool,restart])b.disabled=!!anim||finished;
  audioButton.setAttribute('aria-label',muted?'开启声音':'关闭声音');
}
function load(n){
  number=n;level=ls[n];board=level.board;hammer=level.hammer;
  document.body.classList.toggle('night',number>=8);
  historySteps=[];anim=null;finished=false;usedHint=false;combo=0;basket=[];
  resetInput();saved.current=n;save();
  if(!n)hinted=T.solve(level,board,false,level.par)[0];
  if(n===8)hinted=[16,15];
  say(level.tip);sync();
}
function rewind(){
  if(anim||!historySteps.length)return;
  ({board,hammer,combo,basket}=historySteps.pop());finished=false;resetInput();say('已撤回 · 棋盘、步数和工具已恢复');sync();
}
function advise(){
  if(anim||finished)return;
  resetInput();
  const plan=T.solve(level,board,hammer,remaining());
  if(!plan){
    say('剩余步数内无法获救，请撤回换条路');sync();return;
  }
  usedHint=true;hinted=plan[0];armed=hinted.length===1;
  say(armed?'点金框里的方块，用破冰锤开路':'沿箭头交换，之后还需 '+(plan.length-1)+' 步');sync();
}
function choose(i){
  if(finished||anim||board[i]==='.')return;
  if(armed){perform([i]);return}
  if(selected===i){selected=-1;say(level.tip);return}
  if(selected>=0&&T.near(selected,i)){perform([selected,i]);return}
  selected=i;hinted=[];say('再点上、下、左、右任意一块，交换位置');
}
function perform(action,offset=0){
  if(anim||finished)return;
  const result=T.move(board,action,hammer);
  resetInput();
  if(!result){
    const [i,j]=action;
    if(T.near(i,j)&&board[i]!=='.'&&board[j]!=='.')anim={reject:true,action,offset,start:performance.now(),duration:.26};
    say('要横竖连成至少 3 块同色 · 不扣步');tone(227,131);sync();return;
  }
  historySteps.push({board,hammer,combo,basket});
  const smash=action.length===1;
  let time=smash?.2:.15;
  let cargoOrder=basket;
  for(const round of result.rounds){
    round.basket=cargoOrder;
    for(let c=0;c<5;c++)if(T.height(round.before,c)&&!T.height(round.after,c))cargoOrder=cargoOrder.concat(c);
    round.from=T.count(level,round.before);round.to=T.count(level,round.after);
    round.begin=time;round.duration=round.to>round.from?.87:.53;
    time+=round.duration;
  }
  anim={...result,action,offset,smash,basket:cargoOrder,start:performance.now(),duration:time,seen:-1};
  combo=Math.max(combo,result.rounds.length-(smash?1:0));
  say(smash?'破冰锤 · 开路！':'交换成功');tone(smash?210:410,smash?90:680);sync();
}
function openPanel(header,title,text,actions,won=false){
  dialog.replaceChildren();dialog.classList.toggle('won',won);
  const add=(tag,str)=>{const el=document.createElement(tag);el.textContent=str;dialog.appendChild(el);return el};
  add('b',header);add('h2',title);if(text)add('p',text);
  for(const [name,fn] of actions){
    const el=add('button',name);el.onclick=()=>{dialog.close();fn()};
  }
  dialog.oncancel=e=>{e.preventDefault();if(finished)dialog.querySelector('button:last-of-type').click();else dialog.close()};
  dialog.showModal();
}
function help(){
  openPanel('冰湾三消 · 救援手册','清空整列，拉起海豹','', [['继续救援',()=>{}],['选择关卡',()=>map()]]);
  const p=document.createElement('div');p.className='intro';
  for(const str of ['滑动或先后点相邻方块。横竖三连消除，四连穿列，五连或交叉清十字。','05 起每局一锤，花一步直接敲掉一块，包括冰罩。','09 起雪花块首次被消只碎冰。13 起粉色珍珠值 2 点，金球值 1 点。','15 起金色双箭头浮标被消或被锤，横扫所在行，也能震碎薄冰。','通关一星，不看提示二星，再用 '+level.par+' 步以内通关得三星。撤回不扣星。']){
    const item=document.createElement('p');item.textContent=str;p.appendChild(item);
  }
  dialog.insertBefore(p,dialog.querySelector('button'));
}
function map(chapter=Math.floor(number/8)){
  openPanel('已获 '+saved.best.reduce((a,b)=>a+b,0)+' / '+ls.length*3+' 星','选择航站','',[['返回本关',()=>{}],['玩法说明',help]]);
  const tabs=document.createElement('div');tabs.className='chapters';
  stages.forEach((name,i)=>{
    const tab=document.createElement('button');tab.textContent=name+' '+(i?'09–16':'01–08');
    tab.setAttribute('aria-pressed',String(chapter===i));
    tab.onclick=()=>{if(chapter!==i){dialog.close();map(i)}};
    tabs.appendChild(tab);
  });
  dialog.insertBefore(tabs,dialog.querySelector('button'));
  const nav=document.createElement('nav');
  ls.forEach((l,i)=>{
    if(Math.floor(i/8)!==chapter)return;
    const el=document.createElement('button');el.textContent=String(i+1).padStart(2,'0')+' · '+l.name;
    if(i===number)el.className='current';
    const sub=document.createElement('span');sub.textContent='★'.repeat(saved.best[i])+'☆'.repeat(3-saved.best[i])+' '+l.par+'步';
    el.appendChild(sub);nav.appendChild(el);el.onclick=()=>{dialog.close();load(i)};
  });
  tabs.after(nav);
  const link=document.createElement('a');link.textContent='试玩原版拆扣';link.href='index.html';dialog.appendChild(link);
}
function settleTide(){
  const a=anim;anim=null;
  if(a.reject){sync();return}
  board=a.board;hammer=a.hammer;basket=a.basket;
  const points=T.count(level,board),win=points>=level.goal;
  const noMoves=!T.options(board,hammer).next().value;
  if(win||!remaining()||noMoves){
    finished=true;sync();tone(win?540:316,win?1170:138,.38);
    if(win){
      const stars=usedHint?1:historySteps.length<=level.par?3:2;
      const last=number===ls.length-1;
      saved.best[number]=Math.max(saved.best[number],stars);
      if(!last)saved.current=number+1;save();
      say('海豹获救！');
      openPanel(level.name+'　'+'★'.repeat(stars)+'☆'.repeat(3-stars),'小海豹上岸啦！',
        historySteps.length+' 步 · '+points+unit()+'入篮 · '+(stars===3?'三星救援！':usedHint?'不看提示再来一次吧':'再省一步可拿三星'),
        [[last?'查看航站与星级':number===7?'第二章 · 极光航线':'下一关 · '+ls[number+1].name,()=>last?mapAfterWin():load(number+1)],['重玩本关',()=>load(number)]],true);
    }else{
      say('还差 '+(level.goal-points)+unit());
      openPanel(level.name+' · '+points+' / '+level.goal,noMoves?'没有可交换的方块了':'绞盘停住了',
        message+'。'+level.clue,[['撤回上一步',rewind],['重新挑战',()=>load(number)]]);
    }
    return;
  }
  const gain=points-a.rounds[0].from;
  const feedback=a.rounds.some(r=>r.waves.length)?'浮标横扫':a.rounds.some(r=>r.cracked.length)?'薄冰碎了，里面的方块还在':'清空整列才能入篮';
  say((gain?'入篮 +'+gain+unit():feedback)+' · 还差 '+(level.goal-points)+unit()+(hammer&&!T.options(board,false).next().value?'，试用锤子':''));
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
    drag.preview=drag.to===null?null:T.move(board,[i,drag.to],hammer)?.rounds[0];
  }
}
for(let i=0;i<30;i++){
  const b=button(X(i)-24,Y(i)-24,48,48,'',e=>{if(e.detail===0)choose(i)});
  b.className='cell';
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
const menu=button(160,7,143,48,'选择关卡',()=>map());
const audioButton=button(309,8,46,47,'关闭声音',()=>{muted=!muted;saved.silent=muted;save();tone(490,670);sync()});
const restart=button(359,8,47,47,'重玩本关',()=>load(number));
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
  box(9,651,402,25,12,'#0b597bd9');label(message,210,664,message.length>23?13:14);
  for(let i=0;i<3;i++){
    const x=[14,136,292][i],w=[114,148,114][i],mid=x+w/2;
    const off=i===0&&!historySteps.length||i===1&&level.hammer&&!hammer;
    box(x,686,w,48,15,i===2?'#cd7f19':'#15608f',navy,2);
    box(x,681,w,48,15,off?'#93cbd9':i===2?'#ffda4f':i===1&&armed?'#ffb64b':'#e0f9ff',navy,2);
    line(x+18,686,x+w-18,686,i===2?'#fff2a6':white,2.5);
    const title=i===0?'撤回':i===2?'提示':level.hammer?(hammer?(armed?'取消锤击':'破冰锤 ×1'):'已用完'):'玩法';
    label(title,mid+14,706,title.length>4?16:18,navy);
    local(mid-(title.length>3?41:22),705,()=>{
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
  box(147,161,252,350,16,gradient(160,345,'#39839e','#20577b','#133b60'),'#d7fcff',3);
  for(let c=0;c<5;c++){
    const done=!T.height(b,c);
    box(cx(c)-21,170,42,332,13,done?'#22857588':'#08335370',done?'#7fffb7ab':'#88dff544',1.5);
    for(let r=0;r<6;r++)path('M'+(cx(c)-6)+' '+(236+r*48)+'l6 6 6 -6',null,done?'#a3ffcc':'#a3e8fa4a',3);
  }
  for(const x of [151,395])oval(x,170,3,3,'#d6fcff');
  path('M153 519L185 540H359L391 519Z','#d3ffff8f','#114f69',2);
  const top=Math.min(...level.balls.map((n,c)=>ballY(b,c)-26*(n-1)));
  if(!run&&!anim&&top>=264){
    const intro=number===0&&!historySteps.length;
    const heading=number>=8?(level.pearls.length?'珍珠 2 点 · 金球 1 点':'薄冰 · 首次消除只碎冰'):intro?'滑动方块 · 同色三连':number===1&&!historySteps.length?'下落也能触发连消':number===2&&!historySteps.length?'四连 · 打穿一列':number===3&&!historySteps.length?'交叉消除 · 十字清场':'救援目标';
    box(157,175,230,74,14,'#082e4bd9','#75cfe278',1.5);
    label(heading,272,198,17,gold);
    label('清空整列，收集 '+level.goal+unit()+(level.pearls.length?'':'金球'),272,226,15,white);
  }
}
function piece(x,y,k,lit,angle,s){
  tile(x,y,T.color(k),lit,angle,s);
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
  (k===0&&level.pearls.includes(c)?pearl:ball)(x,y,s);
}
function drawBoard(t,b,pair,f,r,u){
  const q=clamp(u/.23),fall=clamp((u-.20)/.29);
  if(r){
    if(q<1){
      for(const i of r.hit){
        if(!r.cracked.includes(i))piece(X(i),Y(i),b[i],true,q*4,.96*(1-q*q));
        for(let a=0;a<5;a++)shine(X(i)+Math.sin(a*5)*q*34,Y(i)+Math.cos(a*5)*q*36,7*(1-q),a%2?white:gold);
      }
      for(const {i,cross} of r.beams){
        line(X(i),177,X(i),503,'#fbdf58',15*(1-q));line(X(i),177,X(i),503,white,6*(1-q));
        if(cross){line(152,Y(i),392,Y(i),'#fbd44f',15*(1-q));line(152,Y(i),392,Y(i),white,6*(1-q))}
      }
    }
    for(const {i,to} of r.drops){
      piece(X(i),mix(Y(i),Y(to),fall*fall),r.after[to],false,0,.96);
    }
    const burst=clamp(u/.43);
    if(burst<1){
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
  }else if(hinted.length===2)arrow(...hinted,t);
  else if(hinted.length===1)drawTool(X(hinted[0])+12,Y(hinted[0])-14+Math.sin(t*6)*4);
}
function scene(t,dt){
  const a=anim&&!anim.reject?anim:null;
  let pair=null,frac=0,r=null,u=0,b=board;
  if(a){
    const index=a.rounds.findLastIndex(s=>s.begin<=dt);
    if(index>=0){
      r=a.rounds[index];u=dt-r.begin;b=r.before;
      if(a.seen!==index){
        a.seen=index;
        const n=index+1-Number(a.smash);
        const type=r.waves.length?'浮标横扫':r.cracked.length?'薄冰碎裂':r.beams.some(x=>x.cross)?'十字清场':r.beams.length?'四连穿透':n>1?n+' 连消！':n?'三消':'破冰';
        say(type+' · '+(r.to>r.from?'入篮 +'+(r.to-r.from)+unit():'消除 '+(r.hit.length-r.cracked.length)+' 块'));
        if(r.waves.length)tone(120,880,.36);
        else if(r.cracked.length)tone(1650,670,.17);
        else tone(470+index*90,760+index*100);
      }
    }else if(!a.smash){pair=a.action;frac=mix(a.offset,1,smooth(clamp(dt/.15)))}
  }else if(anim){pair=anim.action;frac=anim.offset?anim.offset*(1-smooth(clamp(dt/.26))):Math.sin(Math.PI*clamp(dt/.26))*.87}
  else if(drag&&drag.to!==null&&!armed){pair=[drag.i,drag.to];frac=drag.frac}
  const bank=r?smooth(clamp((u-.54)/.22)):0;
  const points=r?mix(r.from,r.to,bank):T.count(level,b);
  if(r&&r.to>r.from&&bank>0&&!r.heard){r.heard=true;tone(840,1340,.23)}
  const progress=Math.min(1,points/level.goal),by=548+59*progress;
  backdrop(t);
  rope(75,161,75,144);rope(96,123,289,123);rope(309,144,309,by);
  pulley(96,144,21,-13*progress);pulley(289,144,21,-13*progress);
  seal(585-progress*279,t,progress>=1);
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
        if(bank>0&&bank<1)shine(bx(slot),sy(slot)-12,10);
        slot++;
      }else cargo(c,k,cx(c),r?mix(y,ballY(r.after,c)-26*k,p*p):y);
    }
  }
  box(154,by-11,236,9,4,'#ffbf38',navy,2);
  box(154,by+29,236,14,5,'#ffac23',navy,2);
  for(let j=0;j<9;j++)line(168+j*25,by+32,161+j*25,by+39,'#bc5b1b',4);
  if(r&&(r.cracked.length||r.waves.length||r.beams.length||a.seen>=1||r.to>r.from)){
    const chain=a.seen+1-Number(a.smash);
    const text=r.waves.length?'浮标横扫':r.cracked.length?'薄冰碎裂':chain>1?chain+' 连消':r.beams.length?r.beams.some(x=>x.cross)?'十字爆破':'四连穿透':'+'+(r.to-r.from)+unit();
    box(13,179,118,35,17,'#083651e6');label(text,72,197,17,gold);
  }
  hud(points);footer();
}
function tick(now){
  const dt=anim?(now-anim.start)*.001:0;
  scene(now*.001,dt);
  if(anim&&dt>=anim.duration)settleTide();
  requestAnimationFrame(tick);
}
function followLink(){
  const n=Number(location.hash.slice(1))-1;
  if(!Number.isInteger(n)||!ls[n])return false;
  dialog.close();load(n);
  try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  return true;
}
window.addEventListener('hashchange',followLink);
if(!followLink())load(saved.current);
requestAnimationFrame(tick);
})();
