'use strict';
// 用真实 2D 画布检查手机比例与触点，页面生命周期另由微信开发者工具验证。
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../wx-preview'),'miniprogram')+'/';
let bundle="const functions={},memo={};function require(id){id=id.split('/').pop();if(!memo[id]){const m={};functions[id](m);memo[id]=m.exports}return memo[id]}\n";
for(const f of fs.readdirSync(root+'core'))if(f.endsWith('.js'))bundle+='functions["'+f.slice(0,-3)+'"]=function(module){'+fs.readFileSync(root+'core/'+f,'utf8')+'\n};\n';
bundle+=`
const canvas=document.querySelector("canvas");
const wx={getWindowInfo:()=>({pixelRatio:2}),getStorageSync(){},setStorageSync(){},createSelectorQuery(){return {in(){return this},select(){return this},fields(){return this},exec(f){f([{node:canvas,width:innerWidth,height:innerHeight,left:0,top:0}])}}}};
canvas.requestAnimationFrame=()=>1;canvas.cancelAnimationFrame=()=>{};
function Page(config){window.p=config;p.setData=v=>Object.assign(p.data,v);p.onLoad({});p.onReady()}
`+fs.readFileSync(root+'pages/bay/index.js','utf8');
(async()=>{
 const b=await chromium.launch();
 try{
 for(const [width,height] of [[390,736],[320,504]]){
  const page=await b.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setContent('<style>body{margin:0;background:#074165}canvas{width:100%;height:100%}</style><canvas></canvas>');
  await page.addScriptTag({content:bundle});
  const shot=async(name)=>page.screenshot({path:path.join(__dirname,'../logs/wx-'+width+'-'+name+'.png')});
  async function click(x,y){
    await page.evaluate(([a,b])=>{
      const m=p.geom,t={x:a*m.scale+m.left,y:b*m.scale+m.top,identifier:5};
      p.start({touches:[t]});p.end({touches:[],changedTouches:[t]});p.game.draw(Date.now());
    },[x,y]);
  }
  assert.equal(await page.evaluate(()=>p.data.error),'');await shot('home');
  await click(284,560);await shot('lab');
  await click(120,424);await shot('board');
  assert.equal(await page.evaluate(()=>p.game.snapshot().state.level.name),'初潮来信');
  await click(45,33);await click(180,481);await shot('first');
  await click(210,707);await page.evaluate(()=>p.game.draw(Date.now()+400));await shot('help');
  await page.evaluate(()=>{p.onHide();p.onShow();p.onResize();p.onUnload()});
  assert.deepEqual(errors,[]);console.log('PASS Canvas 2D '+width+' x '+height);
 }
 }finally{await b.close()}
})()
