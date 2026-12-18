/* =========================================================
   Quiz Lab 小站 · 交互
   时钟 / 搜索 / 工坊 / 作品详情 / 状态统计 / 设置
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

  var stats = read(KEY_STATS, { total: 0, today: 0, date: '', plays: 0, opens: {} });

  /* ---------------------------------------------------------
     1. 主题
     --------------------------------------------------------- */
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
    if (m === 'auto') return isDark() ? '夜间' : '纸感';
    return m === 'night' ? '夜间' : '纸感';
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

    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? '切换到纸感模式' : '切换到夜间模式');
      var lab = $('[data-theme-label]', btn);
      if (lab) lab.textContent = dark ? '纸感' : '夜读';
    });
    syncSettingsUI();
  }

  function setSetting(key, val) {
    settings[key] = val;
    write(KEY_SET, settings);
    applyTheme();
  }

  function toggleTheme() {
    setSetting('theme', isDark() ? 'paper' : 'night');
  }

  /* ---------------------------------------------------------
     2. 时钟与日期
     --------------------------------------------------------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function tick() {
    var d = new Date();
    var hm = $('[data-clock]');
    var sec = $('[data-sec]');
    if (hm) hm.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
    if (sec) sec.textContent = ':' + pad(d.getSeconds());
  }

  function paintDate() {
    var el = $('[data-date]');
    if (!el) return;
    var d = new Date();
    var wd = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
    el.textContent = d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日 星期' + wd;
  }

  /* ---------------------------------------------------------
     3. 搜索
     --------------------------------------------------------- */
  var engines = S.engines || [];
  var currentEngine = engines.filter(function (e) { return e.id === settings.eng; })[0] || engines[0];

  function renderEngine() {
    var name = $('[data-engine-name]');
    if (name && currentEngine) name.textContent = currentEngine.label;
    var menu = $('[data-engine-menu]');
    if (!menu) return;
    menu.innerHTML = '';
    engines.forEach(function (e) {
      var b = document.createElement('button');
      b.type = 'button';
      b.dataset.engine = e.id;
      b.innerHTML = '<span>' + e.label + '</span>' + (e.id === (currentEngine && currentEngine.id) ? '<span class="tick">已选</span>' : '');
      b.addEventListener('click', function () {
        currentEngine = e;
        setSetting('eng', e.id);
        renderEngine();
        closeEngineMenu();
        var q = $('[data-q]');
        if (q) q.focus();
      });
      menu.appendChild(b);
    });
  }

  function openEngineMenu() {
    var menu = $('[data-engine-menu]');
    var btn = $('[data-engine-trigger]');
    if (!menu || !btn) return;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  }
  function closeEngineMenu() {
    var menu = $('[data-engine-menu]');
    var btn = $('[data-engine-trigger]');
    if (!menu || !btn) return;
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  }

  function looksLikeUrl(v) {
    if (/\s/.test(v)) return false;
    if (/^https?:\/\//i.test(v)) return true;
    return /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v);
  }

  function runSearch(v) {
    var q = String(v || '').trim();
    if (!q) return;
    if (looksLikeUrl(q)) {
      var url = /^https?:\/\//i.test(q) ? q : 'https://' + q;
      window.open(url, '_blank', 'noopener');
      return;
    }
    var base = currentEngine ? currentEngine.url : 'https://www.bing.com/search?q=';
    window.open(base + encodeURIComponent(q), '_blank', 'noopener');
  }

  /* ---------------------------------------------------------
     4. 常用入口
     --------------------------------------------------------- */
  function renderLinks() {
    var box = $('[data-links]');
    if (!box || !S.links) return;
    box.innerHTML = '';
    S.links.forEach(function (l) {
      var a = document.createElement('a');
      a.className = 'chip';
      a.href = l.target;
      if (!l.rel) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (l.icon || '') + '</svg>' +
        '<b>' + l.name + '</b><small>' + (l.desc || '') + '</small>';
      box.appendChild(a);
    });
  }

  /* ---------------------------------------------------------
     5. 状态统计
     --------------------------------------------------------- */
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

  function countPlays() {
    if (opens.live) return totalOpens();
    var sum = 0;
    (S.games || []).forEach(function (g) { sum += localOpen(g.slug); });
    return sum;
  }

  /* ---------------------------------------------------------
     2.5 打开次数：全站云端统计，连不上就退回本机
     --------------------------------------------------------- */
  var opens = { totals: {}, updated: 0, live: false };

  function localOpen(slug) {
    return Number((stats.opens || {})[slug]) || 0;
  }

  /* 一件作品的打开次数：云端优先，退回本机 */
  function openCount(slug) {
    if (opens.live) return Number(opens.totals[slug]) || 0;
    return localOpen(slug);
  }

  /* 热度 = 打开次数；云端没连上时先按 config.js 里的 hot 排 */
  function heatOf(g) {
    if (!g) return 0;
    if (opens.live) return openCount(g.slug);
    return Number(g.hot) || 0;
  }

  /* 全站总次数只算站内还挂着的作品，下线的 slug 不进总数 */
  function totalOpens() {
    var sum = 0;
    (S.games || []).forEach(function (g) { sum += Number(opens.totals[g.slug]) || 0; });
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

  /* 记一次打开：本机先加，再报给 /api/opens */
  function countOpen(slug) {
    if (!slug) return;
    stats.plays = (Number(stats.plays) || 0) + 1;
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

  /* 旧名字保留，内部走 countOpen */
  function bumpPlay(slug) { countOpen(slug); }

  function daysSince(dateStr) {
    var t0 = new Date(String(dateStr).replace(/-/g, '/') + ' 00:00:00').getTime();
    if (isNaN(t0)) return 0;
    return Math.max(0, Math.floor((Date.now() - t0) / 86400000));
  }

  function paintStats() {
    var days = $('[data-stat="days"]');
    if (days) days.textContent = daysSince(S.founded || '2026-12-14');
    var founded = $('[data-founded]');
    if (founded && S.founded) founded.textContent = S.founded.replace(/-/g, '.');

    var total = $('[data-stat="total"]');
    if (total) total.textContent = (Number(stats.total) || 0).toLocaleString('zh-CN');
    var today = $('[data-stat="today"]');
    if (today) today.textContent = Number(stats.today) || 0;

    var qs = $('[data-stat="works"]');
    if (qs) qs.textContent = (S.games || []).length;
    var plays = $('[data-stat="plays"]');
    if (plays) plays.textContent = countPlays();
    var upd = $('[data-stat="updated"]');
    if (upd) upd.textContent = (S.updated || '12.18').replace(/-/g, '.').replace(/^2026\./, '');

    var ver = $('[data-stat="version"]');
    if (ver) ver.textContent = S.version || 'v1.0.0';
    var years = $('[data-years]');
    if (years) years.textContent = new Date().getFullYear();
  }

  function bindStatusDock() {
    var dock = $('[data-status-dock]');
    if (!dock) return;
    var trigger = $('[data-status-trigger]', dock);
    var open = function () { dock.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); };
    var close = function () { dock.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); };
    trigger.addEventListener('click', function () {
      dock.classList.contains('is-open') ? close() : open();
    });
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
      var timer;
      dock.addEventListener('mouseenter', function () { clearTimeout(timer); open(); });
      dock.addEventListener('mouseleave', function () { timer = setTimeout(close, 220); });
    }
    document.addEventListener('click', function (e) {
      if (!dock.contains(e.target)) close();
    });
  }

  /* ---------------------------------------------------------
     6. 创意工坊
     --------------------------------------------------------- */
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

  function paintTiles() {
    var grid = $('[data-tiles-track]');
    if (!grid) return;
    var list = sortGames(S.games || []);
    grid.innerHTML = '';
    if (!list.length) {
      var empty = document.createElement('p');
      empty.className = 'tiles-empty';
      empty.textContent = '工坊还空着，先做一件作品吧。';
      grid.appendChild(empty);
      return;
    }
    list.forEach(function (g) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';
      btn.setAttribute('aria-label', '查看作品：' + g.name);
      btn.dataset.slug = g.slug;
      var plays = openCount(g.slug);
      btn.innerHTML =
        '<img class="tile-ico" src="' + g.icon + '" alt="" width="56" height="56" loading="lazy">' +
        '<h3 class="tile-name">' + g.name + '</h3>' +
        '<p class="tile-desc">' + g.desc + '</p>' +
        '<div class="tile-meta">' +
          '<span class="tile-tag">' + g.tag + '</span>' +
          '<span>' + g.author + '</span>' +
          '<span class="tile-hot" title="热度按全站打开次数计算">打开 ' + plays + ' 次</span>' +
        '</div>';
      btn.addEventListener('click', function () { openDetail(g); });
      grid.appendChild(btn);
    });

    /* 末尾放一张虚线空位，提示工坊还会继续加作品 */
    var more = document.createElement('div');
    more.className = 'tile tile-more';
    more.setAttribute('aria-hidden', 'true');
    more.innerHTML = '<span class="tile-more-plus">+</span><span>下一件作品<br>整理中</span>';
    grid.appendChild(more);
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
      /* 直接用 #tiles 打开时不重放滑入 */
      root.classList.add('tiles-instant');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { root.classList.remove('tiles-instant'); });
      });
    }
    tilesView.classList.add('is-open');
    tilesView.removeAttribute('inert');
    tilesView.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    markNav('tiles');
    if (pushHash !== false && location.hash !== '#tiles') {
      try { history.pushState({ view: 'tiles' }, '', '#tiles'); } catch (e) { location.hash = '#tiles'; }
    }
    var back = $('[data-tiles-back]');
    if (back) back.focus({ preventScroll: true });
  }

  function closeTiles(popHash) {
    if (!tilesView) return;
    var wasOpen = tilesView.classList.contains('is-open');
    tilesView.classList.remove('is-open');
    tilesView.setAttribute('inert', '');
    tilesView.setAttribute('aria-hidden', 'true');
    markNav('home');

    /* 整屏面板向下滑出，滑完再解锁页面，避免背景滚动条突然出现 */
    if (wasOpen) {
      var done = false;
      var unlock = function () {
        if (done) return;
        done = true;
        document.body.classList.remove('is-locked');
        tilesView.removeEventListener('transitionend', onEnd);
      };
      var onEnd = function (e) {
        if (e.target === tilesView && e.propertyName === 'transform') unlock();
      };
      tilesView.addEventListener('transitionend', onEnd);
      setTimeout(unlock, 620);
    } else {
      document.body.classList.remove('is-locked');
    }

    if (popHash !== false && location.hash === '#tiles') {
      try { history.pushState({ view: 'home' }, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
    }
  }

  function markNav(view) {
    $$('[data-nav] a').forEach(function (a) {
      a.classList.toggle('is-active', a.dataset.nav === view);
    });
  }

  /* 作品详情 */
  var detail = null;
  var lastFocus = null;

  function openDetail(g) {
    if (!detail) return;
    lastFocus = document.activeElement;
    $('[data-detail-icon]').src = g.icon;
    $('[data-detail-icon]').alt = g.name;
    $('[data-detail-name]').textContent = g.name;
    $('[data-detail-tag]').textContent = g.tag;
    $('[data-detail-author]').textContent = g.author;
    $('[data-detail-since]').textContent = '上线 ' + g.since;
    var plays = openCount(g.slug);
    $('[data-detail-views]').textContent = (opens.live ? '全站打开 ' : '本机打开 ') + plays + ' 次';
    $('[data-detail-desc]').textContent = g.desc;

    var fields = $('[data-detail-fields]');
    fields.innerHTML = '';
    (g.fields || []).forEach(function (f) {
      var row = document.createElement('div');
      row.className = 'tile-field';
      row.innerHTML = '<span>' + f.k + '</span><span>' + f.v + '</span>';
      fields.appendChild(row);
    });
    fields.hidden = !(g.fields && g.fields.length);

    var go = $('[data-detail-go]');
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
    if (!tilesView) return;

    $$('[data-to-tiles]').forEach(function (b) {
      b.addEventListener('click', function () { openTiles(); });
    });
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
    if (location.hash === '#tiles') openTiles(false, true);
  }

  /* ---------------------------------------------------------
     7. 设置面板
     --------------------------------------------------------- */
  var panel = null;

  function syncSettingsUI() {
    if (!panel) return;
    $$('[data-set-theme]', panel).forEach(function (b) {
      var on = b.dataset.setTheme === themeMode();
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-set-style]', panel).forEach(function (b) {
      var on = b.dataset.setStyle === (settings.style === 'flat' ? 'flat' : 'glass');
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-set-accent]', panel).forEach(function (b) {
      var on = b.dataset.setAccent === (settings.accent || 'clay');
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var ds = $('[data-set-date]', panel);
    if (ds) ds.setAttribute('aria-checked', settings.date ? 'true' : 'false');
    var ss = $('[data-set-sec]', panel);
    if (ss) ss.setAttribute('aria-checked', settings.sec ? 'true' : 'false');
  }

  function openSettings() {
    if (!panel) return;
    panel.classList.add('is-open');
    panel.removeAttribute('inert');
    $$('[data-settings-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    var first = $('button', panel);
    if (first) first.focus({ preventScroll: true });
  }
  function closeSettings() {
    if (!panel) return;
    panel.classList.remove('is-open');
    panel.setAttribute('inert', '');
    $$('[data-settings-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }

  function bindSettings() {
    panel = $('[data-settings]');
    if (!panel) return;
    panel.setAttribute('inert', '');
    $$('[data-settings-toggle]').forEach(function (b) {
      b.addEventListener('click', function () {
        panel.classList.contains('is-open') ? closeSettings() : openSettings();
      });
    });
    $$('[data-settings-close]').forEach(function (b) { b.addEventListener('click', closeSettings); });

    $$('[data-set-theme]', panel).forEach(function (b) {
      b.addEventListener('click', function () { setSetting('theme', b.dataset.setTheme); });
    });
    $$('[data-set-style]', panel).forEach(function (b) {
      b.addEventListener('click', function () { setSetting('style', b.dataset.setStyle); });
    });
    $$('[data-set-accent]', panel).forEach(function (b) {
      b.addEventListener('click', function () { setSetting('accent', b.dataset.setAccent); });
    });
    var ds = $('[data-set-date]', panel);
    if (ds) ds.addEventListener('click', function () { setSetting('date', !settings.date); });
    var ss = $('[data-set-sec]', panel);
    if (ss) ss.addEventListener('click', function () { setSetting('sec', !settings.sec); });

    var reset = $('[data-set-reset]', panel);
    if (reset) reset.addEventListener('click', function () {
      settings = { theme: 'auto', style: 'glass', accent: 'clay', date: true, sec: true, eng: (currentEngine && currentEngine.id) };
      write(KEY_SET, settings);
      applyTheme();
    });

    syncSettingsUI();
  }

  /* ---------------------------------------------------------
     8. 键盘
     --------------------------------------------------------- */
  function bindKeys() {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (panel && panel.classList.contains('is-open')) { closeSettings(); return; }
        if (detail && !detail.hidden) { closeDetail(); return; }
        if (tilesView && tilesView.classList.contains('is-open')) { closeTiles(); return; }
        closeEngineMenu();
      }
      if (e.key === '/' && !/input|textarea/i.test((e.target.tagName || ''))) {
        var q = $('[data-q]');
        if (q && (!tilesView || !tilesView.classList.contains('is-open'))) { e.preventDefault(); q.focus(); }
      }
    });
  }

  /* ---------------------------------------------------------
     9. 作品介绍卡（读各目录的 introduce.txt）
     --------------------------------------------------------- */
  function parseIntro(text) {
    var data = { points: [] };
    String(text || '').split(/\r?\n/).forEach(function (raw) {
      var line = raw.trim();
      if (!line || line.charAt(0) === '#') return;
      if (line.charAt(0) === '-' || line.charAt(0) === '·') {
        var p = line.replace(/^[-·]\s*/, '').trim();
        if (p) data.points.push(p);
        return;
      }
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
    var name = data.name || fallback.name;
    var link = data.link || 'index.html';
    a.href = dir + link.replace(/^\/+/, '');
    a.setAttribute('aria-label', '打开' + name);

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
    var b = document.createElement('b');
    b.textContent = name;
    body.appendChild(b);

    if (data.tag) {
      var tag = document.createElement('span');
      tag.className = 'intro-tag';
      tag.textContent = data.tag;
      b.appendChild(tag);
    }

    var p = document.createElement('span');
    p.className = 'intro-text';
    p.textContent = data.summary || fallback.desc || '';
    body.appendChild(p);

    if (data.points && data.points.length) {
      var ul = document.createElement('span');
      ul.className = 'intro-points';
      ul.innerHTML = data.points.slice(0, 3).map(function (x) {
        return '<i>' + x.replace(/[<>&]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]; }) + '</i>';
      }).join('');
      body.appendChild(ul);
    }

    var meta = document.createElement('span');
    meta.className = 'intro-meta';
    meta.textContent = [data.author || fallback.author, data.since || fallback.since].filter(Boolean).join(' · ');
    body.appendChild(meta);

    a.appendChild(body);
    return a;
  }

  function loadIntros() {
    var grid = $('[data-intro-grid]');
    if (!grid) return;
    var games = (S.games || []).slice();
    var hint = $('[data-intro-hint]');

    games.forEach(function (g) {
      var href = g.href || '';
      var dir = href.replace(/[^/]*$/, '');
      if (!dir) dir = '2ndpage/' + g.slug + '/';

      var fallback = { name: g.name, desc: g.desc, author: g.author, since: g.since };

      fetch(dir + 'introduce.txt', { cache: 'no-cache' })
        .then(function (r) {
          if (!r.ok) throw new Error('no file');
          return r.text();
        })
        .then(function (text) {
          var data = parseIntro(text);
          if (!data.name) data.name = g.name;
          grid.appendChild(introCard(data, dir, fallback));
        })
        .catch(function () {
          /* 没写 introduce.txt 或离线打不开时，退回 config.js 里的简介 */
          grid.appendChild(introCard({ image: 'off', summary: g.desc }, dir, fallback));
          if (hint) hint.hidden = true;
        });
    });
  }

  /* ---------------------------------------------------------
     9.5 全站排行榜（按打开次数 / 热度排）
     --------------------------------------------------------- */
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
        '<img class="rank-ico" src="' + g.icon + '" alt="" width="40" height="40" loading="lazy">' +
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
        ? '云端统计已同步 · 每次从工坊或榜单进作品都会加一次'
        : '云端统计没连上，这里显示本机打开次数';
    }
  }

  /* ---------------------------------------------------------
     10. 启动
     --------------------------------------------------------- */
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
    $$('[data-theme-toggle]').forEach(function (b) {
      b.addEventListener('click', toggleTheme);
    });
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
        menu && menu.hidden ? openEngineMenu() : closeEngineMenu();
      });
    }
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.search')) closeEngineMenu();
    });

    var pick = $('[data-pick]');
    if (pick) {
      pick.addEventListener('click', function () {
        var g = (S.games || [])[0];
        if (g) bumpPlay(g.slug);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
