'use strict';
/** 从网页源文件导出微信端共用的画面、局面求解和静态内容。 */
const fs=require('node:fs'),p=require('node:path');
const root=p.resolve(__dirname,'..'),out=p.join(root,'wx-preview/miniprogram/core');
const read=name=>fs.readFileSync(p.join(root,name+'.js'),'utf8').replace(/\r\n/g,'\n');
function write(name,s){
  const file=p.join(out,name+'.js');
  const text='// 从网页项目同步，修改后请运行 node wx-source/build.cjs\n'+s.trim()+'\n';
  if(process.argv.includes('--check')){
    if(fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')!==text)throw Error('微信资源未同步 '+name);
  }else fs.writeFileSync(file,text);
}
function cut(s,a,b){
  const i=s.indexOf(a),j=b?s.indexOf(b,i+1):s.length;
  if(i<0||j<0)throw Error('找不到源代码区间 '+a);
  return s.slice(i,j);
}
for(const pack of require('../content/index.json').packs){
  const records=require('../pack-'+pack).entries.map(({level,hints})=>({level,table:hints.table}));
  write(pack,'module.exports='+JSON.stringify(records)+';');
}
write('rules',read('tide-rules').replace('groups.flat()','[].concat(...groups)'));
write('hint',cut(read('tide-state'),'function hint(','  // v1')+'\nmodule.exports=hint;');
write('lab',cut(read('board-lab'),"'use strict';","if(typeof module").replace(/    try\{history[^\n]+\n    catch[^\n]+\n/,'')+
  '\nmodule.exports={createBoardLab,LAB_KEYS,SAMPLES};');
const bay=read('bay-view'),fx=read('rescue-fx'),app=read('tide-app');
const paint=[
  "'use strict';const {round,trace}=require('./paths');",
  "function createView(g,isMuted){g.lineJoin='round';g.lineCap='round';",
  cut(bay,'const navy=','function path(')
    .replace('g.roundRect(','round(g,')
    .replace('g.ellipse(x,y,w,h,0,0,Math.PI*2);','g.save();g.translate(x,y);g.scale(w,h);g.arc(0,0,1,0,Math.PI*2);g.restore();'),
  'function path(d,c,line,w=1){trace(g,d);if(c)fill(c);if(line)stroke(line,w)}',
  cut(bay,'function line(','let audioCtx;')
    .replace("box(5,324,61,26,13,'#0c526edb');","if(turns>=0)box(5,324,61,26,13,'#0c526edb');")
    .replace("label('安全线',35,337,14);","if(turns>=0)label('安全线',35,337,14);")
    .replace('g.createRadialGradient(32,168,15,32,168,48)',"g.createRadialGradient?g.createRadialGradient(32,168,15,32,168,48):g.createLinearGradient(32,120,32,216)")
    .replaceAll('g.setLineDash(','if(g.setLineDash)g.setLineDash('),
  cut(bay,'function topBar(','return {$,g,dialog'),
  'return {g,navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,topBar};}',
  read('reef-view'),read('storm-view'),cut(fx,'const RescueFx=','if(typeof module'),
  cut(fx,'function createRescueFx(').replace('createRescueFx(view)','createRescueFx(view,Tide)').replace(/window\.matchMedia\(.*\)/,'{matches:false}'),
  'function stage(g,isMuted){',
  'const view=createView(g,isMuted),reef=createReef(view),storm=createStormView(view);',
  'const {navy,white,gold,box,oval,path,line,gradient,label,local,shine,ball,backdrop,pulley,rope,seal,skins,tile,cx,clamp,topBar}=view;',
  'let T;const fx=createRescueFx(view,{color:k=>T.color(k)});',
  'function draw(state,t,dt){',
  'const {number,level,board,historySteps,anim,hinted,message,side,hammer,armed,drag,selected,usedHint,combo,basket,lab,won,tone,say}=state;',
  'T=state.T;const coast=RescueFx.region(level.chapter),dailyDay=state.mode==="daily"?number:null;',
  'const remaining=()=>level.moves-historySteps.length,showingWin=()=>won;',
  'const summary=b=>T.loads(level,b,side).map((n,i)=>animals[i]+n+"/"+level.targets[i]).join(" · ");',
  'const '+cut(app,'animals=[', 'let side=0,storageOK').trim(),
  cut(app,'const routes=','function save()'),cut(app,'const unit=','const special='),
  cut(app,'const lampText=','const targetText='),
  cut(app,'row=i=>Math.floor(i/5),','const fx=createRescueFx').replace(/^row=/,'const row='),
  cut(app,'const occupied=','function pointerMove'),
  cut(app,'function drawTool(','function showingWin()'),
  cut(app,'function footer()','const deck=createVoyageView')
    .replace('a.rounds.findLastIndex(s=>s.begin<=dt)','a.rounds.reduce((last,s,i)=>s.begin<=dt?i:last,-1)')
    .replaceAll('topBar(0,number,level,remaining(),\'冰湾三消\')','topBar(0,number,level,remaining(),"首页")')
    .replace("topBar(points,number,level,remaining(),'冰湾三消',lab?level.name:undefined)",'topBar(points,number,level,remaining(),"首页",state.mode==="main"?undefined:level.name)'),
  'scene(t,dt);box(12,10,135,41,19,"#126482","#52b9df",1.4);label("‹  返回首页",79,31,17,white);',
  '}return {draw,view,reef,storm}}',
  'module.exports={stage,RescueFx};'
].join('\n');
if(/\b(document|window|Path2D|dialog)\b/.test(paint))throw Error('发现网页专用接口');
write('art',paint);
