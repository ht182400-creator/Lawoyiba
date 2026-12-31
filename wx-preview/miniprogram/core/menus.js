'use strict';
module.exports=function menus(art){
  const {g,label,box,line,path,navy,white,gold,local,shine,gradient,seal,backdrop,oval}=art.view;
  const hits=[];
  const reset=()=>{hits.length=0};
  function tap(x,y){
    const hit=hits.find(h=>x>=h.x&&y>=h.y&&x<h.x+h.w&&y<h.y+h.h);
    if(hit){reset();hit.fn()}
  }
  function button(x,y,w,h,title,fn,primary=false,size=19){
    const base=primary?'#db811c':'#248cb3';
    box(x,y+5,w,h,16,base,'#062f51',2);
    box(x,y,w,h,16,gradient(y,h,primary?'#ffed8a':'#f1ffff',primary?'#ffbf38':'#aeeafa'),navy,2);
    line(x+18,y+5,x+w-18,y+5,primary?'#fff8c3':white,2);
    if(title)label(title,x+w/2,y+h/2+1,size,navy);
    hits.push({x,y,w,h:h+5,fn});
  }
  function star(x,y,r,on){
    local(x,y,()=>path('M0 -15L5 -5L16 -4L8 4L10 15L0 10L-10 15L-8 4L-16 -4L-5 -5Z',
      on?gold:'#8aaabd',on?'#a95c18':'#527697',1.6),0,r/16);
  }
  function home(t,current,sum,start,list){
    backdrop(t,0,-1);
    box(111,34,198,34,17,'#06496e');label('冰 湾 救 援   /   试 玩 版',210,51,14,white);
    for(const [y,c] of [[141,'#094366'],[136,'#17789c'],[131,white]])label('冰湾三消',210,y,63,c,900);
    shine(55,105,12,gold);shine(365,143,11,gold);
    local(74,248+4*Math.sin(t*2),()=>seal(81,t,true,0),0,1.36);
    local(309,332+5*Math.sin(t*2+1),()=>{
      oval(0,-5,57,13,'#f16653',navy,3);
      art.reef.turtle(t,true);
      path('M-56 -6Q0 9 56 -6L48 9Q0 22 -48 9Z','#ff8a62',navy,2.5);
      for(const x of [-32,32])line(x,0,x,11,white,8);
    },-.09,1.07);
    box(27,387,366,323,28,'#062947','#64d4f1',3);
    box(33,392,354,311,24,gradient(392,305,'#206b91','#0d4169'));
    star(63,425,12,true);label(sum+' / 204',118,426,18,white);
    label('十章  ·  68 关',290,426,17,'#caf6ff');
    button(51,454,318,66,(current||sum?'继续救援':'开始救援')+'    第 '+(current+1)+' 关',start,true,23);
    button(51,540,151,57,'主线航图',()=>list('main'));
    button(218,540,151,57,'五槽试航',()=>list('lab'));
    button(51,614,151,57,'每日挑战',()=>list('daily'));
    button(218,614,151,57,'风暴杯',()=>list('cup'));
    label('滑动相邻方块，清空整列救出伙伴',210,731,15,white);
  }
  function list(mode,book,title,chapter,chapters,stars,open,home,turn,data){
    const main=mode==='main',ch=chapters[chapter];
    const items=main?ch.items:book.map((_,i)=>i);
    box(0,0,420,750,0,gradient(0,750,'#0c4267','#08799c','#083253'));
    for(let i=0;i<38;i++)oval(13+(i*67)%400,(i*157)%751,3+i%7,3+i%7,'#74f8ff16','#adffff26',1);
    button(18,21,92,43,'‹ 首页',home,false,16);
    label(title,219,46,26);
    const sub=main?'第 '+(chapter+1)+' 章  ·  '+ch.name:mode==='lab'?'八关实验  ·  选择一张棋盘':mode==='daily'?'一周七题  ·  自由练习':'相邻道具可直接交换';
    label(sub,210,110,23,gold);
    label(main?'滑动解谜  /  本次试玩可任选关卡':'单独计星，不影响主线进度',210,146,16,'#b5ecff');
    items.forEach((i,j)=>{
      const x=21+194*(j%2),y=181+111*Math.floor(j/2);
      const l=book[i].level,best=stars(mode,i),sel=main&&data.current===i;
      button(x,y,183,94,'',()=>open(mode,i),sel);
      const no=mode==='daily'?['日','一','二','三','四','五','六'][l.weekday]:i+1;
      label(no+' · '+l.name,x+91,y+22,18,navy);
      const desc=mode==='lab'?l.tag:mode==='cup'?(data.best['gold-'+l.id]?'已获金牌':'金牌 '+l.gold+' 块'):l.moves+' 步 · '+(l.targets?'双篮':'单篮');
      label(desc,x+91,y+48,15,'#215474');
      for(let k=0;k<3;k++)star(x+68+k*23,y+73,9,k<best);
    });
    if(main){
      if(chapter>0)button(22,653,124,53,'‹ 上一章',()=>turn(-1),false,17);
      if(chapter+1<chapters.length)button(274,653,124,53,'下一章 ›',()=>turn(1),true,17);
      label((chapter+1)+' / '+chapters.length,210,681,19);
    }else button(80,648,260,56,'返回首页',home);
  }
  function panel(p,now,choose){
    reset();
    const lines=[];
    p.lines.forEach(v=>{if(v)lines.push(...v.match(/.{1,17}/g))});
    const award=p.earned?78:0;
    const h=111+award+lines.length*24+p.actions.length*64,y=(750-h)/2;
    g.save();g.globalAlpha=Math.min(1,Math.max(.1,(now-p.start)/240));
    box(0,0,420,750,0,'#041b39aa');
    box(25,y+6,370,h,26,navy);
    box(25,y,370,h,26,gradient(y,h,'#18648b','#103457'),p.earned?gold:'#94faff',4);
    if(p.earned){
      for(let i=0;i<3;i++)star(138+i*72,y+(i===1?56:64),i===1?35:28,i<p.earned);
      shine(82,y+48,9);shine(339,y+72,7);
    }
    label(p.title,210,y+45+award,27,gold);
    lines.forEach((v,j)=>label(v,210,y+83+award+24*j,17,white));
    p.actions.forEach(([text,fn],i)=>button(54,y+100+award+24*lines.length+i*64,312,49,text,()=>choose(fn),i===0,18));
    g.restore();
  }
  return {home,list,panel,reset,tap};
};
