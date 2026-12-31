'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const P=require('./progression'),C=require('./channels'),L=require('./tide-levels'),S=require('./tide-state');
test('RANK-01 同分并列、未开局不排名、杯赛不计星、非法星级不计入',()=>{
  const rows=P.rank([[2,1,0],[3],[1,1],[4,-1,'3']].map((best,slot)=>({best,slot,cup:[{gold:true}]})));
  assert.deepEqual(rows.map(r=>[r.stars,r.place,r.cleared]),[[3,1,2],[3,1,1],[2,3,2],[0,null,0]]);
});
test('RANK-02 沿用原档，越界回退与档位隔离',()=>{
  const data=new Map(),db={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
  assert.equal(P.key(S.key,P.active(db)),S.key);
  P.select(db,2);assert.equal(P.active(db),2);
  assert.equal(new Set(P.players.map((_,i)=>P.key(S.key,i))).size,4);
  assert.throws(()=>P.select(db,4));assert.equal(P.active(db),2);
  assert.equal(P.active({getItem:()=>'-1'}),0);
});
test('SCALE-01 分批目录验证 100 / 200 / 500 / 1000 / 2000，每页至多八个航标',()=>{
  for(const count of [100,200,500,1000,2000]){
    const entries=Array.from({length:count},(_,i)=>({id:'sample-'+i,link:i+1,chapter:'chapter-'+Math.floor(i/20),tier:P.tiers[i%4],baskets:i%3+1}));
    const c=P.catalog(entries);
    assert.equal(c.pages.length,count/20*3);
    assert.ok(c.pages.every(p=>p.ids.length<=8&&p.ids.every(id=>c.find(id).entry.chapter===p.chapter)));
    assert.deepEqual(c.pages.flatMap(p=>p.ids),entries.map(e=>e.id));
    assert.equal(c.find(entries.at(-1).id).page,c.pages.length-1);
    assert.equal(c.findLink(count),c.find(entries.at(-1).id));
    assert.equal(c.pages.at(-1).start,count-4);
    assert.equal(c.findLink(count+1),undefined);
    assert.equal(P.rank([{slot:0,best:Array(count).fill(3)}])[0].stars,3*count);
  }
});
test('SCALE-02 实际目录十章，旧槽位与目录一致，拒绝重号与无效槽位',()=>{
  const c=P.catalog(L);
  assert.deepEqual(c.chapters.map(x=>x[1]),[0,8,16,20,24,32,40,48,56,60]);
  assert.equal(c.pages.length,10);
  L.forEach((l,i)=>{
    assert.equal(l.id,'bay-'+String(i+1).padStart(4,'0'));
    assert.equal(l.baskets,l.targets?.length??1);
    assert.ok(l.baskets<=2);
  });
  assert.throws(()=>P.catalog([L[0],L[0]]));
  assert.throws(()=>P.catalog([L[0],{...L[1],link:L[0].link}]),/关号/);
  assert.throws(()=>P.catalog([{...L[0],baskets:0}]));
});
test('CHANNEL-01 无服务与未同意不上传，接口只传成绩，好友数据留在平台',async()=>{
  let calls=0;
  const c=C.create({social:{
    showBoard:()=>({status:'shown',friends:['x']}),
    publishScore(data){calls++;assert.deepEqual(data,{board:'free-main-v1',stars:3,cleared:1,levelCount:24});return {status:'published'}}
  }});
  assert.equal((await C.create().showBoard('friends',true)).status,'unavailable');
  assert.equal((await c.showBoard('group')).status,'denied');
  assert.equal((await c.publishScore({})).status,'denied');assert.equal(calls,0);
  assert.equal((await c.publishScore({stars:4,cleared:1,levelCount:24},true)).status,'invalid');
  assert.deepEqual(await c.showBoard('friends',true),{status:'shown'});
  await c.publishScore({stars:3,cleared:1,levelCount:24,secretField:'omit'},true);assert.equal(calls,1);
});
test('CHANNEL-02 收费包默认关闭，取消不下单，支付结果不能自行开通',async()=>{
  const pack={kind:'expansion',productId:'reef-extra'};
  assert.equal((await C.create().access({kind:'free'})).status,'granted');
  assert.equal((await C.create().access(pack)).status,'unavailable');
  let n=0,status='locked';
  const c=C.create({commerce:{entitlement:()=>({status}),begin(){n++;return {status:'granted'}}}});
  assert.equal((await c.checkout(pack)).status,'cancelled');assert.equal(n,0);
  assert.equal((await c.checkout(pack,true)).status,'unavailable');
  status='pending';assert.equal((await c.checkout(pack,true)).status,'pending');assert.equal(n,1);
  status='granted';assert.equal((await c.access(pack)).status,'granted');
  status='revoked';assert.equal((await c.access(pack)).status,'revoked');
});

test('SAVE-01 四档 v1 导入并独立续玩，保留港口和杯赛',()=>{
  const values=new Map(),db={getItem:k=>values.get(k)??null};
  for(let i=0;i<4;i++){
    const old={best:Array(24).fill(3),silent:true,current:23,cup:[{gold:true,best:15}],port:{earned:i}};
    values.set(P.key(S.legacy,i),JSON.stringify(old));
    const s=S.readSlot(db,i,L,P);
    assert.equal(s.current,24);assert.equal(s.best.length,L.length);
    s.best[24]=1;
    values.set(P.key(S.key,i),S.encode(s,L));
    const resumed=S.readSlot(db,i,L,P);
    assert.equal(resumed.best[24],1);assert.equal(resumed.silent,true);
    assert.equal(resumed.port.earned,i);assert.equal(resumed.cup[0].gold,true);
    assert.equal(values.get(P.key(S.legacy,i)),JSON.stringify(old));
  }
});
test('SAVE-02 移动、暂时移除和恢复关卡后星数跟随固定 ID',()=>{
  const before=S.decode(JSON.stringify({best:[2,3],current:1}),L);
  const raw=S.encode(before,L);
  const partial=S.decode(raw,[L[1],L[3]]);
  assert.deepEqual(partial.best,[3,0]);assert.equal(partial.current,0);
  const back=S.decode(S.encode(partial,[L[1],L[3]]),[L[3],L[1],L[0]]);
  assert.deepEqual(back.best,[0,3,2]);assert.equal(back.current,1);
});
test('BAY-41 第 33 关满配重仍要送灯珠，第 40 关要清星',()=>{
  const T=require('./tide-rules'),l=L[32];
  const b=T.move(T.move(l.board,[20,21],true).board,[23],true).board;
  assert.ok(T.count(l,b)>=l.goal);assert.equal(T.won(l,b),false);
  assert.equal(T.won(L[39],'.'.repeat(25)+'E....',1),false);
  for(const entry of L.slice(32,40))assert.ok(entry.pearls.includes(entry.beacon));
});
test('SAVE-03 旧末关升到 61，重玩及首通星级可跨版本回退',()=>{
  const earlier=L.slice(0,60),old={version:2,currentId:'bay-0060',bestById:{'bay-0060':3},voyage:{badge:'远航灯港'},port:{earned:7}};
  const s=S.decode(JSON.stringify(old),L);
  assert.equal(s.current,60);assert.equal(s.best[59],3);assert.equal(s.port.earned,7);
  assert.equal(S.decode(JSON.stringify(old),earlier).current,59);
  assert.equal(S.decode(JSON.stringify({...old,bestById:{}}),L).current,59);
  assert.equal(S.decode(JSON.stringify({...old,bestById:{...old.bestById,'bay-0061':9}}),L).current,60);
  assert.equal(S.decode(JSON.stringify({...old,bestById:{...old.bestById,'bay-0068':2}}),L).current,59);
  s.current=59;
  assert.equal(S.decode(S.encode(s,L),L).current,59);
  s.best[60]=2;s.current=60;
  const downgraded=S.decode(S.encode(s,L),earlier);
  assert.equal(downgraded.archived['bay-0061'],2);
  downgraded.current=59;
  const upgraded=S.decode(S.encode(downgraded,earlier),L);
  assert.equal(upgraded.best[60],2);assert.equal(upgraded.current,59);
});
test('BAY-42 补星不重复发放建材，远岬灯珠与港口八盏灯分别结算',()=>{
  const port=require('./port-state'),s=port.restore(S.restore(null,L.length));
  s.best.fill(1);
  for(const v of [1,3]){
    s.best.fill(v);
    assert.equal(port.lamps(s),8);assert.equal(port.residents(s),104);
    assert.equal(port.capacity(s),104);assert.equal(port.balance(s),68);
  }
});
