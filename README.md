# 杨不尖的小站 · v3.0.0

纯静态小站，部署在 Cloudflare Pages；`functions/api/opens.js` 提供全站打开次数接口。

## 页面

| 路径 | 内容 |
| --- | --- |
| `/index.html` | 起始页：只有日期、大时钟、多引擎搜索一屏；`#tiles` 打开整屏滑入的创意工坊 |
| `/rank.html` | 全站排行榜，按作品累计打开次数排（热度 = 打开次数） |
| `/about.html` | 关于本站 |
| `/changelog.html` | 更新记录 |
| `/2ndpage/index.html` | 作品目录说明；作品本体在 `/2ndpage/<项目名>/index.html` |

## 文件树

```
index.html  rank.html  about.html  changelog.html
2ndpage/
  index.html            作品目录说明页
  <项目名>/
    index.html          作品入口
    introduce.txt       介绍卡数据（自动读取）
    introduce.png       介绍卡缩略图（可选）
assets/
  css/style.css
  js/config.js          站点配置：站名、版本、games、links、engines
  js/theme.js           四套强调色
  js/main.js            时钟 / 搜索 / 工坊 / 详情 / introduce 卡 / 打开次数 / 排行榜 / 设置
  img/logo.svg  img/placeholder.svg
functions/api/opens.js  打开次数接口
_headers                安全头与缓存头
.assetsignore           不上传的文件
deploy-cloudflare.ps1   一键部署脚本
```

## 加一件作品

1. 新建 `2ndpage/<slug>/`，入口写 `index.html`。
2. 目录里放 `introduce.txt`，可选 `introduce.png`（工坊卡片会自动读取 `名称 / 简介 / 标签 / 图` 覆盖 config 里的同名字段）。
3. 在 `assets/js/config.js` 的 `games` 里加一项：

```js
{
  slug: 'math-drill',            // 只允许字母数字下划线短横线，统计键用它
  name: '心算挑战',
  href: '2ndpage/math-drill/index.html',
  icon: '2ndpage/math-drill/introduce.png',   // 可省略，省略用占位图
  desc: '一句话简介，introduce.txt 读不到时用它兜底',
  tag: '数学',
  author: '杨博骞',
  since: '2026-12-20',
  fields: [ { k: '题量', v: '20 题' }, { k: '限时', v: '25 秒/题' } ]
}
```

`introduce.txt` 每行 `键: 值`，键可用 `名称 / 简介 / 作者 / 上线 / 标签 / 图 / 条数 / 时长`，`#` 开头是注释：

```
名称: 心算挑战
简介: 25 秒一道，答对回血，连击加倍。
作者: 杨博骞
上线: 2026-12-20
标签: 数学
图: introduce.png
```

作品页里的「回小站」按钮指向 `../../index.html#tiles`。

## 打开次数与排行榜

- 接口：`GET /api/opens` 读统计；`POST /api/opens`，body `{ "slug": "math-drill" }`，让该作品 +1。
- 存储：KV 绑定名 **`RANK`**，键 `opens:totals`，值为 `{ "totals": { "slug": n }, "updated": 时间戳 }`。
- 限流：同一 IP 每分钟最多 60 次（`opens:rl:<ip>`，TTL 60 秒）。
- 没绑 KV 或离线时，前端自动退回本机 `localStorage` 计数，页面不会报错。

## 部署到 Cloudflare Pages

构建输出目录就是**项目根目录 `.`**（纯静态，没有构建步骤；`functions/` 由 Pages 自动识别为 Functions）。

1. 登录（只需一次，会开浏览器授权）：

```powershell
npx wrangler@latest login
```

2. 建 KV 命名空间：

```powershell
npx wrangler@latest kv namespace create RANK
```

记下返回的 `id`。

3. 发布（脚本里已封装，也可直接跑命令）：

```powershell
cd D:\quiz-lab
.\deploy-cloudflare.ps1 -Project rocket-quiz
# 等价于：npx wrangler@latest pages deploy . --project-name=rocket-quiz
```

4. 绑 KV：Dashboard → Workers & Pages → 该项目 → **Settings → Functions → KV namespace bindings → Add binding**，
   Variable name 填 **`RANK`**，选刚建的命名空间，保存后重新部署一次。

   已有 `wrangler.toml` 时也可以写成：

```toml
name = "rocket-quiz"
pages_build_output_dir = "."

[[kv_namespaces]]
binding = "RANK"
id = "<你的命名空间 id>"
```

5. 验证：`https://<项目名>.pages.dev/api/opens` 返回 `{"ok":true,"totals":{...}}`；若返回 `kv_missing`，说明绑定名不是 `RANK`。

## 本地预览

```powershell
node -e "const h=require('http'),f=require('fs'),p=require('path');h.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);let fp=p.join('D:/quiz-lab',u);try{if(f.statSync(fp).isDirectory())fp=p.join(fp,'index.html')}catch(e){s.writeHead(404);return s.end()}f.readFile(fp,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.txt':'text/plain; charset=utf-8'}[p.extname(fp)]||'application/octet-stream'});s.end(b)})}).listen(8124)"
```

然后打开 `http://127.0.0.1:8124`。（本地静态服务没有 `/api/opens`，页面会走本机计数。）

## 说明

- 站名「杨不尖的小站」，作者杨博骞，投稿邮箱 `panjuyu_0324@qq.com`。
- 设置（主题 / 风格 / 强调色 / 秒与日期）只存本机 localStorage，键 `qlab:settings`。
- `.assetsignore` 已排除 README、部署脚本等，**不要排除 `_headers`**，否则安全头不会生效。
