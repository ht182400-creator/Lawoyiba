'use strict';
// 仅供审计和自动化测试按稳定 ID 读表，浏览器只保留当前加载的包。
const P=require('./pack-store'),T=require('./tide-rules'),catalog=require('./tide-catalog');
const tables=new Map();
for(const m of catalog){
  if(tables.has(P.key(m)))continue;
  const pack=P.inspect(require('./pack-'+m.packId),m,catalog,T);
  for(const {level,table,error} of pack.values()){
    if(error||!table)throw Error(error||'提示表缺失 '+level.id);
    tables.set(P.key(level),table);
  }
}
module.exports={get:l=>tables.get(P.key(l))};
