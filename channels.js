'use strict';
/** 平台适配边界。当前版本没有外部提供方。社交数据由平台绘制，禁止返回好友名单。 */
const Channels=(()=>{
  const off=()=>({status:'unavailable'});
  function create({social,commerce}={}){
    async function call(fn,allowed){
      try{
        const result=await fn();
        return allowed.includes(result?.status)?{status:result.status}:off();
      }catch{return off()}
    }
    return {
      async showBoard(scope,consent=false){
        if(!['friends','group'].includes(scope)||!social)return off();
        if(consent!==true)return {status:'denied'};
        return call(()=>social.showBoard({scope,board:'free-main-v1'}),['shown','denied','unavailable']);
      },
      async publishScore(summary,consent=false){
        if(!social)return off();
        if(consent!==true)return {status:'denied'};
        const {stars,cleared,levelCount}=summary;
        if(![stars,cleared,levelCount].every(Number.isSafeInteger)||levelCount<1||
          cleared<0||cleared>levelCount||stars<cleared||stars>3*cleared)return {status:'invalid'};
        return call(()=>social.publishScore({board:'free-main-v1',stars,cleared,levelCount}),['published','denied']);
      },
      async access(pack){
        if(pack?.kind==='free')return {status:'granted'};
        if(!commerce||pack?.kind!=='expansion'||!pack.productId)return off();
        return call(()=>commerce.entitlement(pack.productId),['granted','locked','pending','revoked']);
      },
      async checkout(pack,confirmed=false){
        if(!commerce||pack?.kind!=='expansion'||!pack.productId)return off();
        if(confirmed!==true)return {status:'cancelled'};
        const state=await this.access(pack);
        if(state.status!=='locked')return state;
        // 客户端支付成功也不发放关卡。订单未明时只允许查单。
        return call(()=>commerce.begin(pack.productId),['pending','cancelled','failed']);
      }
    };
  }
  return {create};
})();
if(typeof module!=='undefined')module.exports=Channels;
