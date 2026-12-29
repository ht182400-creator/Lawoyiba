const test=require('node:test');
const assert=require('node:assert/strict');
const {levels,removeGroup,play,score,solve}=require('./rules');
for(const [n,l] of levels.entries()){
  test(l.name+' 可通关且不能少走一步',()=>{
    let board=l.rows.join('');
    assert.equal(board.length,25);
    assert.equal(score(l,board),0);
    assert.ok(solve(l,board,l.moves-1).points<l.goal);
    const result=solve(l,board,l.moves);
    for(const i of result.steps)board=play(board,i);
    assert.equal(score(l,board),l.goal);
  });
}
test('隔角不连、空位无效',()=>{
  const board='B.....B.................B';
  assert.deepEqual(removeGroup(board,0),[0]);
  assert.equal(play(board,1),board);
});
test('暗礁湾拆掉上层后只下落，打通两列才算六颗',()=>{
  const l=levels[1],b=play(l.rows.join(''),0);
  assert.equal(score(l,b),0);assert.equal(score(l,play(b,10)),6);
});
test('闪电开局切断蓝扣，蓝扣先拆则能通关',()=>{
  const l=levels[2],b=l.rows.join('');
  assert.equal(removeGroup(b,0).length,9);
  assert.equal(removeGroup(play(b,12),0).length,4);
  assert.equal(solve(l,play(b,12),3).points,5);
  assert.equal(solve(l,play(b,0),3).points,10);
});
