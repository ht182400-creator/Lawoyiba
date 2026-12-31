'use strict';
const TideState=(()=>{
  const key='seal.tide.v2',legacy='seal.tide.v1';
  /** 迁移 8/16/20 关存档，忽略无效星级和关号。 */
  function restore(raw,size){
    const saved={best:Array(size).fill(0),current:0,silent:false};
    let data;
    try{data=JSON.parse(raw)}catch(error){console.warn('存档格式异常，使用初始进度',error.name)}
    if(!Array.isArray(data?.best))return saved;
    saved.best=saved.best.map((_,i)=>[1,2,3].includes(data.best[i])?data.best[i]:0);
    if(Number.isInteger(data.current)&&data.current>=0&&data.current<size)saved.current=data.current;
    const end=data.best.length;
    if([8,16,20].includes(end)&&end<size&&saved.best[end-1])saved.current=end;
    saved.silent=data.silent===true;
    if(Array.isArray(data.cup))saved.cup=data.cup;
    if(data.port&&typeof data.port==="object")saved.port=data.port;
    return saved;
  }
  /** 按可选分流方向查表，优先步数最少的方案，同长保留当前方向。 */
  function hint(T,table,l,board,hammer,left,side){
    let best=null;
    for(const dir of T.routes(l,board,side)){
      const line=table[dir+':'+Number(hammer)+board];
      if(line&&line[0]<=left&&(!best||line[0]<best.steps)){
        best={side:dir,steps:line[0],action:line.slice(1)};
      }
    }
    return best;
  }
  // v1 仅有前 24 关，旧编号永久映射到发布时的 ID。
  function decode(raw,levels){
    const s=restore(null,levels.length);
    if(!raw)return s;
    let d;
    try{d=JSON.parse(raw)}catch{return s}
    if(d?.version!==2){
      const old=restore(raw,24);
      const id=i=>'bay-'+String(i+1).padStart(4,'0');
      const next=old.current===23&&old.best[23]&&levels.some(l=>l.id===id(24));
      d={...old,currentId:id(next?24:old.current),bestById:Object.fromEntries(old.best.map((v,i)=>[id(i),v]))};
    }
    const known=d.bestById||{};
    s.best=levels.map(l=>[1,2,3].includes(known[l.id])?known[l.id]:0);
    s.current=Math.max(0,levels.findIndex(l=>l.id===d.currentId));
    s.silent=d.silent===true;
    s.cup=d.cup;s.port=d.port;s.voyage=d.voyage;
    // 只为旧版已通关的末站推进一次，保留主动回玩的关号。
    const next=levels.findIndex(l=>l.id==='bay-0041');
    if(!d.voyage&&next>=0&&d.currentId==='bay-0040'&&s.best[s.current]&&!s.best[next])s.current=next;
    // 旧版第 60 关结算仍停在末关。新版写入本次看到的主线末关，以保留之后主动回玩第 60 关的选择。
    if((!d.mainEndId||d.mainEndId==='bay-0060')&&d.currentId==='bay-0060'&&s.best[s.current]){
      const next=levels.findIndex(l=>l.id==='bay-0061');
      if(next>=0&&!s.best.slice(next).some(Boolean))s.current=next;
    }
    s.archived=Object.fromEntries(Object.entries(known).filter(([id,v])=>[1,2,3].includes(v)));
    return s;
  }
  function encode(saved,levels){
    const bestById={...saved.archived};
    levels.forEach((l,i)=>{if(saved.best[i])bestById[l.id]=saved.best[i]});
    return JSON.stringify({version:2,currentId:levels[saved.current].id,mainEndId:levels.at(-1).id,bestById,
      silent:saved.silent,cup:saved.cup,port:saved.port,voyage:saved.voyage});
  }
  function readSlot(storage,slot,levels,progress){
    const raw=storage.getItem(progress.key(key,slot))??storage.getItem(progress.key(legacy,slot));
    return raw===null?null:decode(raw,levels);
  }
  return {key,legacy,decode,encode,readSlot,restore,hint};
})();
if(typeof module!=='undefined')module.exports=TideState;
