'use strict';
/** 航海日志只记录本期有效的主线 ID。结算、领奖和展示各自按当前日期复核。 */
const Voyage=(()=>{
  const jobs=[
    {key:'day',title:'每日救援',goal:2,prize:1,verb:'通关',reset:'每日零点更新'},
    {key:'week',title:'每周挑战',goal:5,prize:3,verb:'三星通过',reset:'周一零点更新'}
  ];
  const monday=d=>d-((d+3)%7+7)%7;
  function restore(s,levels,now){
    const valid=new Set(levels.map(l=>l.id)),raw=s.voyage||{};
    const v=s.voyage={badge:typeof raw.badge==='string'?raw.badge:''};
    for(const {key,goal} of jobs){
      const r=raw[key],period=key==='day'?now:monday(now);
      const ids=Array.isArray(r?.ids)?[...new Set(r.ids.filter(id=>valid.has(id)))].slice(0,goal):[];
      v[key]=Number.isSafeInteger(r?.period)&&r.period>=period?
        {period:r.period,ids,paid:r.paid===true}:{period,ids:[],paid:false};
    }
    return v;
  }
  function status(s,levels,now){
    const v=restore(s,levels,now);
    return jobs.map(j=>{
      const {period,ids,paid}=v[j.key],blocked=period>(j.key==='day'?now:monday(now));
      const ready=!blocked&&!paid&&ids.length>=j.goal;
      const next=levels.findIndex((l,i)=>!ids.includes(l.id)&&s.best[i]<(j.key==='day'?1:3));
      return {...j,count:ids.length,ready,paid,blocked,next:next<0?levels.findIndex(l=>!ids.includes(l.id)):next};
    });
  }
  function record(s,levels,index,stars,now){
    const earned=[];
    for(const j of status(s,levels,now)){
      if(j.paid||j.blocked||j.ready||stars<(j.key==='day'?1:3))continue;
      const ids=s.voyage[j.key].ids,id=levels[index].id;
      if(!ids.includes(id)){
        ids.push(id);
        if(ids.length===j.goal)earned.push(j.title);
      }
    }
    return earned;
  }
  function claim(s,levels,key,now){
    const j=status(s,levels,now).find(j=>j.key===key);
    if(!j?.ready)return 0;
    s.voyage[key].paid=true;s.port.earned+=j.prize;
    return j.prize;
  }
  function album(s,levels){
    const species=['海豹','企鹅','海龟'].map(name=>({name,total:0,count:0})),chapters=new Map();
    levels.forEach((l,i)=>{
      for(const k of l.targets?[0,1]:[l.turtle?2:0]){
        species[k].total++;if(s.best[i])species[k].count++;
      }
      if(!chapters.has(l.chapter))chapters.set(l.chapter,{name:l.chapter,total:0,count:0,next:-1});
      const c=chapters.get(l.chapter);c.total++;
      if(s.best[i])c.count++;else if(c.next<0)c.next=i;
    });
    return {species,chapters:[...chapters.values()]};
  }
  return {monday,restore,status,record,claim,album};
})();
if(typeof module!=='undefined')module.exports=Voyage;
