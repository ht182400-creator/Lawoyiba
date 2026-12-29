const levels = [
  {name:'浮冰初遇',balls:[2,2,2,2,2],goal:10,moves:3,rows:['BAACC','B.A.C','BAA.C','B.A.C','B.ACC'],tip:'点亮起的蓝扣，放下第一串金球'},
  {name:'暗礁湾',balls:[3,3,2,1,1],goal:8,moves:3,rows:['CCAAA','CC.AA','BBBAA','.B.CB','.B.BC'],tip:'只有 3 步，优先打通金球多的列'},
  {name:'闪电海峡',balls:[2,3,2,3,2],goal:10,moves:4,rows:['BBCCC','BBACC','BAXAB','BBACC','BBCCC'],tip:'闪电会横扫一行，留意它会切断哪一组'}
];
function removeGroup(board,i){
  if(!board[i]||board[i]==='.')return [];
  if(board[i]==='X')return Array.from({length:5},(_,j)=>5*Math.floor(i/5)+j).filter(k=>board[k]!=='.');
  const group=new Set([i]);
  for(const k of group){
    for(const n of [k-5,k+5,k%5?k-1:-1,k%5<4?k+1:-1]){
      if(board[n]===board[i])group.add(n);
    }
  }
  return [...group];
}
function topRow(board,c){
  for(let r=0;r<5;r++)if(board[r*5+c]!=='.')return r;
  return 5;
}
function score(level,board){
  return level.balls.reduce((sum,num,c)=>sum+(topRow(board,c)===5?num:0),0);
}
function play(board,i){
  const a=board.split('');
  for(const j of removeGroup(board,i))a[j]='.';
  return a.join('');
}
function solve(level,board,moves){
  const cache=new Map();
  function search(b,left){
    const s=score(level,b);
    if(!left||s>=level.goal)return {points:s,steps:[]};
    const key=b+left;
    if(cache.has(key))return cache.get(key);
    let best={points:s,steps:[]},seen=new Set();
    for(let i=0;i<b.length;i++){
      if(b[i]==='.'||seen.has(i))continue;
      removeGroup(b,i).forEach(k=>seen.add(k));
      const next=play(b,i),tail=search(next,left-1),steps=[i,...tail.steps];
      if(tail.points>best.points||tail.points===best.points&&steps.length<best.steps.length)
        best={points:tail.points,steps};
    }
    cache.set(key,best);return best;
  }
  return search(board,moves);
}
if(typeof module!=='undefined')module.exports={levels,removeGroup,topRow,score,play,solve};
