'use strict';
/** 将请求序号与界面提交绑定。仅最后一次切关可以换棋盘、改进度或显示错误。 */
function createNavigation(enter,unavailable){
  const store=TidePacks.create(TideCatalog,Tide),main=document.querySelector('main');
  const tables=new WeakMap();
  let ticket=0;
  function busy(value){
    main.inert=value;
    main.setAttribute('aria-busy',String(value));
  }
  /** persist 为 false 时只装载不写存档指针，供出错兜底时垫底使用。 */
  async function load(n,day=null,after,persist=true){
    const current=++ticket;
    const meta=day==='cup'?Port.cup[n]:day===null?TideLevels[n]:Port.daily[Port.index(day)];
    busy(true);
    let item;
    try{
      item=await store.get(meta);
    }catch(error){
      if(current===ticket){
        busy(false);
        unavailable(meta,error.message,()=>load(n,day,after));
      }
      return;
    }
    if(current!==ticket)return;
    busy(false);
    if(item.error){
      TideLevelIssues.set(meta.id,item.error);
      unavailable(meta,item.error);
      return;
    }
    TideLevelIssues.delete(meta.id);
    tables.set(item.level,item.table);
    enter(n,day,item.level,persist);
    after?.();
    const following=day===null&&TideLevels[n+1];
    if(following&&following.packId!==meta.packId){
      store.get(following).catch(error=>console.warn('预取失败，进入时重试',error.message));
    }
  }
  return {load,table:l=>tables.get(l)};
}
