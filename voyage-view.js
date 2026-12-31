'use strict';
function createVoyageView(view,s,{slot,reef,penguin,save,openPanel,load,map,visitPort,resume,port,resetInput,storage,active}){
  const {$,dialog,g,box,line,oval,path,label,local,seal,gradient,white,navy,gold,shine,ball}=view;
  const levels=TideLevels,root=document.createElement('section');
  root.id='deck';root.hidden=true;$('main').append(root);
  const node=(parent,tag,cls,text)=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text||'';parent.append(el);return el;
  };
  const action=(parent,cls,title,fn)=>{
    const el=node(parent,'button',cls,title);el.onclick=fn;return el;
  };
  const ALBUM_PAGE_SIZE=6;
  const collections=[['all','全部'],['collected','已收藏'],['pending','待救援']];
  let albumPage,collection='all';
  const title=node(root,'h1','deck-title','冰湾三消');
  node(title,'span','','浮 桥 远 航');
  const identity=action(root,'identity','',()=>album(true)),score=action(root,'points','',()=>visitPort());
  const play=action(root,'sail','',resume);
  const links=node(root,'div','deck-links');
  function link(name,d,fn){
    const button=action(links,'','',fn);button.setAttribute('aria-label',name);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
    const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);svg.append(p);button.append(svg);
    node(button,'strong','',name);return node(button,'small');
  }
  const chart=link('航海图','M3 7L12 3L20 7L29 3V25L20 29L12 25L3 29ZM12 3V25M20 7V29',()=>map());
  const pets=link('伙伴图鉴','M7 23Q7 19 12 15Q16 11 20 15Q25 19 25 23Q25 29 17 26Q16 25 15 26Q7 29 7 23ZM3 14a2 3 0 1 0 4 0a2 3 0 1 0-4 0M10 7a2 3 0 1 0 4 0a2 3 0 1 0-4 0M18 7a2 3 0 1 0 4 0a2 3 0 1 0-4 0M25 14a2 3 0 1 0 4 0a2 3 0 1 0-4 0',()=>album());
  const missions=link('任务中心','M11 6H5V29H27V6H21M11 3H21V9H11ZM10 18L14 22L22 14',()=>log());
  const harbor=link('救援港','M16 10V29M11 14H21M3 18Q5 27 16 29Q27 27 29 18M3 18L8 20M29 18L24 20M12 6a4 4 0 1 0 8 0a4 4 0 1 0-8 0',()=>visitPort());
  const note=node(root,'div','deck-note');
  let day;
  function refresh(){
    day=Port.day();
    const jobs=Voyage.status(s,levels,day),{chapters}=Voyage.album(s,levels);
    const badge=chapters.find(c=>c.next<0&&c.id===s.voyage.badgeId);
    identity.textContent=Progression.players[slot]+'  ·  '+(badge?badge.icon+' '+badge.name:'见习船长');
    score.textContent='★ '+s.best.reduce((a,b)=>a+b,0)+' / '+levels.length*3+'  ›';
    play.textContent=(active()?'继续本局':Port.cleared(s)?'继续闯关':'开始救援')+'  ›';
    node(play,'small','','第 '+(s.current+1)+' 关  ·  '+levels[s.current].name);
    chart.textContent=Port.cleared(s)+' / '+levels.length+' 关';
    pets.textContent=Port.residents(s)+' / '+Port.capacity(s);
    missions.textContent=jobs.some(j=>j.ready)?'领取建材':jobs.every(j=>j.paid)?'已完成':jobs[0].paid?'本周 '+jobs[1].count+'/5':'今日 '+jobs[0].count+'/2';
    missions.classList.toggle('ready',jobs.some(j=>j.ready));
    harbor.textContent='建材 '+Port.balance(s);
    note.textContent=!storage()?'未允许存档 · 进度仅本次有效':active()?'本局已暂停 · 选新关将结束本局':badge?'已佩戴  ·  '+badge.name+'章徽':'集齐一章伙伴，在图鉴佩戴章徽';
  }
  function mode(open){
    root.hidden=!open;document.body.classList.toggle('on-deck',open);
    try{history.replaceState({deck:open},'')}catch{}
  }
  function show(){
    port.hide();resetInput();refresh();mode(true);
    $('#status').textContent='冰湾三消首页，'+play.textContent;
  }
  function hide(){mode(false)}
  function book(header,name,text){
    openPanel(header,name,text,[['返回首页',()=>{}]]);
    dialog.classList.add('book');
    const body=document.createElement('div');
    dialog.querySelector('button').before(body);return body;
  }
  function log(note){
    const body=book('本档建材  ·  '+Port.balance(s),'任务中心',note||'每关本期只计一次，重玩也算。到期前记得领奖。');
    for(const j of Voyage.status(s,levels,Port.day())){
      const block=node(body,'div','job');
      node(block,'strong','',j.title+'　'+j.count+' / '+j.goal);
      node(block,'p','',j.verb+' '+j.goal+' 个不同主线关 · 建材 +'+j.prize);
      const bar=node(block,'div','job-bar');node(bar,'i').style.width=j.count/j.goal*100+'%';
      node(block,'small','',j.reset);
      const title=j.blocked?'检查设备日期':j.paid?'已领取':j.ready?'领取建材 +'+j.prize:'去第 '+(levels[j.next]?.link??j.next+1)+' 关';
      const el=action(block,'',title,()=>{
        dialog.close();
        if(!j.ready){load(j.next);return}
        const n=Voyage.claim(s,levels,j.key,Port.day());save();refresh();
        log(n?'建材 +'+n+'，已送到救援港。':'任务已更新，请检查当前进度。');
      });
      el.disabled=j.blocked||j.paid;
    }
  }
  /** 打开图鉴。页码和筛选在本页面内保留，点击首页章徽可直达已佩戴的章节。 */
  function album(direct=false){
    const {species,chapters}=Voyage.album(s,levels);
    const collected=chapters.filter(c=>c.next<0);
    const wornIndex=chapters.findIndex(c=>c.next<0&&c.id===s.voyage.badgeId);
    if(direct)collection='all';
    if(direct||albumPage===undefined){
      const current=chapters.findIndex(c=>c.id===levels[s.current].chapterId);
      albumPage=Math.floor((wornIndex>=0?wornIndex:Math.max(0,current))/ALBUM_PAGE_SIZE);
    }
    const body=book('已收藏 '+collected.length+' / '+chapters.length+' 枚章徽','伙伴图鉴','');
    dialog.classList.add('album');
    dialog.oncancel=e=>{e.preventDefault();dialog.close()};
    const row=node(body,'div','species');
    for(const [i,a] of species.entries()){
      const card=node(row,'div');
      const avatar=node(card,'canvas');avatar.width=288;avatar.height=288;
      const ctx=avatar.getContext('2d');ctx.scale(3,3);ctx.translate(48,48);
      const dot=(x,y,w,h,c)=>{ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,7);ctx.fillStyle=c;ctx.fill()};
      dot(0,0,47,47,['#96deff','#83dcca','#fde19e'][i]);
      dot(0,3,36,34,navy);dot(0,3,33,31,[white,navy,'#66de9c'][i]);
      for(const k of [-1,1]){
        if(i===1)dot(k*10,5,18,21,white);
        if(!i)dot(k*8,12,12,9,'#caeaff');
        dot(k*14,0,4,6,navy);dot(k*14-1,-2,1.7,2,white);dot(k*23,9,5,3,'#ffa592');
      }
      dot(0,7,i===1?10:5,4,i===1?'#f89320':navy);
      if(i===1){dot(0,-25,28,9,'#20c3c5');dot(0,-35,6,6,white)}
      if(i===2)for(const k of [-1,0,1])dot(k*9,-18+Math.abs(k)*5,3,3,'#1ca57e');
      node(card,'strong','',a.name);node(card,'small','',a.count+' / '+a.total);
    }
    const filters=node(body,'div','album-filters');
    filters.setAttribute('role','group');filters.setAttribute('aria-label','筛选章徽');
    const catalog=node(body,'section','album-catalog');
    catalog.setAttribute('aria-label','章节收藏');
    const pageStatus=node(catalog,'p','album-page-status');
    pageStatus.setAttribute('role','status');pageStatus.tabIndex=-1;
    const grid=node(catalog,'div','badges');
    const pager=node(catalog,'div','album-pager');
    const changePage=delta=>{albumPage+=delta;render();pageStatus.focus()};
    const prev=action(pager,'','上一页',()=>changePage(-1));
    const next=action(pager,'','下一页',()=>changePage(1));
    const filterButtons=collections.map(([id,title])=>[id,action(filters,'',title,()=>{
      if(collection===id)return;
      collection=id;albumPage=0;render();
    })]);
    function render(){
      const entries=collection==='all'?chapters:collection==='collected'?collected:chapters.filter(c=>c.next>=0);
      const pages=Math.ceil(entries.length/ALBUM_PAGE_SIZE);
      albumPage=Math.max(0,Math.min(albumPage,pages-1));
      filterButtons.forEach(([id,button])=>button.setAttribute('aria-pressed',String(id===collection)));
      pageStatus.textContent=pages?'第 '+(albumPage+1)+' / '+pages+' 页':'暂无'+(collection==='collected'?'已收藏':'待救援')+'章徽';
      pager.hidden=pages<2;
      prev.disabled=albumPage===0;next.disabled=albumPage>=pages-1;
      grid.replaceChildren();
      const start=albumPage*ALBUM_PAGE_SIZE;
      for(const c of entries.slice(start,start+ALBUM_PAGE_SIZE)){
        const done=c.next<0,worn=done&&c.id===s.voyage.badgeId;
        const button=action(grid,worn?'worn':done?'lit':'','',()=>{
          if(!done){dialog.close();load(c.next);return}
          if(worn)return;
          s.voyage.badgeId=c.id;s.voyage.badge=c.name;save();refresh();render();
          grid.querySelector('.worn').focus({preventScroll:true});
        });
        if(done)button.setAttribute('aria-pressed',String(worn));
        const icon=node(button,'span','badge-icon',c.icon);icon.setAttribute('aria-hidden','true');
        node(button,'strong','',c.name);
        node(button,'small','','伙伴 '+c.rescued+' / '+c.partners);
        node(button,'small','badge-action',done?worn?'已佩戴':'佩戴章徽':'前往第 '+levels[c.next].link+' 关');
      }
    }
    render();
    if(direct)grid.querySelector('.worn')?.focus({preventScroll:true});
  }
  function draw(t){
    if(day!==Port.day())refresh();
    box(0,0,420,750,0,gradient(0,400,'#1363b8','#45c7f4','#fff7c7'));
    oval(340,251,90,90,'#fff8ae44');oval(340,251,64,64,'#fffad6');
    for(let i=0;i<8;i++){
      const x=(i*137+6*t)%565-80,y=71+i*30;
      oval(x,y,54,7,'#ffffff6e');oval(x-9,y-6,23,10,'#ffffff70');
    }
    path('M0 335L39 248L76 300L113 275L186 356L318 318L392 263L420 292V400H0Z','#60b6cf');
    path('M13 306L39 248L69 291L42 280L32 294L28 285ZM363 285L392 263L420 292L391 281L387 288Z',white);
    box(0,342,420,410,0,gradient(342,403,'#40e4d6','#0789bd','#075080','#063053'));
    for(let i=0;i<40;i++){
      const x=(i*101+12*t)%490-40,y=350+i*8;
      line(x,y,x+12+i%6*5,y,'#b6fffb66',2.4);
    }
    local(210,380+4*Math.sin(2*t),()=>{
      oval(0,13,180,25,'#03739e88');
      local(-120,0,()=>penguin(t,true),-.15,1.16);
      local(119,1,()=>reef.turtle(t,true),.18,1.32);
      local(-105,-3,()=>seal(0,t,true,-96),0,1.4);
      path('M-189 -9Q-14 16 189 -9L159 23Q0 45 -159 23Z','#e8ffff',navy,3);
      path('M-165 7Q0 25 164 7L153 19Q0 39 -153 19Z','#75ddeb');
      for(const x of [-64,0,64])ball(x,13,1.18);
    },.014*Math.sin(t*1.5));
    for(let i=0;i<16;i++)shine((i*127)%420,73+i*24,4+2*Math.sin(t*2+i),white);
  }
  return {get open(){return !root.hidden},show,hide,draw};
}
