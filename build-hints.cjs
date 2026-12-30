'use strict';
// 发布时穷举关卡步数上限内可达的局面。只发布有解局面的最短下一步。
const T=require('./tide-rules'),levels=require('./tide-levels');
const fs=require('node:fs');
function build(l){
  const problems=T.validate(l);
  if(problems.length)throw Error(l.name+' 配置不受支持：'+problems.join('；'));
  const seen=new Map(),table={};
  function search(b,h,side,left){
    if(T.won(l,b,side))return 0;
    if(!left)return Infinity;
    const id=side+':'+Number(h)+b;
    if(seen.get(id)>=left)return table[id]?.[0]??Infinity;
    seen.set(id,left);
    let best=Infinity;
    for(const step of T.options(b,h,l.storm)){
      const depth=1+search(step.board,step.hammer,side,left-1);
      if(depth<=left&&depth<best){
        best=depth;table[id]=[best,...step.action];
      }
    }
    return best;
  }
  const shortest=Math.min(...T.routes(l,l.board).map(s=>search(l.board,l.hammer,s,l.moves)));
  if(shortest!==l.par)throw Error(l.name+' 最短步数为 '+shortest);
  process.stdout.write(l.name+' '+seen.size+' states, '+Object.keys(table).length+' hints\n');
  return table;
}
const source="'use strict';\n// 自动生成，请运行 node build-hints.cjs 更新。\nconst TideHints="+JSON.stringify(levels.concat(require('./port-state').daily,require('./port-state').cup).map(build))+";\nif(typeof module!=='undefined')module.exports=TideHints;\n";
const path=__dirname+'/tide-hints.js';
if(process.argv.includes('--check')){
  if(source!==fs.readFileSync(path,'utf8').replaceAll('\r\n','\n'))throw Error('提示表过期');
}else fs.writeFileSync(path,source);
