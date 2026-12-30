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
    assert.equal(T.won(l,empty),false);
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
  assert.throws(()=>vm.runInNewContext(code,{}),/关卡配置不受支持 bay-9999/);
});
