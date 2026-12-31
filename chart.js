'use strict';
const Chart=(()=>{
  // 仅为无效关保留地图位置，不能把畸形篮数传给目录，也不能改变关号。
  const catalog=Progression.catalog(TideLevels.map(l=>TideLevelIssues.has(l.id)?{...l,baskets:1}:l));
  const pages=catalog.pages,chapters=catalog.chapters;
  const REGIONS=[['冰湾海域','bay','aurora','harbor','reef'],['引潮海域','echo','beacon'],['远航海域','bridge','star','lantern']];
  const regionNames=new Map(REGIONS.flatMap(([name,...ids])=>ids.map(id=>[id,name])));
  const regions=new Map(),locations=[];
  pages.forEach((p,index)=>{
    const name=regionNames.get(p.chapterId)??'外海航线';
    if(!regions.has(name))regions.set(name,[]);
    const stops=regions.get(name);
    if(p.chapterId!==pages[index-1]?.chapterId)stops.push({first:index,last:index});
    else stops.at(-1).last=index;
    locations.push({name,stop:stops.length-1});
  });
  const PAGE_SIZE=8;
  const tabCount=TideLevels.some(l=>l.link>=1000)?6:9;
  let rememberedPage;
  const pad=n=>String(n).padStart(2,'0');
  const node=(parent,tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    parent.appendChild(el);
    return el;
  };
  const action=(parent,text,fn,cls)=>{
    const el=node(parent,'button',text,cls);
    el.type='button';el.onclick=fn;return el;
  };
  const chapterOf=n=>catalog.find(TideLevels[n].id).page;
  const next=n=>{
    const l=TideLevels[n+1],i=chapters.findIndex(([,index])=>index===n+1);
    return (i<0?'下一关':'第'+('一二三四五六七八九'[i]??(i+1))+'章')+' · '+(i<0?l.name:l.chapter);
  };
  // 航标和路径共用坐标，触控与键盘都使用原生按钮。
  function draw(nav,points,chapter){
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=960;canvas.setAttribute('aria-hidden','true');
    nav.appendChild(canvas);
    const g=canvas.getContext('2d');g.scale(3,3);g.lineCap='round';g.lineJoin='round';
    const gradient=g.createLinearGradient(0,0,0,320);
    const [a,b]=[['#80ebff','#168bcc'],['#293782','#19a9ac'],['#ffc888','#1eb2c0'],['#7bead7','#038cae'],['#6c81e7','#2db8c6'],['#352e72','#a24899'],['#16b7b6','#1761a6'],['#f69f8c','#784ca8'],['#283989','#187d88']][chapter%9];
    gradient.addColorStop(0,a);gradient.addColorStop(1,b);
    g.fillStyle=gradient;g.fillRect(0,0,320,320);
    function shape(d,c,stroke,w=1.6){
      const p=new Path2D(d);
      if(c){g.fillStyle=c;g.fill(p)}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
    }
    function oval(x,y,w,h,c){
      g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    const ink='#10516a',snow='#fffcdf';
    for(let i=0;i<68;i++){
      const x=(i*97)%326,y=(i*53)%317;
      shape('M'+x+' '+y+'q4 4 8 0t8 0',null,'#eeffff64',1.3);
    }
    const island=(x,y,s,kind)=>{
      g.save();g.translate(x,y);g.scale(s,s);
      oval(0,2,52,18,'#ccffff88');oval(0,0,46,15,'#138fa4');
      oval(0,-4,42,14,chapter<2?'#eeffff':'#ffe1a4');
      if(kind==='palm'){
        oval(1,-9,31,8,'#5cc977');
        shape('M-4 -7Q-12 -26 1 -47Q-5 -26 5 -7Z','#e08749',ink);
        shape('M1 -42Q-25 -59 -33 -31L-9 -41Q-21 -34 -17 -21L1 -40Q22 -14 25 -25L10 -41L34 -32Q29 -54 6 -45Q15 -63 24 -58Q3 -72 1 -42Z','#1fb684',ink);
        oval(-2,-42,5,5,'#ffd245');oval(6,-40,4,4,'#ff933d');
        shape('M-32 -8l4 -8l4 8M19 -6l8 -12l6 10','#169e89',ink);
      }else if(kind==='tower'){
        shape('M-14 -8L-8 -48H8L14 -8Z',snow,ink);
        shape('M-10 -35L9 -42L11 -32L-12 -23ZM-12 -18L12 -26L13 -16L-8 -8H-13Z','#ff6956');
        shape('M-8 -48V-59H8V-48ZM-14 -47H14','#ffd957',ink,3);
        shape('M-13 -59L0 -72L13 -59Z','#ff5c48',ink);
        oval(0,-54,4,4,snow);
      }else{
        shape('M-37 -7L-8 -51L12 -19L22 -35L38 -7Z','#70cdda',ink);
        shape('M-24 -27L-8 -50L4 -30L-8 -34ZM14 -22L22 -33L31 -20Z',snow);
      }
      g.restore();
    };
    if(points.length===4){
      island(244,61,.84,chapter===3?'palm':'tower');
      island(67,151,.72,chapter===3?'tower':'peak');
      island(250,225,.81,chapter===3?'palm':'tower');
    }else{island(1,121,.53,'peak');island(318,240,.55,'tower')}
    if(chapter>=4){
      for(let i=0;i<14;i++){
        const x=6+(i*107)%304,y=7+i*23;
        oval(x,y,5,5,'#ffed8255');oval(x,y,2,2,'#ffe679');
      }
      island(158,69,.35,chapter===4?'palm':'tower');
      island(161,252,.38,chapter===4?'tower':'palm');
    }
    let path='M'+points[0].join(' ');
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i],[px,py]=points[i-1];
      const bend=y===py?18:points.length===4?0:x<160?-45:45;
      path+=' Q'+((x+px)/2+(y===py?0:bend))+' '+((y+py)/2+(y===py?bend:0))+' '+x+' '+y;
    }
    shape(path,null,'#00688d77',7);g.setLineDash([4,7]);shape(path,null,'#fffbd1',3.5);g.setLineDash([]);
    g.save();g.translate(158,points.length===4?163:164);g.rotate(-.12);
    shape('M0 -28V0M-17 -2H19L12 6H-10Z','#ff7654',ink,2);
    shape('M-2 -25L-15 -6H-2Z',snow,ink);
    shape('M3 -20L15 -6H3Z','#ffcb40',ink);
    g.restore();
  }
  /** 打开当前档的航海图。航区和航站只读目录，回到地图时恢复本页内的浏览位置。 */
  function show({dialog,openPanel,help,chapter,number,ls,saved,storageOK,load,cup,onDeck}){
    const stars='已获 '+saved.best.reduce((a,b)=>a+b,0)+' / '+ls.length*3+' 星'+(storageOK?'':' · 未持久保存');
    const range=(first,last=first)=>{
      const start=ls[pages[first].start].link,end=ls[pages[last].start+pages[last].ids.length-1].link;
      return start===end?pad(start):pad(start)+'–'+pad(end);
    };
    const go=i=>{dialog.close();load(i)};
    const selectedTab='.chapters [aria-pressed=true]';
    function station(index,focus,levelIndex){
      rememberedPage=index;
      const page=pages[index],{start}=page,list=ls.slice(start,start+page.ids.length);
      dialog.close();
      openPanel(stars,'救援航海图','',[[onDeck?'返回首页':'返回本关',()=>{}],['玩法说明',help]]);
      dialog.oncancel=e=>{e.preventDefault();dialog.close()};
      const header=dialog.querySelector('h2');
      const tools=node(header,'span',null,'chart-actions');
      action(tools,'航区总览',()=>{
        const {name,stop}=locations[index];
        world(name,Math.floor(stop/PAGE_SIZE),'.world-regions [aria-pressed=true]');
      },'world-open');
      action(tools,'风暴杯  '+Port.medals(saved)+'/6  ›',()=>{dialog.close();cup()},'cup-invite');
      const tabs=node(dialog,'div',null,'chapters');
      const missing=list.findIndex((_,i)=>saved.best[start+i]>0&&saved.best[start+i]<3);
      const target=missing>=0?start+missing:saved.best.findIndex(v=>v>0&&v<3);
      if(target>=0)action(dialog.querySelector('b'),'补星 · 第 '+ls[target].link+' 关  ›',()=>go(target),'hunt');
      // 四位关号用两行页签，缩小附近航站数量给棋盘留出空间。
      if(tabCount===6)tabs.classList.add('wide-ranges');
      const begin=Math.max(0,Math.min(index-Math.floor(tabCount/2),pages.length-tabCount));
      pages.slice(begin,begin+tabCount).forEach((p,j)=>{
        const i=begin+j,tab=action(tabs,p.chapter,()=>{if(index!==i)station(i,selectedTab)});
        node(tab,'small',' '+range(i));
        tab.setAttribute('aria-pressed',String(index===i));
      });
      header.after(tabs);
      const nav=node(dialog,'nav');
      if(list.some(l=>l.link>=1000))nav.classList.add('chart-wide-numbers');
      nav.setAttribute('aria-label',page.chapter);
      const points=list.map((_,i)=>list.length===4?[i%2?232:88,42+78*i]:[[81,239,239,81][i%4],40+80*Math.floor(i/2)]);
      draw(nav,points,index);
      list.forEach((l,j)=>{
        const i=j+start,[x,y]=points[j],el=action(nav,'',()=>go(i));
        el.style.left=x/3.2+'%';el.style.top=y/3.2+'%';
        el.dataset.link=l.link;
        node(el,'span',pad(l.link)+' · '+l.name,'chart-level-name');
        if(i===number)el.setAttribute('aria-current','step');
        if(i===levelIndex)el.classList.add('located');
        if(l.challenge)el.classList.add('trial');
        if(saved.best[i]&&saved.best[i]<3)el.classList.add('partial');
        const sub=node(el,'span','★'.repeat(saved.best[i])+'☆'.repeat(3-saved.best[i])+' '+(l.challenge==='noHammer'?'无锤 ':l.clearStars?'清星 ':l.beacon!=null?'灯珠 ':l.split?'分球 ':l.reserve?'暂存 ':l.tier+' ')+l.par+'步');
        if(TideLevelIssues.has(l.id)){el.disabled=true;sub.textContent='暂不可用'}
      });
      tabs.after(nav);
      node(dialog,'a','试玩原版拆扣').href='index.html';
      if(focus){
        const button=dialog.querySelector(focus);
        (button&&!button.disabled?button:dialog.querySelector(selectedTab)).focus({preventScroll:true});
      }
    }

    function locate(item){
      station(item.page,'[data-link="'+item.entry.link+'"]',item.index);
    }
    function world(name,group,focus){
      const back=()=>station(rememberedPage,'.world-open');
      dialog.close();
      openPanel(stars,'航区总览','',[['返回航海图',back]]);
      dialog.classList.add('world-chart');
      dialog.oncancel=e=>{e.preventDefault();back()};
      const body=node(dialog,'div',null,'world-body');
      dialog.querySelector('h2').after(body);
      const routes=node(body,'div',null,'world-regions');
      routes.setAttribute('role','group');routes.setAttribute('aria-label','航区');
      for(const [region,stops] of regions){
        const button=action(routes,region,()=>world(region,0,'.world-regions [aria-pressed=true]'));
        button.setAttribute('aria-pressed',String(region===name));
        node(button,'small',range(stops[0].first,stops.at(-1).last));
      }
      const stops=regions.get(name),grid=node(body,'div',null,'world-stations');
      grid.setAttribute('role','group');grid.setAttribute('aria-label',name+'的章节');
      const offset=group*PAGE_SIZE;
      for(const stop of stops.slice(offset,offset+PAGE_SIZE)){
        const inside=rememberedPage>=stop.first&&rememberedPage<=stop.last;
        const button=action(grid,pages[stop.first].chapter,()=>station(inside?rememberedPage:stop.first,selectedTab));
        if(inside)button.setAttribute('aria-current','location');
        node(button,'small',range(stop.first,stop.last));
      }
      const groups=Math.ceil(stops.length/PAGE_SIZE);
      if(groups>1){
        const pager=node(body,'div',null,'world-pages');
        action(pager,'上一组',()=>world(name,group-1,'.world-stations button')).disabled=group===0;
        node(pager,'span',(group+1)+' / '+groups);
        action(pager,'下一组',()=>world(name,group+1,'.world-stations button')).disabled=group===groups-1;
      }
      const form=node(body,'form',null,'world-locate');
      form.setAttribute('role','search');form.setAttribute('aria-label','按关号定位');
      const label=node(form,'label','关号');label.htmlFor='chart-link';
      const input=node(form,'input');input.id='chart-link';input.inputMode='numeric';input.maxLength=4;
      input.setAttribute('aria-describedby','chart-feedback');
      const submit=node(form,'button','定位');submit.type='submit';
      action(form,'当前第 '+ls[number].link+' 关',()=>locate(catalog.find(ls[number].id)));
      const feedback=node(body,'p',null,'world-feedback');feedback.id='chart-feedback';feedback.setAttribute('role','status');
      form.onsubmit=e=>{
        e.preventDefault();
        const value=input.value.trim(),valid=/^\d{1,4}$/.test(value)&&Number(value)>0;
        const item=valid&&catalog.findLink(Number(value));
        if(item){locate(item);return}
        feedback.textContent=valid?'第 '+Number(value)+' 关尚未开放':'请输入 1 至 4 位关号';
        input.setAttribute('aria-invalid','true');input.focus();
      };
      input.oninput=()=>{feedback.textContent='';input.removeAttribute('aria-invalid')};
      dialog.querySelector(focus).focus({preventScroll:true});
    }
    station(chapter??rememberedPage??chapterOf(number));
  }
  return {show,chapterOf,next};
})();
