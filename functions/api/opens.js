/* =========================================================
   全站打开次数 · /api/opens
   GET  读取各作品累计打开次数：{ ok, totals: { slug: n }, updated }
   POST { slug } 让对应作品 +1，返回最新 totals
   数据存在 KV（绑定名 RANK，键 opens:totals）；
   KV 读写有延迟、并发自增可能少记一两次，热度看趋势足够。
   ========================================================= */

const KEY = 'opens:totals';
const RL_KEY = 'opens:rl:';
const RL_LIMIT = 60;        // 同一 IP 每分钟最多记 60 次
const MAX_SLUG = 32;

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    }
  });
}

function cleanSlug(v) {
  return String(v == null ? '' : v).replace(/[^A-Za-z0-9_-]/g, '').slice(0, MAX_SLUG);
}

async function readTotals(env) {
  const raw = await env.RANK.get(KEY, 'json');
  if (!raw || typeof raw !== 'object') return { totals: {}, updated: 0 };
  return {
    totals: raw.totals && typeof raw.totals === 'object' ? raw.totals : {},
    updated: Number(raw.updated) || 0
  };
}

export async function onRequest(context) {
  const { request, env } = context;

  /* 没绑 KV：返回空统计，前端自动退回本机计数 */
  if (!env || !env.RANK) {
    return json({ ok: false, error: 'kv_missing', totals: {}, updated: 0 });
  }

  if (request.method === 'GET') {
    const data = await readTotals(env);
    return json({ ok: true, totals: data.totals, updated: data.updated });
  }

  if (request.method !== 'POST') {
    return json({ ok: false, error: 'method_not_allowed' }, 405);
  }

  let body = {};
  try { body = await request.json(); } catch (e) { body = {}; }
  const slug = cleanSlug(body.slug);
  if (!slug) return json({ ok: false, error: 'slug_required' }, 400);

  /* 轻量限流，避免一个页面反复刷新把次数刷爆 */
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  const rlKey = RL_KEY + ip;
  const used = Number(await env.RANK.get(rlKey)) || 0;
  if (used >= RL_LIMIT) {
    const data = await readTotals(env);
    return json({ ok: false, error: 'rate_limited', totals: data.totals, updated: data.updated }, 429);
  }
  /* 先加限流计数，再累加打开次数 */
  await env.RANK.put(rlKey, String(used + 1), { expirationTtl: 60 });

  const data = await readTotals(env);
  data.totals[slug] = (Number(data.totals[slug]) || 0) + 1;
  data.updated = Date.now();
  await env.RANK.put(KEY, JSON.stringify(data));

  return json({ ok: true, slug: slug, count: data.totals[slug], totals: data.totals, updated: data.updated });
}
