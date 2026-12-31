'use strict';
// 所有路线使用从 0 开始的格号，按行排列。两段接力共用五步。
function sample(name,tag,tip,board,goal,route,options={}){
  return {name,tag,tip,board,goal,route,first:route[0],par:route.length,moves:route.length+1,
    rows:6,balls:[1,2,2,2,1],pearls:[1,3],start:0,hammer:false,...options};
}
const SAMPLES={
  peak:sample('冰峰初晴','山峰 · 20 块','滑动相邻方块凑三连，清空整列送球',
    '..A....C...CAC.BBDADAGDGGECACE',5,[[7,12],[21,22]]),
  steps:sample('斜岸拾贝','阶梯 · 20 块','从矮列入手，带动高列连消',
    'B....DA...CCA..BEAC.BDCDDCBDCC',6,[[22,23],[25,26],[16,17]]),
  dense:sample('密排冰湾','满盘 · 30 块','清空整列送下配重，粉珠值 2 点',
    'AAFDAAB433FDDGBCDCBCDAAB112A43',6,[[2,3],[13,14],[25,26]]),
  long:sample('长槽落潮','长槽 · 40 块','点上方预览切换视野，清列后方块下落',
    'B4BCCbB32CCAACDC231AD2AB44DCDBAABDADDAaC',6,[[12,13],[30,35],[31,36],[33,34]],{rows:8}),
  surge:sample('初潮来信','预告 · 补一排','首次交换成功，带箭头的方块落入各列',
    'lkkil.....AADAD3DC2DBCBABBDCDB',6,[[18,19],[26,27],[16,17]],{experiment:'supply'}),
  tide:sample('双潮交汇','预告 · 补两排','每步落一排，先落下排，连消不加排',
    'jlkljlillj1DBABBCDBDB2C2CCDC4D',6,[[12,13],[21,26],[22,27],[26,27]],{experiment:'supply'}),
  shell:sample('彩贝换色','双层 · 露出内芯','先按大块配色，命中后变成角标颜色',
    '.......A..ID4BG41AL3CBADIAGFAE',6,[[10,15],[23,24],[21,26]],{experiment:'layer'}),
  relay:sample('双湾接力','接力 · 连救两只','先救第一只海龟，留至少 2 步给第二只',
    '...............BCFDADBDCDAABAD',5,[[16,21],[27,28]],{
      next:sample('双湾接力','第二湾','已救出第一只，清列救出第二只海龟',
        '.....C...AC...CB1CBBCABGCA3A3D',6,[[15,20],[21,26]])})
};
const LAB_KEYS=Object.keys(SAMPLES);
const LAB_HELP={
  long:'点棋盘上方切换视野。方块下落时镜头自动跟随。',
  supply:'箭头标记的是储备块，暂时不能交换。每次有效交换放下最靠下的一排，连消不多放。储备落完才能清列入篮。',
  layer:'金边方块有两层。大图案决定当前颜色，首次命中后露出右下角的小方块，还能继续连消。',
  relay:'两湾共用 5 步，第一湾最多用 3 步。第二湾重新收集配重。全程 4 步内获救可得三星，撤回可以回到第一湾。'
};
/** 视野只控制棋盘区，整场救援沿用主线的画布与结算。 */
function createBoardLab(view){
  const {box,label,navy,gold,clamp}=view;
  const row=i=>Math.floor(i/5);
  const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
  const best={};
  let sample,lower=0,top=0,frame=0,key;
  function enter(id){
    key=LAB_KEYS.includes(id)?id:'peak';
    sample=SAMPLES[key];
    lower=top=frame=sample.rows-6;
    try{history.replaceState(null,'','#'+key)}
    catch(error){console.warn('无法更新样板链接',error.name)}
    return {...sample,chapter:'引潮群岛',turtle:true,
      stage:1,
      clue:'可以撤回，或从绞盘画面下方查看提示。'};
  }
  function nextStage(level){
    sample=level.next;
    return {...level,...sample,next:null,stage:2,moves:level.moves+sample.par,par:level.par+sample.par};
  }
  function choices(){
    return LAB_KEYS.map((id,i)=>({id,title:(i+1)+' · '+SAMPLES[id].name,tag:SAMPLES[id].tag,
      stars:'★'.repeat(best[id]||0)}));
  }
  const visible=i=>row(i)>=top&&row(i)<top+6;
  function switchView(){top=top===0?lower:0;frame=top}
  function restore(value){top=frame=value}
  function prepare(rounds){
    if(!lower)return;
    let from=top;
    rounds.forEach((r,i)=>{
      const rise=from>0&&r.drops.some(({i,to})=>row(i)<lower&&row(to)>=lower);
      const to=rise||i===rounds.length-1?lower:from;
      r.camera={from,to,rise};from=to;
    });
  }
  function drawFrame(r,u){
    const c=r?.camera;
    if(!c){frame=top;return}
    const from=c.rise?0:c.from;
    frame=c.rise&&u<.17?c.from*(1-smooth(u/.17)):from+(c.to-from)*smooth((u-.17)/.32);
  }
  function hint(T,b,left){
    const opening=b===sample.board,plan=opening?null:T.solve(sample,b,false,left);
    const action=opening?sample.first:plan?.[0];
    if(!action)return null;
    if(!action.every(visible))restore(Math.min(...action.map(row))<top?0:lower);
    return {action,side:0,steps:opening?sample.par:plan.length};
  }
  function preview(b,piece){
    box(147,117,254,37,15,navy);
    if(!lower){
      const pending=(b.match(/[i-l]/g)||[]).length/5;
      const text=sample.experiment==='supply'?(pending?'储备 '+pending+' 排 · 每步落一排':'储备已落完 · 清空整列送球')
        :sample.experiment==='layer'?'金边双层 · 角标是下一色'
        :key==='relay'?(sample.next?'第一湾 · 最多用 3 步':'第二湾 · 已救出 1 只')
        :sample.tag+' · 清列送球';
      label(text,274,136,16,gold);return;
    }
    const upper=top>0,start=upper?0:30;
    label((top+1)+'–'+(top+6)+' 行 · '+(upper?'查看上方':'查看下方')+' ›',229,136,14,gold);
    for(let i=0;i<10;i++){
      const x=326+i%5*14,y=129+row(i)*13,k=b[start+i];
      box(x-5,y-5,10,10,3,'#24627f');
      if(k!=='.')piece(x,y,k,false,0,.25);
    }
  }
  return {enter,choices,nextStage,record(stars){best[key]=Math.max(best[key]||0,stars)},
    get next(){return LAB_KEYS[LAB_KEYS.indexOf(key)+1]},
    get help(){return LAB_HELP[sample.experiment||key]||''},
    resume(level){sample=level.stage===2?SAMPLES[key].next:SAMPLES[key]},
    visible,restore,switchView,prepare,drawFrame,hint,preview,
    get key(){return key},get top(){return top},get lower(){return lower},get frame(){return frame}};
}
if(typeof module!=='undefined')module.exports=SAMPLES;
