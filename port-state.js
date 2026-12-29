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
  /** 用本地日历日期换算日序，夏令时不会改变连续天数。 */
  function day(date=new Date()){
    return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  }
  const index=d=>(d%7+7)%7;
  const stars=s=>s.best.filter(v=>v===3).length;
  const cleared=s=>s.best.filter(Boolean).length;
  const residents=s=>cleared(s)+s.best.slice(16,20).filter(Boolean).length;
  const capacity=s=>s.best.length+4;
  const reefOpen=s=>s.best.length>=24&&s.best.slice(20,24).every(Boolean);
  const cost=n=>projects.slice(0,n).reduce((sum,p)=>sum+p[1],0);
  const balance=s=>cleared(s)+s.port.earned-cost(s.port.built)-s.port.shows;
  const streak=(s,now)=>s.port.last>=now-1?s.port.streak:0;
  const reward=n=>1+(n%7===0?3:n%7===3?1:0);
  /** 保留老版本关卡和三星记录。验证费用，防止异常数据导致负余额。 */
  function restore(s){
    const p=s.port||{};
    const nat=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000?v:0;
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
  return {projects,ornaments,daily,day,index,stars,cleared,residents,capacity,reefOpen,balance,streak,reward,restore,complete,build};
})();
if(typeof module!=='undefined')module.exports=Port;

