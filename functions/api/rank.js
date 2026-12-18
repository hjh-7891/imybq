/**
 * Cloudflare Pages Function · 云端排行榜
 * 路由：GET /api/rank?g=8   取某难度前 50 名
 *       POST /api/rank       提交一局成绩
 *
 * 需要在该 Pages 项目的 Settings → Functions → KV namespace bindings
 * 里绑定一个 KV 命名空间，变量名填 RANK。
 * 没有绑定 KV 时接口会返回 { ok:false, mode:"local" }，前端自动退回本地排行榜。
 */

const PREFIX = 'quiz6:rank';

export async function onRequestGet({ request, env }) {
  const g = new URL(request.url).searchParams.get('g') || '8';
  if (!['7', '8', '9'].includes(g)) return json({ ok: false, error: 'bad group' }, 400);
  if (!env.RANK) return json({ ok: false, mode: 'local', list: [] });
  const list = (await env.RANK.get(`${PREFIX}:${g}`, 'json')) || [];
  return json({ ok: true, mode: 'cloud', list });
}

export async function onRequestPost({ request, env }) {
  if (!env.RANK) return json({ ok: false, mode: 'local' });
  let body;
  try {
    body = await request.json();
  } catch (e) {
    return json({ ok: false, error: 'bad json' }, 400);
  }
  const g = String(body.g || '');
  if (!['7', '8', '9'].includes(g)) return json({ ok: false, error: 'bad group' }, 400);

  const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const entry = {
    name: String(body.name || '匿名考生').slice(0, 12).replace(/[\r\n<>]/g, ''),
    score: clamp(body.score, 999999),
    right: clamp(body.right, 999),
    total: clamp(body.total, 999),
    ms: clamp(body.ms, 86400000),
    date: Date.now()
  };

  // 基本防刷：同一昵称 10 秒内只保留最高分
  const key = `${PREFIX}:${g}`;
  const list = (await env.RANK.get(key, 'json')) || [];
  const recent = list.find(
    (it) => it.name === entry.name && Math.abs(it.date - entry.date) < 10000
  );
  if (recent) {
    if (entry.score > recent.score) Object.assign(recent, entry);
  } else {
    list.push(entry);
  }
  list.sort((a, b) => b.score - a.score || b.right - a.right || a.ms - b.ms);
  await env.RANK.put(key, JSON.stringify(list.slice(0, 50)));

  return json({ ok: true, entry });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}
