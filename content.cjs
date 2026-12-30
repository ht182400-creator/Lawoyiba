'use strict';
const index=require('./content/index.json'),T=require('./tide-rules'),Progression=require('./progression');
const positive=n=>Number.isSafeInteger(n)&&n>0;
const safe=id=>typeof id==='string'&&/^[a-z]+-[0-9]+$/.test(id);
const packs=index.packs.map(id=>{
  if(!safe(id))throw Error('内容包名称无效');
  const p=require('./content/'+id+'.json');
  if(p.packId!==id)throw Error('包名不匹配 '+id);
  return p;
});
/** 检查具名配置并生成独立对象。每日轮换和旧杯赛成绩按固定槽号排列。 */
function compile(source){
  const {rulesVersion}=index;
  if(!positive(rulesVersion))throw Error('规则版本无效');
  const main=[],daily=[],cup=[],byMode={main,daily,cup};
  const ids=new Set(),packs=new Set(),links=new Set(),chapters=new Map(),names=new Map();
  for(const {packId,mode,contentVersion,levels} of source){
    if(!safe(packId)||!Object.hasOwn(byMode,mode)||!packId.startsWith(mode+'-')||packs.has(packId)||
       !positive(contentVersion)||!Array.isArray(levels)||!levels.length)throw Error('包配置无效或重复 '+packId);
    packs.add(packId);
    for(const row of levels){
      if(!safe(row?.id)||ids.has(row.id))throw Error('关卡 ID 无效或重复 '+row?.id);
      ids.add(row.id);
      const l={...row,packId,mode,contentVersion,rulesVersion};
      const problems=T.validate(l);
      if(problems.length)throw Error(l.name+' 配置不受支持：'+problems.join('；'));
      if([l.name,l.tip,l.clue].some(s=>typeof s!=='string'||!s.trim())||!Array.isArray(l.pearls)||
         typeof l.hammer!=='boolean'||!Number.isInteger(l.start)||!!l.storm!==(mode==='cup'))
        throw Error('缺少玩法字段或模式冲突 '+l.id);
      if(l.intro!==undefined&&(!Array.isArray(l.intro)||l.intro.length!==2||!T.move(l.board,l.intro,l.hammer,l.storm)))
        throw Error('教学起手无效 '+l.id);
      if(mode==='main'){
        if(!positive(l.baskets)||['reserve','split','switchable','clearStars','turtle'].some(k=>typeof l[k]!=='boolean'))
          throw Error('主线缺少显式篮数或玩法开关 '+l.id);
        if(!positive(l.link)||links.has(l.link))throw Error('关号无效或重复 '+l.id);
        // 关号是显示与直达共用的稳定编号，必须与关卡 ID 对应，不随包内顺序改变。
        if(l.id!=='bay-'+String(l.link).padStart(4,'0'))throw Error('关号与关卡 ID 不一致 '+l.id);
        links.add(l.link);
        if(!l.chapterId||chapters.has(l.chapterId)&&chapters.get(l.chapterId)!==l.chapter||
           names.has(l.chapter)&&names.get(l.chapter)!==l.chapterId)throw Error('章节标识冲突 '+l.id);
        chapters.set(l.chapterId,l.chapter);names.set(l.chapter,l.chapterId);
        main.push(l);
      }else{
        const slot=mode==='daily'?l.weekday:l.index,rows=byMode[mode];
        if(!Number.isInteger(slot)||slot<0||slot>=(mode==='daily'?7:6)||rows[slot]||mode==='cup'&&!positive(l.gold))
          throw Error('特殊模式槽位异常 '+l.id);
        rows[slot]=l;
      }
    }
  }
  if(!main.length||daily.filter(Boolean).length!==7||cup.filter(Boolean).length!==6)throw Error('内容缺失');
  Progression.catalog(main);
  return {main,daily,cup,all:[...main,...daily,...cup]};
}
module.exports={compile,packs,...compile(packs)};
