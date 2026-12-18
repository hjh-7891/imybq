/* 题库构建器：把 build/bank/*.txt 注入 index.html 的 @BANK_START / @BANK_END 之间
 * 源文件每行：学科|年级|题干|正确选项~干扰项~干扰项~干扰项|解析
 * 正确选项永远写在第一个，这里做确定性打乱，让答案位置分散。
 * 用法：node build/mkbank.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const BANK_DIR = path.join(__dirname, 'bank');
const HTML = path.join(ROOT, 'index.html');

// 稳定伪随机（按题目序号播种），保证每次构建结果一致
function rng(seed) {
  let s = (seed * 2654435761) % 4294967296;
  return function () {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const files = fs.readdirSync(BANK_DIR).filter((f) => f.endsWith('.txt')).sort();
const items = [];
const seen = new Set();
const stat = {};

for (const f of files) {
  const raw = fs.readFileSync(path.join(BANK_DIR, f), 'utf8').split(/\r?\n/);
  raw.forEach((line, no) => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;
    const part = t.split('|');
    if (part.length !== 5) {
      console.warn(`[skip] ${f}:${no + 1} 字段数=${part.length}`);
      return;
    }
    const [sub, g, stem, optStr, exp] = part.map((x) => x.trim());
    const opts = optStr.split('~').map((x) => x.trim());
    if (!['语文', '数学', '英语', '生物', '历史', '地理'].includes(sub)) {
      console.warn(`[skip] ${f}:${no + 1} 学科=${sub}`);
      return;
    }
    if (!['7', '8', '9'].includes(g)) {
      console.warn(`[skip] ${f}:${no + 1} 年级=${g}`);
      return;
    }
    if (opts.length !== 4 || opts.some((o) => !o)) {
      console.warn(`[skip] ${f}:${no + 1} 选项数=${opts.length}`);
      return;
    }
    if (!stem || !exp) {
      console.warn(`[skip] ${f}:${no + 1} 题干或解析为空`);
      return;
    }
    const key = sub + g + '|' + stem + '|' + opts.join('~');
    if (seen.has(key)) {
      console.warn(`[dup ] ${f}:${no + 1} ${stem.slice(0, 18)}`);
      return;
    }
    seen.add(key);
    items.push({ sub, g, stem, opts, exp, src: `${f}:${no + 1}` });
    stat[sub + g] = (stat[sub + g] || 0) + 1;
  });
}

// 打乱选项
const out = [];
const ansCount = [0, 0, 0, 0];
items.forEach((it, i) => {
  const rand = rng(i + 7);
  const idx = [0, 1, 2, 3];
  for (let k = idx.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [idx[k], idx[j]] = [idx[j], idx[k]];
  }
  const shuffled = idx.map((k) => it.opts[k]);
  const ans = idx.indexOf(0);
  ansCount[ans]++;
  const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  out.push(
    `Q(${q(it.sub)},${it.g},${q(it.stem)},${q(shuffled.join('|'))},${ans},${q(it.exp)});`
  );
});

const html = fs.readFileSync(HTML, 'utf8');
const START = '/* @BANK_START */';
const END = '/* @BANK_END */';
const a = html.indexOf(START);
const b = html.indexOf(END);
if (a < 0 || b < 0) throw new Error('index.html 里找不到题库标记');
const next = html.slice(0, a + START.length) + '\n' + out.join('\n') + '\n' + html.slice(b);fs.writeFileSync(HTML, next, 'utf8');

// 统计
const bySub = {};
items.forEach((it) => {
  bySub[it.sub] = bySub[it.sub] || { 7: 0, 8: 0, 9: 0 };
  bySub[it.sub][it.g]++;
});
console.log('总题数：', items.length);
console.table(bySub);
const ansCount2 = ansCount;
console.log('答案分布 A/B/C/D：', ansCount2.join(' / '));
