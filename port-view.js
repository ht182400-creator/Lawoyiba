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
    box(14,683,212,52,17,'#ffcf40',ink,2);label('继续救援 · 第 '+TideLevels[s.current].link+' 关',120,709,18,ink);
    box(235,683,171,52,17,gradient(683,52,'#865def','#5634ac'),mint,2);
    shine(252,707,9,gold);label('风暴杯  '+Port.medals(s)+'/6  ›',326,709,18,white);
  }
  return {show,hide,scene,get open(){return open}};
}

