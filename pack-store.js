'use strict';
/** 目录常驻，包内容按需读取。浏览器和 Node 使用同一版本检查。 */
const TidePacks=(()=>{
  const LIMIT=2,TIMEOUT=8000;
  const key=l=>[l.mode,l.id,l.contentVersion,l.rulesVersion].join('/');
  // 用于检测打包错配和意外改动，不作为安全签名。
  function stamp(data){
    const text=JSON.stringify(data);
    let value=0;
    for(let i=0;i<text.length;i++)value=(Math.imul(value,31)+text.charCodeAt(i))|0;
    return (value>>>0).toString(36);
  }
  /** 将单个包与轻目录逐 ID 对照。坏关独立隔离，提示异常仅关闭提示。 */
  function inspect(data,meta,catalog,T){
    if(!Array.isArray(data?.entries)||['mode','packId','rulesVersion','contentVersion'].some(k=>data[k]!==meta[k]))
      throw Error('关卡包版本不匹配，请更新完整试玩包');
    const rows=new Map(),result=new Map();
    for(const e of data.entries){
      const id=e?.level?.id;
      rows.set(id,rows.has(id)?null:e);
    }
    for(const m of catalog){
      if(m.packId!==meta.packId)continue;
      const e=rows.get(m.id);
      if(!e){result.set(m.id,{error:'关卡缺失或重复'});continue}
      const {level,hints}=e,issue=T.validate(level)[0];
      if(issue||key(level)!==key(m)||level.packId!==m.packId||stamp(level)!==m.levelStamp){
        result.set(m.id,{error:issue||'关卡内容与目录不匹配'});continue;
      }
      const table=hints?.key===key(m)&&hints.table&&stamp(hints.table)===m.hintStamp?hints.table:null;
      result.set(m.id,{level,table});
    }
    return result;
  }
  // 经典脚本支持 file://。每次请求从自己的 script 取回数据，过期响应无法覆盖新请求。
  function scriptData(src){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const finish=()=>{
        clearTimeout(timer);script.onload=script.onerror=null;script.remove();
        if(script.payload)resolve(script.payload);
        else reject(Error('关卡包读取失败，请检查网络或完整解压离线包'));
      };
      const timer=setTimeout(finish,TIMEOUT);
      script.src=src;
      script.onload=script.onerror=finish;
      document.head.append(script);
    });
  }
  // 最早的本机服务没有版本响应头，也不允许新增路径。只为该入口提供一次性整包读取。
  let probe,legacy;
  async function read(meta){
    if(location.origin==='http://127.0.0.1:4189'){
      probe??=fetch('tide.html',{method:'HEAD',signal:AbortSignal.timeout?.(2500)})
        .then(r=>r.ok&&!r.headers.has('X-Bay-Packs')).catch(()=>false);
      if(await probe){
        legacy??=scriptData('tide-levels.js').catch(error=>{
          console.warn('兼容包不可用，尝试直接读取分包',error.message);
          probe=Promise.resolve(false);return null;
        });
        const data=await legacy;
        if(data)return data[meta.packId];
      }
    }
    return scriptData('pack-'+meta.packId+'.js');
  }
  /** 创建独立缓存。相同包的并发请求共享一次读取，失败不占缓存。 */
  function create(catalog,T,fetchPack=read){
    const cache=new Map(),pending=new Map(),index=new Map(),groups=new Map();
    for(const m of catalog){
      index.set(m.id,m);
      if(!groups.has(m.packId))groups.set(m.packId,[]);
      groups.get(m.packId).push(m);
    }
    async function get(meta){
      const expected=index.get(meta.id),id=meta.packId;
      if(!expected||expected.packId!==id||key(expected)!==key(meta))throw Error('关卡目录版本不匹配');
      if(!cache.has(id)){
        if(!pending.has(id))pending.set(id,Promise.resolve().then(()=>fetchPack(meta))
          .then(data=>inspect(data,expected,groups.get(id),T)).finally(()=>pending.delete(id)));
        const pack=await pending.get(id);
        cache.set(id,pack);
        if(cache.size>LIMIT)cache.delete(cache.keys().next().value);
      }
      const pack=cache.get(id);
      cache.delete(id);cache.set(id,pack);
      return pack.get(meta.id);
    }
    return {get};
  }
  return {key,stamp,inspect,create};
})();
if(typeof module!=='undefined')module.exports=TidePacks;
