'use strict';
// 微信画布没有统一的 Path2D 字符串接口，直接提交原画的曲线和直线。
const cache=new Map();
function trace(g,d){
  let tokens=cache.get(d);
  if(!tokens){
    tokens=d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi).map(n=>isNaN(+n)?n:+n);
    if(cache.size<512)cache.set(d,tokens);
  }
  let i=0,op,x=0,y=0,sx=0,sy=0,qx=0,qy=0,reflect=false;
  const n=()=>tokens[i++];
  g.beginPath();
  while(i<tokens.length){
    if(typeof tokens[i]==='string')op=n();
    const k=op.toUpperCase(),dx=op===k?0:x,dy=op===k?0:y;
    if(k==='Z'){g.closePath();x=sx;y=sy;op=''}
    else if(k==='M'){sx=x=n()+dx;sy=y=n()+dy;g.moveTo(x,y);op=op==='M'?'L':'l'}
    else if(k==='L'){x=n()+dx;y=n()+dy;g.lineTo(x,y)}
    else if(k==='H'){x=n()+dx;g.lineTo(x,y)}
    else if(k==='V'){y=n()+dy;g.lineTo(x,y)}
    else if(k==='C'){
      const a=n()+dx,b=n()+dy,c=n()+dx,e=n()+dy;
      x=n()+dx;y=n()+dy;g.bezierCurveTo(a,b,c,e,x,y);
    }else if(k==='T'||k==='Q'){
      qx=k==='Q'?n()+dx:reflect?2*x-qx:x;
      qy=k==='Q'?n()+dy:reflect?2*y-qy:y;
      x=n()+dx;y=n()+dy;g.quadraticCurveTo(qx,qy,x,y);
    }else if(k==='A'){
      // 当前仅有重玩和提示图标使用圆弧。
      const r=n(),ry=n(),rot=n(),large=n(),cw=n(),a=n()+dx,b=n()+dy;
      if(r!==ry||rot)throw Error('仅支持圆弧');
      const u=(x-a)/2,v=(y-b)/2,s=u*u+v*v;
      const f=(large===cw?-1:1)*Math.sqrt(Math.max(0,r*r/s-1));
      const cx=(x+a)/2+v*f,cy=(y+b)/2-u*f;
      g.arc(cx,cy,Math.max(r,Math.sqrt(s)),Math.atan2(y-cy,x-cx),Math.atan2(b-cy,a-cx),!cw);
      x=a;y=b;
    }else throw Error('未知画笔 '+op);
    reflect=k==='T'||k==='Q';
  }
}
function round(g,x,y,w,h,r){
  r=Math.max(0,Math.min(r,w/2,h/2));
  if(!r){g.rect(x,y,w,h);return}
  g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);
  g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);
  g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath();
}
module.exports={trace,round};
