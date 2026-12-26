/* =========================================================
   杨不尖的小站 · 交互
   时钟 / 搜索 / 工坊 / 详情 / 介绍卡 / 打开次数 / 状态 / 设置
   ========================================================= */
(function () {
  'use strict';

  var S = window.SITE || {};
  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  var KEY_SET = 'qlab:settings';
  var KEY_STATS = 'qlab:stats';

  function read(key, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || 'null');
      return v && typeof v === 'object' ? v : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var settings = read(KEY_SET, {});
  if (!('date' in settings)) settings.date = true;
  if (!('sec' in settings)) settings.sec = true;

  var stats = read(KEY_STATS, { total: 0, today: 0, date: '', opens: {} });

  /* ---------------- 1. 主题 ---------------- */
  var mqDark = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function themeMode() {
    return /^(auto|paper|night)$/.test(settings.theme) ? settings.theme : 'auto';
  }
  function isDark() {
    var m = themeMode();
    if (m === 'auto') return !!(mqDark && mqDark.matches);
    return m === 'night';
  }
  function themeLabel() {
    var m = themeMode();
    if (m === 'night') return '夜读';
    if (m === 'paper') return '纸感';
    return isDark() ? '夜读' : '纸感';
  }

  function applyTheme() {
    var dark = isDark();
    root.setAttribute('data-theme', dark ? 'night' : 'paper');
    root.setAttribute('data-style', settings.style === 'flat' ? 'flat' : 'glass');
    root.setAttribute('data-show-sec', settings.sec ? 'on' : 'off');
    root.setAttribute('data-show-date', settings.date ? 'on' : 'off');
    if (window.SITE_THEME) window.SITE_THEME.apply(root, settings.accent || 'clay', dark);

    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0e1218' : '#f7f3ea');

    $$('[data-theme-label]').forEach(function (el) { el.textContent = themeLabel(); });
    $$('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
      b.setAttribute('aria-label', dark ? '切换到纸感模式' : '切换到夜间模式');
    });
  }

  function toggleTheme() {
    settings.theme = isDark() ? 'paper' : 'night';
    write(KEY_SET, settings);
    applyTheme();
  }

  /* ---------------- 2. 时钟与日期 ---------------- */
  var WEEK = ['日', '一', '二', '三', '四', '五', '六'];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function paintDate() {
    var el = $('[data-date]');
    if (!el) return;
    var d = new Date();
    el.textContent = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 星期' + WEEK[d.getDay()];
  }

  function tick() {
    var h = $('[data-clock]');
    var s = $('[data-sec]');
    var d = new Date();
    if (h) h.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (s) s.textContent = pad(d.getSeconds());
    if (d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0) paintDate();
  }

  /* ---------------- 3. 搜索 ---------------- */
  var engines = S.engines || [];
  var engineIdx = 0;

  function renderEngine() {
    var menu = $('[data-engine-menu]');
    var label = $('[data-engine-label]');
    if (!menu || !label) return;
    menu.innerHTML = '';
    engines.forEach(function (e, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<span>' + e.label + '</span>' + (i === engineIdx ? '<span class="tick">✓</span>' : '');
      b.addEventListener('click', function () {
        engineIdx = i;
        label.textContent = e.label;
        renderEngine();
        closeEngineMenu();
        var q = $('[data-q]');
        if (q) q.focus();
      });
      menu.appendChild(b);
    });
    if (!engines.length) label.textContent = '搜索';
    else label.textContent = engines[engineIdx].label;
  }

  function openEngineMenu() {
    var menu = $('[data-engine-menu]');
    var btn = $('[data-engine-trigger]');
    if (!menu) return;
    menu.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
  function closeEngineMenu() {
    var menu = $('[data-engine-menu]');
    var btn = $('[data-engine-trigger]');
    if (!menu) return;
    menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function runSearch(q) {
    q = String(q || '').trim();
    if (!q) return;
    if (/^(https?:\/\/|\/\/)\S+$/i.test(q)) { location.href = q; return; }
    if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q)) { location.href = 'https://' + q; return; }
    var e = engines[engineIdx] || engines[0];
    if (!e) return;
    location.href = e.url + encodeURIComponent(q);
  }

  /* ---------------- 4. 常用入口 ---------------- */
  var ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    bars: '<path d="M4 20h4v-7H4zM10 20h4V4h-4zM16 20h4v-11h-4z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>'
  };

  function renderLinks() {
    var box = $('[data-links]');
    if (!box) return;
    box.innerHTML = '';
    (S.links || []).forEach(function (l) {
      var a = document.createElement('a');
      a.href = l.target || '#';
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        (ICONS[l.icon] || ICONS.info) + '</svg><b style="font-weight:500">' + l.name + '</b>' +
        (l.desc ? '<span>' + l.desc + '</span>' : '');
      box.appendChild(a);
    });
  }

  /* ---------------- 5. 本机统计 ---------------- */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function bumpVisit() {
    var t = todayStr();
    if (stats.date !== t) { stats.date = t; stats.today = 0; }
    stats.total = (Number(stats.total) || 0) + 1;
    stats.today = (Number(stats.today) || 0) + 1;
    write(KEY_STATS, stats);
  }

  function daysSince(dateStr) {
    var t0 = new Date(String(dateStr).replace(/-/g, '/') + ' 00:00:00').getTime();
    if (isNaN(t0)) return 0;
    return Math.max(0, Math.floor((Date.now() - t0) / 86400000));
  }

  /* ---------------- 6. 打开次数（云端优先，退回本机） ---------------- */
  var opens = { totals: {}, updated: 0, live: false };

  function localOpen(slug) { return Number((stats.opens || {})[slug]) || 0; }

  function openCount(slug) {
    if (opens.live) return Number(opens.totals[slug]) || 0;
    return localOpen(slug);
  }

  function heatOf(g) {
    if (!g) return 0;
    if (opens.live) return openCount(g.slug);
    return Number(g.hot) || 0;
  }

  function totalOpens() {
    var sum = 0;
    (S.games || []).forEach(function (g) { sum += Number(opens.totals[g.slug]) || 0; });
    return sum;
  }

  function countPlays() {
    if (opens.live) return totalOpens();
    var sum = 0;
    (S.games || []).forEach(function (g) { sum += localOpen(g.slug); });
    return sum;
  }

  function paintOpenUI() {
    paintStats();
    paintTiles();
    paintRank();
  }

  function loadOpens() {
    fetch('api/opens', { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('http')); })
      .then(function (d) {
        opens.totals = (d && d.totals) || {};
        opens.updated = Number(d && d.updated) || 0;
        opens.live = !!(d && d.ok);
        paintOpenUI();
      })
      .catch(function () { opens.live = false; });
  }

  function countOpen(slug) {
    if (!slug) return;
    stats.opens = stats.opens || {};
    stats.opens[slug] = localOpen(slug) + 1;
    write(KEY_STATS, stats);
    paintOpenUI();
    try {
      fetch('api/opens', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ slug: slug }),
        keepalive: true
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.totals) {
            opens.totals = d.totals;
            opens.updated = Number(d.updated) || 0;
            opens.live = !!d.ok || Object.keys(d.totals).length > 0;
            paintOpenUI();
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  /* ---------------- 7. 状态栏 ---------------- */
  function paintStats() {
    var days = $('[data-stat="days"]');
    if (days) days.textContent = daysSince(S.founded || '2026-12-14');
    var total = $('[data-stat="total"]');
    if (total) total.textContent = (Number(stats.total) || 0).toLocaleString('zh-CN');
    var today = $('[data-stat="today"]');
    if (today) today.textContent = Number(stats.today) || 0;
    var works = $('[data-stat="works"]');
    if (works) works.textContent = (S.games || []).length;
    var plays = $('[data-stat="plays"]');
    if (plays) plays.textContent = countPlays().toLocaleString('zh-CN');
    var ver = $('[data-stat="version"]');
    if (ver) ver.textContent = S.version || 'v3.0.0';
    var upd = $('[data-stat="updated"]');
    if (upd) upd.textContent = String(S.updated || '').replace(/-/g, '.').replace(/^20\d\d\./, '');
    var years = $('[data-years]');
    if (years) years.textContent = new Date().getFullYear();
  }

  function bindStatusDock() {
    var dock = $('[data-status-dock]');
    if (!dock) return;
    var trigger = $('[data-status-trigger]', dock);
    if (!trigger) return;
    var open = function () { dock.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); };
    var close = function () { dock.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); };
    trigger.addEventListener('click', function () {
      dock.classList.contains('is-open') ? close() : open();
    });
    document.addEventListener('click', function (e) {
      if (!dock.contains(e.target)) close();
    });
  }

  /* ---------------- 8. 创意工坊 ---------------- */
  var currentSort = S.defaultSort || 'recommend';
  var tilesView = null;

  function sortGames(list) {
    var arr = list.slice();
    if (currentSort === 'hot') {
      arr.sort(function (a, b) { return heatOf(b) - heatOf(a); });
    } else if (currentSort === 'new') {
      arr.sort(function (a, b) { return String(b.since).localeCompare(String(a.since)); });
    }
    return arr;
  }

  var PLACEHOLDER = 'assets/img/placeholder.svg';

  function iconOf(g) {
    return g.icon || PLACEHOLDER;
  }

  function paintTiles() {
    var grid = $('[data-tiles-track]');
    if (!grid) return;
    var list = sortGames(S.games || []);
    grid.innerHTML = '';

    list.forEach(function (g) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';
      btn.setAttribute('aria-label', '查看作品：' + g.name);
      btn.dataset.slug = g.slug;
      btn.innerHTML =
        '<img class="tile-ico" src="' + iconOf(g) + '" alt="" width="56" height="56" loading="lazy">' +
        '<h3 class="tile-name">' + g.name + '</h3>' +
        '<p class="tile-desc">' + (g.desc || '') + '</p>' +
        '<div class="tile-meta">' +
          '<span class="tile-tag">' + (g.tag || '作品') + '</span>' +
          '<span>' + (g.author || '') + '</span>' +
          '<span class="tile-hot" title="热度按全站打开次数计算">打开 ' + openCount(g.slug) + ' 次</span>' +
        '</div>';
      btn.addEventListener('click', function () { openDetail(g); });
      grid.appendChild(btn);

      /* 作品目录里的 introduce.txt 优先：补简介、标签、名称、缩略图 */
      if (g.href) {
        var dir = g.href.replace(/[^/]*$/, '');
        fetch(dir + 'introduce.txt', { cache: 'no-cache' })
          .then(function (r) { if (!r.ok) throw new Error('no file'); return r.text(); })
          .then(function (text) {
            var data = parseIntro(text);
            if (data.name) { g.name = data.name; btn.querySelector('.tile-name').textContent = data.name; }
            if (data.summary) { g.desc = data.summary; btn.querySelector('.tile-desc').textContent = data.summary; }
            if (data.tag) { g.tag = data.tag; btn.querySelector('.tile-tag').textContent = data.tag; }
            if (data.image && data.image !== 'off') {
              g.icon = dir + data.image;
              btn.querySelector('.tile-ico').src = g.icon;
            }
          })
          .catch(function () { /* 没有 introduce.txt 就用 config 里的字段 */ });
      }
    });

    if (!list.length) {
      var empty = document.createElement('p');
      empty.className = 'tiles-empty';
      empty.textContent = '工坊还空着，整理好第一件作品就放上来。';
      grid.appendChild(empty);
    }

    if (list.length) {
      var more = document.createElement('div');
      more.className = 'tile tile-more';
      more.setAttribute('aria-hidden', 'true');
      more.innerHTML = '<span class="tile-more-plus">+</span><span>下一件作品<br>整理中</span>';
      grid.appendChild(more);
    }
  }

  function setSort(sort) {
    currentSort = sort;
    $$('[data-tile-sort]').forEach(function (b) {
      var on = b.dataset.tileSort === sort;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    paintTiles();
  }

  function openTiles(pushHash, instant) {
    if (!tilesView) return;
    if (instant) {
      root.classList.add('tiles-instant');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { root.classList.remove('tiles-instant'); });
      });
    }
    tilesView.classList.add('is-open');
    tilesView.removeAttribute('inert');
    tilesView.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    if (pushHash !== false && location.hash !== '#tiles') {
      try { history.pushState(null, '', '#tiles'); } catch (e) { location.hash = 'tiles'; }
    }
  }

  function closeTiles(popHash) {
    if (!tilesView) return;
    closeDetail();
    tilesView.classList.remove('is-open');
    tilesView.setAttribute('inert', '');
    tilesView.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (popHash !== false && location.hash === '#tiles') {
      try { history.pushState(null, '', location.pathname + location.search); } catch (e) {}
    }
  }

  /* 作品详情 */
  var detail = null;
  var lastFocus = null;

  function openDetail(g) {
    if (!detail) return;
    lastFocus = document.activeElement;
    var ico = $('[data-detail-icon]', detail);
    if (ico) { ico.src = iconOf(g); ico.alt = g.name; }
    $('[data-detail-name]', detail).textContent = g.name;
    $('[data-detail-tag]', detail).textContent = g.tag || '作品';
    $('[data-detail-author]', detail).textContent = g.author || '';
    $('[data-detail-since]', detail).textContent = g.since ? '上线 ' + g.since : '';
    $('[data-detail-views]', detail).textContent = (opens.live ? '全站打开 ' : '本机打开 ') + openCount(g.slug) + ' 次';
    $('[data-detail-desc]', detail).textContent = g.desc || '';

    var fields = $('[data-detail-fields]', detail);
    fields.innerHTML = '';
    (g.fields || []).forEach(function (f) {
      var row = document.createElement('div');
      row.className = 'tile-field';
      row.innerHTML = '<span>' + f.k + '</span><span>' + f.v + '</span>';
      fields.appendChild(row);
    });
    fields.hidden = !(g.fields && g.fields.length);

    var go = $('[data-detail-go]', detail);
    go.href = g.href;
    go.onclick = function () { countOpen(g.slug); };

    detail.hidden = false;
    document.body.classList.add('is-locked');
    var card = $('.tile-card', detail);
    if (card) card.focus({ preventScroll: true });
  }

  function closeDetail() {
    if (!detail || detail.hidden) return;
    detail.hidden = true;
    if (!tilesView || !tilesView.classList.contains('is-open')) {
      document.body.classList.remove('is-locked');
    }
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function bindTiles() {
    tilesView = $('[data-tiles-view]');
    detail = $('[data-tile-detail]');

    $$('[data-to-tiles]').forEach(function (b) {
      b.addEventListener('click', function () { openTiles(); });
    });
    if (!tilesView) return;

    $$('[data-tiles-back]').forEach(function (b) {
      b.addEventListener('click', function () { closeTiles(); });
    });
    $$('[data-tile-sort]').forEach(function (b) {
      b.addEventListener('click', function () { setSort(b.dataset.tileSort); });
    });
    $$('[data-nav="tiles"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        openTiles();
      });
    });
    if (detail) {
      $$('[data-detail-close]', detail).forEach(function (el) {
        el.addEventListener('click', closeDetail);
      });
    }
    window.addEventListener('popstate', function () {
      if (location.hash === '#tiles') openTiles(false);
      else { closeDetail(); closeTiles(false); }
    });
  }

  /* ---------------- 9. 作品介绍卡（读 introduce.txt） ---------------- */
  function parseIntro(text) {
    var data = { points: [] };
    String(text || '').split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line || line.charAt(0) === '#') return;
      if (line.charAt(0) === '-') { data.points.push(line.slice(1).trim()); return; }
      var i = line.indexOf(':');
      if (i < 0) return;
      var k = line.slice(0, i).trim().toLowerCase();
      var v = line.slice(i + 1).trim();
      if (k) data[k] = v;
    });
    return data;
  }

  function introCard(data, dir, fallback) {
    var a = document.createElement('a');
    a.className = 'intro-card';
    a.href = dir + (data.link || 'index.html');
    a.addEventListener('click', function () {
      var slug = (fallback && fallback.slug) || '';
      if (slug) countOpen(slug);
    });

    if (data.image !== 'off') {
      var img = document.createElement('img');
      img.className = 'intro-thumb';
      img.alt = '';
      img.loading = 'lazy';
      img.src = dir + (data.image || 'introduce.png');
      img.addEventListener('error', function () { img.remove(); });
      a.appendChild(img);
    }

    var body = document.createElement('span');
    body.className = 'intro-body';

    var title = document.createElement('span');
    title.innerHTML = '<b>' + (data.name || fallback.name) + '</b>' +
      (data.tag ? ' <em class="intro-tag">' + data.tag + '</em>' : '');
    title.style.display = 'flex';
    title.style.alignItems = 'center';
    title.style.gap = '8px';
    body.appendChild(title);

    if (data.summary || fallback.desc) {
      var p = document.createElement('span');
      p.className = 'intro-text';
      p.textContent = data.summary || fallback.desc;
      body.appendChild(p);
    }

    if (data.points && data.points.length) {
      var ul = document.createElement('ul');
      ul.className = 'intro-points';
      data.points.slice(0, 3).forEach(function (pt) {
        var li = document.createElement('li');
        li.textContent = pt;
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    var meta = document.createElement('span');
    meta.className = 'intro-meta';
    meta.textContent = (data.author || fallback.author || '') + (data.since || fallback.since ? ' · ' + (data.since || fallback.since) : '');
    body.appendChild(meta);

    a.appendChild(body);
    return a;
  }

  function loadIntros() {
    var grid = $('[data-intro-grid]');
    if (!grid) return;
    var games = (S.games || []).slice();
    var hint = $('[data-intro-hint]');

    if (!games.length) {
      grid.innerHTML =
        '<div class="intro-empty">' +
          '<b>这里会摆作品介绍</b>' +
          '<span>每个作品目录放一份 introduce.txt（可选 introduce.png），刷新页面自动读取。</span>' +
        '</div>';
      if (hint) hint.textContent = '目录 /2ndpage/ 暂时是空的，第一件作品整理好就会出现上面这张卡。';
      return;
    }

    games.forEach(function (g) {
      var href = g.href || '';
      var dir = href.replace(/[^/]*$/, '');
      if (!dir) dir = '2ndpage/' + g.slug + '/';
      var fallback = { slug: g.slug, name: g.name, desc: g.desc, author: g.author, since: g.since };

      fetch(dir + 'introduce.txt', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('no file'); return r.text(); })
        .then(function (text) {
          var data = parseIntro(text);
          if (!data.name) data.name = g.name;
          grid.appendChild(introCard(data, dir, fallback));
        })
        .catch(function () {
          grid.appendChild(introCard({ image: 'off', summary: g.desc }, dir, fallback));
          if (hint) hint.hidden = true;
        });
    });
  }

  /* ---------------- 10. 全站排行榜 ---------------- */
  function paintRank() {
    var box = $('[data-rank-list]');
    if (!box) return;
    var games = (S.games || []).slice().sort(function (a, b) { return heatOf(b) - heatOf(a); });
    var max = 0;
    games.forEach(function (g) { max = Math.max(max, heatOf(g)); });

    box.innerHTML = '';
    if (!games.length) {
      var empty = document.createElement('p');
      empty.className = 'rank-empty';
      empty.textContent = '工坊还空着，等第一件作品上线。';
      box.appendChild(empty);
    }

    games.forEach(function (g, i) {
      var n = heatOf(g);
      var row = document.createElement('a');
      row.className = 'rank-row';
      row.href = g.href;
      row.setAttribute('aria-label', '第 ' + (i + 1) + ' 名 ' + g.name + '，打开 ' + n + ' 次');
      var pct = max > 0 ? Math.max(4, Math.round((n / max) * 100)) : 4;
      row.innerHTML =
        '<span class="rank-no">' + (i + 1) + '</span>' +
        '<img class="rank-ico" src="' + iconOf(g) + '" alt="" width="40" height="40" loading="lazy">' +
        '<span class="rank-main">' +
          '<span class="rank-title"><b>' + g.name + '</b><em>' + g.tag + '</em></span>' +
          '<span class="rank-bar"><i style="width:' + pct + '%"></i></span>' +
          '<span class="rank-sub">' + g.author + ' · 上线 ' + g.since + '</span>' +
        '</span>' +
        '<span class="rank-num"><b>' + n + '</b><span>打开次数</span></span>';
      row.addEventListener('click', function () { countOpen(g.slug); });
      box.appendChild(row);
    });

    var total = $('[data-rank-total]');
    if (total) total.textContent = countPlays().toLocaleString('zh-CN');
    var state = $('[data-rank-state]');
    if (state) {
      state.textContent = opens.live
        ? '云端统计已同步 · 从工坊或榜单点进作品都会加一次'
        : '云端统计没连上，这里显示本机打开次数';
    }
  }

  /* ---------------- 11. 设置面板 ---------------- */
  var panel = null;

  function openSettings() {
    if (!panel) return;
    panel.classList.add('is-open');
    $$('[data-settings-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
  }
  function closeSettings() {
    if (!panel) return;
    panel.classList.remove('is-open');
    $$('[data-settings-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function syncSettingsUI() {
    $$('[data-set-theme]').forEach(function (b) {
      var on = b.dataset.setTheme === themeMode() || (b.dataset.setTheme === 'auto' && !settings.theme);
      b.classList.toggle('is-on', !!on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-set-style]').forEach(function (b) {
      var on = b.dataset.setStyle === (settings.style === 'flat' ? 'flat' : 'glass');
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-set-accent]').forEach(function (b) {
      var on = b.dataset.setAccent === (settings.accent || 'clay');
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-set-date]').forEach(function (b) {
      var on = settings.date !== false;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-set-sec]').forEach(function (b) {
      var on = settings.sec !== false;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function bindSettings() {
    panel = $('[data-settings]');
    if (!panel) return;

    $$('[data-settings-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        panel.classList.contains('is-open') ? closeSettings() : openSettings();
      });
    });
    $$('[data-settings-close]').forEach(function (b) {
      b.addEventListener('click', closeSettings);
    });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && !e.target.closest('[data-settings-toggle]')) closeSettings();
    });

    $$('[data-set-theme]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.theme = b.dataset.setTheme;
        write(KEY_SET, settings);
        applyTheme();
        syncSettingsUI();
      });
    });
    $$('[data-set-style]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.style = b.dataset.setStyle;
        write(KEY_SET, settings);
        applyTheme();
        syncSettingsUI();
      });
    });
    $$('[data-set-accent]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.accent = b.dataset.setAccent;
        write(KEY_SET, settings);
        applyTheme();
        syncSettingsUI();
      });
    });
    $$('[data-set-date]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.date = settings.date === false;
        write(KEY_SET, settings);
        applyTheme();
        syncSettingsUI();
      });
    });
    $$('[data-set-sec]').forEach(function (b) {
      b.addEventListener('click', function () {
        settings.sec = settings.sec === false;
        write(KEY_SET, settings);
        applyTheme();
        syncSettingsUI();
      });
    });
    var reset = $('[data-set-reset]');
    if (reset) {
      reset.addEventListener('click', function () {
        settings = { theme: 'auto', style: 'glass', accent: 'clay', date: true, sec: true };
        write(KEY_SET, settings);
        applyTheme();
        syncSettingsUI();
      });
    }
    syncSettingsUI();
  }

  /* ---------------- 12. 键盘 ---------------- */
  function bindKeys() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (detail && !detail.hidden) closeDetail();
        else if (tilesView && tilesView.classList.contains('is-open')) closeTiles();
        closeSettings();
        closeEngineMenu();
      }
      if (e.key === '/' && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) {
        var q = $('[data-q]');
        if (q && !tilesView) { e.preventDefault(); q.focus(); }
      }
    });
  }

  /* ---------------- 13. 启动 ---------------- */
  function init() {
    applyTheme();
    paintDate();
    tick();
    setInterval(tick, 1000);
    if (mqDark && mqDark.addEventListener) {
      mqDark.addEventListener('change', function () { if (themeMode() === 'auto') applyTheme(); });
    }

    renderLinks();
    renderEngine();
    $$('[data-theme-toggle]').forEach(function (b) { b.addEventListener('click', toggleTheme); });

    bumpVisit();
    paintStats();
    paintTiles();
    paintRank();
    loadOpens();
    loadIntros();

    bindStatusDock();
    bindTiles();
    bindSettings();
    bindKeys();

    var pick = $('[data-pick]');
    if (pick) {
      pick.addEventListener('click', function () {
        var g = (S.games || [])[0];
        if (g) countOpen(g.slug);
      });
    }

    if (location.hash === '#tiles') openTiles(false, true);

    var form = $('[data-search]');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        runSearch($('[data-q]').value);
      });
    }
    var engBtn = $('[data-engine-trigger]');
    if (engBtn) {
      engBtn.addEventListener('click', function () {
        var menu = $('[data-engine-menu]');
        if (menu && menu.hidden) openEngineMenu(); else closeEngineMenu();
      });
    }
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search')) closeEngineMenu();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
