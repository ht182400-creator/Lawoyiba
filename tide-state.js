'use strict';
const TideState=(()=>{
  const key='seal.tide.v1';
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
  return {key,restore,hint};
})();
if(typeof module!=='undefined')module.exports=TideState;
