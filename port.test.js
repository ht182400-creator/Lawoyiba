'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('./port-state'),S=require('./tide-state'),T=require('./tide-rules'),levels=require('./tide-levels');
const restore=best=>P.restore(S.restore(JSON.stringify({best}),20));
test('BAY-01 老存档补足材料和伙伴，三星升级不重复发放',()=>{
  const s=restore([1,2,3,...Array(13).fill(0),1]);
  assert.equal(P.balance(s),4);assert.equal(P.residents(s),5);
  s.best[0]=3;assert.equal(P.stars(s),2);assert.equal(P.balance(s),4);
  assert.equal(P.build(s),true);assert.equal(P.build(s),false);
  assert.equal(P.balance(s),3);
  assert.deepEqual(P.restore(S.restore(JSON.stringify(s),20)),s);
});
test('BAY-02 全通可造四处设施，多余建材可换烟花，旧档不会重复入账',()=>{
  const s=restore(Array(20).fill(3));assert.equal(P.residents(s),24);
  for(const left of [19,15,9,0]){assert.equal(P.build(s),true);assert.equal(P.balance(s),left)}
  assert.equal(P.build(s),false);
  P.complete(s,20000,3);assert.equal(P.build(s),true);
  assert.equal(P.balance(s),0);assert.equal(s.port.shows,1);
  assert.deepEqual(P.restore(S.restore(JSON.stringify(s),20)),s);
});
test('BAY-03 同日重玩、七天连续、断签、跨月、日期回拨',()=>{
  const s=restore([]),start=P.day(new Date(2026,11,28,23,50));
  assert.equal(P.day(new Date(2027,0,1,0,10)),start+4);
  for(let i=0;i<7;i++){
    assert.equal(P.complete(s,start+i,1),[1,1,2,1,1,1,4][i]);
    assert.equal(P.complete(s,start+i,3),0);
    assert.equal(s.port.todayStars,3);
  }
  assert.equal(P.streak(s,start+7),7);assert.equal(P.streak(s,start+8),0);
  assert.equal(P.complete(s,start+8,2),1);assert.equal(s.port.streak,1);
  assert.equal(P.complete(s,start+6,3),0);assert.equal(P.balance(s),12);
});
test('BAY-04 非法建造状态不能透支',()=>{
  const s=P.restore({best:[1],port:{built:4,shows:999,earned:-1}});
  assert.equal(P.balance(s),1);assert.equal(s.port.built,0);
});
for(const [i,l] of P.daily.entries())test('DAILY-0'+(i+1)+' '+l.name+' 可独立通关，提示与最短解一致',()=>{
  assert.ok(!levels.some(level=>level.board===l.board));
  assert.equal(T.matches(l.board).hit.length,0);
  const plan=T.solve(l,l.board,l.hammer,l.moves);
  assert.equal(plan.length,l.par);
  const tip=S.hint(T,require('./tide-hints')[levels.length+i],l,l.board,l.hammer,l.moves,0);
  assert.equal(tip.steps,l.par);
  assert.deepEqual(tip.action,plan[0]);
});

test('REEF-05 从二十关迁移，港口奖励保留，四龟齐聚解锁珊瑚礁',()=>{
  const old={best:Array(20).fill(3),current:19,silent:true,port:{built:4,earned:6,shows:3,night:false,last:20500,streak:3,todayStars:2}};
  const s=P.restore(S.restore(JSON.stringify(old),levels.length));
  assert.equal(s.current,20);assert.equal(s.silent,true);assert.deepEqual(s.port,old.port);
  assert.equal(P.stars(s),20);assert.equal(P.balance(s),3);assert.equal(P.residents(s),24);
  for(const i of [23,20,22,21]){assert.equal(P.reefOpen(s),false);s.best[i]=1}
  assert.ok(P.reefOpen(s));assert.equal(P.balance(s),7);assert.equal(P.residents(s),28);assert.equal(P.capacity(s),90);
  old.best[19]=0;
  assert.equal(S.restore(JSON.stringify(old),levels.length).current,19);
});

for(const l of P.cup)test('CUP-0'+(l.index+1)+' '+l.name+' 穷举可通关路线与单步金牌上限',()=>{
  assert.equal(l.board.length,30);
  assert.equal(T.matches(l.board).hit.length,0);
  let max=0,withFusion=false,min=Infinity;
  function visit(board,steps,peak,paired){
    if(T.won(l,board)){
      min=Math.min(steps,min);max=Math.max(peak,max);
      if(peak===l.gold&&paired)withFusion=true;
      return;
    }
    if(steps>=l.moves)return;
    for(const m of T.options(board,false,true)){
      assert.equal(m.cleared,m.board.split('.').length-board.split('.').length);
      assert.deepEqual(T.move(board,[...m.action].reverse(),false,true).rounds,m.rounds);
      visit(m.board,steps+1,Math.max(peak,m.cleared),paired||m.rounds[0].fusion);
    }
  }
  visit(l.board,0,0,false);
  assert.equal(min,l.par);assert.equal(max,l.gold);assert.ok(withFusion);
  assert.equal(T.solve(l,l.board,false,l.moves).length,min);
});
test('CUP-07 合击独立于主线，同色可合击，边界、冰罩和计分守恒',()=>{
  const b='.'.repeat(15)+'1a1BCABBACBDADC';
  assert.equal(T.move(b,[15,17],false,true),null);
  const c='.'.repeat(15)+'11aBCABBACBDADC';
  assert.equal(T.move(c,[15,16],false),null);
  const r=T.move(c,[15,16],false,true).rounds[0];
  assert.equal(r.fusion,'cross');assert.deepEqual(r.cracked,[17]);
  assert.equal(r.hit.length,9);
  assert.equal(T.move(c,[19,20],false,true),null);
  assert.equal(T.move(P.cup[0].board,[15,20],false,true).rounds[0].fusion,'tide');
  assert.equal(T.move(P.cup[1].board,[11,12],false,true).rounds[0].fusion,'nova');
});
test('CUP-08 练习、夺金、刷新、旧档与主线建材互不干扰',()=>{
  const s=restore(Array(20).fill(3)),l=P.cup[0];
  assert.equal(P.medals(s),0);
  assert.deepEqual(P.record(s,l,15,true),{improved:true,newGold:false});
  assert.equal(P.medals(s),0);
  assert.deepEqual(P.record(s,l,15,false),{improved:false,newGold:true});
  P.record(s,l,8,false);
  assert.equal(P.medals(s),1);assert.equal(s.cup[0].best,15);
  assert.equal(P.balance(s),20);
  assert.deepEqual(P.restore(S.restore(JSON.stringify(s),20)),s);
  const bad=P.restore({best:[],cup:[{best:-1,gold:true},{best:'11',gold:true}]});
  assert.equal(P.medals(bad),0);
});
