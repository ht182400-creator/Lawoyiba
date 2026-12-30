const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./tide-rules'),levels=require('./tide-levels'),S=require('./tide-state'),tables=require('./tide-hints');
test('GAP-01 无效存档、越界与非法星级',()=>{
  for(const raw of ['{','null','{"best":"bad"}'])assert.deepEqual(S.restore(raw,20),{best:Array(20).fill(0),current:0,silent:false});
  const s=S.restore(JSON.stringify({best:[1,2,3,99,'3',-1,...Array(34).fill(0)],current:36,silent:1}),20);
  assert.deepEqual(s.best,[1,2,3,...Array(17).fill(0)]);
  assert.equal(s.current,0);assert.equal(s.silent,false);
});
test('GAP-02 8 / 16 关通关记录迁移，部分进度原地保留',()=>{
  for(const length of [8,16]){
    const old={best:Array(length).fill(3),current:length-1,silent:true};
    const saved=S.restore(JSON.stringify(old),20);
    assert.equal(saved.current,length);
    assert.equal(saved.silent,true);
    assert.deepEqual(saved.best.slice(0,length),old.best);
    old.best[length-1]=0;
    assert.equal(S.restore(JSON.stringify(old),20).current,length-1);
  }
});
test('PORT-01 总量足够但只有一侧达标时不能过关',()=>{
  const l=levels[17];
  const b='.'.repeat(25)+'...B.';
  assert.ok(T.count(l,b)>=l.goal);
  assert.equal(T.won(l,b,0),false);
  assert.equal(T.won(l,b,1),true);
});
test('PORT-02 分流前可切换，放球后锁定，不重分已入篮的球',()=>{
  const l=levels[17],b=T.move(l.board,[17,22],true).board;
  assert.deepEqual(T.routes(l,l.board),[0,1]);
  assert.deepEqual(T.routes(l,b,0),[0]);assert.deepEqual(T.routes(l,b,1),[1]);
  assert.deepEqual(T.loads(l,b,0),[2,0]);assert.deepEqual(T.loads(l,b,1),[0,2]);
  assert.equal(S.hint(T,tables.get(levels[17]),l,b,true,3,0),null);
  assert.ok(S.hint(T,tables.get(levels[17]),l,b,true,3,1));
});
test('PORT-03 每个提示都能在标注步数内沿表通关',()=>{
  require('./content.cjs').all.forEach(l=>{
    const table=tables.get(l);
    for(const [key,[steps,...action]] of Object.entries(table)){
      const dir=Number(key[0]),hammer=key[2]==='1',board=key.slice(3);
      const o=T.move(board,action,hammer,l.storm);
      assert.ok(o);
      if(steps===1)assert.ok(T.won(l,o.board,dir));
      else assert.equal(table[dir+':'+Number(o.hammer)+o.board][0],steps-1);
    }
  });
});
test('PORT-04 提示能主动推荐换向，步数不足时不给错误解',()=>{
  for(const i of [17,18,19]){
    const l=levels[i];
    const tip=S.hint(T,tables.get(levels[i]),l,l.board,true,l.moves,l.start);
    assert.equal(tip.side,1-l.start);assert.equal(tip.steps,l.par);
    assert.equal(S.hint(T,tables.get(levels[i]),l,l.board,true,l.par-1,l.start),null);
  }
});
test('GAP-07 第 16 关和第 8 关无解状态仅查表，无搜索',()=>{
  const l=levels[7],bad=[...T.options(l.board,true)].find(s=>!tables.get(levels[7])['0:'+Number(s.hammer)+s.board]&&!T.won(l,s.board));
  assert.ok(bad);
  const start=performance.now();
  for(let i=0;i<1000;i++){
    assert.equal(S.hint(T,tables.get(levels[15]),levels[15],levels[15].board,true,5,0).steps,4);
    assert.equal(S.hint(T,tables.get(levels[7]),l,bad.board,bad.hammer,4,0),null);
  }
  const elapsed=performance.now()-start;
  process.stdout.write('2000 lookups '+elapsed.toFixed(2)+' ms\n');
  assert.ok(elapsed/2000<50);
});
for(const tide of [false,true])test('GAP-04 '+(tide?'三消':'拆扣')+' 主页、资源、方法与响应头',async t=>{
  const server=(await import('./local-server.mjs')).makeServer(tide);
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  t.after(()=>server.close());
  const url='http://127.0.0.1:'+server.address().port+'/';
  const r=await fetch(url);assert.equal(r.status,200);assert.equal(r.headers.get('x-content-type-options'),'nosniff');
  if(tide){
    assert.equal(r.headers.get('x-bay-packs'),'1');
    for(const name of require('./offline-files.json')){
      assert.equal((await fetch(url+name,{method:'HEAD'})).status,200,name);
    }
    for(const name of ['tide-levels.js','content/index.json','pack-main-999.js']){
      assert.equal((await fetch(url+name)).status,404,name);
    }
  }
  const html=await r.text();
  const scripts=[...html.matchAll(/src="([^"]+)"/g)].map(m=>m[1]);
  assert.ok(scripts.includes(tide?'tide.js':'demo.js'));
  assert.ok(!scripts.includes(tide?'demo.js':'tide.js'));
  for(const file of scripts){
    const script=await fetch(url+file,{method:'HEAD'});
    assert.equal(script.status,200);assert.match(script.headers.get('content-type'),/javascript/);
  }
  assert.equal((await fetch(url,{method:'POST'})).status,405);
  assert.equal((await fetch(url+'missing.js')).status,404);
});
