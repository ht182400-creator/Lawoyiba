'use strict';
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replaceAll('\r\n','\n');
// 使用原有的两条静态资源路由，在旧版回环服务和 file:// 都可直接运行。
for(const [entry,parts] of Object.entries({
  'demo.js':['bay-view.js','demo-app.js'],
  'tide.js':['bay-view.js','tide-state.js','progression.js','channels.js','port-state.js','reef-view.js','storm-view.js','rescue-fx.js','port-view.js','chart.js','voyage.js','voyage-view.js','tide-hints.js','tide-app.js']
})){
  const source='// 自动生成，修改 '+parts.join(' / ')+' 后运行 node bundle.cjs\n(()=>{\n'+parts.map(read).join('\n')+'\n})();\n';
  if(process.argv.includes('--check')){
    if(read(entry)!==source)throw Error(entry+' 需要重新打包');
  }else fs.writeFileSync(path.join(__dirname,entry),source);
}
