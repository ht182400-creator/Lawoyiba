import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
const HOST='127.0.0.1', VERSION='0.13.0-preview.4';
const mime={html:'text/html',css:'text/css',js:'text/javascript'};
const log=(level,text)=>process.stderr.write('['+new Date().toISOString()+'] '+level+' '+text+'\n');
/** 为两个试玩入口提供独立的文件清单，测试可绑定系统分配的临时端口。 */
export function makeServer(tide){
  const home=tide?'tide.html':'index.html';
  const files=new Set(['index.html','rules.js','bay-view.js','demo.js']);
  if(tide)for(const f of createRequire(import.meta.url)('./offline-files.json'))files.add(f);
  return createServer(async(req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'");
    res.setHeader('X-Bay-Game',home+'@'+VERSION);
    if(tide)res.setHeader('X-Bay-Packs','1');
    if(!['HEAD','GET'].includes(req.method))return res.writeHead(405,{Allow:'GET, HEAD'}).end();
    const file=req.url.split('?')[0].slice(1)||home;
    if(!files.has(file))return res.writeHead(404).end();
    try{
      const data=await readFile(new URL(file,import.meta.url));
      res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8','Content-Length':data.length,'Cache-Control':'no-cache'});
      res.end(req.method==='HEAD'?undefined:data);
    }catch(e){
      log('ERROR',file+' '+e.code);
      res.writeHead(e.code==='ENOENT'?404:500).end();
    }
  });
}
export function launch(tide){
  const port=tide?4189:4188,origin='http://'+HOST+':'+port+'/';
  const open=process.argv.includes('--open')&&process.platform==='win32';
  const show=()=>{
    log('INFO',origin);
    if(open)spawn('rundll32.exe',['url.dll,FileProtocolHandler',origin],{windowsHide:true,stdio:'ignore'}).on('error',()=>log('WARN','请手动打开 '+origin));
  };
  const server=makeServer(tide);
  server.on('error',async e=>{
    if(e.code==='EADDRINUSE'&&open){
      try{
        const r=await fetch(origin,{method:'HEAD',signal:AbortSignal.timeout(1500)});
        if(r.ok&&r.headers.get('X-Bay-Game')===(tide?'tide.html':'index.html')+'@'+VERSION)return show();
      }catch(error){log('WARN',error.name)}
    }
    log('ERROR','本机服务未能启动 '+port+' '+e.code);process.exitCode=1;
  });
  server.listen(port,HOST,show);
}
