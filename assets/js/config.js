/* =========================================================
   杨不尖的小站 · 站点配置
   站名、版本、常用入口、作品列表都只改这个文件。
   ========================================================= */
window.SITE = {
  name: '杨不尖的小站',
  short: '杨不尖的小站',
  tagline: '一间自己搭的小站：一件速算作品、一张云端榜，和一堆没做完的想法。',
  founded: '2026-12-14',      // 建站日，用于「已运行」天数
  version: 'v2.2.0',
  updated: '2026-12-18',
  author: '杨博骞',
  contact: 'panjuyu_0324@qq.com',
  repo: '',                    // 有仓库地址就填在这里，关于页会显示

  /* 作品数量，用于状态栏 */
  stats: { works: 1 },

  /* 搜索：只做跳转，不保存搜索词 */
  engines: [
    { id: 'bing',   label: '必应',       url: 'https://www.bing.com/search?q=' },
    { id: 'baidu',  label: '百度',       url: 'https://www.baidu.com/s?wd=' },
    { id: 'google', label: '谷歌',       url: 'https://www.google.com/search?q=' },
    { id: 'ddg',    label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' }
  ],

  /* 常用入口 */
  links: [
    { name: '心算挑战', desc: '四档心算连打', icon: '<path d="M4 7h16M4 12h16M4 17h10"/>', target: '2ndpage/math/index.html', rel: true },
    { name: '排行榜',   desc: '全站热度榜',   icon: '<path d="M4 20h4v-7H4zM10 20h4V4h-4zM16 20h4v-11h-4z"/>', target: 'rank.html', rel: true },
    { name: '关于本站', desc: '怎么做的',     icon: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>', target: 'about.html', rel: true }
  ],

  /* 创意工坊作品：加作品往这里追加一项即可 */
  games: [
    {
      slug: 'math',
      name: '心算挑战',
      tag: '数学速算',
      author: '杨博骞',
      since: '2026-12-07',
      icon: 'assets/img/math-icon.svg',
      href: '2ndpage/math/index.html',
      hot: 78,
      desc: '不限题数的口算连打。小学 10 秒、初中 25 秒、高中 35 秒、大学 60 秒四档限时，每题按难度给 200–425 分；答错或超时扣一份错题额度，额度归零先答一道复活赛题，答对回一份额度。结算逐题给出错题的解题步骤，成绩分难度进云端榜，另有作弊名单公示与封禁提示。',
      fields: [
        { k: '难度', v: '小学 10 秒 / 200 分 · 初中 25 秒 / 250 分 · 高中 35 秒 / 325 分 · 大学 60 秒 / 425 分' },
        { k: '容错', v: '四档分别为 4 / 5 / 6 / 8 份额度，复活赛 2 次' },
        { k: '结算', v: '逐题列出错题答案与运算步骤，可查每局记录' },
        { k: '反作弊', v: '服务端判定 + 作弊名单公示，封禁期间提交会提示剩余时间' }
      ]
    }
  ],

  /* 工坊排序默认值 */
  defaultSort: 'recommend'
};
