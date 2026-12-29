'use strict';
/** 检查项目文档约定和 Markdown 行内链接。只读文件，跳过外部网址。 */
const fs = require('node:fs');
const path = require('node:path');
const docs = path.join(__dirname, 'docs');
const index = '00_文档目录.md';
const errors = [];
const names = new Map();
const files = fs.readdirSync(docs).filter(name => /\.(md|json)$/i.test(name));
const load = name => fs.readFileSync(path.join(docs, name), 'utf8');
const contents = load(index);
let links = 0;

for (const name of fs.readdirSync(__dirname)) {
  if (/\.md$/i.test(name)) errors.push('根目录的项目文档应移入 docs，发现 ' + name);
}
for (const name of files) {
  if (!/^\d{2}_[\p{Script=Han}]+[.](md|json)$/u.test(name)) errors.push('文件命名不符 ' + name);
  const id = name.slice(0, 2);
  const title = path.parse(name).name;
  if (names.has(id) && names.get(id) !== title) errors.push('文档编号重复 ' + name);
  names.set(id, title);
  if (name !== index && !contents.includes('](' + name + ')')) errors.push('总目录未收录 ' + name);
  if (!name.endsWith('.md')) continue;
  const text = load(name);
  if (name !== index && !text.includes('](' + index + ')')) errors.push('缺少返回目录入口 ' + name);
  for (const [, href] of text.matchAll(/\]\(([^)\n]+)\)/g)) {
    if (/^(https?:|mailto:|#)/i.test(href)) continue;
    const file = decodeURIComponent(href.split(/[?#]/)[0]);
    const target = path.resolve(docs, file);
    if (!target.startsWith(__dirname + path.sep) || !fs.statSync(target, {throwIfNoEntry:false})?.isFile()) {
      errors.push(name + ' 链接无效 ' + href);
    }
    links++;
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('文档目录检查通过，共 ' + files.length + ' 个文件，' + links + ' 处本地文件链接');
}
