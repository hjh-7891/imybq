/* =========================================================
   Quiz Lab 小站 · 主题色单一真源
   首屏内联脚本与 main.js 共用这一份派生规则，避免闪色。
   ========================================================= */
(function () {
  var PALETTE = {
    clay:   { label: '陶土橙', accent: '#e2552d', accent2: '#f2764a' },
    moss:   { label: '松墨绿', accent: '#2f6e5b', accent2: '#4a8a73' },
    indigo: { label: '靛青蓝', accent: '#3b5ba9', accent2: '#5a78c4' },
    plum:   { label: '梅子紫', accent: '#8d4a86', accent2: '#a96ba6' }
  };

  function rgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(hex) {
    var c = rgb(hex).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function alpha(hex, a) {
    var c = rgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  /* 把强调色写进 CSS 变量；dark 决定透明底与文字反色的强度 */
  function apply(root, key, dark) {
    var p = PALETTE[key] || PALETTE.clay;
    root.style.setProperty('--accent', p.accent);
    root.style.setProperty('--accent-2', p.accent2);
    root.style.setProperty('--accent-soft', alpha(p.accent, dark ? 0.2 : 0.12));
    root.style.setProperty('--accent-wash', alpha(p.accent, dark ? 0.12 : 0.07));
    root.style.setProperty('--accent-glow', alpha(p.accent, dark ? 0.28 : 0.18));
    root.style.setProperty('--accent-ink', luminance(p.accent) > 0.62 ? '#1a2130' : '#ffffff');
    root.setAttribute('data-accent', key);
  }

  window.SITE_THEME = { PALETTE: PALETTE, apply: apply, alpha: alpha };
})();
