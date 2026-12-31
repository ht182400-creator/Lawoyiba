const test=require('node:test');
const assert=require('node:assert/strict');
const T=require('./tide-rules'),levels=require('./tide-levels');
for(const [i,l] of levels.entries()){
  test(l.name+' · 棋盘稳定、三星可达且已是最少步数',()=>{
    let b=l.board,h=l.hammer;
    assert.match(b,/^[A-Ha-d1-4.]{30}$/);
    assert.equal(T.count(l,b),0);
    assert.equal(T.matches(b).hit.length,0);
    const [dir,steps]=T.routes(l,b).map(d=>[d,T.solve(l,b,h,l.moves,d)])
      .filter(([,p])=>p).sort((a,b)=>a[1].length-b[1].length)[0];
    assert.equal(steps.length,l.par);
    for(const action of steps){
      const next=T.move(b,action,h);
      assert.ok(next);
      if(action.length===2)assert.deepEqual(next,T.move(b,[...action].reverse(),h));
      for(const stage of next.rounds){
        assert.ok(T.count(l,stage.after)>=T.count(l,stage.before));
        assert.equal(stage.hit.length-stage.cracked.length+stage.drops.length,stage.before.replaceAll('.','').length);
        for(let c=0;c<5;c++){
          const col=[...stage.after].filter((_,i)=>i%5===c).join('');
          assert.match(col,/^\.*[A-Ha-d1-4]*$/);
        }
      }
      assert.equal(T.matches(next.board).hit.length,0);
      b=next.board;h=next.hammer;
    }
    assert.ok(T.won(l,b,dir));
  });
}
test('CAPE-01 远岬海峡校验锁定、改派、灯珠、平分及清星边界',()=>{
  const replay=(l,actions)=>actions.reduce(({board,hammer},action)=>T.move(board,action,hammer),l).board;
  const [route,reserve,ice,split,,lamp,last]=levels.slice(61,68);
  assert.deepEqual(route.balls,reserve.balls);assert.deepEqual(route.targets,reserve.targets);
  const fixed=replay(route,[[18,23],[25,26],[21,22]]);
  assert.ok(!T.canRoute(route,fixed));assert.ok(!T.won(route,fixed,1));assert.ok(T.won(route,fixed,0));
  const held=replay(reserve,[[20,21],[27,28]]);
  assert.ok(T.canRoute(reserve,held));assert.deepEqual(T.loads(reserve,held,-1),[4,0]);
  const released=T.move(held,[23,24],false).board;
  assert.ok(!T.won(reserve,released,1));assert.ok(T.won(reserve,released,0));
  const beforeUnfreeze=replay(ice,[[23,24],[22,27]]);
  assert.equal(T.count(ice,beforeUnfreeze),ice.goal);assert.ok(!T.won(ice,beforeUnfreeze));
  assert.ok(T.won(ice,T.move(beforeUnfreeze,[25,26],false).board));
  const cleared=replay(split,[[15,20],[22,27],[23,24]]);
  assert.deepEqual(T.destinations(split).filter(d=>T.won(split,cleared,d)),[2]);
  const beforeLamp=replay(lamp,[[10,15],[12,17],[22,27]]);
  assert.deepEqual(T.loads(lamp,beforeLamp,1),[4,4]);assert.ok(!T.won(lamp,beforeLamp,1));
  assert.ok(T.won(lamp,T.move(beforeLamp,[28],true).board,1));
  const beforeStar=replay(last,[[5,10],[17,18],[22,27]]);
  assert.deepEqual(T.loads(last,beforeStar,1),[5,4]);assert.equal(T.starsLeft(beforeStar),1);
  assert.ok(!T.won(last,beforeStar,1));assert.ok(T.won(last,T.move(beforeStar,[19],true).board,1));
});
test('首关每种合法起手都有救援进度，且仍可三星',()=>{
  const l=levels[0],choices=[...T.options(l.board,false)];
  assert.equal(choices.length,2);
  for(const choice of choices){
    assert.equal(T.count(l,choice.board),2);
    assert.ok(T.solve(l,choice.board,false,1));
  }
});
test('空位、斜角、跨行、同色和没有三连的交换都无效',()=>{
  for(const action of [[0,1],[16,22],[19,20],[15,16],[15,20],[30,29],[21]]){
    assert.equal(T.move(levels[0].board,action,false),null);
  }
});
test('四连按换入列，T/L 以交点为中心，五连十字',()=>{
  const r=T.move(levels[2].board,[22,27],false).rounds[0];
  assert.deepEqual(r.beams,[{i:22,cross:false}]);
  assert.equal(T.height(r.after,2),0);
  const cross=T.move(levels[3].board,[22,23],false).rounds[0];
  assert.deepEqual(cross.beams,[{i:22,cross:true}]);
  const five=T.matches('.'.repeat(25)+'AAAAA',[28,23]);
  assert.deepEqual(five.beams,[{i:28,cross:true}]);
});
test('开锤消耗一次，继发四段连消不重复用锤',()=>{
  const first=T.move(levels[5].board,[22],true);
  assert.equal(first.hammer,false);
  assert.equal(T.move(first.board,[15],first.hammer),null);
  const next=T.move(first.board,[24,29],first.hammer);
  assert.equal(next.rounds.length,4);
});
test('无解时返回空解标记，锤子仍在时允许开路',()=>{
  const b='.'.repeat(29)+'A',l={balls:[1,1,1,1,1],goal:5};
  assert.equal(T.solve(l,b,false,2),null);
  assert.deepEqual(T.solve(l,b,true,1),[[29]]);
});
test('薄冰跟随交换，只去冰，再受重力落到底部',()=>{
  const l=levels[8],step=T.move(l.board,[16,15],true);
  assert.deepEqual(step.rounds[0].cracked,[15]);
  assert.equal(step.board[25],'C');
  assert.equal(T.count(l,step.board),1);
  assert.equal(step.hammer,true);
  const smash=T.move(l.board,[16],true);
  assert.equal(smash.hammer,false);
  assert.deepEqual(smash.rounds[0].cracked,[]);
  assert.equal(T.height(smash.board,1),2);
});
test('同色交换无效，三个冰罩掉落后可在下一轮继续消除',()=>{
  const b='.'.repeat(25)+'BAaBC';
  assert.equal(T.move(b,[26,27],true),null);
  const next=T.move('.'.repeat(20)+'BCaBCaaCBB',[22,27],false);
  assert.deepEqual(next.rounds[0].cracked,[25,26,27]);
  assert.ok(next.rounds[1].hit.includes(25));
});
test('珍珠是单颗两点，和金球同列合计三点，不重复计分',()=>{
  const l=levels[13];
  assert.equal(T.weight(l,1),3);
  assert.equal(T.weight(l,2),1);
  assert.equal(T.count(l,'.'.repeat(25)+'A.AAA'),3);
  assert.equal(T.count(l,'.'.repeat(25)+'A.A.A'),6);
});
test('锤击浮标横扫整行，波及冰罩只去冰，暴露相交只算一次',()=>{
  const step=T.move('.'.repeat(25)+'B1a3C',[26],true);
  assert.deepEqual(step.rounds[0].waves,[5]);
  assert.equal(step.rounds[0].hit.length,5);
  assert.deepEqual(step.rounds[0].cracked,[27]);
  assert.equal(step.board,'.'.repeat(27)+'A..');
});
test('第十五关连消引爆浮标，第十六关四连穿列触发浮标横扫',()=>{
  const step=T.move(levels[14].board,[10,15],true);
  assert.deepEqual(step.rounds[1].waves,[5]);
  const l=levels[15];
  let b=l.board,out;
  for(const action of [[22,27],[16,21],[10,15],[21,26]]){
    out=T.move(b,action,true);b=out.board;
  }
  assert.deepEqual(out.rounds[0].beams,[{i:26,cross:false}]);
  assert.deepEqual(out.rounds[0].waves,[2]);
  assert.equal(T.count(l,b),10);
});

test('REEF-01 海星底色匹配，范围按换入位置计算，边角不跨行',()=>{
  assert.deepEqual([...'EFGH'].map(T.color),[...'ABCD']);
  const step=T.move(levels[20].board,[17,22],true);
  assert.deepEqual(step.rounds[0].bursts,[22]);
  // 交换同时触发上方红色三连和绿色四连，合并基础命中与爆破范围。
  const base=T.matches(step.rounds[0].before,[17,22]).hit;
  assert.deepEqual(new Set(step.rounds[0].hit),new Set([...base,16,17,18,21,22,23,26,27,28]));
  assert.equal(T.count(levels[20],step.board),4);
  const edge=T.move('.'.repeat(20)+'CABABEBACA',[25],true);
  assert.deepEqual(edge.rounds[0].hit.sort((a,b)=>a-b),[20,21,25,26]);
});
test('REEF-02 海星、浮标双向连锁，重叠的薄冰只受一次伤害',()=>{
  for(const i of [21,22]){
    const round=T.move('.'.repeat(15)+'BCaDCF1GABACDAB',[i],true).rounds[0];
    assert.deepEqual(round.bursts.sort((a,b)=>a-b),[20,22]);
    assert.deepEqual(round.waves,[4]);
    assert.deepEqual(round.cracked,[17]);
    assert.equal(round.hit.length,new Set(round.hit).size);
    assert.equal(round.after[27],'A');
  }
});
test('REEF-03 无锤关只允许交换且最短路线会引发双星连爆',()=>{
  const l=levels[22];
  assert.equal(l.hammer,false);assert.equal(T.move(l.board,[18],l.hammer),null);
  const moves=T.solve(l,l.board,l.hammer,l.moves);
  assert.ok(moves.every(a=>a.length===2));
  let board=l.board,bursts=0;
  for(const action of moves){
    const step=T.move(board,action,false);
    bursts=Math.max(bursts,...step.rounds.map(r=>r.bursts.length));board=step.board;
  }
  assert.equal(bursts,2);
});
test('REEF-04 终关必须同时清空海星和配重达标',()=>{
  const l=levels[23];
  const b=[[8,13],[21,26],[21,26]].reduce((board,a)=>T.move(board,a,true).board,l.board);
  assert.equal(T.count(l,b),l.goal);assert.equal(T.starsLeft(b),1);assert.equal(T.won(l,b),false);
  assert.equal(T.won(l,l.board.replace(/[E-H]/g,T.color)),false);
  assert.equal(T.won(l,T.move(b,[14],true).board),true);
});
