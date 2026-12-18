/* 数学题库生成器：生成 build/bank/math.txt（每档 100 题）
 * 输出格式：学科|年级|题干|正确项~干扰项~干扰项~干扰项|解析
 * 所有数值题由模板计算得出，答案可复算。
 */
const fs = require('fs');
const path = require('path');

let seed = 20261217;
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
function pickN(arr, n) {
  const c = arr.slice();
  const out = [];
  while (out.length < n && c.length) out.push(c.splice(Math.floor(rnd() * c.length), 1)[0]);
  return out;
}

const lines = [];
const seen = new Set();
function add(g, stem, correct, distractors, exp) {
  const c = String(correct).trim();
  const opts = [c];
  for (const d of distractors) {
    const s = String(d).trim();
    if (s && !opts.includes(s) && opts.length < 4) opts.push(s);
  }
  if (opts.length !== 4 || !stem || !exp) return false;
  const key = g + '|' + stem;
  if (seen.has(key)) return false;
  seen.add(key);
  lines.push(`${'数学'}|${g}|${stem}|${opts.join('~')}|${exp}`);
  return true;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const frac = (a, b) => {
  const s = a * b < 0 ? '-' : '';
  a = Math.abs(a); b = Math.abs(b);
  const g = gcd(a, b) || 1;
  a /= g; b /= g;
  return b === 1 ? s + a : s + a + '/' + b;
};
// 数值干扰项：在正确答案附近扰动
function nums(correct, deltas, extra) {
  const out = deltas.map((d) => correct + d).filter((v) => v !== correct && (v !== 0 || correct === 0));
  const uniq = [];
  for (const v of out) if (!uniq.includes(v)) uniq.push(v);
  if (extra) for (const e of extra) if (!uniq.includes(e) && e !== 0 && uniq.length < 3) uniq.push(e);
  while (uniq.length < 3) uniq.push(correct + (uniq.length + 1) * 7);
  return uniq.slice(0, 3);
}

/* ================= 7 年级 ================= */
function g7() {
  const T = [];
  // 有理数加法
  T.push(() => {
    const a = ri(2, 9) * (rnd() < 0.5 ? -1 : 1), b = ri(2, 12) * (rnd() < 0.5 ? -1 : 1);
    const s = a + b;
    return add(7, `计算 (${a})+(${b}) 的结果是`, s, nums(s, [1, -1, 2], [a - b, -a - b]), `同号相加取相同符号并把绝对值相加，异号相加取绝对值较大者的符号：结果为 ${s}。`);
  });
  // 有理数减法
  T.push(() => {
    const a = ri(2, 10) * (rnd() < 0.5 ? -1 : 1), b = ri(2, 12) * (rnd() < 0.5 ? -1 : 1);
    const s = a - b;
    return add(7, `计算 ${a}-(${b}) 的结果是`, s, nums(s, [1, -1, 2], [a + b, -a + b]), `减去一个数等于加上它的相反数：${a}+(${-b})=${s}。`);
  });
  // 有理数乘法
  T.push(() => {
    const a = ri(2, 9) * (rnd() < 0.5 ? -1 : 1), b = ri(2, 9) * (rnd() < 0.5 ? -1 : 1);
    const s = a * b;
    return add(7, `计算 (${a})×(${b}) 的结果是`, s, nums(s, [b, -b, 2], [a + b, -a - b]), `两数相乘，同号得正、异号得负，绝对值相乘：结果为 ${s}。`);
  });
  // 有理数除法
  T.push(() => {
    const b = ri(2, 9) * (rnd() < 0.5 ? -1 : 1), q = ri(2, 9) * (rnd() < 0.5 ? -1 : 1);
    const a = b * q;
    return add(7, `计算 (${a})÷(${b}) 的结果是`, q, nums(q, [1, -1, 2], [-q - 1, q + 3]), `除以一个数等于乘它的倒数，异号得负：${a}÷(${b})=${q}。`);
  });
  // 乘方
  T.push(() => {
    const a = ri(2, 4), p = ri(2, 3);
    const v = Math.pow(-a, p);
    return add(7, `计算 (-${a})^${p} 的结果是`, v, nums(v, [Math.pow(a, p), -Math.pow(a, p), 1], [-v * 2]), `负数的偶次幂为正、奇次幂为负，(-${a})^${p}=${v}。`);
  });
  // 绝对值
  T.push(() => {
    const a = ri(3, 15) * (rnd() < 0.5 ? -1 : 1);
    return add(7, `-${Math.abs(a)} 的绝对值是`, Math.abs(a), nums(Math.abs(a), [-1, 1, 2], [-Math.abs(a)]), `绝对值表示到原点的距离，结果非负，等于 ${Math.abs(a)}。`);
  });
  // 倒数
  T.push(() => {
    const a = ri(2, 9) * (rnd() < 0.5 ? -1 : 1);
    return add(7, `${a} 的倒数是`, frac(1, a), [frac(-1, a), String(-a), frac(1, a * a)], `乘积为 1 的两数互为倒数，${a} 的倒数是 ${frac(1, a)}。`);
  });
  // 科学记数法
  T.push(() => {
    const m = ri(12, 98) / 10, p = ri(4, 7);
    const n = m * Math.pow(10, p);
    const nStr = String(Math.round(n));
    return add(7, `把 ${nStr} 用科学记数法表示为`, `${m}×10^${p}`, [`${m}×10^${p - 1}`, `${m * 10}×10^${p - 1}`, `${m}×10^${p + 1}`], `科学记数法写成 a×10^n，其中 1≤a<10，n 比整数位数少 1，故为 ${m}×10^${p}。`);
  });
  // 合并同类项
  T.push(() => {
    const a = ri(2, 7), b = ri(2, 8), c = ri(1, 5);
    const k = a + b - c;
    return add(7, `化简 ${a}a+${b}a-${c}a 的结果是`, `${k}a`, [`${a + b + c}a`, `${k + 1}a`, `${k - 1}a`], `同类项的系数相加减，字母与指数不变：${a}+${b}-${c}=${k}，得 ${k}a。`);
  });
  // 一元一次方程
  T.push(() => {
    const a = ri(2, 9), x = ri(2, 12), b = ri(1, 20);
    const c = a * x + b;
    return add(7, `方程 ${a}x+${b}=${c} 的解是`, `x=${x}`, [`x=${x + 1}`, `x=${x - 1}`, `x=${c - b}`], `移项得 ${a}x=${c - b}，两边同除以 ${a}，x=${x}。`);
  });
  // 代入求参数
  T.push(() => {
    const a = ri(2, 9), x = ri(2, 6), b = ri(1, 9);
    const c = a * x + b;
    return add(7, `若 x=${x} 是方程 ${a}x+b=${c} 的解，则 b 的值是`, b, nums(b, [1, -1, 2], [c - a, a]), `把 x=${x} 代入得 ${a * x}+b=${c}，故 b=${b}。`);
  });
  // 余角
  T.push(() => {
    const a = ri(10, 80);
    return add(7, `一个角是 ${a}°，它的余角的度数是`, `${90 - a}°`, [`${180 - a}°`, `${a}°`, `${90 + a}°`], `两角互余则和为 90°，90°-${a}°=${90 - a}°。`);
  });
  // 补角
  T.push(() => {
    const a = ri(20, 160);
    return add(7, `一个角是 ${a}°，它的补角的度数是`, `${180 - a}°`, [`${90 - a}°`, `${a}°`, `${180 + a}°`], `两角互补则和为 180°，180°-${a}°=${180 - a}°。`);
  });
  // 线段中点
  T.push(() => {
    const ab = ri(4, 20) * 2;
    return add(7, `点 C 是线段 AB 的中点，AB=${ab} cm，则 AC 的长是`, `${ab / 2} cm`, [`${ab} cm`, `${ab / 2 + 1} cm`, `${ab * 2} cm`], `中点把线段分成相等的两段，AC=AB÷2=${ab / 2} cm。`);
  });
  // 三角形内角和
  T.push(() => {
    const a = ri(30, 80), b = ri(30, 180 - a - 30);
    return add(7, `三角形的两个内角分别是 ${a}° 和 ${b}°，第三个内角是`, `${180 - a - b}°`, [`${a + b}°`, `${90 - a + b}°`, `${360 - a - b}°`], `三角形内角和为 180°，180°-${a}°-${b}°=${180 - a - b}°。`);
  });
  // 外角
  T.push(() => {
    const a = ri(30, 80), b = ri(30, 180 - a - 25);
    return add(7, `三角形的一个外角等于与它不相邻的两个内角之和。若两个不相邻的内角是 ${a}° 和 ${b}°，这个外角是`, `${a + b}°`, [`${180 - a - b}°`, `${180 - a}°`, `${a - b > 0 ? a - b : b - a}°`], `外角等于不相邻两内角之和：${a}°+${b}°=${a + b}°。`);
  });
  // 平均数
  T.push(() => {
    const arr = pickN([2, 3, 4, 5, 6, 7, 8, 9, 10, 12], 4);
    const sum = arr.reduce((x, y) => x + y, 0);
    const need = 5 * ri(4, 9) - sum;
    if (need < 1 || need > 20) return false;
    const all = arr.concat([need]);
    const avg = (sum + need) / 5;
    if (!Number.isInteger(avg)) return false;
    return add(7, `数据 ${all.join(', ')} 的平均数是`, avg, nums(avg, [1, -1, 2], [avg * 2]), `平均数等于各数之和除以个数：${sum + need}÷5=${avg}。`);
  });
  // 中位数
  T.push(() => {
    const a = ri(2, 8), b = ri(9, 15), c = ri(16, 22), d = ri(23, 30), e = ri(31, 40);
    return add(7, `数据 ${a}, ${b}, ${c}, ${d}, ${e} 的中位数是`, c, [`${b}`, `${d}`, `${(b + c) / 2}`], `把数据从小到大排列，共 5 个数，中位数是第 3 个：${c}。`);
  });
  // 众数
  T.push(() => {
    const m = ri(2, 9), others = pickN([10, 11, 12, 13, 14, 15, 16, 17], 2);
    const arr = [m, m, m, others[0], others[1]];
    const sorted = arr.slice().sort((x, y) => x - y);
    return add(7, `数据 ${sorted.join(', ')} 的众数是`, m, [others[0], others[1], `${(m + others[0]) / 2}`], `众数是出现次数最多的数据，${m} 出现 3 次，故众数为 ${m}。`);
  });
  // 概率（摸球）
  T.push(() => {
    const r = ri(2, 6), w = ri(2, 6);
    const t = r + w;
    return add(7, `袋中有 ${r} 个红球和 ${w} 个白球，除颜色外都相同。随机摸出一个球，摸到红球的概率是`, frac(r, t), [frac(w, t), frac(1, t), frac(r, r + 1)], `共 ${t} 个球，红球 ${r} 个，概率为 ${r}/${t}=${frac(r, t)}。`);
  });
  // 不等式
  T.push(() => {
    const a = ri(2, 6), x = ri(2, 9), b = ri(1, 10);
    const c = a * x + b;
    return add(7, `不等式 ${a}x+${b}>${c} 的解集是`, `x>${x}`, [`x<${x}`, `x>${x + 1}`, `x>${c - b}`], `移项得 ${a}x>${c - b}，两边同除以正数 ${a} 不等号方向不变，x>${x}。`);
  });
  // 数轴距离
  T.push(() => {
    const a = -ri(2, 12), b = ri(2, 12);
    return add(7, `数轴上表示 ${a} 与 ${b} 的两点之间的距离是`, b - a, nums(b - a, [1, -1, -2], [Math.abs(a) + b * 2]), `两点距离等于两数差的绝对值，即 ${b - a}。`);
  });
  // 列方程应用
  T.push(() => {
    const x = ri(3, 15), k = ri(2, 5), b = ri(2, 12);
    return add(7, `某数的 ${k} 倍加上 ${b} 等于 ${k * x + b}，这个数是`, x, nums(x, [1, -1, 2], [k * x + b - b]), `设这个数为 x，则 ${k}x+${b}=${k * x + b}，解得 x=${x}。`);
  });
  // 温度/升降文字题
  T.push(() => {
    const t0 = ri(2, 12) * (rnd() < 0.5 ? -1 : 1), d = ri(3, 15);
    return add(7, `某地气温从 ${t0}℃ 上升 ${d}℃ 后是`, `${t0 + d}℃`, [`${t0 - d}℃`, `${d - t0}℃`, `${-t0 - d}℃`], `上升表示加法：${t0}+${d}=${t0 + d}℃。`);
  });
  return T;
}

/* ================= 8 年级 ================= */
function g8() {
  const T = [];
  const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [7, 24, 25], [9, 12, 15], [20, 21, 29], [12, 16, 20]];
  // 勾股定理
  T.push(() => {
    const t = pick(triples);
    return add(8, `直角三角形的两条直角边长分别是 ${t[0]} 和 ${t[1]}，斜边长是`, t[2], nums(t[2], [1, -1, 2], [t[0] + t[1]]), `由勾股定理 c²=${t[0]}²+${t[1]}²=${t[0] * t[0] + t[1] * t[1]}，故 c=${t[2]}。`);
  });
  // 平方根化简
  T.push(() => {
    const k = ri(2, 6), inside = pick([2, 3, 5, 6, 7]);
    const n = k * k * inside;
    return add(8, `化简 √${n} 的结果是`, `${k}√${inside}`, [`${inside}√${k}`, `${k * inside}`, `${k}√${inside * 2}`], `√${n}=√(${k * k}×${inside})=${k}√${inside}。`);
  });
  // 立方根
  T.push(() => {
    const a = ri(2, 6) * (rnd() < 0.35 ? -1 : 1);
    return add(8, `∛(${a * a * a}) 的值是`, a, nums(a, [1, -1, 2], [-a]), `因为 (${a})³=${a * a * a}，所以 ∛(${a * a * a})=${a}。`);
  });
  // 一次函数与 y 轴交点
  T.push(() => {
    const k = ri(2, 6) * (rnd() < 0.5 ? -1 : 1), b = ri(1, 9) * (rnd() < 0.5 ? -1 : 1);
    return add(8, `一次函数 y=${k}x${b > 0 ? '+' : '-'}${Math.abs(b)} 的图象与 y 轴交点的坐标是`, `(0,${b})`, [`(${b},0)`, `(0,${k})`, `(${k},0)`], `令 x=0 得 y=${b}，与 y 轴交点为 (0,${b})。`);
  });
  // 一次函数与 x 轴交点
  T.push(() => {
    const k = ri(2, 5), x0 = ri(1, 6) * (rnd() < 0.5 ? -1 : 1), b = -k * x0;
    return add(8, `一次函数 y=${k}x${b >= 0 ? '+' : '-'}${Math.abs(b)} 的图象与 x 轴交点的坐标是`, `(${x0},0)`, [`(0,${b})`, `(${x0},${b})`, `(0,${x0})`], `令 y=0 得 ${k}x${b >= 0 ? '+' : '-'}${Math.abs(b)}=0，解得 x=${x0}。`);
  });
  // 求 k
  T.push(() => {
    const k = ri(2, 5) * (rnd() < 0.5 ? -1 : 1), x = ri(1, 4), b = ri(1, 5);
    const y = k * x + b;
    return add(8, `一次函数 y=kx+${b} 的图象经过点 (${x},${y})，则 k 的值是`, k, nums(k, [1, -1, 2], [-k]), `把点代入得 ${y}=${x}k+${b}，解得 k=${k}。`);
  });
  // 整式乘法
  T.push(() => {
    const a = ri(2, 6), b = ri(2, 9);
    return add(8, `计算 (x+${a})(x+${b}) 的结果是`, `x²+${a + b}x+${a * b}`, [`x²+${a * b}x+${a + b}`, `x²+${a + b}x-${a * b}`, `x²-${a + b}x+${a * b}`], `用多项式乘法展开：x²+${b}x+${a}x+${a * b}=x²+${a + b}x+${a * b}。`);
  });
  // 完全平方
  T.push(() => {
    const a = ri(2, 8);
    return add(8, `计算 (x-${a})² 的结果是`, `x²-${2 * a}x+${a * a}`, [`x²+${2 * a}x+${a * a}`, `x²-${a * a}`, `x²-${a}x+${a * a}`], `(a-b)²=a²-2ab+b²，即 x²-${2 * a}x+${a * a}。`);
  });
  // 因式分解
  T.push(() => {
    const a = ri(2, 8), b = ri(2, 8);
    return add(8, `因式分解 x²-${a + b}x+${a * b} 的结果是`, `(x-${a})(x-${b})`, [`(x+${a})(x+${b})`, `(x-${a})(x+${b})`, `(x-${a * b})(x-1)`], `找两个数乘积为 ${a * b}、和为 ${a + b}，即 ${a} 与 ${b}，故原式=(x-${a})(x-${b})。`);
  });
  // 分式约分
  T.push(() => {
    const a = ri(2, 9);
    return add(8, `化简 (x²-${a * a})÷(x-${a}) 的结果是（x≠${a}）`, `x+${a}`, [`x-${a}`, `x+a²`.replace('a²', a * a), `${a}`], `分子因式分解为 (x+${a})(x-${a})，约去 (x-${a}) 得 x+${a}。`);
  });
  // 二元一次方程组
  T.push(() => {
    const x = ri(2, 7), y = ri(2, 7);
    const s = x + y, d = x - y;
    return add(8, `方程组 x+y=${s}，x-y=${d} 的解是`, `x=${x}, y=${y}`, [`x=${y}, y=${x}`, `x=${s}, y=${d}`, `x=${x + 1}, y=${y - 1}`], `两式相加得 2x=${2 * x}，故 x=${x}；代回得 y=${y}。`);
  });
  // 多边形内角和
  T.push(() => {
    const n = ri(5, 12);
    return add(8, `${n} 边形的内角和是`, `${(n - 2) * 180}°`, [`${n * 180}°`, `${(n - 1) * 180}°`, `${(n - 2) * 90}°`], `n 边形内角和为 (n-2)×180°，代入 n=${n} 得 ${(n - 2) * 180}°。`);
  });
  // 多边形外角和
  T.push(() => {
    const n = ri(4, 10);
    return add(8, `${n} 边形的外角和是`, `360°`, [`${n * 180}°`, `${(n - 2) * 180}°`, `${180}°`], `任意多边形的外角和都等于 360°，与边数无关。`);
  });
  // 等腰三角形
  T.push(() => {
    const base = ri(20, 80);
    return add(8, `等腰三角形的顶角是 ${base}°，它的一个底角是`, `${(180 - base) / 2}°`, [`${base}°`, `${180 - base}°`, `${(180 - base)}°`], `两底角相等，(180°-${base}°)÷2=${(180 - base) / 2}°。`);
  });
  // 不等式的解集（组）
  T.push(() => {
    const a = ri(1, 5), b = ri(a + 2, 9);
    return add(8, `不等式组 x>${a} 与 x<${b} 的解集是`, `${a}<x<${b}`, [`x<${b}`, `x>${a}`, `无解`], `同时满足两个条件，取公共部分 ${a}<x<${b}。`);
  });
  // 平均数变化
  T.push(() => {
    const n = ri(4, 8), avg = ri(5, 20), add1 = ri(2, 10);
    return add(8, `${n} 个数的平均数是 ${avg}，再增加一个数 ${add1} 后，这 ${n + 1} 个数的平均数是`, frac(n * avg + add1, n + 1), [`${avg}`, frac(n * avg + add1, n), `${avg + add1}`], `总和为 ${n}×${avg}=${n * avg}，加入 ${add1} 后总和 ${n * avg + add1}，除以 ${n + 1} 得 ${frac(n * avg + add1, n + 1)}。`);
  });
  // 方差含义
  T.push(() =>
    add(8, '一组数据的方差越大，说明这组数据', '波动越大、越不稳定', ['平均水平越高', '个数越多', '最大值越大'], '方差衡量数据偏离平均数的程度，方差越大波动越大。')
  );
  // 全等判定
  T.push(() =>
    add(8, '下列条件中不能判定两个三角形全等的是', '三个角分别相等（AAA）', ['三边分别相等（SSS）', '两边及其夹角分别相等（SAS）', '两角及其夹边分别相等（ASA）'], 'AAA 只能说明形状相同（相似），不能确定大小相同。')
  );
  // 平行线性质
  T.push(() => {
    const a = ri(30, 80);
    return add(8, `两条平行线被第三条直线所截，若一个同位角是 ${a}°，则与它对应的内错角是`, `${a}°`, [`${180 - a}°`, `${90 - a}°`, `${a / 2}°`], '两直线平行，同位角相等、内错角相等，故内错角也是 ' + a + '°。');
  });
  // 函数图象经过象限
  T.push(() => {
    const k = ri(1, 5), b = ri(1, 5);
    return add(8, `一次函数 y=${k}x+${b} 的图象经过的象限是`, '第一、二、三象限', ['第一、三、四象限', '第一、二、四象限', '第二、三、四象限'], `k>0、b>0，图象从左下到右上且与 y 轴正半轴相交，经过第一、二、三象限。`);
  });
  // 二元一次方程的解
  T.push(() => {
    const a = ri(2, 5), b = ri(2, 5), x = ri(1, 5), y = ri(1, 5);
    const c = a * x + b * y;
    return add(8, `二元一次方程 ${a}x+${b}y=${c} 的一组解是`, `x=${x}, y=${y}`, [`x=${y}, y=${x}`, `x=${x + 1}, y=${y}`, `x=${x}, y=${y + 1}`], `把 x=${x}, y=${y} 代入：${a * x}+${b * y}=${c}，等式成立。`);
  });
  return T;
}

/* ================= 9 年级 ================= */
function g9() {
  const T = [];
  // 一元二次方程（整数根）
  T.push(() => {
    const a = ri(-6, -1), b = ri(2, 6);
    const S = a + b, P = a * b;
    return add(9, `方程 x²${S >= 0 ? '+' : '-'}${Math.abs(S)}x${P >= 0 ? '+' : '-'}${Math.abs(P)}=0 的解是`, `x=${a} 或 x=${b}`, [`x=${-a} 或 x=${-b}`, `x=${a} 或 x=${-b}`, `x=${S} 或 x=${P}`], `因式分解得 (x-${a})(x-${b})=0，故 x=${a} 或 x=${b}。`);
  });
  // 判别式
  T.push(() => {
    const a = 1, b = ri(2, 8), c = ri(1, 8);
    const d = b * b - 4 * c;
    return add(9, `一元二次方程 x²+${b}x+${c}=0 的根的判别式 Δ 的值是`, d, nums(d, [1, -1, 4], [b * b + 4 * c]), `Δ=b²-4ac=${b * b}-4×1×${c}=${d}。`);
  });
  // 二次函数顶点
  T.push(() => {
    const h = ri(-4, 4), k = ri(-6, 6);
    return add(9, `二次函数 y=(x${h >= 0 ? '-' : '+'}${Math.abs(h)})²${k >= 0 ? '+' : '-'}${Math.abs(k)} 的顶点坐标是`, `(${h},${k})`, [`(${-h},${k})`, `(${h},${-k})`, `(${-h},${-k})`], `顶点式 y=a(x-h)²+k 的顶点为 (h,k)，这里 h=${h}、k=${k}。`);
  });
  // 对称轴
  T.push(() => {
    const b = ri(2, 10) * (rnd() < 0.5 ? -1 : 1);
    const h = -b / 2;
    return add(9, `二次函数 y=x²${b > 0 ? '+' : '-'}${Math.abs(b)}x+3 的对称轴是`, `x=${h}`, [`x=${-b}`, `x=${b}`, `x=${h === 0 ? 1 : -h}`], `对称轴为 x=-b/(2a)=${-b}/2=${h}。`);
  });
  // 抛物线与 x 轴交点个数
  T.push(() => {
    const type = ri(1, 3);
    if (type === 1) return add(9, '抛物线 y=x²-4x+4 与 x 轴的交点个数是', '1 个', ['2 个', '0 个', '3 个'], 'Δ=16-16=0，抛物线与 x 轴只有一个交点（相切）。');
    if (type === 2) return add(9, '抛物线 y=x²-5x+6 与 x 轴的交点个数是', '2 个', ['1 个', '0 个', '3 个'], 'Δ=25-24=1>0，有两个交点。');
    return add(9, '抛物线 y=x²+2x+3 与 x 轴的交点个数是', '0 个', ['1 个', '2 个', '3 个'], 'Δ=4-12=-8<0，与 x 轴没有交点。');
  });
  // 反比例函数象限
  T.push(() => {
    const k = ri(2, 20) * (rnd() < 0.5 ? -1 : 1);
    return add(9, `反比例函数 y=${k}/x 的图象位于`, k > 0 ? '第一、三象限' : '第二、四象限', k > 0 ? ['第二、四象限', '第一、二象限', '第三、四象限'] : ['第一、三象限', '第一、二象限', '第三、四象限'], `k=${k}${k > 0 ? '>0，图象在第一、三象限' : '<0，图象在第二、四象限'}。`);
  });
  // 圆周角
  T.push(() => {
    const c = ri(20, 80);
    return add(9, `同一条弧所对的圆心角是 ${c * 2}°，它所对的圆周角是`, `${c}°`, [`${c * 2}°`, `${c * 4}°`, `${180 - c}°`], '同弧所对的圆周角等于圆心角的一半：' + c * 2 + '°÷2=' + c + '°。');
  });
  // 圆周长/面积
  T.push(() => {
    const r = ri(2, 10);
    return add(9, `半径为 ${r} 的圆的面积是`, `${r * r}π`, [`${2 * r}π`, `${r}π`, `${2 * r * r}π`], 'S=πr²=' + r + '²π=' + r * r + 'π。');
  });
  // 弧长
  T.push(() => {
    const r = ri(3, 12), n = pick([30, 45, 60, 90, 120, 180]);
    const len = (n / 180) * r;
    return add(9, `半径为 ${r}、圆心角为 ${n}° 的弧长是`, `${len}π`, [`${len / 2}π`, `${len * 2}π`, `${r * r * n / 360}π`], `l=nπr/180=${n}π×${r}/180=${len}π。`);
  });
  // 相似比与面积比
  T.push(() => {
    const a = ri(1, 3), b = ri(4, 8);
    return add(9, `两个相似三角形的相似比是 ${a}:${b}，它们的周长比是`, `${a}:${b}`, [`${a * a}:${b * b}`, `${b}:${a}`, `${a + 1}:${b}`], '相似三角形的周长比等于相似比，面积比才等于相似比的平方。');
  });
  // 相似面积比
  T.push(() => {
    const a = ri(1, 3), b = ri(4, 8);
    return add(9, `两个相似三角形的相似比是 ${a}:${b}，它们的面积比是`, `${a * a}:${b * b}`, [`${a}:${b}`, `${b * b}:${a * a}`, `${a * 2}:${b * 2}`], '相似三角形面积比等于相似比的平方，即 ' + a * a + ':' + b * b + '。');
  });
  // 特殊角三角函数
  T.push(() => {
    const t = pick([
      ['sin30°', '1/2', ['√2/2', '√3/2', '1']],
      ['cos60°', '1/2', ['√2/2', '√3/2', '1']],
      ['tan45°', '1', ['1/2', '√3', '√3/3']],
      ['sin45°', '√2/2', ['1/2', '√3/2', '1']],
      ['cos45°', '√2/2', ['1/2', '√3/2', '1']],
      ['sin60°', '√3/2', ['1/2', '√2/2', '1']],
      ['tan60°', '√3', ['√3/3', '1', '1/2']],
      ['cos30°', '√3/2', ['1/2', '√2/2', '1']],
      ['sin90°', '1', ['0', '1/2', '√3/2']],
      ['tan30°', '√3/3', ['√3', '1', '1/2']]
    ]);
    return add(9, `${t[0]} 的值是`, t[1], t[2], `特殊角的三角函数值需要记牢：${t[0]}=${t[1]}。`);
  });
  // 30-60-90
  T.push(() => {
    const s = ri(2, 8);
    return add(9, `在直角三角形中，一个锐角是 30°，它所对的直角边是 ${s}，则斜边是`, 2 * s, [`${s}`, `${s * 3}`, `${Math.round(s * 1.732)}`], '30° 角所对的直角边等于斜边的一半，斜边=2×' + s + '=' + 2 * s + '。');
  });
  // 概率：两枚硬币
  T.push(() =>
    add(9, '同时抛掷两枚均匀硬币，两枚都正面朝上的概率是', '1/4', ['1/2', '1/3', '3/4'], '共有 4 种等可能结果，两正只有 1 种，概率为 1/4。')
  );
  // 概率：骰子
  T.push(() => {
    const n = pick([2, 3, 5]);
    const cnt = n === 2 ? 3 : n === 3 ? 2 : 1;
    const s = n === 2 ? '偶数' : n === 3 ? '3 的倍数' : '大于 4';
    return add(9, `掷一枚均匀骰子，朝上的点数${s}的概率是`, frac(cnt, 6), [frac(6 - cnt, 6), frac(1, 6), frac(cnt + 1, 6)], `6 种等可能结果中有 ${cnt} 种符合，概率为 ${cnt}/6=${frac(cnt, 6)}。`);
  });
  // 一元二次方程应用（面积）
  T.push(() => {
    const w = ri(3, 9), l = w + ri(2, 6);
    return add(9, `一个矩形的长比宽多 ${l - w} 米，面积是 ${l * w} 平方米，则它的宽是`, `${w} 米`, [`${l} 米`, `${w + 1} 米`, `${l * w} 米`], `设宽为 x，则 x(x+${l - w})=${l * w}，解得 x=${w}（负值舍去）。`);
  });
  // 增长率
  T.push(() => {
    const r = pick([10, 20, 25, 50]);
    const a = ri(100, 400);
    const b = Math.round(a * (1 + r / 100) * (1 + r / 100));
    return add(9, `某商品原价 ${a} 元，连续两次按相同百分率 ${r}% 涨价后的价格是`, `${b} 元`, [`${Math.round(a * (1 + r / 100))} 元`, `${Math.round(a * (1 + 2 * r / 100))} 元`, `${a + r} 元`], `${a}×(1+${r}%)²≈${b} 元。`);
  });
  // 频率估计概率
  T.push(() => {
    const n = pick([200, 400, 500, 800]), p = pick([0.2, 0.25, 0.4, 0.5]);
    return add(9, `掷图钉试验 ${n} 次，钉尖朝上有 ${Math.round(n * p)} 次，估计钉尖朝上的概率约为`, p, [1 - p, 1, Math.round(p * 100) / 100 + 0.1], `频率稳定在 ${p} 附近，用频率估计概率约为 ${p}。`);
  });
  // 位似
  T.push(() => {
    const k = ri(1, 3);
    return add(9, `把三角形按相似比 1:${k} 放大，新三角形与原三角形的面积比是`, `1:${k * k}`, [`1:${k}`, `${k * k}:1`, `${k}:1`], '位似是特殊的相似，面积比等于相似比的平方，即 1:' + k * k + '。');
  });
  // 一元二次方程的根与系数
  T.push(() => {
    const a = ri(1, 5), b = ri(2, 9);
    return add(9, `若 x₁、x₂ 是方程 x²-${a + b}x+${a * b}=0 的两根，则 x₁+x₂ 的值是`, a + b, [a * b, -(a + b), a - b], `由根与系数的关系，x₁+x₂=${a + b}，x₁x₂=${a * b}。`);
  });
  // 函数图象平移
  T.push(() => {
    const h = ri(1, 5);
    return add(9, `把抛物线 y=x² 向右平移 ${h} 个单位，得到的抛物线解析式是`, `y=(x-${h})²`, [`y=(x+${h})²`, `y=x²+${h}`, `y=x²-${h}`], '左右平移改变 x：向右平移 ' + h + ' 个单位得 y=(x-' + h + ')²。');
  });
  return T;
}

/* ================= 填充到每档 100 题 ================= */
function fill(grade, builders, target) {
  let guard = 0;
  const before = lines.length;
  while (
    lines.filter((l) => l.split('|')[1] === String(grade)).length < target &&
    guard < 40000
  ) {
    guard++;
    const b = builders[guard % builders.length];
    try { b(); } catch (e) { /* 忽略单个模板异常 */ }
  }
  const got = lines.filter((l) => l.split('|')[1] === String(grade)).length;
  console.log(`年级 ${grade}：新增 ${got - (before - before)} 题，累计 ${got}`);
}

fill(7, g7(), 100);
fill(8, g8(), 100);
fill(9, g9(), 100);

const outDir = path.join(__dirname, 'bank');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'math.txt'), lines.join('\n') + '\n', 'utf8');
const cnt = {};
lines.forEach((l) => { const g = l.split('|')[1]; cnt[g] = (cnt[g] || 0) + 1; });
console.log('数学题库：', cnt, '合计', lines.length);



