'use strict';
const Chart=(()=>{
  const chapters=[['冰湾救援',0],['极光航线',8],['双舟港',16],['珊瑚海',20]];
  const chapterOf=n=>chapters.findLastIndex(([,start])=>n>=start);
  // 航标和路径共用坐标，触控与键盘都使用原生按钮。
  function draw(nav,points,chapter){
    const canvas=document.createElement('canvas');
    canvas.width=960;canvas.height=960;canvas.setAttribute('aria-hidden','true');
    nav.appendChild(canvas);
    const g=canvas.getContext('2d');g.scale(3,3);g.lineCap='round';g.lineJoin='round';
    const gradient=g.createLinearGradient(0,0,0,320);
    const [a,b]=[['#80ebff','#168bcc'],['#293782','#19a9ac'],['#ffc888','#1eb2c0'],['#7bead7','#038cae']][chapter];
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
  function show({dialog,openPanel,help,chapter,number,ls,saved,storageOK,load,map,cup}){
    const total=saved.best.reduce((a,b)=>a+b,0);
    openPanel('已获 '+total+' / '+ls.length*3+' 星'+(storageOK?'':' · 未持久保存'),'救援航海图','',[['返回本关',()=>{}],['玩法说明',help]]);
    const header=dialog.querySelector('h2');
    const invite=document.createElement('button');invite.className='cup-invite';
    invite.textContent='风暴杯  '+Port.medals(saved)+'/6  ›';
    invite.onclick=()=>{dialog.close();cup()};
    header.appendChild(invite);
    const tabs=document.createElement('div');tabs.className='chapters';
    const pad=n=>String(n).padStart(2,'0');
    const end=i=>chapters[i+1]?.[1]??ls.length;
    chapters.forEach(([name,start],i)=>{
      const tab=document.createElement('button');tab.textContent=name+'\n'+pad(start+1)+'–'+pad(end(i));
      tab.setAttribute('aria-pressed',String(chapter===i));
      tab.onclick=()=>{if(chapter!==i){dialog.close();map(i);dialog.querySelector('[aria-pressed=true]').focus({preventScroll:true})}};
      tabs.appendChild(tab);
    });
    header.after(tabs);
    const nav=document.createElement('nav'),start=chapters[chapter][1];
    const list=ls.slice(start,end(chapter));
    const points=list.map((l,i)=>list.length===4?[i%2?232:88,42+78*i]:[[81,239,239,81][i%4],40+80*Math.floor(i/2)]);
    draw(nav,points,chapter);
    list.forEach((l,j)=>{
      const i=j+start,[x,y]=points[j],el=document.createElement('button');
      el.style.left=x/3.2+'%';el.style.top=y/3.2+'%';
      el.textContent=pad(i+1)+' · '+l.name;
      if(i===number)el.setAttribute('aria-current','step');
      if(l.challenge)el.className='trial';
      const sub=document.createElement('span');
      sub.textContent='★'.repeat(saved.best[i])+'☆'.repeat(3-saved.best[i])+' '+(l.challenge==='noHammer'?'无锤 ':l.clearStars?'清星 ':'')+l.par+'步';
      el.appendChild(sub);nav.appendChild(el);el.onclick=()=>{dialog.close();load(i)};
    });
    tabs.after(nav);
    const link=document.createElement('a');link.textContent='试玩原版拆扣';link.href='index.html';dialog.appendChild(link);
  }
  return {show,chapterOf};
})();
