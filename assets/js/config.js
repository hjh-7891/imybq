/* =========================================================
   杨不尖的小站 · 站点配置
   站名、版本、常用入口、作品列表都在这里改。
   ========================================================= */
window.SITE = {
  name: '杨不尖的小站',
  short: '杨不尖的小站',
  tagline: '一间自己搭的小站：一台时钟、一个搜索框，和一堆没做完的想法。',
  founded: '2026-12-14',      /* 建站日，用于「已运行」天数 */
  version: 'v3.0.0',
  updated: '2026-12-25',
  author: '杨博骞',
  contact: 'panjuyu_0324@qq.com',

  /* 状态栏里的作品数由 games 长度自动算 */

  /* 搜索：只做跳转，不记录搜索词 */
  engines: [
    { id: 'bing',   label: '必应',       url: 'https://www.bing.com/search?q=' },
    { id: 'baidu',  label: '百度',       url: 'https://www.baidu.com/s?wd=' },
    { id: 'google', label: '谷歌',       url: 'https://www.google.com/search?q=' },
    { id: 'ddg',    label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' }
  ],

  /* 常用入口 */
  links: [
    { name: '创意工坊', desc: '看全部作品', icon: 'grid',  target: 'index.html#tiles' },
    { name: '排行榜',   desc: '按打开次数', icon: 'bars',  target: 'rank.html' },
    { name: '关于本站', desc: '怎么做的',   icon: 'info',  target: 'about.html' }
  ],

  /* 创意工坊作品：加作品就往这里追加一项
     slug 用于 /api/opens 计数与 introduce 目录推断 */
  games: [],

  /* 工坊排序默认值：recommend / hot / new */
  defaultSort: 'recommend'
};
