'use strict';
(()=>{
let number=0,level,board,historySteps=[],anim=null,hinted=[],message='',muted=false,buttons=[],finished=false;
const remaining=()=>level.moves-historySteps.length;
const WIN_HOLD_MS=1500;
// null 表示没有等待中的结算，0 表示尚未绘制第一帧完整的获救画面。
let winDue=null;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&winDue!==null)winDue=0});
const view=createBayView(()=>muted);
const reef=createReef(view),storm=createStormView(view);
const {$,g,dialog,navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,tone,button,topBar}=view;
const lab=document.body.hasAttribute('data-board-lab')?createBoardLab(view):null;
let T=Tide;
const ls=TideLevels, row=i=>Math.floor(i/5), X=i=>cx(i%5),Y=i=>238+(row(i)-(lab?.frame??0))*48;
const ballY=(b,c)=>lab?Math.max(201,Y((level.rows-T.height(b,c))*5)-37):238+48*(6-T.height(b,c))-37;
const mix=(a,b,f)=>a+(b-a)*f, smooth=x=>x*x*(3-2*x);
const fx=createRescueFx(view);
let coast="";
const S=TideState,animals=['海豹','企鹅'],colors=['#ff994c','#4bebe0'];
let side=0,storageOK=true,raw=null,slot=0;
function offline(e){
  if(storageOK)console.warn('浏览器未允许存档，成绩仅本局有效',e.name);
  storageOK=false;
}
if(!lab)try{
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
  if(!lab&&storageOK)try{const encoded=S.encode(saved,ls);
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
const special=k=>T.queued(k)?'储备':T.inner(k)?'双层':T.star(k)?'海星':T.ice(k)?'薄冰':T.buoy(k)?'浮标':'';
// 方块说明独立于解题提示，不触发求解、扣步或星级变化。
const tileTip=$('#tile-tip');
let tipOwner=-1;
function tileInfo(k){
  const name=special(k);
  if(!name)return null;
  if(T.queued(k))return ['储备排','下排先落，每次有效交换放下一排'];
  if(T.inner(k))return ['双层 · 命中后换色','下一层是'+skins[T.inner(k)][3]];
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
    if(lab){
      el.hidden=i>=board.length||!lab.visible(i);
      if(el.hidden){el.disabled=true;return}
      el.style.top=(214+(row(i)-lab.top)*48)/7.5+'%';
    }
    el.disabled=!!anim||finished||board[i]==='.'||T.queued(board[i]);
    const info=tileInfo(board[i]);
    if(info)el.setAttribute('aria-description',info.join('。'));
    else el.removeAttribute('aria-description');
    if(board[i]==='.')el.removeAttribute('aria-label');
    else el.setAttribute('aria-label',(row(i)+1)+'行'+(i%5+1)+'列 '+special(board[i])+skins[T.color(board[i])][3]);
  });
  menu.setAttribute('aria-label',lab?'切换样板':level.storm?'风暴杯选关':dailyDay===null?'选择关卡':'挑战说明');
  if(peek){
    peek.hidden=!lab.lower;
    peek.disabled=!!anim||finished;
    peek.setAttribute('aria-label',lab.top?'查看上方两行':'查看下方两行');
  }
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
function unavailable(next,reason,retry){
  const valid=i=>ls[i]&&!TideLevelIssues.has(ls[i].id)&&(!retry||ls[i].packId!==next.packId);
  const fallback=valid(saved.current)?saved.current:ls.findIndex((_,i)=>valid(i));
  const keep=level&&!finished;
  const actions=[];
  if(keep)actions.push(['返回当前页面',()=>{}]);
  else if(fallback>=0)actions.push(['打开第 '+ls[fallback].link+' 关',()=>load(fallback)]);
  actions.push(['返回首页',showHome]);
  if(retry)actions.push(['重试加载',retry]);
  openPanel(next?.name||'救援航线','本关暂不可用',reason+'。已获得的星星和奖励会保留。',actions);
  dialog.oncancel=e=>{e.preventDefault();showHome()};
  return false;
}
const {load,cancel,table}=createNavigation(enter,unavailable);
function showHome(){
  winDue=null;dialog.close();cancel();deck.show();
}
function enter(n,day,next,persist=true){
  winDue=null;
  deck.hide();port.hide();
  dailyDay=day;
  if(day===null)checkpoint=null;
  number=n;level=next;board=level.board;hammer=level.hammer;side=level.start;
  theme();
  historySteps=[];anim=null;finished=false;usedHint=false;combo=0;basket=[];
  resetInput();if(day===null&&persist){saved.current=n;save()}
  hinted=level.intro||[];
  say(level.tip);sync();
}
function openSample(key){
  dialog.close();
  const next=lab.enter(key);
  T=createTideRules(next.rows,next.experiment);
  enter(0,null,next,false);
}
function rewind(){
  const prior=historySteps.at(-1);
  if(anim||!prior||!acceptState(prior.labLevel||level,prior))return;
  const step=historySteps.pop();
  ({board,hammer,combo,basket,side}=step);
  if(lab){level=step.labLevel;lab.resume(level);lab.restore(step.top)}
  finished=false;resetInput();say(lab?'已撤回 · 棋盘、配重与视野已恢复':'已撤回 · 棋盘、步数和工具已恢复');sync();
}
function advise(){
  if(anim||finished)return;
  resetInput();
  if(level.reserve&&canRoute()){
    const d=T.destinations(level).find(i=>T.won(level,board,i));
    if(d!=null){usedHint=true;say('点暂存槽，选择'+routes[d]+'即可获救');sync();return}
  }
  if(!lab&&!table(level)){say('本关提示暂不可用 · 可继续游戏，不扣星');sync();return}
  const plan=lab?lab.hint(T,board,remaining()):S.hint(T,table(level),level,board,hammer,remaining(),side);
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
  historySteps.push({board,hammer,combo,basket,side,top:lab?.top});
  if(lab){historySteps.at(-1).labLevel=level;lab.prepare(result.rounds)}
  anim={...result,scores:RescueFx.scores(result.rounds,smash),action,offset,smash,basket:cargoOrder,start:performance.now(),duration:time,seen:-1};
  if(!level.storm)combo=Math.max(combo,result.rounds.length-Number(smash));
  say(smash?'破冰锤 · 开路！':'交换成功');tone(smash?210:410,smash?90:680);sync();
}
function openPanel(header,title,text,actions,won=false){
  hideTileTip();
  dialog.replaceChildren();dialog.classList.remove('arrival','prize','cup-list','cup-result','rank-panel','book','dispatch','world-chart','album');dialog.classList.toggle('won',won);
  const add=(tag,str)=>{const el=document.createElement(tag);el.textContent=str;dialog.appendChild(el);return el};
  add('b',header);add('h2',title);if(text)add('p',text);
  for(const [name,fn] of actions){
    const el=add('button',name);el.onclick=()=>{dialog.close();fn()};
  }
  dialog.oncancel=e=>{e.preventDefault();if(finished)dialog.querySelector('button:last-of-type').click();else dialog.close()};
  // 立即记录通关和奖励，等落球、升降完成后再让结算按钮接收输入。
  winDue=won?0:null;
  if(!won)dialog.showModal();
}
dialog.addEventListener('keydown',e=>{
  if(e.repeat&&dialog.classList.contains('won')&&(e.key==='Enter'||e.key===' '))e.preventDefault();
});
function help(){
  if(lab){
    openPanel(level.name,'救援手册','交换相邻方块凑三连。清空一列，配重入篮后拉起海龟。'
      +lab.help+'不用提示，'+(level.par+(level.next?.par||0))+' 步内获救得三星。使用提示后本局最多一星。',
      [['继续救援',()=>{}],['切换样板',sampleMenu]]);
    return;
  }
  if(level?.storm){
    openPanel('风暴杯 · 组合技','相邻道具直接交换','不必凑三连。海星配浮标，横扫海星落点及上下两排。双海星各自炸开两格内的菱形区域。双浮标同时清掉各自的行和列。清空整列让金球和珍珠入篮，达标救出海龟。',[['继续比赛',()=>{}],['风暴杯选关',()=>cupList()]]);
    const note=document.createElement('p');
    note.textContent='金牌目标 · 在一次交换及连消中清掉 '+level.gold+' 块，并在限步内获救。碎冰不算消除。提示只指向最短通关路线，本局使用后不能夺金。';
    dialog.insertBefore(note,dialog.querySelector('button'));return;
  }
  openPanel('冰湾三消 · 救援手册',level?.turtle?'海星连锁，救出海龟':'清空整列，拉起伙伴','', [[deck.open?'返回首页':'继续救援',()=>{}],['选择关卡',()=>map()]]);
  const p=document.createElement('div');p.className='intro';
  for(const str of level?.reserve?[
    '清空中列，金球先落在暂存槽。可以立刻分配，也可等其他列落球后再决定。',
    '点槽位可免费改派。'+(level.split?'各送一颗会给两篮各加 1 点。':'两颗球要一起送。'),
    '两篮分别达标才能上岸。不看提示，在 '+level.par+' 步内过关得三星。'
  ]:level?.turtle?[
    '交换相邻方块，把带海星的方块和同色块连成一排。海星会炸开以自己为中心的 3×3 范围。',
    '锤击、浮标和其他海星也能引爆海星。范围重叠时，冰块只碎一层。',
    '清空整列让金球（1 点）和粉珠（2 点）入篮。第 23 关不能用锤，第 24 关还需清空海星。',
    '本关不用提示，'+level.par+' 步内过关得三星。撤回不扣星。'
  ]:level?.targets?['左两列进橙篮救海豹，右两列进青篮救企鹅，两边分别达标。','第 18 关起，点棋盘下方的分流板，切换中列去向。改道不花步数。','中列落球后不能改道，撤回到落球前可以重选。金球 1 点，粉珠 2 点。','滑动或点两块交换，锤子花一步。不用提示，在 '+level.par+' 步内获救可得三星。']:['滑动或先后点相邻方块。横竖三连消除，四连穿列，五连或交叉清十字。','05 起每局一锤，花一步直接敲掉一块，包括冰罩。','09 起雪花块首次被消只碎冰。13 起粉色珍珠值 2 点，金球值 1 点。','15 起金色双箭头浮标被消或被锤，横扫所在行，也能震碎薄冰。','通关一星，不看提示二星，再在'+(level?' '+level.par+' 步以内':'三星步数内')+'通关得三星。撤回不扣星。']){
    const item=document.createElement('p');item.textContent=str;p.appendChild(item);
  }
  if(level?.beacon!=null||level?.clearStars){
    const goal=document.createElement('p');
    goal.textContent=[level.beacon!=null?'金环中的灯珠值 2 点，必须清空第 '+(level.beacon+1)+' 列，让它入篮。':'',level.clearStars?'还要引爆棋盘上所有海星。':''].join('');
    p.prepend(goal);
  }
  const tip=document.createElement('p');
  tip.textContent='悬停或轻点特殊块查看效果，不扣步、不扣星。再点原块取消选择。用锤时轻点会直接敲击。';
  p.appendChild(tip);
  dialog.insertBefore(p,dialog.querySelector('button'));
}
function map(chapter){
  const current=deck.open?saved.current:number;
  Chart.show({dialog,openPanel,help,chapter,number:current,ls,saved,storageOK,load,onDeck:deck.open,cup:cupList});
}
// 每日题和风暴杯共享临时主线快照，在同一场比赛中重试或换题不覆盖它。
function suspendMain(){
  checkpoint=level?{number,level,board,historySteps,hammer,combo,basket,side,usedHint,message}:null;
}
function startCup(i){
  if(dailyDay===null)suspendMain();
  load(i,'cup');
}
function cupList(){
  const n=Port.medals(saved),inCup=level?.storm,done=finished;
  const prize=n===6?'已解锁港口金色飞艇':n>=3?'再夺 '+(6-n)+' 金解锁金色飞艇':n?'再夺 '+(3-n)+' 金解锁流星雨':'首金点亮港口流星';
  const actions=inCup?[[done?'再战本场':'继续比赛',done?replay:()=>{}],['返回救援港',()=>visitPort()]]:
    [[port.open?'返回救援港':deck.open?'返回首页':'返回本关',()=>{}]];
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
    }else return load(saved.current,null,()=>visitPort(text));
  }else if(finished)return load(saved.current,null,()=>visitPort(text));
  resetInput();if(level)sync();port.show(text);
}
function depart(day){
  suspendMain();
  load(Port.index(day),day);
}
function resume(){
  if(!level||finished||dailyDay===null&&number!==saved.current)return load(saved.current,null,undefined,false);
  deck.hide();port.hide();
  sync();say(historySteps.length?message:level.tip);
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
function replay(){if(lab)openSample(lab.key);else load(number,dailyDay)}
function sampleMenu(){
  openPanel('冰湾三消  /  五槽试航','选择试玩关','星级仅在本页保留，主线进度不变。',
    [finished?['重玩本关',replay]:['继续救援',()=>{}]]);
  const grid=document.createElement('div');grid.className='lab-grid';
  for(const item of lab.choices()){
    const btn=document.createElement('button'),tag=document.createElement('small');
    btn.textContent=item.title;tag.textContent=item.stars||item.tag;
    if(item.stars)tag.className='lit';
    btn.appendChild(tag);btn.onclick=()=>openSample(item.id);
    if(item.id===lab.key)btn.setAttribute('aria-current','true');
    grid.appendChild(btn);
  }
  dialog.querySelector('p').before(grid);
  grid.querySelector('[aria-current]').focus();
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
  if(lab)lab.restore(lab.lower);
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
      if(lab){
        if(level.next){
          say('第一湾获救，第二湾还有 '+(remaining()+level.next.par)+' 步');
          openPanel('双湾接力 · 1 / 2','第一只上岸啦！','还剩 '+(remaining()+level.next.par)+' 步。第二湾从空篮开始，再救出一只海龟。',[
            ['前往第二湾',()=>{
              level=lab.nextStage(level);board=level.board;basket=[];finished=false;
              resetInput();say(level.tip);sync();
            }],['撤回上一步',rewind]],true);
          return;
        }
        lab.record(stars);
        say(level.stage===2?'两只海龟都获救了！':'小海龟获救！');
        openPanel(level.name,level.stage===2?'两只海龟都上岸啦！':'小海龟上岸啦！',historySteps.length+' 步 · '+points+unit()+'入篮',
          [[lab.next?'下一关':'查看试航成绩',()=>lab.next?openSample(lab.next):sampleMenu()],['切换样板',sampleMenu],['重玩本关',replay]],true);
        showArrival(dialog,{title:level.name,stars,combo});return;
      }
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
      const badge=first&&ls.every((l,i)=>l.chapterId!==level.chapterId||saved.best[i]);
      if(!last&&!TideLevelIssues.has(ls[number+1].id))saved.current=number+1;save();
      const reefOpen=first&&level.chapter==='珊瑚海'&&Port.reefOpen(saved);
      const unlock=newStar&&Port.ornaments.find(([,threshold])=>Port.stars(saved)===threshold);
      const lamp=first&&Port.harborLamp(level)?(Port.lamps(saved)===8?'灯船已点亮！':'灯船 '+Port.lamps(saved)+'/8'):'';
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
      showArrival(dialog,{title:String(number+1).padStart(2,'0')+'  ·  '+level.name,stars,combo,
        chapter:level.chapter,stats:RescueFx.chapterScore(ls,saved,level.chapter,previous,stars)});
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
  const feedback=a.rounds.some(r=>r.fed)?'储备排已落下':a.rounds.some(r=>r.cracked.some(i=>T.inner(r.before[i])))?'已露出内层':a.rounds.some(r=>r.bursts.length)?'海星爆破':a.rounds.some(r=>r.waves.length)?'浮标横扫':a.rounds.some(r=>r.cracked.length)?'薄冰碎了，里面的方块还在':'清空整列才能入篮';
  say((a.rounds.some(r=>r.camera?.rise)?'上方方块已落入 · ':'')+(chain.chain>1?chain.chain+' 连消 · ':'')
    +(gain?'入篮 +'+gain+unit():feedback)+' · '+targetText()+(hammer&&!T.options(board,false,level.storm).next().value?'，试用锤子':''));
  sync();
}
function mapAfterWin(){load(number,null,()=>map(Chart.chapterOf(number)))}
// 禁用的空格仍可能收到 pointerdown。只有两个实际方块才能进入交换预览。
const occupied=(b,i)=>!!b?.[i]&&b[i]!=='.'&&!T.queued(b[i]);
function pointerMove(e){
  if(!drag||e.pointerId!==drag.id)return;
  const factor=420/$('canvas').getBoundingClientRect().width;
  const dx=(e.clientX-drag.x)*factor,dy=(e.clientY-drag.y)*factor;
  const dist=Math.max(Math.abs(dx),Math.abs(dy)),i=drag.i;
  const j=i+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):5*Math.sign(dy));
  drag.moved=dist>9;drag.to=drag.moved&&occupied(board,i)&&T.near(i,j)&&occupied(board,j)&&(!lab||lab.visible(j))?j:null;
  drag.frac=drag.to!==null?clamp(dist/48):0;
  if(drag.last!==drag.to){
    drag.last=drag.to;
    drag.preview=drag.to===null?null:T.move(board,[i,drag.to],hammer,level.storm)?.rounds[0];
  }
}
for(let i=0;i<(lab?40:30);i++){
  const b=button(X(i)-24,Y(i)-24,48,48,'',e=>{if(e.detail===0)choose(i)});
  b.className='cell';
  b.onpointerenter=e=>{if(e.pointerType!=='touch'&&!e.buttons)showTileTip(i,true)};
  b.onpointerleave=e=>{if(e.pointerType!=='touch'&&tipOwner===i)hideTileTip()};
  b.onfocus=()=>{if(b.matches(':focus-visible'))showTileTip(i)};
  // 触屏松手后才可能触发上一个按钮的 blur，不能关掉新格子的说明。
  b.onblur=()=>{if(tipOwner===i)hideTileTip()};
  b.onpointerdown=e=>{
    if(b.disabled||!occupied(board,i)||e.button!==0||!e.isPrimary||drag||anim||finished)return;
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
  // 触控交换由 pointerup 结算，阻止同一次触控再点到刚弹出的上岸按钮。
  if(lab)b.addEventListener('touchend',e=>e.preventDefault(),{passive:false});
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
  if(lab){sampleMenu();return}
  if(level.storm){cupList();return}
  if(dailyDay===null){map();return}
  openPanel('每日挑战 · '+level.name,'连续救援奖励','悬停或轻点特殊块可查看效果，不影响星级。每天首次挑战成功得 1 份建材。每连续七天，第 3 天额外得 1 份，第 7 天额外得 3 份。重玩只更新今日最高星。',[['继续挑战',()=>{}],['返回救援港',()=>visitPort()]]);
});
const home=button(4,6,151,49,lab?'返回三消主线':'我的救援港',()=>{
  if(lab)location.href='tide.html#home';
  else visitPort();
});
const peek=lab&&button(147,117,254,37,'查看上方两行',()=>{
  resetInput();lab.switchView();say(lab.top?'已显示下方六行':'已显示上方六行');sync();
});
const port=createPortView(view,saved,{resume,deck:showHome,challenge:depart,cup:cupList,persist:save,select:roster,storage:()=>storageOK,ranking,player:Progression.players[slot]});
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
function showingWin(){
  return winDue!==null||finished&&dialog.open&&dialog.classList.contains('won');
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
    const index=a.rounds.findLastIndex(s=>s.begin<=dt);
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
  topBar(points,number,level,remaining(),'冰湾三消',lab?level.name:undefined);footer();
}
const deck=createVoyageView(view,saved,{slot,reef,penguin,save,openPanel,load,map,visitPort,
  resume,port,resetInput,storage:()=>storageOK,active:()=>!finished&&historySteps.length>0});
function tick(now){
  if(port.open){port.scene(now*.001);requestAnimationFrame(tick);return}
  if(!level||deck.open){deck.draw(fx.reduce.matches?0:now*.001);requestAnimationFrame(tick);return}
  // 系统减少动态效果模式下保留操作结果与文字反馈，省去中间演出。
  if(fx.reduce.matches&&anim)settleTide();
  const dt=anim?(now-anim.start)*.001:0;
  scene(fx.reduce.matches?0:now*.001,dt);
  box(2,3,154,54,15,navy);box(10,10,142,41,18,'#126482','#4dacc1',1.2);
  path('M22 31L35 19L48 31H44V42H26V31Z',gold);
  box(32,33,6,9,1,navy);label(lab?'主线':slot?Progression.players[slot]+' · 港口':'救援港',91,31,slot?15:18);
  if(!lab&&Port.balance(saved)>=(Port.projects[saved.port.built]?.[1]??Infinity))oval(134,21,5,5,'#ff7553',white,1);
  if(dailyDay!==null){
    box(161,8,146,45,15,navy);
    label((level.storm?'杯赛':'每日')+' · '+level.name+(level.storm?' ▾':''),234,31,level.storm?14:16,gold);
  }
  // 从完整画面开始计时，减少动态效果模式也保留观察时间。
  if(winDue!==null&&!document.hidden){
    if(!winDue)winDue=performance.now()+WIN_HOLD_MS;
    else if(now>=winDue){winDue=null;dialog.showModal()}
  }
  if(anim&&dt>=anim.duration)settleTide();
  requestAnimationFrame(tick);
}
function followLink(){
  const cup=/^#cup([1-6]?)$/.exec(location.hash);
  const front=location.hash==='#home';
  const rank=location.hash==='#rank',harbor=rank||location.hash==='#port';
  const arg=location.hash.slice(1);
  const n=front||harbor||cup?saved.current:ls.findIndex(l=>l.link===Number(arg)||l.id===arg);
  if(!Number.isInteger(n)||!ls[n])return false;
  winDue=null;
  if(front)showHome();
  else{
    dialog.close();
    load(n,null,()=>{
      if(harbor)visitPort();if(rank)ranking();
      if(cup){if(cup[1])startCup(Number(cup[1])-1);else cupList()}
    });
  }
  try{history.replaceState({deck:front},'',location.pathname+location.search)}catch(error){console.warn('无法移除直达关号',error.name)}
  return true;
}
if(lab){
  const openLink=()=>{const id=location.hash.slice(1);openSample(id);if(!id)sampleMenu()};
  window.addEventListener('hashchange',openLink);openLink();
}else{
  window.addEventListener('hashchange',followLink);
  if(!followLink()){
    if(history.state?.deck===false)load(saved.current);
    else showHome();
  }
}
requestAnimationFrame(tick);
})();
