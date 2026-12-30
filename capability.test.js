'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('./tide-rules'),levels=require('./tide-levels');
const Port=require('./port-state'),P=require('./progression');

/** 取一份合法关卡副本，便于构造非法配置反例。 */
const sample=(patch={},base=levels[16])=>({...base,...patch});
const empty='.'.repeat(30);
const triple=sample({baskets:3,targets:[2,2,1],goal:5});

test('CAP-01 正式关卡、每日题与风暴杯全部通过能力校验',()=>{
  for(const l of [...levels,...Port.daily,...Port.cup]){
    assert.deepEqual(T.validate(l),[],l.name+' 配置应受支持');
  }
});

test('CAP-02 三篮目标在构建前被拒绝且判胜不成立',()=>{
  assert.match(T.validate(triple).join('；'),/两个正整数目标/);
  assert.deepEqual(T.loads(triple,empty),[5,3]);
  assert.equal(T.won(triple,empty),false);
  assert.equal(T.solve(triple,empty,false,2),null);
  const single=sample({baskets:1,targets:[5]});
  assert.notEqual(T.validate(single).length,0);
  assert.equal(T.won(single,empty),false);
});

test('CAP-03 非法暂存与分流配置被拒绝',()=>{
  const reserve=levels[40],split=levels[48];
  const bad=[
    sample({split:true},levels[17]),
    sample({reserve:false},split),
    sample({start:0},reserve),
    sample({balls:[2,1,3,1,2]},reserve),
    sample({pearls:[1,2,3]},reserve),
    sample({targets:null,reserve:true,split:true,start:-1},reserve)
  ];
  for(const l of bad){
    assert.notEqual(T.validate(l).length,0,l.name+' 应被拒绝');
    for(const d of [-1,0,1,2]){
      assert.equal(T.won(l,empty,d),false);
      assert.equal(T.solve(l,l.board,true,l.moves,d),null);
    }
  }
  assert.deepEqual(T.validate(reserve),[]);
  assert.deepEqual(T.validate(split),[]);
});

test('CAP-04 珍珠、灯珠、挑战类型与步数异常被拒绝',()=>{
  const bad=[
    sample({board:'A'.repeat(29)}),
    sample({board:'A'.repeat(29)+'Z'}),
    sample({balls:[2,1,2,1]}),
    sample({pearls:[5]}),
    sample({pearls:null}),
    sample({beacon:2}),
    sample({challenge:'turbo'}),
    sample({par:0})
  ];
  for(const l of bad)assert.notEqual(T.validate(l).length,0);
});

test('CAP-05 双篮合成落球状态满足配重守恒且未派送不判胜',()=>{
  let checked=0;
  for(const l of levels){
    if(!l.targets)continue;
    assert.equal(l.targets.length,2);
    for(let mask=0;mask<32;mask++){
      const board='.'.repeat(25)+l.balls.map((_,c)=>mask>>c&1?'.':'A').join('');
      const released=l.balls.reduce((v,n,c)=>v+(mask>>c&1?T.weight(l,c):0),0);
      const dirs=l.reserve?(mask&4?[-1,...T.destinations(l)]:[-1]):l.switchable?[0,1]:[l.start];
      for(const d of dirs){
        const total=T.loads(l,board,d),held=l.reserve&&(mask&4)&&d===-1?2:0;
        assert.equal(total.length,2);
        assert.equal(total[0]+total[1]+held,released);
        if(held)assert.equal(T.won(l,board,d),false);
        checked++;
      }
    }
  }
  assert.ok(checked>1000);
});

test('CAP-06 目录容量样本仍允许 3 篮元数据',()=>{
  const entries=Array.from({length:100},(_,i)=>({id:'bay-'+String(i+1).padStart(4,'0'),chapter:'样本'+Math.floor(i/20),tier:'普通',baskets:1+i%3}));
  assert.equal(P.catalog(entries).pages.length,15);
});

test('CAP-07 浏览器载入正式关卡前拦截非法配置',()=>{
  const code=fs.readFileSync(__dirname+'/tide-rules.js','utf8')+'\n'+
    fs.readFileSync(__dirname+'/tide-levels.js','utf8').replace(
      '].map(([id,chapter',
      ",['bay-9999','测试','入门','非法三篮','A'.repeat(30),'21212',5,2,'','',[],[2,2,1]]].map(([id,chapter"
    );
  const issues=vm.runInNewContext(code+'\nTideLevelIssues',{}, {timeout:2000});
  assert.equal(issues.size,1);
  assert.match(issues.get('bay-9999'),/两个正整数目标/);
});

test('CAP-08 空球道没有珍珠奖励，重复珍珠、空灯珠均拒绝',()=>{
  const l=sample({balls:[1,0,2,1,1]},levels[12]);
  const b=[[15,16],[27,28],[18,19]].reduce((b,a)=>T.move(b,a,true).board,l.board);
  assert.equal(T.weight(l,1),0);
  assert.equal(T.count(l,b),4);
  for(const bad of [l,{...l,beacon:1},{...levels[12],pearls:[1,1,3]}]){
    assert.ok(T.validate(bad).length);
    assert.equal(T.won(bad,empty),false);
    assert.equal(T.solve(bad,bad.board,true,bad.moves),null);
  }
  assert.deepEqual(T.validate({...l,pearls:[3]}),[]);
  assert.ok(T.won(levels[12],b));
});
test('CAP-09 目标类型、数值和声明篮数必须匹配',()=>{
  for(const targets of [[],{},'',false,0,'22',[0,1],[2,-1],[2,1.5],[1,,],['2',2]]){
    const l=sample({targets});
    assert.ok(T.validate(l).length);assert.equal(T.won(l,empty,0),false);
  }
  for(const l of [sample({baskets:1}),sample({baskets:3}),sample({baskets:2},levels[0]),sample({goal:100})]){
    assert.ok(T.validate(l).length);assert.equal(T.won(l,empty,0),false);
  }
  for(const targets of [null,undefined])assert.deepEqual(T.validate(sample({targets},levels[0])),[]);
});
test('CAP-10 第 41 关真实两步后，非法暂存不能靠指定方向获胜',()=>{
  const l=levels[40],b=T.move(T.move(l.board,[22,27],true).board,[28],true).board;
  assert.ok(T.won(l,b,0));
  for(const patch of [{balls:[2,1,3,1,2]},{pearls:[1,2,3]}]){
    for(const d of [-1,0,1,2])assert.equal(T.won({...l,...patch},b,d),false);
  }
});

const snapshot=l=>({board:l.board,side:l.start,hammer:l.hammer,basket:[],combo:0});
test('CAP-12 主线、每日和杯赛的配置、能力与初始状态独立通过',()=>{
  for(const l of [...levels,...Port.daily,...Port.cup]){
    assert.deepEqual(T.validateConfig(l),[]);
    assert.deepEqual(T.validateCapabilities(l),[]);
    assert.deepEqual(T.validateState(l,snapshot(l)),[]);
  }
});
test('CAP-13 有效三篮配置与目标格式错误分别诊断',()=>{
  assert.deepEqual(T.validateConfig(triple),[]);
  assert.match(T.validateCapabilities(triple)[0],/两个正整数目标/);
  assert.deepEqual(T.validate(triple),T.validateCapabilities(triple));
  for(const patch of [{goal:6},{targets:[2,2,'1']},{baskets:2},{targets:[2,,3]}]){
    const l=sample(patch,triple);
    assert.ok(T.validateConfig(l).length);
    assert.deepEqual(T.validate(l),T.validateConfig(l));
  }
});
test('CAP-14 机关声明、未知玩法和互斥开关',()=>{
  for(const mechanics of [['portal'],['multiHold'],['sequence']]){
    const l=sample({mechanics});
    assert.deepEqual(T.validateConfig(l),[]);
    assert.match(T.validateCapabilities(l)[0],/不支持/);
    assert.equal(T.won(l,empty),false);
    assert.equal(T.solve(l,l.board,true,2),null);
  }
  for(const patch of [{mechanics:'portal'},{mechanics:['x','x']},{mechanics:[null]},
    {switchable:1},{challenge:'noHammer',hammer:true},{challenge:'clearStars',clearStars:false}]){
    assert.ok(T.validateConfig(sample(patch)).length);
  }
});
test('CAP-15 可以预演最终方向，但中列清空前不能派送',()=>{
  const l=levels[48],s=snapshot(l);
  assert.equal(T.canRoute(l,s.board),false);
  for(const side of T.routes(l,s.board))assert.ok(T.validateState(l,{...s,side}).length);
  assert.ok(T.routes(l,s.board).some(d=>T.solve(l,s.board,l.hammer,l.moves,d)));
  const released={...s,board:empty,basket:[2,0,1,3,4]};
  assert.equal(T.canRoute(l,empty),true);
  for(const side of [-1,0,1,2])assert.deepEqual(T.validateState(l,{...released,side}),[]);
  assert.equal(T.won(l,empty,-1),false);
  assert.ok(T.validateState(levels[40],{...released,side:2}).length);
});
test('CAP-16 撤回快照拒绝重复、漏记、虚报落球及异常工具',()=>{
  const l=levels[17],s=snapshot(l),board=T.move(l.board,[17,22],true).board;
  const good={...s,board,basket:[2]};
  assert.deepEqual(T.validateState(l,good),[]);
  for(const patch of [{basket:[]},{basket:[2,2]},{basket:[1]},{basket:[5]},{basket:null},
    {board:'x'.repeat(30)},{hammer:1},{combo:-1},{side:-1}]){
    assert.ok(T.validateState(l,{...good,...patch}).length);
  }
  assert.ok(T.validateState(levels[0],{...snapshot(levels[0]),hammer:true}).length);
  assert.deepEqual(T.validateState(l,s),[]);
});
test('CAP-17 固定分流和落球锁定，非法棋盘不能判胜',()=>{
  const l=levels[16],other=levels[17];
  assert.equal(T.won(l,empty,1),false);
  assert.equal(T.canRoute(l,l.board),false);
  assert.equal(T.canRoute(other,other.board),true);
  assert.equal(T.canRoute(other,empty),false);
  for(const board of [null,empty+'.',empty.slice(1),'X'+empty.slice(1)]){
    assert.equal(T.won(l,board),false);
    assert.equal(T.solve(l,board,true,2),null);
  }
});
test('CAP-18 所有棋盘的每种列清空组合均满足暂存与入篮守恒',()=>{
  for(const l of [...levels,...Port.daily,...Port.cup])for(let mask=0;mask<32;mask++){
    const basket=l.balls.flatMap((_,i)=>mask>>i&1?[i]:[]);
    const board='.'.repeat(25)+l.balls.map((_,i)=>basket.includes(i)?'.':'A').join('');
    const sides=l.reserve?(mask&4?[-1,...T.destinations(l)]:[-1]):l.switchable?[0,1]:[l.start];
    for(const side of sides){
      const state={...snapshot(l),board,basket,side};
      assert.deepEqual(T.validateState(l,state),[],l.name+' '+mask+' '+side);
      const released=basket.reduce((sum,c)=>sum+T.weight(l,c),0);
      const held=l.reserve&&(mask&4)&&side===-1?2:0;
      const delivered=l.targets?T.loads(l,board,side).reduce((a,b)=>a+b):T.count(l,board);
      assert.equal(delivered+held,released);
    }
  }
});
