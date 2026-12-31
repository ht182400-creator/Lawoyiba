'use strict';
/** 航海日志只记录本期有效的主线 ID。结算、领奖和展示各自按当前日期复核。 */
const Voyage=(()=>{
  const jobs=[
    {key:'day',title:'每日救援',goal:2,prize:1,verb:'通关',reset:'每日零点更新'},
    {key:'week',title:'每周挑战',goal:5,prize:3,verb:'三星通过',reset:'周一零点更新'}
  ];
  // 旧档保存的是发布时的中文名。后续修改显示名时保留这里的映射。
  const badges=[
    ['bay','冰湾救援','❄'],['aurora','极光航线','✦'],['harbor','双舟港','⚓'],
    ['reef','珊瑚海','✿'],['echo','回声湾','☾'],['beacon','引潮群岛','☼'],
    ['bridge','浮桥湾','≋'],['star','星沙群岛','★'],['lantern','远航灯港','♜']
  ];
  const historicalIds=new Map(badges.map(([id,name])=>[name,id]));
  const icons=new Map(badges.map(([id,,icon])=>[id,icon]));
  const monday=d=>d-((d+3)%7+7)%7;
  function restore(s,levels,now){
    const valid=new Set(levels.map(l=>l.id)),raw=s.voyage||{};
    const badge=typeof raw.badge==='string'?raw.badge:'';
    const legacyId=()=>badge?(historicalIds.get(badge)??levels.find(l=>l.chapter===badge)?.chapterId??''):'';
    const badgeId=typeof raw.badgeId==='string'&&raw.badgeId?raw.badgeId:legacyId();
    // 保留已发布旧版使用的名称字段，章徽展示与佩戴以固定 ID 为准。
    const current=badgeId&&levels.find(l=>l.chapterId===badgeId);
    const v=s.voyage={badgeId,badge:current?.chapter??badge};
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
      const kinds=l.targets?[0,1]:[l.turtle?2:0],id=l.chapterId??l.chapter;
      for(const k of kinds){
        species[k].total++;if(s.best[i])species[k].count++;
      }
      if(!chapters.has(id))chapters.set(id,{id,name:l.chapter,icon:icons.get(id)??'◆',total:0,count:0,partners:0,rescued:0,next:-1});
      const c=chapters.get(id);c.total++;c.partners+=kinds.length;
      if(s.best[i]){c.count++;c.rescued+=kinds.length}
      else if(c.next<0)c.next=i;
    });
    return {species,chapters:[...chapters.values()]};
  }
  return {monday,restore,status,record,claim,album};
})();
if(typeof module!=='undefined')module.exports=Voyage;
