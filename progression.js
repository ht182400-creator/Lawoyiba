'use strict';
/** 主线目录、星数口径和本机档案。目录接受显式 ID，不以显示顺序作为 ID。 */
const Progression=(()=>{
  const players=['蓝鲸','赤狐','海鸥','绿龟'];
  const activeKey='seal.crew.active.v1';
  function key(root,slot){
    if(!Number.isInteger(slot)||slot<0||slot>=players.length)throw RangeError('无效档位');
    return slot===0?root:root+'.crew.'+slot;
  }
  function active(storage){
    const id=storage.getItem(activeKey);
    return players.findIndex((_,i)=>String(i)===id)>0?Number(id):0;
  }
  function select(storage,slot){
    key('',slot);
    storage.setItem(activeKey,String(slot));
  }
  /** 同星同名次，通关数只展示。0 星档留在末尾，不发排名。 */
  function rank(rows){
    const sorted=rows.map(({slot,best})=>{
      let stars=0,cleared=0;
      for(const n of best)if([1,2,3].includes(n)){stars+=n;cleared++}
      return {slot,stars,cleared};
    }).sort((a,b)=>b.stars-a.stars||a.slot-b.slot);
    let place=0;
    return sorted.map((r,i)=>{
      if(!i||r.stars!==sorted[i-1].stars)place=i+1;
      return {...r,place:r.stars?place:null};
    });
  }
  const tiers=['入门','普通','进阶','挑战'];
  /** 分章分页，单页最多八个航标。只处理目录，不载入棋盘或提示表。 */
  function catalog(entries){
    const ids=new Map(),links=new Map(),pages=[],chapters=[];
    let last;
    for(const e of entries){
      if(!e.id||ids.has(e.id)||!e.chapter||!tiers.includes(e.tier))throw Error('目录异常 '+e.id);
      if(!Number.isInteger(e.baskets)||e.baskets<1||e.baskets>3)throw Error('槽位数异常 '+e.id);
      const index=ids.size,chapterId=e.chapterId??e.chapter;
      if(chapterId!==last){
        chapters.push([e.chapter,index]);last=chapterId;
      }
      if(!pages.length||pages.at(-1).chapterId!==last||pages.at(-1).ids.length===8){
        pages.push({chapter:e.chapter,chapterId,start:index,ids:[]});
      }
      const item={entry:e,index,page:pages.length-1};
      ids.set(e.id,item);
      if(e.link!==undefined){
        if(!Number.isSafeInteger(e.link)||e.link<1||links.has(e.link))throw Error('关号异常 '+e.id);
        links.set(e.link,item);
      }
      pages.at(-1).ids.push(e.id);
    }
    return {chapters,pages,find:id=>ids.get(id),findLink:link=>links.get(link)};
  }
  return {players,active,select,key,rank,catalog,tiers};
})();
if(typeof module!=='undefined')module.exports=Progression;
