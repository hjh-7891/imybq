/* =========================================================
   强调色派生：一套色值派生出 wash / glow / ink
   首屏内联脚本与运行期共用，改这里就够。
   ========================================================= */
(function () {
  'use strict';

  var PALETTES = {
    clay:   { accent: '#e2552d', wash: 'rgba(226, 85, 45, 0.10)', glow: 'rgba(226, 85, 45, 0.28)', ink: '#ffffff' },
    moss:   { accent: '#2f6e5b', wash: 'rgba(47, 110, 91, 0.10)', glow: 'rgba(47, 110, 91, 0.26)',  ink: '#ffffff' },
    indigo: { accent: '#3b5ba9', wash: 'rgba(59, 91, 169, 0.10)', glow: 'rgba(59, 91, 169, 0.26)',  ink: '#ffffff' },
    plum:   { accent: '#8d4a86', wash: 'rgba(141, 74, 134, 0.10)', glow: 'rgba(141, 74, 134, 0.26)', ink: '#ffffff' }
  };

  function apply(root, key, dark) {
    var p = PALETTES[key] || PALETTES.clay;
    root.style.setProperty('--accent', p.accent);
    root.style.setProperty('--accent-wash', p.wash);
    root.style.setProperty('--accent-glow', p.glow);
    root.style.setProperty('--accent-ink', p.ink);
    if (dark) root.setAttribute('data-theme', 'night');
    return p;
  }

  window.SITE_THEME = { apply: apply, palettes: PALETTES };
})();
