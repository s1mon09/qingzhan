/*
 * 轻栈 · 出站链接配置（唯一需要改的文件）
 * ------------------------------------------------------------
 * url       : 官方直达链接（没填推广链接时用这个）
 * affiliate : 你的推广链接。填了就会生效，页面上自动显示「含推广」
 * program   : 该产品是否有公开的联盟/推荐计划（false = 纯推荐，不赚钱也标清楚）
 * note      : 给页脚/自查用，不会展示在页面上
 *
 * 改完保存，全站生效：卡片角标、/go/ 跳转页、披露说明都会跟着变。
 */
window.SITE_LINKS = {
  /* ---------- 建站托管 ---------- */
  cloudflare: {
    name: "Cloudflare",
    url: "https://www.cloudflare.com/plans/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划；域名按成本价，纯推荐"
  },
  vercel: {
    name: "Vercel",
    url: "https://vercel.com/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划；Hobby 免费额度"
  },
  hostinger: {
    name: "Hostinger",
    url: "https://www.hostinger.com/",
    affiliate: "",
    program: true,
    note: "官方联盟协议：主机/VPS 最高 40%，AI Builder 最高 60%，Cookie 30 天，满 100 美元提现，45 天内退款不计佣金"
  },
  digitalocean: {
    name: "DigitalOcean",
    url: "https://www.digitalocean.com/",
    affiliate: "",
    program: true,
    note: "有推荐计划（Referral），具体奖励额度以官网为准，待确认"
  },
  aliyun: {
    name: "阿里云",
    url: "https://www.aliyun.com/",
    affiliate: "",
    program: true,
    note: "有云推/代理推广体系，个人联盟入口与佣金待确认"
  },
  tencent: {
    name: "腾讯云",
    url: "https://cloud.tencent.com/",
    affiliate: "",
    program: true,
    note: "有推广返佣体系，个人入口与佣金待确认"
  },

  /* ---------- 域名与工具 ---------- */
  namecheap: {
    name: "Namecheap",
    url: "https://www.namecheap.com/",
    affiliate: "",
    program: true,
    note: "有联盟计划（历史佣金约 20% 起），当前比例以官网为准，待确认"
  },
  canva: {
    name: "Canva",
    url: "https://www.canva.com/",
    affiliate: "",
    program: true,
    note: "有联盟计划（Impact 平台），当前比例待确认"
  },
  notion: {
    name: "Notion",
    url: "https://www.notion.com/",
    affiliate: "",
    program: true,
    note: "有联盟计划（按首年订阅分成），当前条款待确认"
  },
  figma: {
    name: "Figma",
    url: "https://www.figma.com/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划"
  },
  obsidian: {
    name: "Obsidian",
    url: "https://obsidian.md/",
    affiliate: "",
    program: true,
    note: "有联盟计划（约 20%），当前条款待确认"
  },

  /* ---------- AI 工具 ---------- */
  chatgpt: {
    name: "ChatGPT",
    url: "https://chatgpt.com/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划"
  },
  claude: {
    name: "Claude",
    url: "https://claude.ai/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划"
  },
  gemini: {
    name: "Gemini",
    url: "https://gemini.google.com/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划"
  },
  deepseek: {
    name: "DeepSeek",
    url: "https://www.deepseek.com/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划"
  },
  perplexity: {
    name: "Perplexity",
    url: "https://www.perplexity.ai/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划（有出版商分成，不是联盟）"
  },
  kimi: {
    name: "Kimi",
    url: "https://www.kimi.com/",
    affiliate: "",
    program: false,
    note: "无公开联盟计划"
  }
};
