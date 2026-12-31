'use strict';
const {stage,RescueFx}=require('./art');
const {createTideRules}=require('./rules');
const {createBoardLab,LAB_KEYS,SAMPLES}=require('./lab');
const hint=require('./hint');
const createMenus=require('./menus');
const books={
  main:[].concat(require('./main-001'),require('./main-002'),require('./main-003'),require('./main-004')),
  daily:require('./daily-001'),cup:require('./cup-001'),
  lab:LAB_KEYS.map(id=>({level:SAMPLES[id]}))
};
const modes=['main','lab','daily','cup'];
const names=['主线航图','五槽试航','每日挑战','风暴杯'];
const chapters=[];
books.main.forEach(({level:l},i)=>{
  if(!i||l.chapter!==books.main[i-1].level.chapter)chapters.push({name:l.chapter,start:i,items:[]});
  chapters[chapters.length-1].items.push(i);
});
const WIN_HOLD=1500;
const routes=['全给海豹','全给企鹅','各送一颗'];
const clamp=(n,max)=>Math.max(0,Math.min(max,n));
const last=a=>a[a.length-1];
/** 画布只负责绘制。触点、动画时间和存档由微信页面提供。 */
function createGame(g,io,query={}){
  let data={best:{},current:0,muted:false};
  try{
    const v=io.read();
    if(v&&v.best&&typeof v.best==='object'){
      data.best=v.best;data.muted=!!v.muted;
      if(Number.isInteger(v.current))data.current=clamp(v.current,books.main.length-1);
    }
  }catch(e){io.warn()}
  function save(){try{io.write(data)}catch(e){io.warn()}}
  let art=stage(g,()=>data.muted),lab=createBoardLab(art.view),menus=createMenus(art);
  let scene='home',popup=null,mode='main',chapter=0,s=null,down=null,pausedAt=null;
  const say=text=>{s.message=text};
  const tone=(a,b,d)=>{if(!data.muted)io.tone(a,b,d)};
  const id=(k,i)=>k==='lab'?'lab-'+LAB_KEYS[i]:books[k][i].level.id;
  const stars=(k,i)=>[1,2,3].includes(data.best[id(k,i)])?data.best[id(k,i)]:0;
  const total=()=>books.main.reduce((a,l,i)=>a+stars('main',i),0);
  const left=()=>s.level.moves-s.historySteps.length;
  const indexFor=i=>chapters.findIndex(ch=>ch.items.includes(i));
  function clear(){s.armed=false;s.selected=-1;s.hinted=[];s.drag=null}
  function cancel(){down=null;if(s)s.drag=null}
  function home(){cancel();scene='home';popup=null}
  function list(k,i){
    cancel();mode=k;scene='list';popup=null;
    chapter=k==='main'?indexFor(i==null?data.current:i):0;
  }
  function open(k,i){
    if(!books[k]||!books[k][i])return;
    cancel();mode=k;scene='play';popup=null;
    const trial=k==='lab'?lab:null;
    const entry=books[k][i],l=trial?lab.enter(LAB_KEYS[i]):entry.level;
    const T=createTideRules(l.rows||6,l.experiment);
    s={mode,number:i,level:l,T,lab:trial,table:entry.table,board:l.board,historySteps:[],anim:null,
      hinted:l.intro||[],message:l.tip,side:l.start,hammer:l.hammer,armed:false,drag:null,selected:-1,
      usedHint:false,combo:0,basket:[],won:false,until:0,tone,say};
    if(k==='main'){data.current=i;save()}
  }
  function panel(title,lines,actions,earned=0){
    cancel();popup={title,lines,actions,earned,start:Date.now()};
  }
  const replay=()=>open(mode,s.number);
  const backList=()=>list(mode,s.number);
  const mainButton=()=>open('main',data.current);
  function undo(){
    if(!s.historySteps.length)return say('还没有可以撤回的操作');
    const prev=s.historySteps.pop();
    Object.assign(s,prev,{won:false,until:0,anim:null});
    if(s.lab){lab.resume(s.level);lab.restore(prev.top)}
    clear();say('已撤回 · 步数和配重已恢复');
  }
  function advice(){
    clear();
    const {T,level:l,board:b,side}=s;
    if(l.reserve&&T.canRoute(l,b)){
      const d=T.destinations(l).find(i=>T.won(l,b,i));
      if(d!=null){s.usedHint=true;return say('点暂存槽，选择「'+routes[d]+'」')}
    }
    const plan=s.lab?lab.hint(T,b,left()):hint(T,s.table,l,b,s.hammer,left(),side);
    if(!plan)return say('这条路无法获救，请撤回换条路');
    s.usedHint=true;
    if(l.reserve&&T.canRoute(l,b)&&side!==plan.side)return say('暂存槽选「'+routes[plan.side]+'」，再点提示');
    if(!l.reserve&&side!==plan.side)return say('先点分流板换向，再点提示');
    s.hinted=plan.action;s.armed=plan.action.length===1;
    say(s.armed?'点金框里的方块，用锤开路':'沿箭头交换，之后还需 '+(plan.steps-1)+' 步');
  }
  function help(){
    const l=s.level;
    const lines=['相邻方块交换，横竖同色三连。','清空整列送球，粉珠值 2 点。'];
    if(s.lab&&lab.help)lines.push(lab.help);
    else if(l.storm)lines.push('相邻海星、浮标可合击，单步消除 '+l.gold+' 块争金。');
    else if(l.reserve)lines.push('中列清空后点暂存槽，选择去向。可免费改派。');
    else if(l.switchable)lines.push('中列放球前点分流板，决定去向。');
    else lines.push('四连打穿一列，海星炸周围，浮标扫一行，薄冰需两次命中。');
    lines.push('不用提示，'+(l.par+(l.next?l.next.par:0))+' 步内过关得三星。');
    panel('救援手册',lines,[['继续救援',()=>{}],['选择关卡',backList]]);
  }
  function route(forced=false){
    const {T,level:l,board:b}=s;
    if(!T.canRoute(l,b))return say(l.reserve?'清空中列后才能派送':'中列已锁定');
    clear();
    if(!l.reserve){s.side=1-s.side;say('中列给'+(s.side?'企鹅':'海豹')+' · 换向不扣步');tone(380,660);return}
    const options=T.destinations(l).map(d=>{
      const [a,c]=T.loads(l,b,d);
      return [routes[d]+'   '+a+'/'+l.targets[0]+'  ·  '+c+'/'+l.targets[1],()=>{
        s.anim={dispatch:true,to:d,start:Date.now(),duration:.48};
        tone(430,1110);
      }];
    });
    options.push(forced?['撤回上一步',undo]:['返回棋盘',()=>{}]);
    panel('分配暂存金球',['左边是海豹，右边是企鹅。','改派不消耗步数。'],options);
  }
  function perform(action,offset=0){
    const {board,level,hammer,side,basket,combo,T}=s;
    clear();
    const m=T.move(board,action,hammer,level.storm);
    if(!m){
      if(action.length===2)s.anim={reject:true,action,offset,start:Date.now(),duration:.26};
      say('需要横竖同色三连 · 不扣步');tone(220,120);return;
    }
    const smash=action.length===1;
    let time=smash?.2:.15,order=basket;
    for(const r of m.rounds){
      r.basket=order;
      for(let c=0;c<5;c++)if(T.height(r.before,c)&&!T.height(r.after,c))order=order.concat(c);
      r.from=T.count(level,r.before);r.to=T.count(level,r.after);
      r.begin=time;r.duration=r.to>r.from?.87:.53;time+=r.duration;
    }
    const errors=T.validateState(level,{board:m.board,hammer:m.hammer,side,basket:order,combo});
    if(errors.length){say('本步未生效，请重试');console.warn(errors);return}
    s.historySteps.push({level,board,hammer,combo,basket,side,top:s.lab?lab.top:0});
    if(s.lab)lab.prepare(m.rounds);
    s.anim={...m,scores:RescueFx.scores(m.rounds,smash),action,offset,smash,basket:order,start:Date.now(),duration:time,seen:-1};
    if(!level.storm)s.combo=Math.max(combo,m.rounds.length-Number(smash));
    say(smash?'破冰锤 · 开路！':'交换成功');tone(420,680);
  }
  function win(){
    s.won=true;s.until=0;tone(520,1160,.38);
    if(s.level.next)return;
    const earned=s.usedHint?1:s.historySteps.length<=s.level.par?3:2;
    s.earned=earned;
    const key=id(mode,s.number);
    data.best[key]=Math.max(stars(mode,s.number),earned);
    if(s.level.storm&&!s.usedHint&&s.combo>=s.level.gold)data.best['gold-'+key]=true;
    if(mode==='main')data.current=Math.min(s.number+1,books.main.length-1);
    save();
  }
  function result(){
    const l=s.level;
    if(l.next){
      panel('第一只上岸啦！',['还剩 '+(left()+l.next.par)+' 步，第二湾从空篮开始。'],[
        ['前往第二湾',()=>{
          s.level=lab.nextStage(l);s.board=s.level.board;s.basket=[];s.won=false;clear();say(s.level.tip);
        }],['撤回上一步',undo]]);
      return;
    }
    const next=s.number+1<books[mode].length;
    const title=l.stage===2?'两只海龟都上岸啦！':l.storm&&!s.usedHint&&s.combo>=l.gold?'金牌救援！':'救援成功！';
    const lines=[l.name+'  ·  '+s.historySteps.length+' 步',s.usedHint?'使用了提示，本局获得一星':l.storm?'单步最高消除 '+s.combo+' 块':s.earned===3?'三星达成！':'少用一步还能补星'];
    panel(title,lines,[[next?'下一关':'返回选关',next?()=>open(mode,s.number+1):backList],['重玩本关',replay],[next?'选择关卡':'返回首页',next?backList:home]],s.earned);
  }
  function settle(){
    const a=s.anim;s.anim=null;
    if(a.reject)return;
    if(a.dispatch)s.side=a.to;
    else{s.board=a.board;s.basket=a.basket;s.hammer=a.hammer}
    if(s.lab)lab.restore(lab.lower);
    const {T,board:b,level:l,side}=s;
    if(l.storm)s.combo=Math.max(s.combo,a.cleared);
    if(T.won(l,b,side)){win();return}
    const stuck=!left()||T.options(b,s.hammer,l.storm).next().done;
    if(l.reserve&&T.canRoute(l,b)){
      const rescue=T.destinations(l).some(d=>T.won(l,b,d));
      if(side<0||rescue){
        if(stuck||side<0&&!a.dispatch&&T.height(last(s.historySteps).board,2))return route(stuck);
        return say(side<0?'暂存 2 颗金球 · 点暂存槽分配':'点暂存槽，改派即可获救');
      }
    }
    if(stuck){
      panel(!left()?'步数用完了':'没有可交换的方块了',[l.clue||'撤回一步，换条路线。'],[['撤回上一步',undo],['重新挑战',replay],['选择关卡',backList]]);
      return;
    }
    if(l.targets)return say(l.reserve&&T.canRoute(l,b)?'已派送 · 可以免费改派':'两边都达标才能获救');
    const need=l.goal-T.count(l,b);
    const feedback=a.rounds.some(r=>r.fed)?'储备已落下 · ':a.rounds.some(r=>r.cracked.length)&&l.experiment==='layer'?'内层已露出 · ':'';
    say(feedback+(need>0?'还差 '+need+' 点配重':l.clearStars?'继续清除海星':'继续放下灯珠'));
  }
  function cell(x,y){
    if(!s||x<152||x>=392||y<214||y>=502)return -1;
    const i=Math.floor((x-152)/48)+5*(Math.floor((y-214)/48)+(s.lab?lab.top:0));
    return s.board[i]&&s.board[i]!=='.'&&!s.T.queued(s.board[i])?i:-1;
  }
  function choose(i){
    if(s.armed)return perform([i]);
    if(i===s.selected){clear();say(s.level.tip);return}
    if(s.selected>=0&&s.T.near(s.selected,i))return perform([s.selected,i]);
    s.selected=i;s.hinted=[];
    const k=s.board[i],c=s.T.inner(k);
    say(c?'命中后变为'+art.view.skins[c][3]:s.T.star(k)?'海星 · 引爆周围九格':s.T.buoy(k)?'浮标 · 横扫所在行':s.T.ice(k)?'薄冰 · 第一次命中只碎冰':'再点相邻方块交换，或直接滑动');
  }
  function control(x,y){
    if(y<62){
      if(x<156)return home();
      if(x<307)return backList();
      if(x<357){data.muted=!data.muted;save();tone(480,720);return}
      return replay();
    }
    if(s.lab&&lab.lower&&x>143&&y>=112&&y<=158){clear();lab.switchView();say(lab.top?'已显示下方六行':'已显示上方六行');return}
    if(s.level.targets&&x>142&&y>=515&&y<565)return route();
    if(y>=677&&y<744){
      if(x<132)return undo();
      if(x>=288)return advice();
      if(!s.level.hammer)return help();
      if(!s.hammer)return say('破冰锤已用完');
      const on=!s.armed;clear();s.armed=on;say(on?'轻点要敲的方块 · 再点锤取消':s.level.tip);
    }
  }
  function touch(kind,x,y,identifier=0){
    if(pausedAt!=null||!Number.isFinite(x+y))return;
    const playing=scene==='play'&&!popup;
    if(playing&&(s.anim||s.won)){cancel();return}
    if(kind==='start'){
      cancel();
      const i=playing?cell(x,y):-1;
      down={x,y,i,identifier};
      if(i>=0)s.drag={i,to:null,frac:0,moved:false};
      return;
    }
    if(!down||identifier!==down.identifier)return;
    const {i}=down,dx=x-down.x,dy=y-down.y,dist=Math.max(Math.abs(dx),Math.abs(dy));
    if(i>=0&&s.drag){
      const d=s.drag;
      d.moved=dist>9;
      const j=Math.abs(dx)>Math.abs(dy)?cell(176+i%5*48+48*Math.sign(dx),238+48*(Math.floor(i/5)-(s.lab?lab.top:0))):cell(176+i%5*48,238+48*(Math.floor(i/5)-(s.lab?lab.top:0)+Math.sign(dy)));
      d.to=d.moved&&!s.armed&&j>=0&&s.T.near(i,j)?j:null;d.frac=clamp(dist/48,1);
      if(d.last!==d.to){
        d.last=d.to;
        const preview=d.to==null?null:s.T.move(s.board,[i,d.to],s.hammer,s.level.storm);
        d.preview=preview?preview.rounds[0]:null;
      }
    }
    if(kind!=='end')return;
    const d=s&&s.drag;cancel();
    if(!playing){if(dist<18)menus.tap(x,y);return}
    if(i<0){if(dist<12)control(x,y);return}
    if(dist<=9)return choose(i);
    if(d&&d.to!=null)return perform([i,d.to],d.frac);
    say('请与相邻方块交换');
  }
  function draw(now){
    if(pausedAt!=null)return;
    const t=(now%3600000)*.001;
    menus.reset();
    if(scene==='play'){
      const dt=s.anim?Math.max(0,(now-s.anim.start)/1000):0;
      art.draw(s,t,dt);
      if(s.won&&!popup){
        if(!s.until)s.until=now+WIN_HOLD;
        if(now>=s.until)result();
      }
      if(s.anim&&dt>=s.anim.duration)settle();
    }else if(scene==='home')menus.home(t,data.current,total(),mainButton,list);
    else menus.list(mode,books[mode],names[modes.indexOf(mode)],chapter,chapters,stars,open,home,d=>{chapter=clamp(chapter+d,chapters.length-1)},data);
    if(popup)menus.panel(popup,now,fn=>{popup=null;fn()});
  }
  function pause(){cancel();pausedAt=Date.now()}
  function resume(){
    if(pausedAt==null)return;
    if(s&&s.anim)s.anim.start+=Date.now()-pausedAt;
    if(s&&s.won&&!popup)s.until=0;
    pausedAt=null;
  }
  function resize(ctx){
    cancel();art=stage(ctx,()=>data.muted);menus=createMenus(art);
    const old=lab;lab=createBoardLab(art.view);
    if(s&&s.lab){lab.enter(old.key);lab.resume(s.level);lab.restore(old.top);s.lab=lab}
  }
  if(modes.includes(query.mode)){
    const i=Number(query.level)-1;
    if(Number.isInteger(i)&&books[query.mode][i])open(query.mode,i);else list(query.mode);
  }
  return {draw,touch,cancel,pause,resume,resize,
    snapshot:()=>({scene,mode,chapter,panel:popup&&popup.title,state:s})};
}
module.exports=createGame;
