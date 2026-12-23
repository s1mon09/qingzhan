# 轻栈 qingzhan — 建站工具推荐站（含推广位）

一个纯静态的「建站工具清单」站点：3 个分类、17 个工具、1 篇指南、1 个推广披露页。
无框架、无构建、无后端，改一个 `data/links.js` 就能把全站推广位切到你的联盟链接，直接丢 GitHub Pages 即可上线。

## 目录

```
index.html            首页（精选 6 个 + 常见问题）
hosting/index.html    建站托管：Cloudflare、Vercel、Hostinger、DigitalOcean、阿里云、腾讯云
tools/index.html      域名与工具：Namecheap、Canva、Notion、Figma、Obsidian
ai/index.html         AI 工具：ChatGPT、Claude、Gemini、DeepSeek、Perplexity、Kimi（无推广位）
news/index.html       资讯页：标签筛选 + 搜索，数据由脚本自动生成
guide/index.html      搭站指南：从零搭站的 5 个决定
disclosure/index.html 推广披露：佣金口径、选品标准、更正方式
go/index.html         出站中转页（noindex）：提示"接下来是推广链接"，再跳转
assets/style.css      全站样式（浅色 / 深色自适配）
assets/app.js         主题切换、推广角标、筛选
assets/go.js          中转页逻辑（读配置、拼 utm、跳转）
data/links.js         ★ 唯一要手工改的文件：官方链接、推广链接、每个工具的「福利」一句话
data/news.js          资讯数据（脚本生成，勿手改）
data/news.json        同一份资讯的 JSON（脚本生成）
feed.xml              RSS 订阅源（脚本生成）
scripts/fetch_news.py 资讯抓取脚本（只用标准库）
.github/workflows/update-news.yml  每 6 小时自动抓取并提交
sitemap.xml / robots.txt
404.html              独立内联样式（GitHub Pages 需要在任意路径下可用）
```

## 上线 3 步

1. 新建仓库（建议名 `qingzhan`），把本目录全部文件推到 `main` 分支。
2. 仓库 Settings → Pages → Build and deployment 选 **Deploy from a branch**，分支 `main`、目录 `/ (root)`，保存。
3. 2 分钟内可访问：`https://<你的用户名>.github.io/qingzhan/`。

然后全局替换两处占位符：

- `sitemap.xml`、`robots.txt`、各页 `<link rel="canonical">` 里的 `USERNAME.github.io/qingzhan` → 你的真实地址（绑定自定义域名后换成域名）。
- `disclosure/index.html` 里的「你的邮箱（待填写）」→ 真实邮箱。
- `404.html` 内两个 `href="/"`：项目页部署改成 `/qingzhan/`，自定义域名保持 `/`。

## 接推广链接（赚钱的部分）

打开 `data/links.js`，每个工具长这样：

```js
hostinger: {
  name: "Hostinger",
  url: "https://www.hostinger.com/",   // 官方直链，没推广链接时走这里
  affiliate: "",                        // ← 把你的推广链接填进来
  program: true,                        // 该产品有公开联盟计划
  note: "…"
}
```

`affiliate` 一填，三处**自动**跟着变，不用改 HTML：

- 所有页面该工具的卡片出现「含推广」角标（筛选里的「含推广」也能筛出它）；
- `/go/?to=hostinger` 中转页显示“这是推广链接……价格不变”；
- 出站链接自动带 `utm_source=qingzhan&utm_medium=affiliate&utm_campaign=<点击位置>`。

`program: false` 的项目（Cloudflare、Vercel、Figma、AI 工具等）即使填了也不会显示角标，因为本来就没有联盟计划。

目前需要优先申请的推广位（都是清单里 `program: true` 的）：Hostinger、DigitalOcean、Namecheap、Canva、Notion、Obsidian、阿里云、腾讯云。

**已核对的佣金口径**（写进了披露页）：Hostinger 官方联盟协议——主机/VPS 最高 40%、AI Builder 最高 60%，Cookie 30 天，满 100 美元提现，45 天内退款不计佣。其余几家以官网为准，`links.js` 的 `note` 里标了「待确认」，别在没看清前写进页面。

## 资讯是动态的：怎么跑起来的

```
GitHub Actions（每 6 小时）→ scripts/fetch_news.py
    ├─ Hacker News：首页 + 10 个关键词（云/托管/域名/自建/框架…）
    └─ 中文 RSS：少数派、爱范儿、开源中国、InfoQ 中文
        ↓ 关键词归类（云与托管 / AI / 开源与开发 / 工具与效率）、过滤活动稿、配额均衡
    ├─ data/news.json / data/news.js  → 首页 6 条 + /news/ 全量筛选、搜索
    └─ feed.xml                       → RSS 订阅
        ↓ Actions 自动 commit 回 main
GitHub Pages 自动重新发布
```

- 首页 hero 底下那行「最新 …」和「最近在发生什么」六条，都是读 `data/news.js` 渲染的；`/news/` 页有标签筛选和搜索。
- 首屏不闪：先出骨架屏，数据到了替换；不用 fetch，script 标签直接加载，本地 `file://` 打开也能看。
- 抓不到内容时脚本返回 1、保留旧文件，Actions 不会把站点搞空。
- 想加/换来源：改 `scripts/fetch_news.py` 里的 `RSS_FEEDS`（名称, URL）；想收紧关键词：改 `TAG_RULES`，并把 `NOISE` 里多加几个活动词。
- 配比：每个来源最多 10 条（InfoQ 6 条）、每个标签最多 13 条、最多 40 条、只留 21 天内，避免被某一家刷屏。
- Actions 里的 `SITE_URL` 用 `owner.github.io/repo` 拼；如果你部署在 `用户名.github.io` 根路径，把 workflow 里那行改成 `https://${{ github.repository_owner }}.github.io`。
- 仓库 Settings → Actions → General 保持默认即可；workflow 已声明 `permissions: contents: write`，否则自动提交会被拒。

## 福利区怎么维护

- 每个工具的「福利」写在 `data/links.js` 的 `perk` 字段，一处改，三处生效：卡片里的福利行、`/go/` 中转页的福利提示、首页票券区（票券文案是手写的，在 `index.html` 的 `#perks`，不自动取 `perk`）。
- 带数字的福利必须写清条件，例如「新账号 200 美元额度，限 60 天，需绑支付方式」「新客 2核2G 约 68 元/年」，并保留「以官网为准 / 限新客首单」的意思。`note` 里记下出处和核对日期，下次改文案前先看一眼。
- 不想展示某个福利：把 `perk` 留空，卡片那一行会自动隐藏（`data-perk` 元素 `hidden`），不会留空框。
- 首页四张票券：0 元免费档 / 新客额度 / 成本价域名 / 续费避坑。链接分别指到 `hosting/?f=free`、`hosting/?f=paid`（筛选参数，`app.js` 支持 `?f=`）、`go/?to=cloudflare`、`guide/`。改活动时记得同时改票券文案和下方「口径核对」那行日期。
- 别加抽奖、拉人头、登记手机号那类内容；`disclosure/` 里写明「本站不发券、也不替你垫钱」，文案要和它一致。

## 收益从哪来

| 页面 | 角色 | 变现方式 |
|---|---|---|
| 建站托管 | 主收入页 | 主机/VPS 联盟：单笔佣金最高几十美元，一单能顶一整天流量 |
| 域名与工具 | 次收入页 | 域名、设计、笔记类联盟，客单价低但决策快 |
| AI 工具 | 拉流量 | 暂无联盟，用来吃“XX 怎么选”的长尾搜索，再把流量导到托管页 |
| 搭站指南 | 转化页 | 全是内链，往下游清单送人，提高每访客的出站率 |
| 资讯页 | 拉新 + 唤醒 | 外部媒体标题直接出站不赚钱；靠每条命中的「相关：工具」链接把人带回清单页，RSS 让老访客反复回来 |

公式：`收入 = 出站点击 × 注册率 × 首单金额 × 佣金比例`。所以真正要盯的是**出站点击**，不是访问量——中转页 `/go/` 的浏览量就是出站点击量（`src` 参数区分来自哪个位置）。

## 加内容

- 加工具：复制一个 `<article class="card" data-key="xxx" data-free="1">` 卡片，`links.js` 加同名 key。`data-free` 有免费档、`data-paid` 付费为主，两个都没有就不参与筛选。
- 加分类：复制 `hosting/` 整个目录改内容，导航里加一条。
- `data-aff-badge` 的 `data-aff-key` 要和 `links.js` 的 key 一致，否则角标不显示。

## 自查清单（上线前 1 分钟）

- [ ] 任一卡片点「去 …」→ 中转页能显示正确的域名 → 850ms 后跳转正确
- [ ] 填了 `affiliate` 后：卡片出现「含推广」，中转页提示切换成推广话术
- [ ] 筛选：全部 / 有免费档 / 付费为主 / 含推广，四个结果都合理（AI 页的「含推广」应为空）
- [ ] 右上角主题按钮切换后，刷新页面仍保持
- [ ] 手机宽度 375px 下导航换行、卡片单列、不横向滚动

## 部署到自定义域名

仓库 Settings → Pages → Custom domain 填域名 → DNS 加一条 CNAME 指向 `<用户名>.github.io` → 勾选 Enforce HTTPS。
你没绑域名时也可以用 `kodao.site` 的子域（如 `tools.kodao.site`）；绑了之后把 canonical / sitemap 里的地址一并替换。

## 合规

- 页面已按《互联网广告管理办法》标注「含推广」+ 中转页二次提示 + 独立披露页；接更多联盟时，别把角标删掉。
- 不接：没有资质的金融/博彩、刷量挂机、盗版、论文代写。
- 佣金比例、价格、免费额度都会变，写进页面前去官网核一次，并在披露页改动记录里写日期。
