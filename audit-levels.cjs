'use strict';
/** 只读本地正式主线，用提示表分析可挽回的起手。重定向输出即可更新策划表。 */
const T=require('./tide-rules'),L=require('./tide-levels'),H=require('./tide-hints');
const P=require('./progression');
P.catalog(L);
const report=['# 主线难度审计 · '+L.length+' 关','',
  '执行 `node audit-levels.cjs` 可重新生成。统计不同合法第一手。按各关合法方向取最优，暂存关包含免费改派，开放平分的关卡另计各送一颗。交换和锤击分列，分子为限步内仍能获救的起手数，分母为全部合法起手数。三星列按最短步数判断，含锤击。','',
  '这些数据用于定位容易走错的开局。玩家并不会等概率选择每种动作，比例不能直接换算成真人通关率。','',
  '| 固定 ID | 章节 · 关卡 | 设计档 | 篮数 | 最短 / 限步 | 交换可救 | 锤击可救 | 三星起手数 |',
  '|---|---|---|---:|---:|---:|---:|---:|'];
for(const [n,l] of L.entries()){
  const moves=[...T.options(l.board,l.hammer)].map(m=>{
    const left=Math.min(...T.routes(l,l.board).map(d=>T.won(l,m.board,d)?0:
      H.get(l)[d+':'+Number(m.hammer)+m.board]?.[0]??Infinity));
    return {cost:left+1,hammer:m.action.length===1};
  });
  const ratio=isHammer=>{
    const a=moves.filter(m=>m.hammer===isHammer);
    return a.length?a.filter(m=>m.cost<=l.moves).length+'/'+a.length:'—';
  };
  if(Math.min(...moves.map(m=>m.cost))!==l.par)throw Error('复核提示表 '+l.id);
  report.push('| '+[l.id,l.chapter+' · '+l.name,l.tier,l.baskets,l.par+' / '+l.moves,ratio(false),ratio(true),moves.filter(m=>m.cost===l.par).length].join(' | ')+' |');
}
report.push('', '[返回文档目录](00_文档目录.md)');
process.stdout.write(report.join('\n')+'\n');
