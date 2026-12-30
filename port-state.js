'use strict';
/** 港口的材料来源、建造支出和居民人数均可从进度重算。 */
const Port=(()=>{
  const projects=[['木栈桥',1],['暖炉小屋',4],['引航灯塔',6],['远航帆船',9]];
  const ornaments=[['彩旗',1],['鲸鱼风筝',5],['金色风向标',10],['极光夜景',20]];
  const daily=[
    ['迎潮','..........ACCDDAACDBCCDCDBADBC'],
    ['海风','..........AADBDBDADBACDBDAACAB'],
    ['蓝礁','..........DBCABDDCACBBABAACDAB'],
    ['锤音','..........CDBACBDCBCABABBADACA'],
    ['融雪','..........DAABAAaDBABBACDBBAAC'],
    ['逐浪','..........BDBABAABCA3DCCDDBDDA'],
    ['启航','..........ADBBACDBDDCBDDBAD1CD']
  ].map(([name,board],i)=>({
    name,board,balls:[2,1,2,1,2],start:0,par:i?3:2,moves:i?4:3,
    goal:i<3?4:5,hammer:i>=3,pearls:i>=4?[2]:[],
    tip:i>=4?'今日挑战 · 粉珠值两点，收集 5 点':i===3?'今日挑战 · 试试用破冰锤开路':'今日挑战 · 收集 4 颗金球',
    clue:'看看下落后是否能再连成一组。'
  }));
  // 风暴杯独立计分，gold 为限步内通关路线可达的单步消除峰值。
  const cup=[
    ['星浪初鸣','..........ABDAB2DBCAEACDABCBCC',6,2,15,'交换左侧浮标和海星，发动三排浪潮','先交换左边的两件道具，再看底排。'],
    ['双星漩涡','..........CHGACBABBABACBACBCCD',4,2,11,'交换相邻海星，引爆两颗星周围两格','先让紫、绿海星合击，再看左下角。'],
    ['交叉航标','..........BCDCCD31DABBAACCABCA',6,2,13,'双浮标扫行穿列，先铺一步能打出更高分','先交换第五行最右两块，保留双浮标。'],
    ['逆流相遇','.....EABCBBbCAC4CDCACDCBCCBADB',8,3,13,'先消除两件道具之间的方块，让它们靠拢','先交换第四列中间偏下的两块。'],
    ['暗礁蓄势','ADDAACACC4DCBCADAAFDAACBCADbDG',8,3,16,'留住海星与浮标，给最后一击铺路','第二行最左两格连续交换两次，注意新落点。'],
    ['风暴之眼','AGBABBABA3BACBCCD2CDDbDCDADADB',8,4,14,'最短解未必夺金，留一步给合击','从第三行最右两块开始，试着把道具送到底部。']
  ].map(([name,board,goal,par,gold,tip,clue],index)=>({
    name,board,goal,par,gold,tip,clue,index,storm:true,turtle:true,hammer:false,
    moves:par+1,start:0,balls:[2,1,2,1,2],pearls:[1,3]
  }));
  const medals=s=>s.cup.filter(r=>r.gold).length;
  function record(s,l,peak,assisted){
    const r=s.cup[l.index],improved=peak>r.best,newGold=!r.gold&&!assisted&&peak>=l.gold;
    r.best=Math.max(r.best,peak);r.gold=r.gold||newGold;
    return {improved,newGold};
  }
  /** 用本地日历日期换算日序，夏令时不会改变连续天数。 */
  function day(date=new Date()){
    return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  }
  const index=d=>(d%7+7)%7;
  const stars=s=>s.best.filter(v=>v===3).length;
  const cleared=s=>s.best.filter(Boolean).length;
  const levels=typeof TideLevels==='undefined'?require('./tide-levels'):TideLevels;
  const pairs=levels.flatMap((l,i)=>l.targets?[i]:[]);
  const residents=s=>cleared(s)+pairs.filter(i=>s.best[i]).length;
  const capacity=s=>s.best.length+pairs.filter(i=>i<s.best.length).length;
  const lamps=s=>levels.reduce((n,l,i)=>n+Number(l.beacon!=null&&!!s.best[i]),0);
  const reefOpen=s=>s.best.length>=24&&s.best.slice(20,24).every(Boolean);
  const cost=n=>projects.slice(0,n).reduce((sum,p)=>sum+p[1],0);
  const balance=s=>cleared(s)+s.port.earned-cost(s.port.built)-s.port.shows;
  const streak=(s,now)=>s.port.last>=now-1?s.port.streak:0;
  const reward=n=>1+(n%7===0?3:n%7===3?1:0);
  /** 保留老版本关卡和三星记录。验证费用，防止异常数据导致负余额。 */
  function restore(s){
    const p=s.port||{};
    const nat=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000?v:0;
    s.cup=cup.map((l,i)=>{
      const r=s.cup?.[i],best=nat(r?.best)<=l.gold?nat(r?.best):0;
      return {best,gold:best===l.gold&&r?.gold===true};
    });
    const built=Math.min(projects.length,nat(p.built));
    const earned=nat(p.earned);
    s.port={built:0,earned,shows:0,last:Number.isSafeInteger(p.last)?p.last:-1,
      streak:nat(p.streak),todayStars:Math.min(3,nat(p.todayStars)),night:p.night!==false};
    if(cost(built)<=balance(s))s.port.built=built;
    if(s.port.built===projects.length)s.port.shows=Math.min(balance(s),nat(p.shows));
    return s;
  }
  /** 同一日只发一次，重复挑战保留当日最高星。 */
  function complete(s,d,score){
    const p=s.port;
    if(d<p.last)return 0;
    if(d===p.last){p.todayStars=Math.max(score,p.todayStars);return 0}
    p.streak=p.last===d-1?p.streak+1:1;
    p.last=d;p.todayStars=score;
    const bonus=reward(p.streak);p.earned+=bonus;
    return bonus;
  }
  function build(s){
    const p=s.port,price=projects[p.built]?.[1]??1;
    if(balance(s)<price)return false;
    if(p.built<projects.length)p.built++;
    else p.shows++;
    return true;
  }
  return {projects,ornaments,daily,cup,medals,record,day,index,stars,cleared,residents,capacity,lamps,reefOpen,balance,streak,reward,restore,complete,build};
})();
if(typeof module!=='undefined')module.exports=Port;

