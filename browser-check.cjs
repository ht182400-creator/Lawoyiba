'use strict';
/** 在独立浏览器上下文内执行，不读取或覆盖用户存档。需要 Playwright。 */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{join}=require('node:path');
const T=require('./tide-rules'),levels=require('./tide-levels'),tables=require('./tide-hints'),S=require('./tide-state');
const log=s=>process.stdout.write(new Date().toISOString()+' '+s+'\n');
(async()=>{
  const server=(await import('./local-server.mjs')).makeServer(true);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port+'/';
  const b=await chromium.launch();
  try{
    const page=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.setDefaultTimeout(12000);
    const cdp=await page.context().newCDPSession(page);
    const ready=()=>page.locator('main[aria-busy="false"]').waitFor();
    const btn=async name=>{await page.getByRole('button',{name,exact:typeof name==='string'}).tap();await ready()};
    const cell=i=>page.locator('.cell').nth(i);
    const status=async()=>{await ready();return page.locator('#status').textContent()};
    const stop=()=>page.waitForFunction(()=>document.querySelector('dialog').open||!document.querySelector('[aria-label="提示"]').disabled);
    const go=async n=>{await page.goto(origin+'tide.html#'+n);await page.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name),levels[n-1].name)};
    const snap=async name=>{if(process.argv.includes('--screens')){await page.waitForTimeout(180);await page.screenshot({path:name+'.png'})}};
    const touch=async(i,j,cancel=false)=>{
      const pts=await Promise.all([i,j].map(async i=>{const box=await cell(i).boundingBox();return {x:box.x+box.width/2,y:box.y+box.height/2}}));
      for(const [type,touchPoints] of [['touchStart',[pts[0]]],['touchMove',[pts[1]]],[cancel?'touchCancel':'touchEnd',[]]])await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    };
    async function play(a,swipe=false){
      if(a.length===1){await btn('破冰锤');await cell(a[0]).tap()}
      else if(swipe)await touch(...a);
      else for(const i of a)await cell(i).tap();
      await stop();
    }
    // 在空格按住并跨帧移动。只有瞬间按下和松开时，旧版可能来不及绘制错误的预览。
    async function emptyDragCheck(){
      const point=async i=>{
        const {x,y,width,height}=await cell(i).boundingBox();
        return {x:x+width/2,y:y+height/2};
      };
      const frames=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
      const fromEmpty=async(i,j,mouse,cancel=false)=>{
        assert.ok(await cell(i).isDisabled());assert.ok(await cell(j).isEnabled());
        const before=await status(),a=await point(i),d=await point(j);
        const send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
        if(mouse){
          await page.mouse.move(a.x,a.y);await page.mouse.down();
          await page.mouse.move(d.x,d.y,{steps:3});await frames();await page.mouse.up();
        }else{
          await send('touchStart',[a]);await send('touchMove',[d]);await frames();
          await send(cancel?'touchCancel':'touchEnd',[]);
        }
        await frames();assert.deepEqual(errors,[]);assert.equal(await status(),before);
      };
      await go(6);
      await play([12]);await play([12,17]);
      assert.match(await status(),/潮声洞，剩余2步，入篮1/);
      await fromEmpty(17,18,true);await fromEmpty(17,16,false);
      await fromEmpty(17,18,false,true);
      await snap('empty-drag-fixed');
      await play([23,28],true);
      if(await page.locator('dialog').isVisible())await btn('撤回上一步');else await btn('撤回');
      assert.match(await status(),/剩余2步，入篮1/);
      await btn('撤回');await btn('撤回');
      assert.match(await status(),/剩余4步，入篮0/);
      await play([22]);await play([24,29],true);await play([15,16]);
      assert.equal(await page.locator('.award-stars .earned').count(),3);
      await go(1);await cell(17).tap();
      await fromEmpty(12,17,true);await cell(18).tap();await stop();
      assert.match(await status(),/剩余2步/);
      await go(17);await fromEmpty(12,17,false);
      await play([20,21],true);assert.match(await status(),/海豹2.2/);
      assert.deepEqual(errors,[]);
      log('PASS INPUT-01 empty mouse and touch drag, cancel, undo, level 6 three stars, selection and dual baskets');
    }
    // 从胜利结算写入到弹窗真正打开计时，避免把消除和落球的时间计入停留。
    async function winPauseCheck(root){
      const lab=require('./board-lab');
      const panel=page.locator('dialog');
      const swap=async a=>{for(const i of a)await cell(i).press('Enter')};
      const waitWin=()=>page.waitForFunction(()=>document.querySelector('dialog.won:not([open])'));
      const observe=()=>page.evaluate(()=>{
        const d=document.querySelector('dialog');
        window.winClock={};
        new MutationObserver(()=>{
          if(d.classList.contains('won'))window.winClock.start??=performance.now();
          if(d.open)window.winClock.end??=performance.now();
        }).observe(d,{attributes:true,attributeFilter:['class','open']});
      });
      if(root.startsWith('file:'))await page.context().setOffline(true);
      for(const reducedMotion of ['no-preference','reduce']){
        const main=reducedMotion==='reduce';
        await page.emulateMedia({reducedMotion});
        await page.goto(root+(main?'tide.html#1':'board-lab.html#peak'));
        if(main)await ready();
        const path=main?T.solve(levels[0],levels[0].board,false,levels[0].moves):lab.peak.route;
        await play(path[0]);
        await observe();
        await touch(...path[1]);
        await waitWin();
        assert.equal(await page.locator('.cell:enabled').count(),0);
        assert.ok(await page.getByRole('button',{name:'提示'}).isDisabled());
        if(main){
          const record=await page.evaluate(()=>localStorage.getItem('seal.tide.v2'));
          assert.equal(S.decode(record,levels).best[0],3);
        }
        await page.touchscreen.tap(196,542);
        await snap(main?'logs/win6-main':'logs/win6-lab');
        await panel.waitFor({state:'visible'});
        const delay=await page.evaluate(()=>window.winClock.end-window.winClock.start);
        assert.ok(delay>=1490,'结算过早 '+delay);
        assert.equal(await panel.locator('.earned').count(),3);
        const blocked=await panel.locator('button').first().evaluate(el=>
          !el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true})));
        assert.ok(blocked);
        await page.waitForTimeout(450);
        assert.ok(await panel.isVisible());
        assert.ok((await page.locator('#status').textContent()).startsWith(main?levels[0].name:lab.peak.name));
        await panel.locator('button').first().tap();
        await page.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name),main?levels[1].name:lab.steps.name);
        log('PASS FX-05 '+reducedMotion+' hold '+Math.round(delay)+' ms, explicit next');
      }
      await page.goto(root+'board-lab.html#relay');
      await play(lab.relay.first);await swap(lab.relay.route[1]);await waitWin();
      await page.goto(root+'board-lab.html#steps');
      await page.waitForTimeout(1800);
      assert.ok(!(await panel.isVisible()));
      assert.ok((await page.locator('#status').textContent()).startsWith(lab.steps.name));
      assert.deepEqual(errors,[]);log('PASS FX-05 relay navigation cancels pending result');
    }
    if(process.argv.includes('--win-only')||process.argv.includes('--win-file')){
      const arg=process.argv.indexOf('--win-file');
      await winPauseCheck(arg<0?origin:new URL('.',pathToFileURL(join(process.argv[arg+1],'tide.html'))).href);
      return;
    }
    if(process.argv.includes('--input-only')){await emptyDragCheck();return}
    // 独立进行无鼠标通关，逐关轮换屏幕，检查结算按钮实际可达。
    if(process.argv.includes('--keyboard-only')){
      const key=async name=>{await page.getByRole('button',{name,exact:typeof name==='string'}).press('Enter');await ready()};
      const wait=stop;
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.goto(origin+'tide.html#home');
      await key(/开始救援/);
      for (const [i,l] of levels.entries()){
       const [width,height]=[[390,844],[320,568],[844,390],[568,320],[980,882],[768,1024]][i%6];
       await page.setViewportSize({width,height});
       let board=l.board,h=l.hammer,side=l.start;
       assert.ok((await page.locator('#status').innerText()).startsWith(l.name),l.name);
       for(let j=0;j<l.par;j++){
         const p=S.hint(T,tables.get(l),l,board,h,l.moves-j,side);
         if(!l.reserve&&side!==p.side){await key(/点击切换/);side=p.side}
         if(p.action.length===1)await key('破冰锤');
         for(const a of p.action)await cell(a).press('Enter');
         await wait();
         ({board,hammer:h}=T.move(board,p.action,h));
         if(l.reserve&&!T.height(board,2)&&side!==p.side){
           if(side>=0)await key('改派金球');
           await key([/全给海豹/,/全给企鹅/,/各送一颗/][p.side]);await wait();side=p.side;
         }
       }
       const ok=await page.locator('dialog').evaluate(d=>{
         const rect=d.getBoundingClientRect();
         return d.open&&d.querySelectorAll('.earned').length===3&&rect.top>=0&&rect.bottom<=innerHeight+1&&d.scrollHeight<=d.clientHeight+1&&[...d.querySelectorAll('button')].every(b=>{
           const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
         });
       });
       assert.ok(ok,l.name+' '+width+' '+await page.locator('dialog').innerText());
       log('PASS keyboard '+(i+1)+' '+l.name);
       if(i===levels.length-1){await snap('voyage-win');break}
       await page.locator('dialog button').first().press('Enter');await ready();
      }
      await key('回港建设');await key('返回首页');await key('任务中心');
      await key(/领取建材 \+3/);await key(/领取建材 \+1/);await key('返回首页');
      await page.reload();await key('伙伴图鉴');await key(/远岬海峡/);await key('返回首页');
      await page.setViewportSize({width:390,height:844});await page.reload();await page.waitForTimeout(300);
      assert.match(await page.locator('#deck').innerText(),/204 \/ 204/);assert.match(await page.locator('#deck').innerText(),/建材 72/);
      await key('伙伴图鉴');await snap('voyage-complete');assert.match(await page.locator('dialog').innerText(),/10 . 10 枚章徽/);
      assert.equal(await page.locator('.worn').count(),1);
      assert.deepEqual(errors,[]);log('PASS keyboard 204 stars, 72 materials, 10 badges and reload');
      return;
    }
    const portCheck=async()=>{
      const P=require('./port-state');
      const data=()=>page.evaluate(()=>localStorage.getItem('seal.tide.v2')).then(raw=>S.decode(raw,levels));
      const finish=async l=>{for(const a of T.solve(l,l.board,l.hammer,l.moves))await play(a)};
      await go(1);await page.evaluate(()=>localStorage.clear());await page.reload();
      await btn('我的救援港');await snap('port-empty');await btn('继续救援');
      await finish(levels[0]);await snap('port-loot');await btn('回港建设');
      assert.equal(P.balance(await data()),1);await btn('建造木栈桥');
      await page.waitForTimeout(1200);await btn('和海豹1互动');await snap('port-first');
      assert.equal((await data()).port.built,1);await btn('继续救援');assert.match(await status(),/回声礁/);
      await play([21,26]);await btn('我的救援港');await btn(/每日挑战/);
      const title=await status(),l=P.daily.find(v=>title.startsWith(v.name));
      assert.ok(l);await finish(l);await btn('再次挑战');await finish(l);
      assert.equal((await data()).port.earned,1);
      await btn('返回救援港');await btn('继续救援');assert.match(await status(),/回声礁.*剩余2步/);
      await play([23,24]);await btn('回港建设');assert.equal(P.balance(await data()),2);
      await page.evaluate(()=>{localStorage.clear();localStorage.setItem('seal.tide.v1',JSON.stringify({best:Array(20).fill(3),current:19,silent:true}))});
      await page.reload();await btn('我的救援港');
      for(const [title] of P.projects){
        await btn('建造'+title);await page.waitForTimeout(1350);
      }
      await btn('和企鹅4互动');await page.waitForTimeout(1900);await snap('port-full');
      assert.equal(P.balance(await data()),0);await btn('查看居民');await snap('port-roster');await btn('返回港口');
      await btn('三星装饰');assert.equal((await data()).port.night,false);
      await page.setViewportSize({width:320,height:568});await page.reload();await btn('我的救援港');
      assert.equal((await data()).port.built,4);await snap('port-small');
      await btn(/每日挑战/);await finish(l);await btn('返回救援港');await btn('燃放庆典烟花');await snap('port-party');
      assert.equal((await data()).port.shows,1);
      assert.deepEqual(errors,[]);log('PASS port build, pets, daily repeat, resume, legacy, full harbor, day/night and fireworks');
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(()=>localStorage.clear());
      await page.reload();
    };
    async function reefCheck(){
      const P=require('./port-state');
      const data=()=>page.evaluate(()=>localStorage.getItem('seal.tide.v2')).then(raw=>S.decode(raw,levels));
      await go(1);
      await page.evaluate(()=>{localStorage.clear();localStorage.setItem('seal.tide.v1',JSON.stringify({
        best:Array(20).fill(3),current:19,port:{earned:5,built:4,shows:2,night:false}
      }))});
      await page.reload();assert.match(await status(),/海星浅滩/);
      assert.equal(P.balance(await data()),3);
      await btn('选择关卡');
      for(const [title,count] of [['冰湾救援',8],['极光航线',8],['双舟港',4],['珊瑚海',4]]){
        await btn(new RegExp(title));
        assert.equal(await page.locator('nav button').count(),count);
      }
      await btn(/23 · 双星回流/);assert.equal(await page.getByRole('button',{name:'破冰锤'}).count(),0);
      await btn('玩法');await page.locator('dialog').getByText('选择关卡',{exact:true}).tap();await btn(/24 · 星潮终章/);
      for(const a of [[8,13],[21,26],[21,26]])await play(a);
      assert.match(await status(),/配重已满.*1 颗海星/);
      assert.equal(await page.locator('dialog').isVisible(),false);
      await btn('我的救援港');await btn(/每日挑战/);await btn('挑战说明');await btn('返回救援港');await btn('继续救援');
      assert.match(await status(),/配重已满/);
      await btn('撤回');assert.match(await status(),/海星剩余3颗/);
      await play([21,26]);await play([14]);
      assert.match(await page.locator('dialog h2').innerText(),/海龟/);
      await btn('回港建设');await btn('和海龟4互动');assert.match(await status(),/第 24 关/);
      await btn('查看居民');await btn(/24 海龟/);assert.match(await status(),/星潮终章/);
      const s=await data();assert.equal(P.balance(s),4);assert.equal(P.residents(s),25);
      assert.equal(s.port.night,false);assert.equal(s.port.shows,2);
      await page.evaluate(()=>localStorage.clear());await page.reload();
      assert.deepEqual(errors,[]);log('PASS reef map, 20 save, no hammer, stars, undo, daily return, turtle and roster');
    }
    async function tileCheck(){
      const tip=page.getByRole('tooltip');
      const shown=async re=>{
        await tip.waitFor({state:'visible',timeout:2500});
        assert.match(await tip.innerText(),re);
      };
      const hidden=async()=>assert.equal(await tip.count(),0);
      // 逐浪的第二列清空后，绿色浮标从第 5 行落到第 6 行。
      const P=require('./port-state');
      const noon=new Date(2026,11,22,12);
      assert.equal(P.daily[P.index(P.day(noon))].name,'逐浪');
      await page.clock.setFixedTime(noon);
      await go(1);await btn('我的救援港');await btn(/每日挑战/);
      await play([21,26]);assert.match(await status(),/逐浪.*剩余3步.*入篮1/);
      assert.equal(await cell(25).getAttribute('aria-label'),'6行1列 浮标绿色方框');
      await page.setViewportSize({width:982,height:882});
      const before=await status();
      await cell(25).hover();await shown(/浮标.*横扫/);await snap('tile-mouse');
      assert.equal(await status(),before);
      await cell(24).hover();await hidden();
      await page.mouse.move(0,0);
      await cell(24).focus();await page.keyboard.press('Tab');await shown(/浮标/);
      await page.keyboard.press('Escape');await hidden();
      await page.setViewportSize({width:320,height:568});
      await cell(25).tap();await shown(/浮标/);await snap('tile-touch');
      const rect=await tip.boundingBox(),neighbor=await cell(20).boundingBox();
      assert.ok(rect.x>=0&&rect.x+rect.width<=320&&rect.y+rect.height<neighbor.y);
      assert.match(await tip.innerText(),/绿色浮标/);
      assert.ok(rect.y+rect.height<(await cell(0).boundingBox()).y);
      await cell(25).tap();await hidden();assert.match(await status(),/剩余3步/);
      await btn('撤回');await cell(20).tap();await shown(/浮标/);
      await btn('挑战说明');await hidden();await btn('返回救援港');await hidden();
      await go(9);await cell(16).tap();await shown(/薄冰.*先破冰/);await snap('tile-ice');
      await go(20);await cell(11).tap();await shown(/浮标/);await snap('tile-dual');
      await cell(18).tap();await shown(/薄冰/);
      await go(23);await cell(18).tap();await shown(/海星.*3×3/);await snap('tile-star');
      assert.doesNotMatch(await tip.innerText(),/锤/);
      await go(21);await cell(17).tap();await shown(/海星/);
      await cell(22).tap();await hidden();await stop();
      assert.match(await status(),/剩余2步.*入篮4/);
      await btn('撤回');await cell(17).tap();await shown(/海星/);
      await touch(17,22);await hidden();await stop();
      await play([25]);assert.match(await page.locator('dialog b').innerText(),/★★★/);
      await go(15);await btn('破冰锤');await cell(26).tap();await stop();await hidden();
      assert.match(await status(),/剩余3步/);
      assert.equal(await page.getByRole('button',{name:'破冰锤已用'}).count(),1);
      assert.deepEqual(errors,[]);log('PASS tile descriptions: daily buoy, mouse, keyboard, taps, drag, hammer, stars and 320px');
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(()=>localStorage.clear());await page.reload();
    }
    // showModal 的定位参照是视口。检查边界以竖屏游戏区为准，不能只看窗口。
    async function chartCheck(){
      const sizes=[[980,882],[320,568],[390,844],[844,390],[568,320],[768,1024],[1024,768],[1366,768],[1920,1080],[539,900],[540,900]];
      await go(16);await btn('选择关卡');
      const check=async(count,where)=>{
        const issues=await page.locator('dialog').evaluate((d,n)=>{
          const errors=[],stage=document.querySelector('main').getBoundingClientRect();
          const rect=d.getBoundingClientRect(),levels=[...d.querySelectorAll('nav button')];
          const outside=(a,b)=>a.left<b.left-1||a.top<b.top-1||a.right>b.right+1||a.bottom>b.bottom+1;
          if(outside(rect,stage))errors.push('dialog outside game');
          if(levels.length!==n)errors.push('wrong level count');
          for(const e of [d,...d.querySelectorAll('nav,button,a')]){
            const r=e.getBoundingClientRect();
            if(!r.width||!r.height||outside(r,rect)||e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)
              errors.push(e.tagName+' '+e.textContent.slice(0,16)+' overflow');
            if(e.matches('button,a')&&!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
              errors.push(e.textContent+' not reachable');
          }
          return errors;
        },count);
        assert.deepEqual(issues,[],where);
      };
      for(const [index,title] of ['冰湾救援','极光航线','双舟港','珊瑚海','回声湾','引潮群岛','浮桥湾','星沙群岛','远航灯港','远岬海峡'].entries()){
        await btn(new RegExp(title));
        for(const [width,height] of sizes){
          await page.setViewportSize({width,height});
          await check(index===2||index===3||index===8?4:8,title+' '+width+'x'+height);
        }
      }
      // 模拟带刘海和底部手势区的手机，检查弹窗打开时的旋转。
      const safe=await page.addStyleTag({content:':root{--top:47px;--bottom:34px}'});
      await page.setViewportSize({width:390,height:844});await check(8,'portrait safe area');
      await safe.evaluate(e=>e.textContent=':root{--left:47px;--bottom:21px}');
      await page.setViewportSize({width:844,height:390});await check(8,'landscape safe area');
      await safe.evaluate(e=>e.remove());
      await page.setViewportSize({width:980,height:882});
      await btn('玩法说明');await btn('继续救援');assert.match(await status(),/长夜灯塔/);
      await btn('选择关卡');assert.equal(await page.locator('dialog nav').getAttribute('aria-label'),'远岬海峡');
      await btn(/珊瑚海/);await btn(/24 · 星潮终章/);
      assert.match(await status(),/星潮终章/);
      await btn('选择关卡');await btn('返回本关');assert.match(await status(),/星潮终章/);
      await page.setViewportSize({width:390,height:844});
      assert.deepEqual(errors,[]);log('PASS chart 10 chapters x '+sizes.length+' sizes, safe areas, help, last level, return');
    }
    async function worldChartCheck(){
      const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      p.on('pageerror',e=>errors.push(String(e)));
      const url=origin+'tide.html',requests=[];
      p.on('request',r=>{if(/\/pack-main-/.test(r.url()))requests.push(r.url())});
      const dialog=p.locator('dialog'),nav=dialog.locator('nav');
      const button=name=>dialog.getByRole('button',{name,exact:typeof name==='string'});
      const open=()=>p.getByRole('button',{name:'航海图',exact:true}).tap();
      const field=dialog.getByRole('textbox',{name:'关号'});
      async function locate(value){
        await field.fill(value);await field.press('Enter');
      }
      const saved=()=>p.evaluate(()=>localStorage.getItem('seal.tide.v2'));
      await p.goto(url+'#home');await open();await button('航区总览').tap();
      await button(/引潮海域/).tap();await button(/引潮群岛/).tap();
      assert.equal(await nav.getAttribute('aria-label'),'引潮群岛');
      await button('返回首页').tap();await open();
      assert.equal(await nav.getAttribute('aria-label'),'引潮群岛');
      await button('航区总览').tap();
      await locate('69');assert.equal(await dialog.getByRole('status').textContent(),'第 69 关尚未开放');
      await locate('0049');
      assert.equal(await nav.getAttribute('aria-label'),'星沙群岛');
      assert.equal(await p.locator(':focus').getAttribute('data-link'),'49');
      await button('航区总览').tap();await p.keyboard.press('Escape');
      assert.equal(await nav.getAttribute('aria-label'),'星沙群岛');
      await button('航区总览').tap();await button('当前第 1 关').click();
      assert.equal(await p.locator(':focus').getAttribute('data-link'),'1');
      assert.equal(await saved(),null);assert.deepEqual(requests,[]);
      await button('航区总览').tap();await locate('49');
      await nav.locator('[data-link="49"]').press('Enter');
      await p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name),levels[48].name);
      assert.equal(JSON.parse(await saved()).currentId,'bay-0049');
      await p.getByRole('button',{name:'选择关卡',exact:true}).tap();
      assert.equal(await nav.getAttribute('aria-label'),'星沙群岛');
      assert.equal(requests.length,1);

      // 只在测试浏览器扩充轻目录；样本用于导航和排版，不加载模拟棋盘。
      const sample=Array.from({length:2000-levels.length},(_,i)=>{
        const link=i+levels.length+1,chapter=Math.floor(i/20)+11;
        return {id:'bay-'+String(link).padStart(4,'0'),link,chapterId:'sample-'+chapter,chapter:'远海航站 '+chapter,
          mode:'main',name:'四位关号航线',tier:'普通',baskets:1,par:3,packId:'main-sample'};
      });
      await p.route('**/tide.js',async route=>{
        const response=await route.fetch(),source=await response.text();
        const marker='const TideLevels=TideCatalog.filter';
        assert.ok(source.includes(marker));
        await route.fulfill({response,body:source.replace(marker,'TideCatalog.push(...'+JSON.stringify(sample)+');\n'+marker)});
      });
      await p.goto(url+'?sample#home');await open();await button('航区总览').tap();
      await button(/外海航线/).tap();
      assert.equal(await dialog.locator('.world-stations button').count(),8);
      await button('下一组').tap();
      assert.match(await dialog.locator('.world-stations').innerText(),/远海航站 18/);
      for(const [link,count] of [['1000',8],['1001',8],['2000',4]]){
        await locate(link);assert.equal(await p.locator(':focus').getAttribute('data-link'),link);
        assert.equal(await nav.getByRole('button').count(),count);
        assert.equal(await dialog.locator('.chapters button').count(),6);
        for(const [width,height] of [[320,568],[568,320],[980,882]]){
          await p.setViewportSize({width,height});
          const clipped=await dialog.evaluate(d=>[d,...d.querySelectorAll('.chapters button,nav button')]
            .filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.slice(0,24)));
          assert.deepEqual(clipped,[],link+' '+width+'x'+height);
        }
        await button('航区总览').tap();
      }
      assert.equal(JSON.parse(await saved()).currentId,'bay-0049');
      assert.equal(requests.length,1);
      await p.close();assert.deepEqual(errors,[]);
      log('PASS MAP-02 world regions, touch/keyboard/mouse, station memory, 2000 entries and four-digit layout');
    }
    async function stormCheck(){
      const P=require('./port-state');
      const data=()=>page.evaluate(()=>localStorage.getItem('seal.tide.v2')).then(raw=>S.decode(raw,levels));
      await go(2);
      await page.evaluate(()=>localStorage.clear());await page.reload();await go(2);
      await play([21,26]);await btn('选择关卡');await btn(/风暴杯/);
      await snap('storm-list');await btn(/星浪初鸣/);await snap('storm-first');
      await btn('玩法');await btn('继续比赛');
      await play([15,20],true);assert.match(await status(),/单步最高15块/);
      await btn('撤回');assert.match(await status(),/单步最高0块/);
      await btn('提示');await play([15,20]);await play([26,27]);
      assert.match(await page.locator('dialog h2').innerText(),/练习通关/);
      assert.equal(P.medals(await data()),0);await btn('再战本场');
      const plans=[
        [[15,20],[26,27]],[[11,12],[25,26]],[[23,24],[16,17]],
        [[18,23],[23,28],[15,20]],[[5,6],[5,6],[22,27],[24,29]],
        [[13,14],[20,21],[20,25],[28,29],[21,22]]
      ];
      for(const [i,plan] of plans.entries()){
        assert.ok((await status()).startsWith(P.cup[i].name));
        if(i===2){
          await play([16,17]);await play([23,24]);
          assert.match(await page.locator('dialog h2').innerText(),/救援成功/);
          assert.equal(P.medals(await data()),2);await btn('再战本场');
        }
        for(const [j,a] of plan.entries())await play(a,j%2===0);
        assert.match(await page.locator('dialog h2').innerText(),/金牌救援/);
        assert.equal(P.medals(await data()),i+1);
        if(i+1<plans.length)await btn(/挑战 · /);
      }
      await snap('storm-gold');await btn('查看风暴杯');await snap('storm-full');
      await btn('返回救援港');await snap('storm-port');await btn('继续救援');
      assert.match(await status(),/回声礁.*剩余2步/);
      await play([23,24]);await btn('回港建设');
      const saved=await data();assert.equal(P.balance(saved),1);assert.equal(saved.current,2);
      await btn('风暴杯');await btn(/风暴之眼/);await btn('我的救援港');await btn('继续救援');
      assert.match(await status(),/深蓝裂隙/);
      await page.reload();assert.equal(P.medals(await data()),6);
      await page.goto(origin+'tide.html#cup1');await page.waitForFunction(()=>document.querySelector('#status').textContent.startsWith('星浪初鸣'));
      await page.setViewportSize({width:320,height:568});await btn('风暴杯选关');await snap('storm-small');
      assert.equal(await page.locator('.champion').count(),6);
      await btn('返回救援港');await btn('继续救援');assert.match(await status(),/深蓝裂隙/);
      assert.deepEqual(errors,[]);log('PASS storm 6 gold, practice, retry, undo, port, resume and reload');
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(()=>localStorage.clear());await page.reload();
    }
    async function effectsCheck(){
      await go(1);await page.evaluate(()=>localStorage.clear());await go(6);
      await play([22]);await play([24,29],true);assert.match(await status(),/4 连消/);
      await play([15,16]);assert.match(await page.locator('.peak').innerText(),/4 连消/);
      assert.equal(await page.locator('.award-stars .earned').count(),3);
      assert.match(await page.locator('.chapter-score').innerText(),/3 . 24 星/);
      await page.locator('dialog').getByText('重玩本关',{exact:true}).tap();
      await page.emulateMedia({reducedMotion:'reduce'});
      await btn('提示');await cell(22).tap();await stop();await play([24,29]);await play([15,16]);
      assert.equal(await page.locator('.award-stars .earned').count(),1);
      assert.equal(await page.locator('.loot').count(),0);
      assert.equal(await page.locator('.arrival').evaluate(d=>d.getAnimations({subtree:true}).length),0);
      assert.match(await page.locator('.chapter-score').innerText(),/3 . 24 星/);
      await go(25);assert.equal(await page.locator('body').getAttribute('data-coast'),'echo');
      await go(40);assert.equal(await page.locator('body').getAttribute('data-coast'),'isles');
      await btn(/点击切换/);
      for(const a of [[9,14],[17,22],[15,16],[23]])await play(a);
      assert.match(await page.locator('.loot').innerText(),/灯船 1/);
      for(const [width,height] of [[320,568],[568,320],[390,844],[980,882]]){
        await page.setViewportSize({width,height});
        const fit=await page.locator('.arrival').evaluate(d=>{
          const r=d.getBoundingClientRect();
          return r.top>=0&&r.bottom<=innerHeight&&d.scrollHeight<=d.clientHeight+1&&
            [...d.querySelectorAll('button')].every(b=>{
              const box=b.getBoundingClientRect();
              return b.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
            });
        });
        assert.ok(fit,'reward layout '+width);
      }
      await page.locator('dialog button').first().press('Enter');
      assert.match(await status(),/浮桥初渡/);
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.setViewportSize({width:390,height:844});
      await page.evaluate(()=>localStorage.clear());await page.reload();
      assert.deepEqual(errors,[]);log('PASS FX-04 chains, star replay, region, reduced motion, keyboard and narrow screen');
    }
    if(process.argv.includes('--effects-only')){await effectsCheck();return}
    async function islandCheck(){
      await go(1);
      const old=JSON.stringify({best:Array(24).fill(3),current:23,silent:true});
      await page.evaluate(v=>{localStorage.clear();localStorage.setItem('seal.tide.v1',v)},old);
      await page.reload();assert.match(await status(),/海星报到/);
      await btn('提示');await play([18,19]);await play([20,21]);await btn(/下一关/);
      await btn('选择关卡');await btn(/补星 · 第 25 关/);
      await play([18,19]);await play([20,21]);assert.match(await page.locator('.loot').innerText(),/补星成功/);
      await btn('回港建设');await btn('星星榜');assert.match(await page.locator('.mine').innerText(),/★ 75/);
      await go(33);
      await play([20,21]);await play([23]);
      assert.match(await page.locator('dialog h2').innerText(),/没有可交换/);
      assert.match(await page.locator('dialog p').innerText(),/灯珠待送/);
      await btn('撤回上一步');await btn('重玩本关');
      await play([11,16]);await play([20,21]);await play([23]);
      assert.match(await page.locator('.loot').innerText(),/灯船 1/);
      await btn('回港建设');await btn('查看居民');await btn('上一页');await btn('下一页');
      await btn(/33 海龟/);assert.match(await status(),/珍珠归队/);
      assert.equal(await page.evaluate(()=>localStorage.getItem('seal.tide.v1')),old);
      await page.evaluate(()=>localStorage.clear());await page.reload();
      assert.deepEqual(errors,[]);log('PASS BAY-43 v1 recovery, star hunt, beacon required, roster pages');
    }
    if(process.argv.includes('--islands-only')){await islandCheck();return}
    async function rankCheck(){
      await go(1);await page.evaluate(()=>localStorage.clear());await page.reload();
      const finish=async()=>{await play([17,18]);await play([25,26]);await btn('回港建设');await btn('星星榜')};
      const mine=()=>page.locator('.standings .mine').innerText();
      const change=async name=>{
        await btn(name);
        await Promise.all([page.waitForEvent('load'),btn('确认换人')]);
        await page.waitForSelector('.cell');
      };
      await finish();assert.match(await mine(),/★ 3/);
      await btn(/新队员/);await btn('取消');assert.match(await mine(),/蓝鲸/);
      await change(/新队员/);assert.match(await status(),/初见冰湾/);
      await btn('提示');await finish();assert.match(await mine(),/★ 1/);
      assert.deepEqual(await page.locator('.standings b').allInnerTexts(),['1','2']);
      await page.setViewportSize({width:320,height:568});await snap('rank-two');
      await go(1);await finish();
      assert.deepEqual(await page.locator('.standings b').allInnerTexts(),['1','1']);
      await change(/蓝鲸/);assert.match(await status(),/回声礁/);
      await btn('我的救援港');await btn('星星榜');assert.match(await mine(),/蓝鲸/);
      await change(/新队员/);await btn('我的救援港');await btn('星星榜');
      await change(/新队员/);await btn('我的救援港');await btn('星星榜');
      assert.equal(await page.locator('.standings button').count(),4);
      assert.equal(await page.locator('.add-player').count(),0);
      assert.equal(await page.locator('dialog').evaluate(d=>d.scrollHeight-d.clientHeight),0);
      await snap('rank-four');
      await page.evaluate(()=>localStorage.clear());await page.setViewportSize({width:390,height:844});await page.reload();
      assert.deepEqual(errors,[]);log('PASS four local slots, cancel, switch, replay, tied stars and old save');
    }
    if(process.argv.includes('--rank-only')){await rankCheck();return}
    if(process.argv.includes('--storm-only')){await stormCheck();return}
    if(process.argv.includes('--chart-only')){await chartCheck();await worldChartCheck();return}
    if(process.argv.includes('--tips-only')){await tileCheck();return}
    if(process.argv.includes('--reef-only')){await reefCheck();return}
    async function homeCheck(){
      await page.goto(origin);await page.evaluate(()=>localStorage.clear());await page.reload();
      await page.emulateMedia({reducedMotion:'reduce'});
      await btn('航海图');await btn(/浮桥湾/);await btn(/41 ·/);
      await play([22,27],true);await btn('稍后分配');
      await btn('我的救援港');await btn('返回首页');await btn(/继续本局/);
      assert.match(await status(),/海豹4.5.*企鹅0.2/);
      await btn('分配金球');await btn(/全给企鹅/);await stop();assert.match(await status(),/企鹅2.2/);
      await btn('改派金球');await btn(/全给海豹/);await stop();assert.match(await status(),/海豹6.5/);
      await btn('撤回');assert.match(await status(),/剩余3步/);
      await play([22,27]);await btn('稍后分配');await play([28]);
      await btn(/全给企鹅/);await stop();
      await page.getByRole('button',{name:/全给海豹/}).press('Enter');await stop();
      assert.match(await page.locator('dialog b').innerText(),/★★★/);
      await btn('回港建设');await btn('返回首页');await btn('航海图');
      await btn(/星沙群岛/);await btn(/49 ·/);await play([22,23]);await play([23,24]);
      await btn(/各送一颗/);await stop();assert.match(await page.locator('dialog b').innerText(),/★★★/);
      await btn('回港建设');await btn('返回首页');await btn('任务中心');await btn(/领取建材/);
      await page.reload();await btn('任务中心');assert.equal(await page.getByRole('button',{name:'已领取'}).count(),1);
      assert.match(await page.locator('dialog b').innerText(),/建材.*3/);
      await btn('返回首页');await btn('伙伴图鉴');await btn(/浮桥湾/);assert.match(await status(),/潮向右岸/);
      await page.evaluate(ids=>localStorage.setItem('seal.tide.v2',JSON.stringify({version:2,currentId:ids.at(-1),bestById:Object.fromEntries(ids.map(id=>[id,3]))})),levels.slice(0,40).map(l=>l.id));
      await page.reload();assert.match(await status(),/浮桥初渡/);
      await btn('我的救援港');await btn('返回首页');await btn('伙伴图鉴');
      await btn('已收藏');await btn(/引潮群岛/);await btn('返回首页');await page.reload();
      assert.match(await page.locator('.identity').innerText(),/引潮群岛/);
      for(const [width,height] of [[320,568],[568,320],[390,844],[980,882]]){
        await page.setViewportSize({width,height});
        for(const name of ['伙伴图鉴','任务中心']){
          await btn(name);
          assert.ok(await page.locator('dialog').evaluate(d=>d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1),name+' '+width);
          await btn('返回首页');
        }
      }
      await page.setViewportSize({width:390,height:844});await page.evaluate(()=>localStorage.clear());
      await page.emulateMedia({reducedMotion:'no-preference'});
      assert.deepEqual(errors,[]);log('PASS HOME-01 dispatch, return, undo, wrong last choice, split, tasks, migration and album');
    }
    async function albumCheck(){
      const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      p.on('pageerror',e=>errors.push(String(e)));
      const url=origin+'tide.html',panel=p.locator('dialog'),cards=panel.locator('.badges button');
      const button=name=>panel.getByRole('button',{name,exact:typeof name==='string'});
      const open=()=>p.getByRole('button',{name:'伙伴图鉴',exact:true}).tap();
      const pageNumber=()=>panel.getByRole('status').textContent();
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('seal.tide.v2')));
      const assertFit=async()=>{
        for(const [width,height] of [[320,568],[568,320],[390,844],[980,882]]){
          await p.setViewportSize({width,height});
          const clipped=await panel.evaluate(d=>[d,...d.querySelectorAll('button:not([hidden])')]
            .filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)
            .map(e=>e.textContent.slice(0,30)));
          assert.deepEqual(clipped,[],width+'x'+height);
        }
      };
      await p.goto(url+'#home');await open();
      await button('已收藏').tap();assert.equal(await cards.count(),0);assert.match(await pageNumber(),/暂无已收藏/);
      await button('待救援').tap();assert.equal(await cards.count(),6);
      await button('下一页').press('Enter');assert.equal(await pageNumber(),'第 2 / 2 页');
      await button('返回首页').tap();await open();
      assert.equal(await button('待救援').getAttribute('aria-pressed'),'true');
      assert.equal(await pageNumber(),'第 2 / 2 页');
      assert.equal(await saved(),null);

      await p.evaluate(ids=>{
        localStorage.setItem('seal.tide.v2',JSON.stringify({version:2,currentId:'bay-0049',
          bestById:Object.fromEntries(ids.map(id=>[id,2])),voyage:{badge:'引潮群岛'}}));
        localStorage.setItem('seal.tide.v2.crew.1',JSON.stringify({version:2,currentId:'bay-0001',
          bestById:{},voyage:{badge:'冰湾救援'}}));
      },levels.slice(0,56).map(l=>l.id));
      const old=await saved();
      await p.reload();await p.locator('.identity').click();
      assert.match(await panel.locator('.worn').innerText(),/引潮群岛/);
      assert.deepEqual(await saved(),old);
      await assertFit();
      await button('下一页').tap();assert.equal(await cards.count(),4);
      await button(/星沙群岛.*佩戴章徽/).press('Enter');
      assert.match(await p.locator(':focus').innerText(),/已佩戴/);
      assert.equal((await saved()).voyage.badgeId,'star');assert.equal((await saved()).voyage.badge,'星沙群岛');
      assert.equal((await saved()).currentId,'bay-0049');assert.deepEqual((await saved()).bestById,old.bestById);
      assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('seal.tide.v2.crew.1')).voyage.badge),'冰湾救援');
      await p.keyboard.press('Escape');await p.reload();await p.locator('.identity').click();
      assert.equal(await pageNumber(),'第 2 / 2 页');assert.match(await panel.locator('.worn').innerText(),/星沙群岛/);
      await button('待救援').tap();assert.equal(await cards.count(),2);
      await button(/远航灯港.*前往第 57 关/).tap();
      await p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name),levels[56].name);
      assert.equal((await saved()).currentId,'bay-0057');

      await p.evaluate(ids=>{
        const key='seal.tide.v2',s=JSON.parse(localStorage.getItem(key));
        for(const id of ids)s.bestById[id]=2;
        localStorage.setItem(key,JSON.stringify(s));
      },levels.slice(60).map(l=>l.id));
      await p.goto(url+'#home');await p.reload();await open();
      const badge=button(/远岬海峡.*佩戴章徽/);
      assert.equal(await badge.locator('.badge-icon').textContent(),'◆');
      await badge.tap();await button('返回首页').tap();await p.reload();
      assert.match(await p.locator('.identity').innerText(),/◆ 远岬海峡/);
      await p.locator('.identity').click();assert.match(await panel.locator('.worn').innerText(),/远岬海峡/);
      assert.equal((await saved()).voyage.badgeId,'outer');
      await p.close();assert.deepEqual(errors,[]);
      log('PASS ALBUM-02 filters, paging, legacy badge, slot isolation, resume and tenth chapter icon');
    }
    async function chapterCheck(){
      const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      p.on('pageerror',e=>errors.push(String(e)));
      const url=origin+'tide.html',chapterPack='**/pack-main-004.js',dialog=p.locator('dialog');
      const button=name=>p.getByRole('button',{name,exact:typeof name==='string'});
      const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('seal.tide.v2')));
      const at=l=>p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name)&&!document.querySelector('main').inert,l.name);
      const seed=through=>p.evaluate(ids=>localStorage.setItem('seal.tide.v2',JSON.stringify({version:2,currentId:'bay-0060',
        bestById:Object.fromEntries(ids.map(id=>[id,3]))})),levels.slice(0,through).map(l=>l.id));
      const finish60=async()=>{
        const l=levels[59];
        let board=l.board,hammer=l.hammer,side=l.start;
        for(let j=0;j<l.par;j++){
          const plan=S.hint(T,tables.get(l),l,board,hammer,l.moves-j,side);
          if(plan.action.length===1)await button('破冰锤').press('Enter');
          for(const i of plan.action)await p.locator('.cell').nth(i).press('Enter');
          await p.waitForFunction(()=>document.querySelector('dialog').open||!document.querySelector('[aria-label="提示"]').disabled);
          ({board,hammer}=T.move(board,plan.action,hammer));
          if(!T.height(board,2)&&side!==plan.side){
            if(side>=0)await button('改派金球').press('Enter');
            await button([/全给海豹/,/全给企鹅/,/各送一颗/][plan.side]).press('Enter');side=plan.side;
            await p.waitForFunction(()=>document.querySelector('dialog').open||!document.querySelector('[aria-label="提示"]').disabled);
          }
        }
        assert.equal(await dialog.locator('.award-stars .earned').count(),3);
      };
      let available=false,calls=0;
      await p.route(chapterPack,r=>{calls++;return available?r.continue():r.abort()});
      await p.goto(url+'#home');await seed(60);await p.reload();
      assert.match(await p.locator('#deck .sail').innerText(),/第 61 关/);
      assert.equal((await saved()).currentId,'bay-0060');assert.equal(calls,0);

      await seed(59);
      const prefetchFailed=p.waitForEvent('console',m=>m.text().includes('预取失败'));
      await p.goto(url+'?crossing#60');await at(levels[59]);await prefetchFailed;
      assert.equal(calls,1);
      await finish60();await button(/第10章 · 远岬海峡/).tap();
      const retry=button('重试加载');await retry.waitFor();
      assert.equal(calls,2);assert.equal((await saved()).bestById['bay-0060'],3);
      assert.equal((await saved()).currentId,'bay-0061');
      available=true;await retry.tap();await at(levels[60]);
      assert.equal(calls,3);
      await button('提示').tap();assert.match(await p.locator('#status').textContent(),/沿箭头/);
      await button('选择关卡').tap();await button(/远航灯港/).tap();await button(/60 · 万家灯火/).tap();await at(levels[59]);
      assert.equal((await saved()).currentId,'bay-0060');
      assert.equal((await saved()).bestById['bay-0060'],3);assert.equal(calls,3);

      const prefetched=p.waitForResponse(chapterPack);
      await p.goto(url+'?ready#60');await at(levels[59]);await prefetched;
      await finish60();await button(/第10章 · 远岬海峡/).tap();await at(levels[60]);
      assert.equal(calls,4);
      await p.close();assert.deepEqual(errors,[]);
      log('PASS CAPE-02 legacy terminal save, 60 to 61, prefetch retry, hints, replay and cached transition');
    }
    // 使用隔离页面替换响应，保持磁盘棋盘和玩家存档不变。
    async function packCheck(){
      const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));
      const seen=[],url=origin+'tide.html#';
      p.on('request',r=>{if(r.url().includes('/pack-'))seen.push(r.url().split('/').pop())});
      const current=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('seal.tide.v2')).currentId);
      const tap=name=>p.getByRole('button',{name,exact:true}).tap();
      const at=n=>p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name)
        &&!document.querySelector('main').inert,levels[n-1].name);
      const second='**/pack-main-002.js';
      await p.goto(url+'1');await at(1);
      assert.deepEqual(seen,['pack-main-001.js']);
      await p.route(second,r=>r.abort());
      await p.goto(url+'bay-0021');
      await p.getByRole('button',{name:'重试加载'}).waitFor();
      assert.equal(await current(),'bay-0001');
      await p.unroute(second);await tap('重试加载');await at(21);
      assert.equal(await current(),'bay-0021');
      // 故意让 41 的回包晚于 1，不能把玩家送回已取消的关卡。
      let release,started;
      const gate=new Promise(r=>release=r),arrived=new Promise(r=>started=r);
      await p.route('**/pack-main-003.js',async route=>{
        const res=await route.fetch();started();await gate;await route.fulfill({response:res});
      });
      await p.goto(url+'41');
      await Promise.race([arrived,p.waitForTimeout(6000).then(()=>{throw Error('未请求第三包')})]);
      await p.goto(url+'1');await at(1);
      const response=p.waitForResponse('**/pack-main-003.js');
      release();await response;await p.waitForLoadState('networkidle');
      assert.equal(await current(),'bay-0001');
      await p.unroute('**/pack-main-003.js');
      await p.goto(url+'41');await at(41);await tap('提示');
      assert.match(await p.locator('#status').innerText(),/沿箭头/);
      await p.route('**/pack-main-001.js',async route=>{
        const res=await route.fetch(),body=await res.text();
        await route.fulfill({response:res,body:body.replace('"key":"main/bay-0001/', '"key":"wrong/bay-0001/')});
      });
      await p.reload();await p.goto(url+'1');await at(1);await tap('提示');
      assert.match(await p.locator('#status').innerText(),/提示暂不可用/);
      for(const i of [17,18,25,26]){
        await p.locator('.cell').nth(i).tap();
        await p.waitForFunction(()=>document.querySelector('dialog').open||!document.querySelector('[aria-label="提示"]').disabled);
      }
      assert.match(await p.locator('dialog b').innerText(),/★★★/);
      await p.close();assert.deepEqual(errors,[]);
      log('PASS PKG-07 current pack only, missing pack retry, stale reply, ID links, no hint still 3 stars');
    }
    if(process.argv.includes('--packs-only')){await packCheck();await unavailableCheck();await legacyCheck();return}
    // 首页可在所有主线包不可用时打开。恢复流程保留存档以及尚未结算的一步。
    async function unavailableCheck(){
      const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));
      const saved=()=>p.evaluate(()=>localStorage.getItem('seal.tide.v2'));
      const tap=name=>p.getByRole('button',{name,exact:typeof name==='string'}).tap();
      const deck=p.locator('#deck'),panel=p.locator('dialog');
      const at=name=>p.waitForFunction(n=>document.querySelector('#status').textContent.startsWith(n)&&!document.querySelector('main').inert,name);
      const url=origin+'tide.html',second='**/pack-main-002.js';
      await p.goto(url+'#1');await at('初见冰湾');
      for(const i of [17,18])await p.locator('.cell').nth(i).press('Enter');
      await p.waitForFunction(()=>!document.querySelector('[aria-label="撤回"]').disabled);
      const beforeError=await saved(),boardStatus=await p.locator('#status').textContent();
      assert.match(boardStatus,/剩余2步/);
      await p.route(second,r=>r.abort());
      await p.goto(url+'#26');await panel.getByRole('heading',{name:'本关暂不可用'}).waitFor();
      await p.keyboard.press('Escape');
      await deck.waitFor({state:'visible'});
      assert.equal(await panel.isVisible(),false);
      await tap(/继续本局/);await at('初见冰湾');
      assert.equal(await p.locator('#status').textContent(),boardStatus);
      assert.equal(await saved(),beforeError);

      await p.goto(origin+'seed');
      await p.evaluate(()=>localStorage.setItem('seal.tide.v2',JSON.stringify({version:2,currentId:'bay-0026',bestById:{'bay-0001':3,'bay-0026':2}})));
      const original=await saved(),calls=[];
      p.on('request',r=>{
        const file=new URL(r.url()).pathname.slice(1);
        if(/^pack-main-|^tide-levels\.js$/.test(file))calls.push(file);
      });
      await p.unroute(second);
      const main='**/pack-main-*.js',legacy='**/tide-levels.js';
      await p.route(main,r=>r.abort());await p.route(legacy,r=>r.abort());
      await p.goto(url);await at('冰湾三消首页');
      await p.goto(url+'#home');await at('冰湾三消首页');
      assert.match(await deck.innerText(),/第 26 关 · 回声跳板/);
      await tap('航海图');await tap('玩法说明');await tap('选择关卡');await tap('返回首页');
      await tap('救援港');await tap('风暴杯');await tap('返回救援港');await tap('返回首页');
      assert.deepEqual(calls,[]);

      for(let i=0;i<2;i++){
        await tap(/继续闯关/);await panel.getByRole('heading',{name:'本关暂不可用'}).waitFor();
        assert.match(await panel.locator('b').textContent(),/回声跳板/);
        await tap('返回首页');await at('冰湾三消首页');
        assert.equal(await saved(),original);
      }
      assert.deepEqual(calls,['pack-main-002.js','tide-levels.js','pack-main-002.js','tide-levels.js']);
      await p.unroute(main);await p.route(second,r=>r.abort());
      await tap(/继续闯关/);await panel.getByRole('heading',{name:'本关暂不可用'}).waitFor();
      assert.equal(await saved(),original);
      await p.unroute(second);
      await tap('重试加载');
      await at('回声跳板');
      assert.equal(await saved(),original);
      await p.close();assert.deepEqual(errors,[]);
      log('PASS PKG-09 home and Esc with unavailable packs, active board preserved, resume retries original save');
    }
    // 旧版本机服务只能整包读取关卡：分包失败后回落到 tide-levels.js，不依赖主机名，同一页面只读一次。
    async function legacyCheck(){
      const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));
      const calls=[];
      let recovered=false;
      const bundle=fs.readFileSync(join(__dirname,'tide-levels.js'));
      await p.route('**/pack-main-*.js',r=>{calls.push('pack');return r.abort()});
      await p.route('**/tide-levels.js',r=>{
        calls.push('legacy');
        return recovered?r.fulfill({status:200,contentType:'text/javascript',body:bundle}):r.abort();
      });
      await p.goto(origin+'tide.html#1');
      const retry=p.getByRole('button',{name:'重试加载'});
      await retry.waitFor();
      recovered=true;
      await retry.tap();
      await p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name)&&!document.querySelector('main').inert,levels[0].name);
      assert.match(await p.locator('#status').textContent(),/初见冰湾.*剩余3步/);
      await p.getByRole('button',{name:'提示',exact:true}).tap();
      assert.match(await p.locator('#status').textContent(),/沿箭头/);
      await p.evaluate(()=>{location.hash='#2'});
      await p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name)&&!document.querySelector('main').inert,levels[1].name);
      await p.evaluate(()=>{location.hash='#26'});
      await p.waitForFunction(name=>document.querySelector('#status').textContent.startsWith(name)&&!document.querySelector('main').inert,levels[25].name);
      assert.deepEqual(calls,['pack','legacy','pack','legacy','pack']);
      await p.close();
      log('PASS PKG-10 legacy bundle retried after failure, hints intact and successful response reused across packs');
    }
    async function recoveryCheck(){
      const testPage=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      testPage.setDefaultTimeout(5000);
      testPage.on('pageerror',e=>errors.push(String(e)));
      const click=name=>testPage.getByRole('button',{name,exact:typeof name==='string'}).tap();
      const saved=()=>testPage.evaluate(()=>localStorage.getItem('seal.tide.v2'));
      const panel=testPage.locator('dialog[open]');
      const file='**/pack-main-*.js';
      await testPage.route(file,async route=>{
        const res=await route.fetch();
        const body=await res.text(),start=body.indexOf(')({')+2,end=body.lastIndexOf(');');
        const data=JSON.parse(body.slice(start,end));
        for(const {level:l} of data.entries){
          if(l.link===13)l.balls[1]=0;
          if(l.link===17)Object.assign(l,{targets:[2,2,1],goal:5,baskets:3});
          if(l.link===41)l.targets=[];
        }
        await route.fulfill({response:res,body:body.slice(0,start)+JSON.stringify(data)+body.slice(end)});
      });
      await testPage.goto(origin+'tide.html#17');
      assert.match(await panel.innerText(),/当前版本只支持单篮/);
      assert.equal(await saved(),null);
      await click('返回首页');await click('航海图');await click(/双舟港/);
      assert.ok(await testPage.getByRole('button',{name:/17 · 双舟初遇/}).isDisabled());
      await click(/18 · 岔流口/);
      const before=await saved();
      await testPage.goto(origin+'tide.html#13');
      assert.match(await panel.innerText(),/无球的列/);
      await click('返回当前页面');assert.equal(await saved(),before);
      await testPage.evaluate(()=>{const k='seal.tide.v2',s=JSON.parse(localStorage.getItem(k));
        s.currentId='bay-0041';s.bestById['bay-0001']=3;localStorage.setItem(k,JSON.stringify(s))});
      const old=await saved();await testPage.reload();
      assert.match(await panel.innerText(),/分篮至少需要两个正整数目标/);
      assert.equal(await saved(),old);
      await testPage.keyboard.press('Escape');
      assert.equal(await saved(),old);
      await testPage.locator('#deck').waitFor({state:'visible'});
      assert.equal(JSON.parse(await saved()).bestById['bay-0001'],3);
      assert.equal(JSON.parse(await saved()).currentId,'bay-0041');
      await testPage.goto(origin+'tide.html#1');
      const press=i=>testPage.locator('.cell').nth(i).press('Enter');
      await press(17);await press(18);
      await testPage.waitForFunction(()=>!document.querySelector('[aria-label="提示"]').disabled);
      await testPage.goto(origin+'tide.html#17');await click('返回当前页面');
      await press(25);await press(26);
      assert.match(await panel.innerText(),/★★★/);
      await testPage.unroute(file);await testPage.reload();
      await testPage.goto(origin+'tide.html#17');
      assert.match(await testPage.locator('#status').innerText(),/双舟初遇/);
      assert.deepEqual(errors,[]);
      log('PASS CAP-11 isolated invalid level, safe startup, map, resume, old save and reload');
      // 仅改写这个独立页面的撤回快照，正式包和玩家数据保持原样。
      await testPage.route('**/tide.js',async route=>{
        const response=await route.fetch();
        const body=(await response.text()).replace('historySteps.push({board,hammer,combo,basket,side,top:lab?.top})',
          'historySteps.push({board,hammer,combo,basket:[0,0],side,top:lab?.top})');
        await route.fulfill({response,body});
      });
      await testPage.reload();await testPage.goto(origin+'tide.html#1');
      await press(17);await press(18);
      await testPage.waitForFunction(()=>!document.querySelector('[aria-label="撤回"]').disabled);
      const prior=await saved();
      const status=testPage.locator('#status'),afterMove=await status.innerText();
      await click('撤回');
      assert.match(await panel.innerText(),/落球列重复/);
      await testPage.keyboard.press('Escape');
      assert.equal(await status.innerText(),afterMove);assert.equal(await saved(),prior);
      await click('撤回');await click('重新开始本关');
      assert.match(await status.innerText(),/初见冰湾.*剩余3步/);
      assert.equal(JSON.parse(await saved()).bestById['bay-0001'],3);
      await testPage.close();assert.deepEqual(errors,[]);
      log('PASS CAP-19 corrupt undo rejected, current board, stars and restart');
    }
    async function boardLabCheck(labUrl=origin+'board-lab.html'){
      const samples=require('./board-lab'),p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      p.on('pageerror',e=>errors.push(String(e)));
      const status=p.locator('#status'),panel=p.locator('dialog');
      const button=name=>p.getByRole('button',{name,exact:typeof name==='string'});
      const cell=i=>p.locator('.cell').nth(i);
      const ready=()=>p.waitForFunction(()=>document.querySelector('dialog').open||!document.querySelector('[aria-label="提示"]').disabled);
        const tapSwap=async([a,b])=>{
          const before=Number((await status.textContent()).match(/剩余(\d+)步/)[1]);
          await cell(a).tap();await cell(b).tap();
          await p.waitForFunction(n=>document.querySelector('#status').textContent.includes('剩余'+n+'步'),before-1);
          await ready();
        };
      const art=()=>p.evaluate(async()=>{
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const crop=document.createElement('canvas');crop.width=141*3;crop.height=360*3;
        crop.getContext('2d').drawImage(document.querySelector('canvas'),0,255*3,crop.width,crop.height,0,0,crop.width,crop.height);
        return crop.toDataURL();
      });
      const stars=()=>panel.locator('.award-stars .earned').count();
      try{
        if(labUrl.startsWith('file:'))await p.context().setOffline(true);
        await p.goto(labUrl+'#long');
        assert.equal(await p.locator('canvas').count(),1);
        assert.equal(await p.locator('.cell:visible').count(),30);
        assert.equal(await cell(0).isVisible(),false);
        const water=await art();
        await button('查看上方两行').press('Enter');
        assert.equal(await cell(0).isEnabled(),true);
        assert.equal(await cell(39).isVisible(),false);
        assert.equal(await art(),water);
        for(const i of samples.long.first)await cell(i).press('Enter');
        await ready();assert.equal(await cell(0).isVisible(),false);assert.match(await status.textContent(),/剩余4步/);
        await button('撤回').tap();await ready();
        assert.equal(await cell(0).isEnabled(),true);assert.match(await status.textContent(),/剩余5步/);
        await button('查看下方两行').tap();

        await p.emulateMedia({reducedMotion:'no-preference'});
        const cdp=await p.context().newCDPSession(p);
        const points=[];
        for(const i of samples.long.first){
          const rect=await cell(i).boundingBox();points.push({x:rect.x+rect.width/2,y:rect.y+rect.height/2});
        }
        for(const [type,touchPoints] of [['touchStart',[points[0]]],['touchMove',[points[1]]],['touchEnd',[]]])
          await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
        await p.getByRole('button',{name:'查看上方两行'}).and(p.locator(':disabled')).waitFor();
        await ready();assert.match(await status.textContent(),/上方方块已落入/);
        await p.emulateMedia({reducedMotion:'reduce'});
        const [,setup,release,finish]=samples.long.route;
        await tapSwap(setup);await tapSwap(release);
        assert.match(await status.textContent(),/入篮3/);assert.notEqual(await art(),water);
        await button('撤回').tap();await ready();assert.equal(await art(),water);
        await tapSwap(release);await tapSwap(finish);
        assert.match(await panel.locator('h2').textContent(),/小海龟上岸/);assert.equal(await stars(),3);

        await p.setViewportSize({width:320,height:568});
        await panel.getByRole('button',{name:'切换样板',exact:true}).tap();await button(/密排冰湾/).tap();
        const stage=await p.locator('canvas').boundingBox();
        assert.ok(stage.x>=0&&stage.x+stage.width<=320&&stage.y+stage.height<=568);
        assert.equal(await p.locator('.cell:visible').count(),30);
        assert.equal(await button('查看上方两行').count(),0);
        for(const action of samples.dense.route)await tapSwap(action);
        assert.equal(await stars(),3);
        await panel.getByRole('button',{name:'重玩本关',exact:true}).tap();await button('提示').tap();
        assert.match(await status.textContent(),/沿箭头交换/);
        for(const action of samples.dense.route)await tapSwap(action);
        assert.equal(await stars(),1);
        assert.equal(await p.evaluate(()=>localStorage.length),0);
        assert.deepEqual(errors,[]);log('PASS LAB-03 shared stage, fixed turtle lift, vertical view, undo, touch, keyboard and both 3-star routes');
        await p.goto(labUrl);
        const grid=panel.locator('.lab-grid');
        await grid.waitFor();
        assert.equal(await grid.locator('button').count(),8);
        const bounds=await grid.boundingBox();
        assert.ok(bounds.y>0&&bounds.y+bounds.height<568);
        await grid.locator('button').first().tap();
        const cells=()=>p.locator('.cell').evaluateAll(nodes=>nodes.map(el=>[el.getAttribute('aria-label'),el.disabled]));
        for(const [key,l] of Object.entries(samples)){
          assert.ok((await status.textContent()).startsWith(l.name));
          const opening=await cells();
          if(l.experiment){
            if(key==='tide')assert.equal(await cell(5).isEnabled(),false);
            if(key==='shell')assert.match(await cell(10).getAttribute('aria-description'),/下一层/);
            await p.emulateMedia({reducedMotion:'no-preference'});
            await tapSwap(l.first);
            await p.emulateMedia({reducedMotion:'reduce'});
            if(key==='tide')assert.equal((await cells()).filter(([s])=>s?.includes('储备')).length,5);
            await button('撤回').tap();await ready();
            assert.deepEqual(await cells(),opening);
          }
          for(const action of l.route)await tapSwap(action);
          if(l.next){
            await button('前往第二湾').tap();
            assert.match(await status.textContent(),/剩余3步，入篮0/);
            const second=await cells();
            await button('撤回').tap();
            assert.match(await status.textContent(),/剩余2步/);
            await tapSwap(l.route.at(-1));await button('前往第二湾').tap();
            assert.deepEqual(await cells(),second);
            for(const action of l.next.route)await tapSwap(action);
          }
          assert.equal(await stars(),3,key);
          await panel.getByRole('button',{name:l.next?'查看试航成绩':'下一关'}).tap();
        }
        assert.equal(await grid.locator('.lit').count(),8);
        for(const key of ['surge','tide','shell','relay']){
          const l=samples[key];
          await grid.getByRole('button',{name:new RegExp(l.name)}).tap();
          for(const stage of [l,l.next].filter(Boolean)){
            if(stage===l.next)await button('前往第二湾').tap();
            for(const action of stage.route){
              await button('提示').tap();
              assert.match(await status.textContent(),/沿箭头交换/);
              await tapSwap(action);
            }
          }
          assert.equal(await stars(),1);
          await panel.getByRole('button',{name:'切换样板',exact:true}).tap();
          assert.equal(await grid.locator('.lit',{hasText:'★★★'}).count(),8);
        }
        assert.equal(await p.evaluate(()=>localStorage.length),0);
        assert.deepEqual(errors,[]);log('PASS LAB-07 eight 3-star trials, supplies, layers, relay rewind, hints and session scores at 320x568');
      }finally{await p.close()}
    }
    if(process.argv.includes('--lab-only')){await boardLabCheck();return}
    if(process.argv.includes('--lab-file')){
      const path=process.argv[process.argv.indexOf('--lab-file')+1];
      await boardLabCheck(pathToFileURL(join(path,'board-lab.html')).href);return;
    }
    if(process.argv.includes('--recovery-only')){await recoveryCheck();return}
    if(process.argv.includes('--home-only')){await homeCheck();return}
    if(process.argv.includes('--album-only')){await albumCheck();return}
    if(process.argv.includes('--chapter-only')){await chapterCheck();return}
    if(!process.argv.includes('--journey-only')){
    await winPauseCheck(origin);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.goto(origin+'tide.html#home');await ready();
    await page.evaluate(()=>localStorage.clear());
    await emptyDragCheck();
    await recoveryCheck();
    await packCheck();
    await unavailableCheck();
    await legacyCheck();
    await homeCheck();
    await albumCheck();
    await boardLabCheck();
    await chapterCheck();
    await effectsCheck();
    await islandCheck();
    await rankCheck();
    await portCheck();
    if(process.argv.includes('--port-only'))return;
    await reefCheck();
    await tileCheck();
    await chartCheck();
    await worldChartCheck();
    await stormCheck();
    }
    if(!process.argv.includes('--edges')){
    await go(1);
    await touch(17,18,true);await play([15,16],true);assert.match(await status(),/剩余3步/);
    await btn('关闭声音');await page.getByRole('button',{name:'开启声音',exact:true}).waitFor();
    await page.reload();await btn('开启声音');
    await btn('玩法');await btn('继续救援');
    for(const [n,l] of levels.entries()){
      let board=l.board,h=l.hammer,side=l.start;
      assert.ok((await status()).startsWith(l.name));
      if(n===16)await snap('harbor-first');
      if(n===19)await snap('harbor-final');
      for(let j=0;j<l.par;j++){
        const plan=S.hint(T,tables.get(l),l,board,h,l.moves-j,side);
        assert.ok(plan,l.name);
        if(!l.reserve&&plan.side!==side){await btn(/点击切换/);side=plan.side}
        if(n===0&&j===0){
          await touch(...plan.action);
          assert.ok(await page.getByRole('button',{name:'撤回'}).isDisabled());
          await page.touchscreen.tap(210,460);await stop();
        }else await play(plan.action,j%2===0);
        const result=T.move(board,plan.action,h);board=result.board;h=result.hammer;
        if(l.reserve&&!T.height(board,2)&&side!==plan.side){
          if(side>=0)await btn('改派金球');
          await btn([/全给海豹/,/全给企鹅/,/各送一颗/][plan.side]);await stop();side=plan.side;
        }
        if(j+1<l.par){
          assert.match(await status(),new RegExp('剩余'+(l.moves-j-1)+'步'));
          const seen=await page.locator('.cell').evaluateAll(cells=>cells.map(c=>c.disabled?'.':c.getAttribute('aria-label')));
          for(let i=0;i<30;i++){
            if(board[i]==='.')assert.equal(seen[i],'.');
            else assert.ok(seen[i].includes({A:'红色',B:'蓝色',C:'绿色',D:'紫色'}[T.color(board[i])]));
          }
        }
      }
      assert.match(await page.locator('dialog b').innerText(),/★★★/);
      assert.equal(await page.locator('.award-stars .earned').count(),3);
      if(levels[n+1]?.chapter!==l.chapter)assert.match(await page.locator('.chapter-score').innerText(),/全章三星/);
      log('PASS '+(n+1)+' '+l.name);
      if(n===39)assert.match(await page.locator('dialog .loot').innerText(),/灯船已点亮/);
      if(n===59)assert.match(await page.locator('dialog .loot').innerText(),/远航灯港章徽/);
      if(n===levels.length-1){
        assert.match(await page.locator('dialog .loot').innerText(),/远岬海峡章徽/);
        await btn('查看航站与星级');await snap('isles-stars')}
      else await btn(/下一关|第(?:[二三四五六七八九]|\d+)章/);
    }
    await page.reload();await btn('选择关卡');assert.match(await page.locator('dialog b').innerText(),/204 . 204/);
    await page.goto(origin+'index.html');await page.locator('main>button').first().tap();
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('入篮'));
    assert.deepEqual(errors,[]);log('PASS all stars, reload and classic');
    }
    await page.setViewportSize({width:320,height:568});
    await page.goto(origin);
    await page.evaluate(()=>{localStorage.clear();localStorage.setItem('seal.tide.v1',JSON.stringify({best:Array(16).fill(3),current:15,silent:true}))});
    await page.reload();assert.match(await status(),/双舟初遇/);await btn(/继续闯关/);
    await btn('选择关卡');assert.match(await page.locator('dialog b').innerText(),/48 . 204/);
    await btn(/18 · 岔流口/);await snap('harbor-small');
    await play([17,22],true);
    assert.match(await status(),/送错/);
    assert.ok(await page.getByRole('button',{name:/中列分给/}).isDisabled());
    await btn('撤回');await btn('提示');assert.match(await status(),/转向企鹅/);
    await btn(/点击切换/);await play([17,22]);assert.match(await status(),/企鹅2.3/);
    await snap('harbor-routed');
    await btn('撤回');assert.match(await status(),/企鹅0.3/);
    await btn('破冰锤');await cell(15).tap();await stop();await btn('撤回');
    assert.ok(await page.getByRole('button',{name:'破冰锤',exact:true}).isEnabled());
    for(const a of [[17,22],[25,26],[28,29]])await play(a);
    assert.match(await page.locator('dialog b').innerText(),/★☆☆/);
    await go(2);for(const a of [[15,20],[21,26],[23,24]])await play(a);
    assert.match(await page.locator('dialog b').innerText(),/★★☆/);
    await go(3);await play([11,12]);await btn('撤回上一步');assert.match(await status(),/剩余3步/);
    await page.setViewportSize({width:1200,height:850});
    await page.goto(pathToFileURL(join(__dirname,'tide.html')).href+'#17');
    const a=await cell(20).boundingBox(),d=await cell(21).boundingBox();
    await page.mouse.move(a.x+14,a.y+14);await page.mouse.down();
    await page.mouse.move(d.x+14,d.y+14,{steps:4});await page.mouse.up();await stop();
    assert.match(await status(),/海豹2.2/);
    await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('disabled')}}));
    await page.goto(origin);await btn('航海图');assert.match(await page.locator('dialog b').innerText(),/未持久保存/);
    assert.deepEqual(errors,[]);log('PASS old save, routing lock, undo, hammer, hint, 1/2 stars, offline mouse, storage disabled');
  }finally{await b.close();server.close()}
})().catch(e=>{process.stderr.write(e.stack+'\n');process.exitCode=1});
