// 从网页项目同步，修改后请运行 node wx-source/build.cjs
function hint(T,table,l,board,hammer,left,side){
    let best=null;
    for(const dir of T.routes(l,board,side)){
      const line=table[dir+':'+Number(hammer)+board];
      if(line&&line[0]<=left&&(!best||line[0]<best.steps)){
        best={side:dir,steps:line[0],action:line.slice(1)};
      }
    }
    return best;
  }

module.exports=hint;
