'use strict';
const createGame=require('../../core/game');
Page({
  data:{error:''},
  onLoad(params){this.params=params;this.visible=true},
  onReady(){this.attach()},
  onResize(){if(this.node)this.attach()},
  onShow(){this.visible=true;if(this.game){this.game.resume();this.loop()}},
  onHide(){this.visible=false;this.stop();if(this.game)this.game.pause()},
  onUnload(){
    this.closed=true;this.stop();this.game=null;
    if(this.sound&&this.sound.close)this.sound.close();
  },
  stop(){
    if(this.node&&this.frame!=null)this.node.cancelAnimationFrame(this.frame);
    this.frame=null;
  },
  retry(){this.setData({error:''});this.attach()},
  attach(){
    const ticket=this.ticket=(this.ticket||0)+1;
    this.stop();
    wx.createSelectorQuery().in(this).select('#bay').fields({node:true,size:true,rect:true}).exec(list=>{
      if(this.closed||ticket!==this.ticket)return;
      const rect=list[0];
      if(!rect||!rect.node||!rect.width||!rect.height){
        this.setData({error:'画布未就绪，请使用新版微信或切换到稳定版基础库。'});return;
      }
      try{
        const info=wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync();
        const canvas=this.node=rect.node;
        const ratio=Math.min(info.pixelRatio||2,2.5);
        canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);
        const g=canvas.getContext('2d');
        const scale=Math.min(rect.width/420,rect.height/750);
        const left=(rect.width-420*scale)/2,top=(rect.height-750*scale)/2;
        this.geom={scale,left,top,x:rect.left||0,y:rect.top||0};
        g.scale(ratio,ratio);g.translate(left,top);g.scale(scale,scale);
        g.beginPath();g.rect(0,0,420,750);g.clip();
        if(this.game)this.game.resize(g);
        else this.game=createGame(g,{
          read:()=>wx.getStorageSync('icebay.wx.v1'),
          write:data=>wx.setStorageSync('icebay.wx.v1',data),
          warn:()=>wx.showToast({title:'本机存档暂不可用',icon:'none'}),
          tone:(...args)=>this.tone(...args)
        },this.params);
        this.loop();
      }catch(e){this.fail(e)}
    });
  },
  fail(e){this.stop();console.error('舞台初始化或绘制失败',e);this.setData({error:'画面暂时无法显示，请检查基础库并重新载入。'})},
  loop(){
    if(!this.visible||this.closed||!this.game||this.frame!=null)return;
    const render=()=>{
      this.frame=null;
      if(!this.visible||this.closed)return;
      try{
        const t=Date.now();
        if(!this.last||t-this.last>=30){this.game.draw(t);this.last=t}
        this.frame=this.node.requestAnimationFrame(render);
      }catch(e){this.fail(e)}
    };
    render();
  },
  tone(hz,end,duration=.13){
    if(!this.sound||!this.sound.createOscillator)return;
    try{
      const a=this.sound,o=a.createOscillator(),p=a.createGain(),t=a.currentTime;
      o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
      p.gain.setValueAtTime(.055,t);p.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(p);p.connect(a.destination);o.start(t);o.stop(t+duration);
    }catch(e){this.noSound=true;this.sound=null;console.warn('音效不可用',e)}
  },
  touch(e,kind){
    if(!this.game||!this.visible||this.data.error)return;
    if(e.touches.length>1){this.cancel();return}
    const items=kind==='end'?e.changedTouches:e.touches;
    const touch=items&&items[0];
    if(!touch){this.cancel();return}
    const m=this.geom;
    const x=typeof touch.x==='number'?touch.x:touch.clientX-m.x;
    const y=typeof touch.y==='number'?touch.y:touch.clientY-m.y;
    this.game.touch(kind,(x-m.left)/m.scale,(y-m.top)/m.scale,touch.identifier);
  },
  start(e){
    if(!this.sound&&!this.noSound&&wx.createWebAudioContext){
      try{this.sound=wx.createWebAudioContext()}catch(err){this.noSound=true;console.warn('无法初始化音效',err)}
    }
    this.touch(e,'start');
  },
  move(e){this.touch(e,'move')},
  end(e){this.touch(e,'end')},
  cancel(){if(this.game)this.game.cancel()}
});
