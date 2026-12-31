'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../wx-preview'));
const read=p=>fs.readFileSync(p,'utf8');
const project=JSON.parse(read(path.join(root,'project.config.json')));
assert.equal(project.compileType,'miniprogram');
const dir=path.resolve(root,project.miniprogramRoot);
const pages=JSON.parse(read(path.join(dir,'app.json'))).pages;
assert.ok(pages.length);
for(const p of pages)for(const ext of ['js','json','wxml','wxss'])assert.ok(fs.statSync(path.join(dir,p+'.'+ext)).size);
for(const c of project.condition.miniprogram.list)assert.ok(pages.includes(c.pathName));
const swc=process.argv[3]?require(path.resolve(process.argv[3])):null;
let count=0,bytes=0;
for(const file of fs.readdirSync(dir,{recursive:true})){
  const p=path.join(dir,file);if(!fs.statSync(p).isFile())continue;
  const src=read(p);bytes+=Buffer.byteLength(src);
  if(file.endsWith('.json'))JSON.parse(src);
  if(!file.endsWith('.js'))continue;
  count++;
  assert.doesNotMatch(src.replace(/^\s*\/\/.*$/gm,""),/\b(document|window|localStorage|Path2D|XMLHttpRequest|eval)\b/);
  for(const [,m] of src.matchAll(/require\(['"]([^'"]+)['"]\)/g)){
    assert.ok(m.startsWith('.'));
    const target=path.resolve(path.dirname(p),m+'.js');
    assert.ok(target.startsWith(dir+path.sep)&&fs.existsSync(target),m);
  }
  if(swc)swc.transformSync(src,{filename:p,jsc:{parser:{syntax:'ecmascript'},target:'es2017'}});
}
assert.ok(bytes<2*1024*1024);
console.log('PASS project, local requires, JSON, '+count+' JS, '+bytes+' bytes'+(swc?' and SWC '+swc.version:''));
