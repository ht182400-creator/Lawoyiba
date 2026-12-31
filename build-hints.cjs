'use strict';
// 发布时穷举关卡步数上限内可达的局面。只发布有解局面的最短下一步。
const T=require('./tide-rules'),C=require('./content.cjs'),P=require('./pack-store');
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
// 先验证和求解全部配置，再写入发布文件。目录不包含棋盘和提示正文。
const catalog=[],packs=new Map(),output=new Map();
for(const level of C.all){
  const {packId,mode,contentVersion,rulesVersion}=level;
  const table=build(level);
  if(!packs.has(packId))packs.set(packId,{packId,mode,contentVersion,rulesVersion,entries:[]});
  packs.get(packId).entries.push({level,hints:{key:P.key(level),table}});
  const {board,balls,pearls,tip,clue,hammer,switchable,start,goal,...meta}=level;
  catalog.push({...meta,levelStamp:P.stamp(level),hintStamp:P.stamp(table)});
}
const header="'use strict';\n// 由 node build-hints.cjs 生成。\n";
for(const [id,data] of packs){
  const body="(function(data){if(typeof module!=='undefined')module.exports=data;else document.currentScript.payload=data})(";
  output.set('pack-'+id+'.js',header+body+JSON.stringify(data)+');\n');
}
const files=['tide.html','tide.js','tide.css','tide-rules.js','demo.js','index.html','rules.js',
  'board-lab.html',...output.keys()];
// 已运行的早期 4189 服务只允许原文件名。单独兼容入口不随新版离线包发布。
output.set('tide-levels.js',header+
  "if(typeof module!=='undefined')module.exports=require('./content.cjs').main;\n"+
  'else document.currentScript.payload='+JSON.stringify(Object.fromEntries(packs))+';\n');
output.set('offline-files.json',JSON.stringify(files)+'\n');
// 已下线的旧分包不属于本次产物：构建时清理，--check 时视为过期，避免残留文件被误分发。
// 内容包文件名固定为 pack-<模式>-<编号>.js，不能把 pack-store.js / pack-navigation.js 等源码当成产物。
const expected=new Set(output.keys());
const generated=/^pack-[a-z]+-[0-9]+\.js$/;
const stale=fs.readdirSync(__dirname).filter(name=>generated.test(name)&&!expected.has(name)).sort();
if(process.argv.includes('--check')){
  if(stale.length)throw Error('残留已下线的分包: '+stale.join(', '));
  for(const name of files)if(!fs.existsSync(__dirname+'/'+name))throw Error('离线清单缺少文件: '+name);
}else for(const name of stale)fs.unlinkSync(__dirname+'/'+name);
output.set('tide-catalog.js',header+'const TideCatalog='+JSON.stringify(catalog)+';\n'+
  "const TideLevels=TideCatalog.filter(l=>l.mode==='main'),TideLevelIssues=new Map();\n"+
  "if(typeof module!=='undefined')module.exports=TideCatalog;\n");
for(const [name,source] of output){
  const path=__dirname+'/'+name;
  if(process.argv.includes('--check')){
    if(source!==fs.readFileSync(path,'utf8').replaceAll('\r\n','\n'))throw Error(name+' 已过期');
  }else fs.writeFileSync(path,source);
}
