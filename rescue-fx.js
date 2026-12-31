'use strict';
/** 只读的演出数据。每格在一次命中里只计一次，冰罩破碎不算移除。 */
const RescueFx=(()=>{
  function scores(rounds,smash){
    let removed=0;
    return rounds.map((r,i)=>{
      removed+=r.hit.length-r.cracked.length;
      return {chain:i+1-Number(smash),removed,gain:r.to-r.from};
    });
  }
  function region(chapter){
    return ({浮桥湾:'bridge',星沙群岛:'sand',远航灯港:'haven'})[chapter]||(chapter==='回声湾'?'echo':chapter==='引潮群岛'?'isles':'');
  }
  function chapterScore(levels,saved,chapter,previous,stars){
    let total=0,max=0;
    levels.forEach((l,i)=>{if(l.chapter===chapter){total+=saved.best[i];max+=3}});
    const gain=Math.max(0,stars-previous);
    return {total,max,gain,complete:total===max&&gain>0};
  }
  return {scores,region,chapterScore};
})();
if(typeof module!=='undefined')module.exports=RescueFx;

/** 主线和样板共用上岸演出，只有主线传入整章成绩。 */
function showArrival(dialog,{title,stars,combo,chapter,stats}){
  dialog.classList.add('arrival');
  const node=(tag,cls,text='')=>{
    const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
  };
  const header=dialog.querySelector('b');
  header.className='result-label';header.textContent=title;
  header.appendChild(node('span','star-text','★'.repeat(stars)+'☆'.repeat(3-stars)));
  const sky=node('div','award-sky'),row=node('div','award-stars');
  row.setAttribute('aria-hidden','true');
  for(let i=0;i<3;i++)row.appendChild(node('i',i<stars?'earned':'empty'));
  sky.appendChild(row);
  if(stars===3)for(let i=0;i<16;i++){
    const bit=node('i','confetti');
    bit.style.cssText='--x:'+(3+i*29%94)+'%;--d:'+(i*131%460)+'ms;--paint:'+['#fe9f64','#a2fff5','#fff78c','#ff91b5'][i%4];
    sky.appendChild(bit);
  }
  dialog.querySelector('h2').before(sky);
  if(stats){
    const section=node('div','chapter-score'),line=node('div','chapter-line');
    line.append(node('span','',chapter+(stats.complete?' · 全章三星！':'')),
      node('span','',(stats.gain?'+'+stats.gain+' ★  ·  ':'')+stats.total+' / '+stats.max+' 星'));
    const track=node('div','progress-track'),bar=node('div','progress-fill');
    bar.style.setProperty('--before',String((stats.total-stats.gain)/Math.max(1,stats.total)));
    bar.style.width=(stats.total/stats.max*100)+'%';
    track.appendChild(bar);section.append(line,track);
    dialog.querySelector('button').before(section);
  }
  if(combo>=2)dialog.querySelector('p').prepend(node('span','peak',combo+' 连消 · '));
}

/** 在同一画布内绘制海岸、碎片、配重反馈。时间沿用当前操作的秒数，不创建异步任务。 */
function createRescueFx(view){
  const {g,box,oval,local,line,path,gradient,shine,label,clamp,skins,white,navy,gold}=view;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const palettes={
    bridge:['#147fba','#50d2de','#ffffbb','#1495b5','#09567b'],
    sand:['#452a80','#da6997','#ffd098','#6354aa','#173d78'],
    haven:['#061b4e','#185aa2','#72eed0','#246693','#082349'],
    echo:['#534687','#fd9382','#ffe6a5','#468ba9','#10476b'],
    isles:['#151440','#493379','#b969a1','#26559a','#09264e']
  };
  function lantern(x,y,s,t){
    local(x,y,()=>{
      oval(0,0,22,24,'#ffbf4725');oval(0,0,14,17,'#ffe5943b');
      line(0,6,0,16,'#ff9e4c',1.6);
      oval(0,0,9,10,'#ff7c48','#ffc363',1);
      oval(0,0,5,10,'#ffdc65');oval(0,-2,3,5,'#fff8c8');
      for(const h of [-10,8])box(-5,h,10,3,1,'#87304c');
    },Math.sin(t*1.4+x)*.12,s);
  }
  function coast(kind,t){
    const night=['isles','haven','sand'].includes(kind),c=palettes[kind];
    box(0,0,420,750,0,gradient(60,370,c[0],c[1],c[2]));
    const x=night?42:58,y=night?242:270;
    oval(x,y,65,65,'#fffbb41c');oval(x,y,48,48,'#fffbb433');
    oval(x,y,36,36,gradient(y-36,72,'#fffcdc',night?'#ffe6ab':'#ffc05e'));
    if(night){
      for(let i=0;i<32;i++)shine(i*107%420,116+i*43%178,1.8+Math.sin(t*1.4+i),'#fff0ce');
      for(let j=0;j<3;j++)oval(x-12+j*8,y-18+j*6,2+j,2+j,'#ffc86b66');
    }else{
      for(let i=0;i<7;i++){
        const dx=(t*4+i*101)%530-65,dy=176+26*i;
        oval(dx,dy,47,4,'#fff9cd99');oval(dx-13,dy-5,16,7,'#fff6e288');
      }
      for(let i=0;i<3;i++)local(29+25*i+8*Math.sin(t*.45),205+i%2*16,()=>{
        const wing=-5+3*Math.cos(t*3+i);
        path('M-10 '+wing+'Q-4 -5 0 1Q4 -5 10 '+wing,null,'#543b61',2);
      },-.14,.74+i*.12);
    }
    path('M0 379L24 334L41 353L88 306L144 361L280 297L422 353V437H0Z',night?'#563b86':'#ca7778');
    path('M0 410L33 366L62 390L94 356L175 395L330 337L420 370V435H0Z',night?'#362875':'#855885');
    box(0,423,420,327,0,gradient(423,240,c[3],c[4]));
    for(let j=0;j<28;j++){
      const y=430+j*7.4,dx=x+6*Math.sin(t*1.9+j*1.35);
      const w=(16+j*.7)*(.7+.3*Math.sin(t*2+j));
      line(dx-w,y,dx+w,y,j%2?'#ffd99196':'#ffeebe66',2.5);
      const u=(j*133+t*8)%463-30;
      line(u,y+2,u+22,y+2,'#bffbfc58',1.6);
    }
    // 双层海岬和引航灯塔
    local(113,421,()=>{
      path('M-63 7L-45 -9L-21 -13L-12 -23L11 -24L47 7Z','#223665');
      path('M-17 -18L-9 -79H9L17 -18Z','#fff2db','#462e59',2);
      path('M-12 -60L10 -69L12 -55L-14 -45ZM-15 -32L14 -44L16 -30L-16 -19Z','#ed555d');
      box(-12,-93,24,17,2,'#ffce53',navy,2);box(-6,-91,12,13,2,'#fff8be');
      path('M-16 -94L0 -107L16 -94Z','#ff6b5e',navy,2);
      line(-16,-77,16,-77,navy,4);
      local(-4,-84,()=>path('M0 0L-160 -19V20Z','#fff6b755'),.21*Math.sin(t*.67));
    },0,.78);
    if(night){
      for(let j=0;j<7;j++)lantern(12+j*19+4*Math.sin(t*.7+j),425-((j*87+t*9)%274),.44+.14*(j%3),t);
      path('M-5 559Q67 623 150 559',null,'#18234c',3);
      for(let j=0;j<6;j++)lantern(8+j*24,579+23*Math.sin(.25+j*.51),.94,t);
    }else{
      for(let j=0;j<3;j++)local(63,471+j*42,()=>{
        const u=(t*.55+j*.33)%1;
        oval(0,0,8+51*u,2+8*u,'transparent','rgba(183,245,255,'+(1-u)*.8+')',2);
      });
      for(let j=0;j<8;j++)local(4+j*17,583+Math.sin(t+j)*5,()=>{
        line(0,0,0,35,'#17647b',4);
        path('M0 14L-12 2M0 21L11 10',null,'#62d8c1',5);
        oval(0,0,5,10,j%2?'#ffa667':'#ff7883',navy,1.5);
      },.28*Math.cos(t+j));
    }
    for(let j=0;j<3;j++){
      g.beginPath();g.moveTo(0,750);
      for(let i=0;i<=420;i+=7)g.lineTo(i,618+j*14+6*Math.sin(i/20+t*1.5+j));
      g.lineTo(420,750);g.fillStyle=['#2785ae','#126295','#0c456b'][j];g.fill();
      g.strokeStyle='#98e6f9a8';g.lineWidth=2;g.stroke();
    }
  }
  /** 每轮只在命中格旁绘制带初速度和重力的彩色碎片。 */
  function shards(r,u,X,Y){
    const p=clamp(u/.43);
    if(reduce.matches||p>=1)return;
    g.save();g.beginPath();g.rect(144,162,260,354);g.clip();
    for(const i of r.hit){
      if(r.cracked.includes(i))continue;
      const [hi,mid]=skins[Tide.color(r.before[i])],x=X(i),y=Y(i);
      g.globalAlpha=(1-p)**2;
      oval(x,y,17+16*p,17+16*p,'transparent',hi,3);
      g.globalAlpha=1-p*p;
      for(let j=0;j<3;j++){
        const a=j*2.094+i*2.4,d=(28+(i*3+j*7)%19)*p;
        const dx=Math.sin(a)*d,dy=Math.cos(a)*d-47*p+59*p*p;
        local(x+dx,y+dy,()=>{
          path('M-5 -3L3 -5L6 2L-2 5Z',j===2?white:mid,hi,1.4);
          line(-3,-1,1,-3,white,1.4);
        },a+p*6,1-p*.85);
      }
    }
    g.restore();
  }
  function splash(x,y,u,color){
    if(reduce.matches||u<.52||u>.86)return;
    const p=(u-.52)/.34;
    g.save();g.globalAlpha=1-p;
    oval(x,y,10+25*p,3+6*p,'transparent',color,3);
    for(let j=-2;j<=2;j++){
      const h=33-6*Math.abs(j);
      oval(x+j*p*17,y-4*p*(1-p)*h,2.6,4,j%2?color:white);
    }
    g.restore();
  }
  function meter(score,u,below=false){
    if(!score||score.chain<2)return;
    const color=score.chain>=3?'#ffe76e':'#95fff6';
    local(below?210:274,below?664:136,()=>{
      box(-127,-17,254,34,14,'#132655',color,2);
      box(-124,-14,94,28,12,color);
      label(score.chain+' 连消',-77,0,18,navy,900);
      label('累计消除 '+score.removed+' 块',45,0,16,white);
      shine(109,0,7,color);
    },0,below?.86:reduce.matches?1:1+.035*Math.sin(Math.PI*clamp(u/.18)));
  }
  return {coast,shards,splash,meter,reduce};
}
