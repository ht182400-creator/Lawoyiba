'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const T=require('./tide-rules'),L=require('./tide-levels'),V=require('./voyage'),P=require('./port-state'),S=require('./tide-state');
const fresh=()=>P.restore(S.restore(null,L.length));
test('HOLD-01 暂存不入篮，改派不重复计分，前两颗一起送',()=>{
  const l=L[40],b=T.move(l.board,[22,27],true).board;
  assert.deepEqual(T.loads(l,b),[4,0]);assert.deepEqual(T.routes(l,b),[0,1]);
  assert.deepEqual(T.loads(l,b,1),[4,2]);assert.deepEqual(T.loads(l,b,0),[6,0]);
  assert.equal(T.won(l,'.'.repeat(30),2),false);
  for(const x of L.filter(l=>l.reserve)){
    assert.equal(x.balls[2],2);assert.ok(!x.pearls.includes(2));assert.equal(x.start,-1);
    assert.ok(!x.switchable);assert.equal(x.baskets,2);
  }
});
test('HOLD-02 平分才达标，未分配不可胜，终章仍需清星',()=>{
  const l=L[48],b='.'.repeat(30);
  assert.deepEqual(T.loads(l,b,2),[5,5]);
  for(const d of [-1,0,1])assert.equal(T.won(l,b,d),false);
  assert.equal(T.won(l,b,2),true);
  assert.equal(T.won(L[59],'.'.repeat(25)+'E....',2),false);
  assert.deepEqual(T.routes(l,b,2),[2,0,1]);
});
test('LOG-01 旧末关续至 41，重玩不再推进，章徽分档保存',()=>{
  const s=P.restore(S.decode(JSON.stringify({version:2,currentId:L[39].id,bestById:Object.fromEntries(L.slice(0,40).map(l=>[l.id,2]))}),L));
  assert.equal(s.current,40);s.current=39;
  V.restore(s,L,100).badge='双舟港';
  const back=S.decode(S.encode(s,L),L);
  assert.equal(back.current,39);assert.equal(back.voyage.badge,'双舟港');
  assert.equal(V.restore(back,L,100).badgeId,'harbor');
  assert.equal(V.album(back,L).chapters.filter(c=>c.next<0).length,6);
  assert.equal(V.album(back,L).chapters[6].next,40);assert.equal(V.restore(fresh(),L,100).badge,'');
  back.best.fill(1);assert.deepEqual(V.album(back,L).species.map(a=>a.count),[53,36,15]);
});
test('ALBUM-01 旧章徽迁移和改名、双篮伙伴计数、第十章默认徽章',()=>{
  const renamed=L.slice(0,60).map(l=>l.chapterId==='harbor'?{...l,chapter:'双舟新港'}:l);
  const next=[...renamed,...[61,62].map(link=>({...L[0],id:'bay-00'+link,link,chapterId:'outer',chapter:'外海航站'}))];
  const first=P.restore(S.decode(JSON.stringify({version:2,currentId:'bay-0018',bestById:{'bay-0017':1,'bay-0061':2},
    voyage:{badge:'双舟港',day:{period:100,ids:['bay-0017'],paid:false}}}),next));
  assert.deepEqual(V.restore(first,next,100),{
    badgeId:'harbor',badge:'双舟新港',day:{period:100,ids:['bay-0017'],paid:false},
    week:{period:V.monday(100),ids:[],paid:false}
  });
  const byId=new Map(V.album(first,next).chapters.map(c=>[c.id,c]));
  assert.deepEqual(byId.get('harbor'),{id:'harbor',name:'双舟新港',icon:'⚓',total:4,count:1,partners:8,rescued:2,next:17});
  assert.deepEqual(byId.get('outer'),{id:'outer',name:'外海航站',icon:'◆',total:2,count:1,partners:2,rescued:1,next:61});
  first.best[61]=3;
  assert.equal(V.album(first,next).chapters.at(-1).next,-1);
  first.voyage.badge='引潮群岛';
  assert.equal(V.restore(first,next,100).badgeId,'harbor');
  const {voyage}=S.decode(S.encode(first,next),next);
  assert.equal(voyage.badgeId,'harbor');assert.equal(voyage.badge,'双舟新港');
  const missing={...first,voyage:{badgeId:'unavailable',badge:'暂时下架'}};
  assert.equal(V.restore(missing,next,100).badgeId,'unavailable');
  assert.equal(V.restore(fresh(),L,100).badgeId,'');
});
test('LOG-02 每日按主线 ID 去重，持久化一次领奖，跨日清空，时钟回拨暂停',()=>{
  const s=fresh();
  for(const i of [0,0,1])V.record(s,L,i,1,100);
  assert.equal(V.claim(s,L,'day',100),1);
  const back=P.restore(S.decode(S.encode(s,L),L));
  assert.equal(V.claim(back,L,'day',100),0);assert.equal(P.balance(back),1);
  assert.ok(V.status(back,L,99)[0].blocked);assert.equal(V.status(back,L,101)[0].count,0);
  assert.equal(V.status(fresh(),L,100)[0].count,0);
});
test('LOG-03 周日补星与重复三星、周一换周、漏领奖过期',()=>{
  const s=fresh(),d=P.day(new Date(2026,11,27,16));
  assert.equal(V.monday(d),d-6);assert.equal(V.monday(d+1),d+1);
  V.record(s,L,4,2,d-1);
  for(const i of [0,1,2,3,3])V.record(s,L,i,3,d-1);
  assert.equal(V.claim(s,L,'week',d),0);
  V.record(s,L,4,3,d);
  assert.equal(V.claim(s,L,'week',d),3);assert.equal(V.claim(s,L,'week',d),0);
  assert.equal(V.claim(s,L,'day',d),0);assert.equal(V.status(s,L,d+1)[1].count,0);
  assert.equal(P.balance(s),3);
});
