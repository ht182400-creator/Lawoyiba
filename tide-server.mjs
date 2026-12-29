import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { spawn } from 'node:child_process';

const port = 4189;
const origin = 'http://127.0.0.1:' + port + '/';
const files = {
  '/': ['tide.html','text/html; charset=utf-8'],
  '/tide.html': ['tide.html','text/html; charset=utf-8'],
  '/tide-rules.js': ['tide-rules.js','text/javascript; charset=utf-8'],
  '/tide-levels.js': ['tide-levels.js','text/javascript; charset=utf-8'],
  '/tide.js': ['tide.js','text/javascript; charset=utf-8'],
  '/tide.css': ['tide.css','text/css; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/demo.js': ['demo.js', 'text/javascript; charset=utf-8'],
  '/rules.js': ['rules.js', 'text/javascript; charset=utf-8'],
};

function launch() {
  if (!process.argv.includes('--open') || process.platform !== 'win32') return;
  const child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', origin], { windowsHide: true, stdio: 'ignore' });
  child.on('error', () => console.log(origin));
}

const server = createServer((request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405).end();
    return;
  }
  const entry = Object.hasOwn(files, request.url.split('?')[0]) && files[request.url.split('?')[0]];
  if (!entry) { response.writeHead(404).end(); return; }
  try {
    const file = new URL(entry[0], import.meta.url);
    const info = statSync(file);
    response.writeHead(200, { 'Content-Type': entry[1], 'Content-Length': info.size, 'Cache-Control': 'no-cache' });
    if (request.method === 'HEAD') response.end();
    else createReadStream(file).on('error', () => response.destroy()).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
});

server.on('error', async error => {
  if (error.code === 'EADDRINUSE' && process.argv.includes('--open')) {
    try {
      const available = await fetch(origin, { signal: AbortSignal.timeout(1500) });
      if (available.ok && (await available.text()).includes('<title>拉我一把！ · 冰湾三消</title>')) { launch(); return; }
    } catch { /* Show the port error below. */ }
  }
  console.error(error.message);
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => { console.log(origin); launch(); });


