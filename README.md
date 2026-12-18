# 杨不尖的小站

一间自己搭的静态小站：首页首屏只有日期、大时钟、介绍语和多引擎搜索，推荐作品卡、常用入口与作品介绍卡都在首屏下方；继续向下进入创意工坊看作品；目前只收一件作品——**心算挑战**（`/2ndpage/math/index.html`）；六科混考已下线，文件仍留在 `/2ndpage/quiz/`，只是不再作为站内入口。纯原生 HTML/CSS/JS，无框架、无构建、无第三方账号，只依赖 Cloudflare Pages（可选绑定一个 KV 做云端榜）。

- 小站版本 **v2.2.0**（2026-12-18）；心算挑战 v3.3.0；六科混考已下线（最后版本 v1.0.1）。
- 建站日 2026-12-14，署名 杨博骞，联系 `panjuyu_0324@qq.com`。

## 页面

| 路径 | 内容 |
| --- | --- |
| `/` | 起始页：日期、大时钟、搜索（必应/百度/谷歌/DuckDuckGo）、推荐作品、常用入口；底部状态栏（已运行 / 本机访问 / 作品件数与打开次数 / 最近更新与版本） |
| `/#tiles` | 创意工坊整屏浮层：推荐/热度/最新排序，点卡片弹出作品详情 |
| `/about.html` | 关于本站：站里有什么、怎么做的、数据怎么存 |
| `/changelog.html` | 更新记录：小站与每件作品分开记 |
| `/rank.html` | 全站排行榜：按作品打开次数排名，热度即打开次数 |
| `/2ndpage/quiz/index.html` | 六科混考（`#rank` 直接开排行榜，`#book` 直接开练习册） |
| `/2ndpage/math/index.html` | 心算挑战落地页 |
| `/2ndpage/math/math.html` | 心算挑战游戏本体（`#` 参数控制难度等） |
| `/2ndpage/math/info.html` | 心算挑战说明与版本 |
| `/2ndpage/<作品>/introduce.txt` | 作品介绍文本，首页卡片在刷新时自动读取 |
| `/2ndpage/<作品>/introduce.png` | 作品介绍图，卡片缩略图 |

顶栏右侧只有主题与设置：主题（跟随系统/纸感/夜读）、风格（玻璃/扁平）、强调色 4 套、日期与秒数开关。所有偏好与计数只写本机 `localStorage`（`qlab:settings`、`qlab:stats`），不上传服务器。

## 文件

```
index.html                小站首页（起始页 + 创意工坊 + 详情浮窗 + 设置）
about.html / changelog.html / rank.html  内容页（关于 / 更新记录 / 全站排行榜）
assets/css/style.css      小站全部样式（主题、风格、强调色、工坊、内容页、响应式）
assets/js/theme.js        强调色派生（首屏与运行期共用）
assets/js/config.js       站点配置：站名、版本、建站日、常用入口、作品列表、搜索引擎
assets/js/main.js         时钟、搜索、工坊、详情、状态统计、设置
assets/img/               品牌图标（32/180/512）与作品图标（math-icon.svg）
2ndpage/quiz/index.html   六科混考（HTML/CSS/JS 内联，无依赖）
2ndpage/quiz/introduce.*  六科混考的介绍文本与介绍图
2ndpage/math/index.html   心算挑战落地页
2ndpage/math/introduce.*  心算挑战的介绍文本与介绍图
2ndpage/math/math.html    心算挑战游戏
2ndpage/math/info.html    心算挑战说明与版本
2ndpage/math/admin.html   心算挑战榜单管理（密码进入，入口未在页面上公开）
2ndpage/math/anti-cheat.js  心算挑战前端反作弊上报
functions/api/opens.js    全站打开次数：GET 读、POST {slug} 自增，KV 键 opens:totals
functions/api/rank.js     六科混考云端榜：GET/POST /api/rank?g=（作品已下线，接口保留）
functions/math-api/[[path]].js  心算挑战接口：/math-api/{rank,score,health,bans,player,ticket,admin}
functions/_guard/anti-cheat.js  心算挑战服务端口令与判定
build/mkbank.js           六科题库构建器（把 build/bank/*.txt 注入题库段）
build/gen_math.js         心算题库生成器
build/bank/*.txt          六科题库源文件
build/mock-test.js        本地自测用（不参与发布）
_headers                  安全响应头（含 /2ndpage/math/* 的 CSP 与权限策略）
作品接入手册.md           新作品接入成绩榜/反作弊的完整规范（另附 PDF 版）
.assetsignore             部署时排除的文件（build/、README 等）
deploy-cloudflare.ps1     一键部署
```

## 首页的作品介绍卡

首页「常用入口」下面那一排卡片不是写死的：页面加载时会去每个作品目录读 `introduce.txt`，读到就渲染卡片，读不到（没写文件、或本地离线打开）就退回 `assets/js/config.js` 里的 `desc`。

`introduce.txt` 是纯文本，一行一个字段，`#` 开头是注释，`-` 开头是要点：

```
name: 六科混考
tag: 学科答题
author: 杨博骞
since: 2026-12-14
image: introduce.png
link: index.html
summary: 一句话简介
- 要点一
- 要点二
```

`image` 填同目录的图片名（默认 `introduce.png`），`link` 填点击后跳转的文件（默认 `index.html`，相对作品目录）。「投稿 / 联系站长」入口不在介绍网格里，它是创意工坊底部那条固定的 `a.tiles-submit`（`index.html` 里，邮箱 `panjuyu_0324@qq.com`），改它直接改那段。

## 全站排行榜与打开次数

`rank.html` 是独立的「全站排行榜」页，顶栏也挂了入口。排名不看手填数字，只看每件作品被打开多少次：

- 计数接口：`/api/opens`（`functions/api/opens.js`）。`GET` 返回 `{ ok, totals: { slug: n }, updated }`；`POST {"slug":"math"}` 让该作品 +1 并返回最新 totals。
- 存储：KV 绑定 `RANK`，键 `opens:totals`，值形如 `{"totals":{"math":12},"updated":1766...}`。KV 有读写延迟，并发自增可能少记一两次，热度看趋势够用。
- 什么时候 +1：首页推荐卡、常用入口、创意工坊详情里的「打开作品」、排行榜里点作品，各算一次。没绑 KV 或离线时退回本机 `localStorage` 的 `qlab:stats.opens`，只影响自己看到的名次。
- 热度：直接等于打开次数。工坊「热度」排序、卡片上的「打开 N 次」、详情页计数、排行榜都读同一份数据；`config.js` 里的 `hot` 只在云端连不上时作为排序种子。
- 防刷：同一 IP 每分钟最多记 60 次（KV 键 `opens:rl:<ip>`，TTL 60 秒），超出的直接丢弃并返回 429。
- 全站总次数只累加当前 `games` 里还挂着的作品，下线作品的旧计数不会混进总数。


## 接口前缀

两套成绩接口共用同一个 KV 绑定 `RANK`，靠 key 前缀区分（`quiz6:rank:*` 与心算挑战自己的 key），互不干扰：

- 六科混考：`/api/rank?g=7|8|9`
- 心算挑战：`/math-api/*`。服务端 `onRequest` 会把 `/math-api/xxx` 归一成 `/api/xxx` 再走原来的分支，所以前端只认 `/math-api/`，业务逻辑保持原样。

KV 没绑定时两个接口都返回 `local` 模式，前端自动退回本机榜，页面照常可玩。

## 改内容

- 站名、版本、建站日、常用入口、作品简介：只动 `assets/js/config.js`。
- 新增作品：`config.js` 的 `games` 数组追加一项（`slug/name/tag/author/since/icon/href/desc/fields`），页面放进对应目录，工坊卡片自动出现。
- 图标：覆盖 `assets/img/` 下文件即可。
- 六科题库：改 `build/bank/*.txt` 后跑 `node build/mkbank.js`（校验字段、按题号播种确定性打乱，再整段替换 `@BANK_START`／`@BANK_END`）。心算题库由 `node build/gen_math.js` 生成。

## 玩法要点

**六科混考**：难度即年级（7 年级 30 秒/200 分/容错 6；8 年级 25 秒/250 分/容错 5；9 年级 20 秒/300 分/容错 4）。六科共 1800 题，每档 600 题；错题额度用尽进复活赛（2 次机会，20 秒一题，答对回 1 份额度）；结算逐题列错题解析，按年级分档记最好单局。键盘 `1–4` 或 `A–D`。

**心算挑战**：四档限时（小学 10 秒、初中 25 秒、高中 35 秒、大学 60 秒），每题 250 分，答错按难度扣额度；额度归零可答一道复活赛公式题，答对回 1 份。排行榜取同难度最好单局。

## 部署

```powershell
cd E:\quiz-lab
npx wrangler@latest login
npx wrangler@latest pages deploy . --project-name=rocket-quiz
```

或用 `.\deploy-cloudflare.ps1`。之后访问 `https://rocket-quiz.pages.dev`。

启用云端榜：Dashboard → Workers & Pages → KV 建命名空间 → 项目 Settings → Functions → KV bindings 添加，**变量名必须是 `RANK`**，然后重新部署。

自定义域名：Pages → 项目 → Custom domains → 添加域名并按提示配 CNAME。

## 版本记录

- **v2.1.1（2026-12-18）**：下线六科混考，创意工坊、常用入口、推荐卡、作品介绍卡与目录页都不再出现它，首页推荐卡换成心算挑战，状态栏作品数改为 1；`/2ndpage/quiz/` 的文件与接口代码保留，只是不再挂站内入口。
- **v2.1.0（2026-12-18）**：首页收简，首屏只保留日期、时钟、介绍语与搜索框；推荐作品卡、常用入口、作品介绍卡全部下移到首屏下方，首屏高度对齐一屏，不再露出半张卡片；投稿 / 联系站长卡挪到创意工坊底部，首页介绍区只放作品卡（宽屏自动撑满）。
- **v2.0.1（2026-12-18）**：所有游戏统一收进 `/2ndpage/项目名/文件名`（六科混考 `/2ndpage/quiz/index.html`，心算挑战 `/2ndpage/math/index.html`）；工坊、常用入口、详情、关于页与站内返回链接同步改路径，接口地址不变，CSP/缓存头改挂 `/2ndpage/*`。
- **v2.0.0（2026-12-18）**：改名「杨不尖的小站」，全套换品牌图标与文案，彻底脱离 immae.top 与第三方账号脚本；心算挑战并入 `/2ndpage/math/`、接口走 `/math-api/`，与六科混考共用一次部署；导航改为 起始页 / 创意工坊 / 关于本站 / 更新记录，新增 `about.html`、`changelog.html`；状态栏改为已运行、本机访问、作品件数与打开次数、最近更新与版本。
- **v1.0.1（2026-12-18）**：改成「起始页 + 创意工坊」结构，游戏移到 `/2ndpage/quiz/`；新增详情浮窗、状态栏、主题与强调色；游戏内加「小站」返回与 `#rank`／`#book` 直达。
- **v1.0.0（2026-12-14）**：六科混考首版，1800 题、三档年级、复活赛、逐题解析、分年级榜与云端接口。
