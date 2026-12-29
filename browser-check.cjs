'use strict';
/** 在独立浏览器上下文内执行，不读取或覆盖用户存档。需要 Playwright。 */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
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
    page.setDefaultTimeout(6500);
    const cdp=await page.context().newCDPSession(page);
    const btn=name=>page.getByRole('button',{name,exact:typeof name==='string'}).tap();
    const cell=i=>page.locator('.cell').nth(i);
    const status=()=>page.locator('#status').textContent();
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
    if(!process.argv.includes('--edges')){
    await go(1);
    await touch(17,18,true);await play([15,16],true);assert.match(await status(),/剩余3步/);
    await btn('关闭声音');await page.reload();await btn('开启声音');
    await btn('玩法');await btn('继续救援');
    for(const [n,l] of levels.entries()){
      let board=l.board,h=l.hammer,side=l.start;
      assert.ok((await status()).startsWith(l.name));
      if(n===16)await snap('harbor-first');
      if(n===19)await snap('harbor-final');
      for(let j=0;j<l.par;j++){
        const plan=S.hint(T,tables[n],l,board,h,l.moves-j,side);
        assert.ok(plan,l.name);
        if(plan.side!==side){await btn(/点击切换/);side=plan.side}
        if(n===0&&j===0){
          await touch(...plan.action);
          assert.ok(await page.getByRole('button',{name:'撤回'}).isDisabled());
          await page.touchscreen.tap(210,460);await stop();
        }else await play(plan.action,j%2===0);
        const result=T.move(board,plan.action,h);board=result.board;h=result.hammer;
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
      log('PASS '+(n+1)+' '+l.name);
      if(n===19){await btn('查看航站与星级');await snap('harbor-stars')}
      else await btn(/下一关|第二章|第三章/);
    }
    await page.reload();await btn('选择关卡');assert.match(await page.locator('dialog b').innerText(),/60 . 60/);
    await page.goto(origin+'index.html');await page.locator('main>button').first().tap();
    await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('入篮'));
    assert.deepEqual(errors,[]);log('PASS all stars, reload and classic');
    }
    await page.setViewportSize({width:320,height:568});
    await page.goto(origin);
    await page.evaluate(()=>localStorage.setItem('seal.tide.v1',JSON.stringify({best:Array(16).fill(3),current:15,silent:true})));
    await page.reload();assert.match(await status(),/双舟初遇/);
    await btn('选择关卡');assert.match(await page.locator('dialog b').innerText(),/48 . 60/);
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
    await page.goto(origin);await btn('选择关卡');assert.match(await page.locator('dialog b').innerText(),/未持久保存/);
    assert.deepEqual(errors,[]);log('PASS old save, routing lock, undo, hammer, hint, 1/2 stars, offline mouse, storage disabled');
  }finally{await b.close();server.close()}
})().catch(e=>{process.stderr.write(e.stack+'\n');process.exitCode=1});
