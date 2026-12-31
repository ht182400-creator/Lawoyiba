'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const C=require('./content.cjs'),P=require('./pack-store'),T=require('./tide-rules');
const main=C.main,first=main[0],catalog=require('./tide-catalog');
const raw=id=>require('./pack-'+id);
test('PKG-01 具名数据和完整轻目录',()=>{
  assert.deepEqual([main.length,C.daily.length,C.cup.length],[68,7,6]);
  assert.equal(catalog.length,81);
  for(const l of C.all){
    const meta=catalog.find(m=>m.id===l.id);
    assert.ok(meta&&!meta.board&&!meta.balls&&!meta.tip);
    assert.equal(meta.packId,l.packId);
    assert.deepEqual(T.validate(l),[]);
    if(l.mode==='main')assert.equal(l.id,'bay-'+String(l.link).padStart(4,'0'));
  }
});
test('PKG-02 重排和重复配置',()=>{
  const copy=structuredClone(C.packs);
  copy[0].levels.reverse();
  const changed=C.compile(copy);
  assert.equal(changed.main.find(l=>l.link===1).board,first.board);
  assert.equal(changed.main.find(l=>l.link===17).switchable,false);
  copy[0].levels.push(copy[0].levels[0]);assert.throws(()=>C.compile(copy),/重复/);
});
test('PKG-03 按 ID 解析，包内重排不串题，整包版本错配被拒',()=>{
  const data=structuredClone(raw(first.packId));
  data.entries.reverse();
  const pack=P.inspect(data,first,catalog,T);
  assert.equal(pack.get(first.id).level.board,first.board);
  assert.ok(pack.get(first.id).table);
  for(const key of ['mode','rulesVersion','contentVersion','packId']){
    assert.throws(()=>P.inspect({...data,[key]:'wrong'},first,catalog,T),/版本|不匹配/);
  }
});
test('PKG-04 错误提示独立降级，不能借用相邻关或不同版本',()=>{
  const data=structuredClone(raw(first.packId)),[a,b]=data.entries;
  for(const hints of [null,b.hints,{...a.hints,key:'old'},{...a.hints,table:b.hints.table}]){
    const pack=P.inspect({...data,entries:[{...a,hints},...data.entries.slice(1)]},first,catalog,T);
    assert.equal(pack.get(first.id).table,null);
    assert.ok(pack.get(b.level.id).table);
  }
});
test('PKG-05 包加载去重、失败重试与两包缓存',async()=>{
  const calls=[];
  const store=P.create(catalog,T,async m=>{
    calls.push(m.packId);if(calls.length===1)throw Error('网络中断');
    return raw(m.packId);
  });
  await assert.rejects(store.get(first),/网络/);
  await Promise.all([store.get(first),store.get(main[1])]);
  await assert.rejects(store.get({...first,contentVersion:0}),/版本/);
  await store.get(main[20]);await store.get(main[40]);await store.get(first);
  assert.deepEqual(calls,['main-001','main-001','main-002','main-003','main-001']);
});
test('PKG-06 目录和可玩棋盘隔离，丢关、损坏和重复均不冒用',()=>{
  const data=structuredClone(raw(first.packId));
  const [a,b,c]=data.entries;
  b.level.board='.'.repeat(30);
  const set=P.inspect({...data,entries:[b,c,c,...data.entries.slice(3)]},first,catalog,T);
  for(const e of [a,b,c])assert.ok(set.get(e.level.id).error);
  assert.ok(set.get(main[3].id).table);
  const V=require('./voyage'),state={best:main.map(()=>3)};
  assert.deepEqual(V.album(state,catalog.filter(m=>m.mode==='main')),V.album(state,main));
});

test('PKG-08 具名配置拒绝遗漏的开关、错误的教学起手和冲突槽号',()=>{
  const change=fn=>{
    const packs=structuredClone(C.packs);
    fn(packs);
    assert.throws(()=>C.compile(packs));
  };
  change(p=>delete p[0].levels[0].switchable);
  change(p=>delete p[0].levels[0].baskets);
  change(p=>p[0].levels[0].intro=[88,89]);
  change(p=>p.find(pack=>pack.mode==='daily').levels[0].weekday=1);
  change(p=>p.find(pack=>pack.mode==='cup').levels[0].index=2);
  change(p=>p[0].levels[0].link=2);
  // 关号与稳定 ID 必须一一对应；否则关号显示、直达链接与按序导航会指向不同的关。
  change(p=>p[0].levels[0].id='bay-0099');
  change(p=>{p[2].levels[0].id='bay-0099';});
});
