'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./tide-rules'),levels=require('./tide-levels'),fx=require('./rescue-fx');

test('FX-01 单次交换四连消按三块递增，动画数据不改动命中集合',()=>{
  const b=T.move(levels[5].board,[22],true).board;
  const move=T.move(b,[24,29],false);
  const rounds=move.rounds.map(r=>Object.freeze({...r,from:T.count(levels[5],r.before),to:T.count(levels[5],r.after)}));
  const tally=fx.scores(rounds,false);
  assert.deepEqual(tally.map(r=>[r.chain,r.removed]),[[1,3],[2,6],[3,9],[4,12]]);
  assert.equal(tally.at(-1).removed,move.cleared);
  assert.equal(tally.reduce((n,r)=>n+r.gain,0),2);
});
test('FX-02 仅碎冰不计消除，锤击触发的第一轮不计连消',()=>{
  const r=T.move(levels[8].board,[16,15],true).rounds[0];
  assert.deepEqual(r.cracked,[15]);
  assert.equal(fx.scores([r],false)[0].removed,r.hit.length-1);
  const hit={hit:[20],cracked:[],from:0,to:1};
  assert.deepEqual(fx.scores([hit,r,r],true).map(a=>a.chain),[0,1,2]);
});
test('FX-03 航区配色同时覆盖单篮双篮，满章只庆祝首次补齐',()=>{
  for(const [start,name] of [[24,'echo'],[32,'isles']]){
    for(const l of levels.slice(start,start+8))assert.equal(fx.region(l.chapter),name);
  }
  const saved={best:Array(40).fill(3)};
  assert.deepEqual(fx.chapterScore(levels,saved,'双舟港',1,3),{total:12,max:12,gain:2,complete:true});
  assert.deepEqual(fx.chapterScore(levels,saved,'引潮群岛',3,1),{total:24,max:24,gain:0,complete:false});
});
