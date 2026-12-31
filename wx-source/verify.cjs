'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const core=path.resolve(process.argv[2]||path.resolve(__dirname,'../wx-preview'),'miniprogram/core');
const create=require(path.join(core,'game.js'));
const hint=require(path.join(core,'hint.js'));
const canvas=new Proxy({},{get(o,k){
  if(['createLinearGradient','createRadialGradient'].includes(k))return ()=>({addColorStop(){}});
  if(k==='globalAlpha')return o[k]||1;
  return (...args)=>{for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),k)};
}});
let storage;
const io={read:()=>storage,write:v=>{storage=JSON.parse(JSON.stringify(v))},tone(){},warn(){assert.fail('storage')}};
let game;
const state=()=>game.snapshot().state,draw=(t=Date.now())=>game.draw(t);
const press=(x,y)=>{game.touch('start',x,y);game.touch('end',x,y);draw()};
function flush(){
  const a=state().anim;
  if(!a)return;
  for(const r of a.rounds||[])draw(a.start+1000*(r.begin+.1));
  draw(a.start+1000*a.duration+8);draw(a.start+1000*a.duration+22);
}
const point=i=>[176+i%5*48,238+48*(Math.floor(i/5)-(state().lab?state().lab.top:0))];
function act(a){
  if(a.length===1){press(202,715);press(...point(a[0]))}
  else{
    game.touch('start',...point(a[0]));
    game.touch('move',...point(a[1]));draw();game.touch('end',...point(a[1]));
  }
  assert.ok(state().anim,JSON.stringify(a));flush();
}
function send(d){
  const s=state();
  if(!game.snapshot().panel)press(292,544);
  assert.equal(game.snapshot().panel,'分配暂存金球');
  const n=s.level.split?4:3;
  press(208,(750-111-48-64*n)/2+148+24+64*d);
  flush();
}
function solve(){
  for(let turn=0;turn<10;turn++){
    const s=state(),l=s.level,T=s.T;
    if(!s.won&&l.reserve&&T.canRoute(l,s.board)){
      const d=T.destinations(l).find(i=>T.won(l,s.board,i));
      if(d!=null)send(d);
    }
    if(s.won){
      assert.equal(game.snapshot().panel,null);
      const deadline=s.until;
      assert.ok(deadline);
      draw(deadline-1);assert.equal(game.snapshot().panel,null);
      draw(deadline+1);assert.ok(game.snapshot().panel);
      if(l.next){press(208,402);assert.equal(s.level.stage,2);continue}
      assert.equal(s.earned,3,l.name);return;
    }
    if(s.lab){
      const step=l.route[s.historySteps.length-(l.stage===2?2:0)];
      if(!step.every(s.lab.visible))press(220,135);
      act(step);continue;
    }
    const p=hint(T,s.table,l,s.board,s.hammer,l.moves-s.historySteps.length,s.side);
    assert.ok(p,l.name);
    if(l.switchable&&s.side!==p.side)press(292,544);
    if(l.reserve&&T.canRoute(l,s.board)&&s.side!==p.side){send(p.side);continue}
    act(p.action);
    if(!s.won&&l.reserve&&T.canRoute(l,s.board)&&s.side!==p.side)send(p.side);
  }
  assert.fail(state().level.name);
}
for(const [mode,count] of Object.entries({main:68,lab:8,daily:7,cup:6})){
  for(let level=1;level<=count;level++){
    game=create(canvas,io,{mode,level});draw();
    try{solve()}catch(e){console.error(mode,level,game.snapshot().panel,state().message);throw e}
  }
  console.log('PASS '+mode+' x '+count);
}
assert.equal(Object.keys(storage.best).filter(k=>k.startsWith('bay-')&&storage.best[k]===3).length,68);
game=create(canvas,io);draw();press(201,477);assert.equal(state().number,67);
press(65,36);press(302,563);press(292,338);assert.equal(state().level.rows,8);
press(220,137);assert.equal(state().lab.top,0);act([12,13]);press(68,704);
assert.equal(state().lab.top,0);assert.equal(state().historySteps.length,0);
press(352,704);assert.equal(state().usedHint,true);
game.pause();game.resume();game.resize(canvas);draw();
console.log('PASS save, menus, long view, undo, hints, resize');

game=create(canvas,io,{mode:'lab',level:8});draw();
act([16,21]);act([27,28]);
const instant=state().until;
game.pause();game.resume();draw(instant+2000);
assert.equal(game.snapshot().panel,null);
draw(instant+3600);press(208,402);
assert.equal(state().level.stage,2);press(66,707);
assert.equal(state().level.stage,1);
assert.equal(state().historySteps.length,1);
game=create(canvas,io,{mode:'main',level:1});draw();
game.touch('start',...point(17));game.touch('move',...point(18));game.cancel();game.touch('end',...point(18));
assert.equal(state().historySteps.length,0);
press(...point(17));press(...point(18));flush();press(...point(25));press(...point(26));flush();
const due=state().until;
assert.ok(due>0);press(200,438);assert.equal(state().number,0);
draw(due+10);press(200,432);assert.equal(state().number,1);
console.log('PASS background, relay undo, touch cancel, tap exchange, 1500 ms and manual next');
