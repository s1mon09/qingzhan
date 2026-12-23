/*
 * 轻栈 · 出站链接与福利配置（唯一需要手工改的文件）
 * ------------------------------------------------------------
 * url       : 官方直达链接（没填推广链接时用这个）
 * affiliate : 你的推广链接。填了就会生效，页面上自动显示「含推广」
 * program   : 该产品是否有公开的联盟/推荐计划（false = 纯推荐，不赚钱也标清楚）
 * perk      : 给用户的「福利」一句话，展示在卡片、首页福利区和跳转页。
 *             带数字的一定写清条件 +「以官网为准」；拿不准就只写结构性事实（免费档/新客首期价）。
 * note      : 给自己看的备注，不会展示。
 */
window.SITE_LINKS = {
  /* ---------- 建站托管 ---------- */
  cloudflare: {
    name: "Cloudflare",
    url: "https://www.cloudflare.com/plans/",
    affiliate: "",
    program: false,
    perk: "免费套餐含 DNS、CDN、SSL 证书；域名按注册局成本价卖",
    note: "无公开联盟计划；域名按成本价，纯推荐"
  },
  vercel: {
    name: "Vercel",
    url: "https://vercel.com/",
    affiliate: "",
    program: false,
    perk: "Hobby 免费档可部署个人项目，个人站够用",
    note: "无公开联盟计划；Hobby 免费额度"
  },
  hostinger: {
    name: "Hostinger",
    url: "https://www.hostinger.com/",
    affiliate: "",
    program: true,
    perk: "新客首期常有折扣，续费按原价——买之前先看续费价",
    note: "官方联盟协议：主机/VPS 最高 40%，AI Builder 最高 60%，Cookie 30 天，满 100 美元提现，45 天内退款不计佣金"
  },
  digitalocean: {
    name: "DigitalOcean",
    url: "https://www.digitalocean.com/",
    affiliate: "",
    program: true,
    perk: "新账号注册可领 200 美元额度，限前 60 天，需绑定支付方式",
    note: "官网首页文案：$200 in credit for your first 60 days，new accounts only。推广链接填 referral 链接。"
  },
  aliyun: {
    name: "阿里云",
    url: "https://www.aliyun.com/",
    affiliate: "",
    program: true,
    perk: "新客轻量应用服务器 2核2G 约 68 元/年，限时秒杀可更低",
    note: "2026-12 核对：云大使入口 https://dashi.aliyun.com/ （200 OK）；佣金/结算以页面为准。价格口径来自第三方整理，活动价、限新客首单，以官网为准。"
  },
  tencent: {
    name: "腾讯云",
    url: "https://cloud.tencent.com/",
    affiliate: "",
    program: true,
    perk: "轻量新客首年 38–109 元/年，部分机型支持同价续费",
    note: "2026-12 核对：CPS 入口 https://cloud.tencent.com/act/partner/cps ，限个人实名认证用户；国内站首购返佣 20%–35%，月佣金上限 8 万；国际站 30%。价格口径来自第三方整理，38 元为限时秒杀，以官网为准。"
  },

  /* ---------- 域名与工具 ---------- */
  namecheap: {
    name: "Namecheap",
    url: "https://www.namecheap.com/",
    affiliate: "",
    program: true,
    perk: "首年促销价，含免费 Whois 隐私保护；续费按常规价",
    note: "有联盟计划（历史佣金约 20% 起），当前比例以官网为准，待确认"
  },
  canva: {
    name: "Canva",
    url: "https://www.canva.com/",
    affiliate: "",
    program: true,
    perk: "免费版够个人用；Pro 版常有 30 天试用",
    note: "有联盟计划（Impact 平台），当前比例待确认"
  },
  notion: {
    name: "Notion",
    url: "https://www.notion.com/",
    affiliate: "",
    program: true,
    perk: "个人版免费，块数不限；团队协作才按席位收费",
    note: "有联盟计划（按首年订阅分成），当前条款待确认"
  },
  figma: {
    name: "Figma",
    url: "https://www.figma.com/",
    affiliate: "",
    program: false,
    perk: "Starter 免费档，个人改稿与原型够用",
    note: "无公开联盟计划"
  },
  obsidian: {
    name: "Obsidian",
    url: "https://obsidian.md/",
    affiliate: "",
    program: false,
    perk: "个人使用免费，笔记就是本地 Markdown 文件",
    note: "2026-12 核对：/affiliates /affiliate /partners 均 404，未找到公开联盟入口，先按无处理"
  },

  /* ---------- AI 工具 ---------- */
  chatgpt: {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    affiliate: "",
    program: false,
    perk: "免费档可用；Plus 约 20 美元/月",
    note: "无公开联盟计划"
  },
  claude: {
    name: "Claude",
    url: "https://claude.ai/",
    affiliate: "",
    program: false,
    perk: "免费档每天有次数限制；Pro 约 20 美元/月",
    note: "无公开联盟计划"
  },
  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com/",
    affiliate: "",
    program: false,
    perk: "免费档可用；高级功能随 Google 订阅开通",
    note: "无公开联盟计划"
  },
  deepseek: {
    name: "DeepSeek",
    url: "https://www.deepseek.com/",
    affiliate: "",
    program: false,
    perk: "网页版与 App 免费；API 按 token 计价，单价低",
    note: "无公开联盟计划"
  },
  perplexity: {
    name: "Perplexity",
    url: "https://www.perplexity.ai/",
    affiliate: "",
    program: false,
    perk: "免费档够日常查资料；Pro 约 20 美元/月",
    note: "无公开联盟计划（有出版商分成，不是联盟）"
  },
  kimi: {
    name: "Kimi",
    url: "https://www.kimi.com/",
    affiliate: "",
    program: false,
    perk: "免费为主；会员有更高额度",
    note: "无公开联盟计划"
  }
};
