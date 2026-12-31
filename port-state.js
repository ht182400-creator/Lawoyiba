'use strict';
/** 港口的材料来源、建造支出和居民人数均可从进度重算。 */
const Port=(()=>{
  const projects=[['木栈桥',1],['暖炉小屋',4],['引航灯塔',6],['远航帆船',9]];
  const ornaments=[['彩旗',1],['鲸鱼风筝',5],['金色风向标',10],['极光夜景',20]];
  const {daily,cup}=typeof TideCatalog==='undefined'?require('./content.cjs'):{
    daily:TideCatalog.filter(l=>l.mode==='daily'),cup:TideCatalog.filter(l=>l.mode==='cup')
  };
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
  const harborLamp=l=>l.chapterId==='beacon'&&l.beacon!=null;
  const lamps=s=>levels.reduce((n,l,i)=>n+Number(harborLamp(l)&&!!s.best[i]),0);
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
  return {projects,ornaments,daily,cup,medals,record,day,index,stars,cleared,residents,capacity,harborLamp,lamps,reefOpen,balance,streak,reward,restore,complete,build};
})();
if(typeof module!=='undefined')module.exports=Port;

