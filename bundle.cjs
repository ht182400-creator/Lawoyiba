'use strict';
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replaceAll('\r\n','\n');
// 首包只放轻目录和运行逻辑，内容包由导航按需加载。
for(const [entry,parts] of Object.entries({
  'demo.js':['bay-view.js','demo-app.js'],
  'tide.js':['tide-catalog.js','pack-store.js','pack-navigation.js','bay-view.js','tide-state.js','progression.js','channels.js','port-state.js','reef-view.js','storm-view.js','rescue-fx.js','port-view.js','chart.js','voyage.js','voyage-view.js','board-lab.js','tide-app.js']
})){
  const source='// 自动生成，修改 '+parts.join(' / ')+' 后运行 node bundle.cjs\n(()=>{\n'+parts.map(read).join('\n')+'\n})();\n';
  if(process.argv.includes('--check')){
    if(read(entry)!==source)throw Error(entry+' 需要重新打包');
  }else fs.writeFileSync(path.join(__dirname,entry),source);
}
// 样板使用与主线完全相同的舞台，入口只声明样板模式。
const lab=read('tide.html').replace(/<title>.*?<\/title>/,'<title>冰湾三消 · 棋盘样板</title>').replace('<body>','<body data-board-lab>');
if(process.argv.includes('--check')){
  if(read('board-lab.html')!==lab)throw Error('board-lab.html 需要重新打包');
}else fs.writeFileSync(path.join(__dirname,'board-lab.html'),lab);
