'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createTideRules,...main}=require('./tide-rules');
const samples=require('./board-lab');

test('LAB-01 两张大棋盘满盘无自消，保守验算最短解与逐轮落块守恒',()=>{
  for(const level of [samples.dense,samples.long]){
    const T=createTideRules(level.rows);
    const length=level.rows*5;
    let board=level.board;
    assert.equal(board.replaceAll('.','').length,length);
    assert.deepEqual(T.validate(level),[]);
    assert.equal(T.matches(board).hit.length,0);
    assert.equal(T.solve(level,board,false,level.par-1),null);
    assert.ok(Array.from(T.options(board,false)).filter(step=>T.solve(level,step.board,false,level.par-1)).length>=2);
    for(const action of level.route){
      const move=T.move(board,action,false);
      assert.ok(move);
      for(const round of move.rounds){
        assert.equal(round.hit.length-round.cracked.length+round.drops.length,round.before.replaceAll('.','').length);
        if(level.rows===8&&action===level.route[0])assert.ok(round.drops.some(({i,to})=>i<10&&to>=10));
      }
      board=move.board;
    }
    assert.equal(level.route.length,level.par);
    assert.ok(T.won(level,board));
  }
});

test('LAB-02 八行规则处理底部交换与上方重力，主线仍只接收六行',()=>{
  const tall=createTideRules(8),l=samples.long;
  assert.equal(tall.near(33,38),true);assert.equal(main.near(33,38),false);
  assert.match(main.validate(l)[0],/30 格/);
  assert.match(tall.validate(samples.dense)[0],/40 格/);
  assert.match(tall.validate({...l,board:l.board.slice(1)+'\n'})[0],/40 格/);
  const moved=tall.move(l.board,l.first,false);
  const {after,drops}=moved.rounds[0];
  assert.ok(drops.some(({i,to})=>i<10&&to>=10));
  for(let col=0;col<5;col++){
    const lane=Array.from(after).filter((_,i)=>i%5===col).join('');
    assert.match(lane,/^\.*[A-Ha-d1-4]*$/);
  }
  assert.equal(tall.options(after,false).next().done,false);
});

test('LAB-04 五槽试航的九张棋盘均有两种以上最短起手，整局可复现',()=>{
  assert.equal(Object.keys(samples).length,8);
  for(const l of [...Object.values(samples),samples.relay.next]){
    const T=createTideRules(l.rows,l.experiment);
    let b=l.board;
    assert.deepEqual(T.validate(l),[]);
    assert.equal(T.matches(b).hit.length,0);
    assert.equal(T.count(l,b),0);
    assert.equal(T.solve(l,b,false,l.par-1),null);
    assert.equal(l.route.length,l.par);
    assert.deepEqual(l.first,l.route[0]);
    assert.ok([...T.options(b,false)].filter(o=>T.solve(l,o.board,false,l.par-1)).length>=2,l.name);
    let basket=[];
    for(const action of l.route){
      const step=T.move(b,action,false);
      for(const r of step.rounds){
        assert.equal(r.hit.length-r.cracked.length+r.drops.length,r.before.replaceAll('.','').length);
        assert.equal(new Set(r.drops.map(d=>d.to)).size,r.drops.length);
        assert.equal(r.after.replaceAll('.','').length,r.drops.length);
        for(let c=0;c<5;c++){
          const col=[...r.after].filter((_,i)=>i%5===c).join('');
          assert.match(col,/^[i-l]*[.]*[^.i-l]*$/);
          if(T.height(r.before,c)&&!T.height(r.after,c))basket.push(c);
        }
      }
      b=step.board;
      assert.deepEqual(T.validateState(l,{board:b,side:0,basket,hammer:false,combo:0}),[]);
    }
    assert.ok(T.won(l,b),l.name);
  }
});
test('LAB-05 预告行按次序落下，连消和无效交换不偷放，未落完不入篮',()=>{
  const T=createTideRules(6,'supply'),l=samples.tide;
  assert.ok(main.validate(l).length);
  assert.ok(T.validate({...l,board:'A'+l.board.slice(1)}).length);
  assert.equal(T.move(l.board,[5,10],false),null);
  const blast=T.move('ijkli'+'EDBCD'+'.'.repeat(20),[5],true);
  assert.ok(blast.rounds[0].hit.every(i=>i>=5));
  assert.equal(blast.board.replaceAll('.','').length,8);
  const a=T.move(l.board,l.first,false);
  assert.ok(a.rounds.length>=2);
  assert.equal(a.rounds.filter(r=>r.fed).length,1);
  assert.equal(a.board.slice(0,5),l.board.slice(0,5));
  assert.equal(T.count(l,a.board),0);
  assert.equal(T.count(l,l.board.slice(0,5)+'.'.repeat(25)),0);
  assert.deepEqual(T.move(l.board,l.first,false),a);
  for(const r of a.rounds)assert.ok(r.hit.every(i=>!T.queued(r.before[i])));
  const b=T.move(a.board,l.route[1],false);
  assert.equal(b.rounds.filter(r=>r.fed).length,1);
  assert.ok(![...b.board].some(T.queued));
});
test('LAB-06 双层第一次命中露出真实内色，换色后可三消',()=>{
  const T=createTideRules(6,'layer'),l=samples.shell;
  assert.ok(main.validate(l).length);
  const r=T.move(l.board,l.first,false).rounds[0];
  assert.equal(r.cracked.length,2);
  for(const i of r.cracked){
    const {to}=r.drops.find(d=>d.i===i);
    assert.notEqual(T.color(r.before[i]),r.after[to]);
    assert.equal(T.inner(r.before[i]),r.after[to]);
  }
  const board='.'.repeat(22)+'AAI'+'CDBCD';
  assert.deepEqual(T.matches(board).hit,[22,23,24]);
  const reveal=T.move('.'.repeat(20)+'CDIDC'+'AACBB',[22,27],false);
  assert.deepEqual(reveal.rounds[1].hit,[27,28,29]);
});

test('LAB-08 预告、换色和接力的限步分支逐一核对提示与配重',()=>{
  for(const l of [samples.surge,samples.tide,samples.shell,samples.relay,samples.relay.next]){
    const T=createTideRules(l.rows,l.experiment),visited=new Map();
    function shortest(board,left,basket){
      assert.deepEqual(T.validateState(l,{board,basket,side:0,combo:0,hammer:false}),[]);
      assert.equal(T.matches(board).hit.length,0);
      const key=left+board;
      if(visited.has(key))return visited.get(key);
      let distance=T.won(l,board)?0:Infinity;
      if(left&&distance!==0){
        for(const o of T.options(board,false)){
          const order=basket.slice();
          for(const r of o.rounds){
            assert.equal(r.hit.length-r.cracked.length+r.drops.length,r.before.replaceAll('.','').length);
            for(let c=0;c<5;c++)if(T.height(r.before,c)&&!T.height(r.after,c))order.push(c);
          }
          distance=Math.min(distance,1+shortest(o.board,left-1,order));
        }
      }
      const plan=T.solve(l,board,false,left);
      assert.equal(plan?.length??Infinity,distance);
      if(plan){
        const final=plan.reduce((b,a)=>T.move(b,a,false).board,board);
        assert.ok(T.won(l,final));
      }
      visited.set(key,distance);
      return distance;
    }
    assert.equal(shortest(l.board,l.moves,[]),l.par);
  }
});
