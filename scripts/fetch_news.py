#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
轻栈 · 资讯抓取
从 Hacker News 首页与几个中文科技 RSS 里筛选与「建站 / 云 / AI / 开发工具」相关的条目，
输出三个文件（都不需要手工改）：
  data/news.json  给外部程序/调试看
  data/news.js    给页面用（window.QZ_NEWS），script 标签加载，file:// 下也能用
  feed.xml        RSS 2.0，给订阅器用

只依赖标准库。失败不抛出：单个源挂了就跳过，整体写不出内容时保留旧文件。
"""
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_URL = os.environ.get("SITE_URL", "https://USERNAME.github.io/qingzhan").rstrip("/")
SINCE_DAYS = 21
MAX_ITEMS = 40
UA = "Mozilla/5.0 (compatible; QingzhanNewsfetch/1.0; +https://example.invalid)"

HN_FRONT = "https://hn.algolia.com/api/v1/search_by_date?tags=front_page&hitsPerPage=50"
# 再按关键词补一轮“有热度”的老一点的条目，避免首页只有几小时内的内容
HN_QUERIES = ["cloudflare", "hosting", "vps", "domain name", "self-hosted", "vercel",
              "server cost", "indie hacker", "web framework", "browser"]

# 标题里出现这些词，通常是课程/活动/招聘，不是资讯
NOISE = ["报名", "直播", "抽奖", "问卷", "白皮书", "免费下载", "限时", "早鸟", "训练营",
         "招聘", "诚聘", "邀请函", "议程", "抢先看", "速来", "火热",
         "人才培养", "极客时间", "公开课", "案例征集", "评选", "榜单", "大会", "峰会", "大会实录"]

RSS_FEEDS = [
    ("少数派", "https://sspai.com/feed"),
    ("爱范儿", "https://www.ifanr.com/feed"),
    ("开源中国", "https://www.oschina.net/news/rss"),
    ("InfoQ 中文", "https://www.infoq.cn/feed"),
]

# 分类规则：命中即打标签（英文词按整词匹配，中文按包含）
TAG_RULES = [
    ("云与托管", [
        "cloudflare", "vercel", "netlify", "hosting", "host", "vps", "server", "domain",
        "dns", "deploy", "deployment", "cdn", "kubernetes", "docker",
        "域名", "服务器", "托管", "主机", "部署", "上云", "云服务", "建站", "网站", "备案", "数据中心",
    ]),
    ("AI", [
        "ai", "llm", "model", "models", "agent", "agents", "gpt", "chatgpt", "claude", "gemini",
        "openai", "anthropic", "deepseek", "inference", "transformer",
        "大模型", "模型", "智能体", "人工智能", "提示词", "生成式",
    ]),
    ("开源与开发", [
        "open source", "open-source", "github", "framework", "next.js", "react", "vue", "python",
        "rust", "golang", "typescript", "javascript", "api", "sqlite", "postgres", "database",
        "开源", "编程", "开发者", "代码", "数据库", "前端", "后端", "框架", "编程语言", "版本发布",
    ]),
    ("工具与效率", [
        "tool", "tools", "app", "productivity", "cli", "editor", "note", "notes", "design",
        "figma", "notion", "canva", "obsidian", "browser", "saas",
        "效率", "工具", "笔记", "设计", "写作", "浏览器", "插件", "独立开发", "个人开发者", "副业",
    ]),
]

# 资讯 → 站内工具，用来把流量导到清单页（key 必须存在于 data/links.js）
TOOL_RULES = [
    ("cloudflare", ["cloudflare"]),
    ("vercel", ["vercel", "next.js"]),
    ("hostinger", ["hostinger", "wordpress"]),
    ("digitalocean", ["digitalocean"]),
    ("namecheap", ["namecheap"]),
    ("canva", ["canva"]),
    ("notion", ["notion"]),
    ("figma", ["figma"]),
    ("obsidian", ["obsidian"]),
    ("chatgpt", ["chatgpt", "openai"]),
    ("claude", ["claude"]),
    ("deepseek", ["deepseek"]),
    ("gemini", ["gemini"]),
    ("perplexity", ["perplexity"]),
    ("kimi", ["kimi"]),
]


def fetch(url, timeout=15):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return resp.read(2_000_000)


def strip_html(s):
    s = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", s or "")
    s = re.sub(r"(?s)<[^>]+>", " ", s)
    s = html.unescape(s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def parse_date(s):
    if not s:
        return None
    s = s.strip()
    try:
        dt = parsedate_to_datetime(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc)
    except Exception:
        pass
    for fmt in ("%Y-%m-%dT%H:%M:%S%z", "%Y-%m-%dT%H:%M:%SZ", "%Y-%m-%d %H:%M:%S"):
        try:
            dt = datetime.strptime(s.replace("Z", "+0000"), fmt)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt.astimezone(timezone.utc)
        except Exception:
            continue
    return None


def match_keyword(text, kw):
    if re.fullmatch(r"[a-z0-9 .\-]+", kw):
        return re.search(r"(?<![a-z0-9])" + re.escape(kw) + r"(?![a-z0-9])", text) is not None
    return kw in text


def classify(text):
    text = text.lower()
    tags = []
    for name, kws in TAG_RULES:
        if any(match_keyword(text, k) for k in kws):
            tags.append(name)
    return tags


def pick_tool(text):
    text = text.lower()
    for key, kws in TOOL_RULES:
        if any(match_keyword(text, k) for k in kws):
            return key
    return ""


JUNK_SUMMARY = {"点击查看原文", "查看原文", "阅读原文", "阅读全文", "查看全文", "查看详情", "点击查看"}


def clean_summary(summary, title):
    txt = strip_html(summary).strip("<> ").strip()
    for stop in ("#欢迎关注", "欢迎关注", "点击查看", "查看原文", "阅读原文", "相关阅读", "原标题"):
        if stop in txt:
            txt = txt.split(stop)[0].strip()
    if len(txt) < 12 or txt in JUNK_SUMMARY:
        return ""
    if txt.startswith(title[:20]) and len(txt) <= len(title) + 6:
        return ""
    return txt[:140]


def make_id(url, title):
    raw = (url or title or "").strip().lower()
    raw = re.sub(r"^https?://(www\.)?", "", raw).rstrip("/")
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()[:12]


def add_item(bucket, title, url, source, lang, published, summary):
    title = strip_html(title)
    if not title or not url:
        return
    if any(w in title for w in NOISE):
        return
    text = title + " " + (summary or "")
    tags = classify(text)
    if not tags:
        return
    bucket.append({
        "id": make_id(url, title),
        "title": title[:120],
        "url": url,
        "source": source,
        "lang": lang,
        "publishedAt": published.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "tags": tags,
        "summary": clean_summary(summary, title),
        "tool": pick_tool(text),
    })


def load_hn(bucket):
    from urllib.parse import quote
    now_ts = int(time.time())
    filters = quote("created_at_i>%d,points>60" % (now_ts - SINCE_DAYS * 86400), safe="")
    sources = [HN_FRONT]
    for q in HN_QUERIES:
        sources.append(
            "https://hn.algolia.com/api/v1/search?query=%s&tags=story&numericFilters=%s&hitsPerPage=8"
            % (quote(q), filters)
        )
    for src in sources:
        try:
            data = json.loads(fetch(src).decode("utf-8", "ignore"))
        except Exception as e:
            print("  ! HN 子查询跳过：%s" % e)
            continue
        for hit in data.get("hits", []):
            title = hit.get("title") or ""
            url = hit.get("url") or ("https://news.ycombinator.com/item?id=%s" % hit.get("objectID"))
            when = hit.get("created_at") or ""
            published = parse_date(when) or datetime.now(timezone.utc)
            add_item(bucket, title, url, "Hacker News", "en", published, "")


def load_rss(bucket):
    for name, feed_url in RSS_FEEDS:
        try:
            raw = fetch(feed_url)
            root = ET.fromstring(raw)
        except Exception as e:
            print("  ! %s 跳过：%s" % (name, e))
            continue
        for it in root.iter("item"):
            title = it.findtext("title") or ""
            link = (it.findtext("link") or "").strip()
            if not link:
                guid = it.findtext("guid") or ""
                link = guid if guid.startswith("http") else ""
            desc = it.findtext("description") or ""
            pub = parse_date(it.findtext("pubDate") or it.findtext("{http://purl.org/dc/elements/1.1/}date") or "")
            if not pub:
                pub = datetime.now(timezone.utc)
            add_item(bucket, title, link, name, "zh", pub, desc)


def build():
    bucket = []
    try:
        load_hn(bucket)
    except Exception as e:
        print("  ! Hacker News 跳过：%s" % e)
    load_rss(bucket)

    cutoff = datetime.now(timezone.utc) - timedelta(days=SINCE_DAYS)

    def keep(it):
        try:
            return datetime.strptime(it["publishedAt"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc) >= cutoff
        except Exception:
            return False

    items = [it for it in bucket if keep(it)]

    # 去重：先按 id，再按归一化标题
    seen_id, seen_title, uniq = set(), set(), []
    for it in sorted(items, key=lambda x: x["publishedAt"], reverse=True):
        norm = re.sub(r"[^a-z0-9\u4e00-\u9fff]+", "", it["title"].lower())[:40]
        if it["id"] in seen_id or norm in seen_title:
            continue
        seen_id.add(it["id"])
        seen_title.add(norm)
        uniq.append(it)

    # 配比控制：单一来源不超过 10 条，单一标签不超过 14 条，避免被某一家的 AI 稿刷屏
    tag_priority = {"云与托管": 0, "工具与效率": 1, "开源与开发": 2, "AI": 3}
    for it in uniq:
        it["tags"].sort(key=lambda t: tag_priority.get(t, 9))
    tag_cap = 13
    source_caps = {"InfoQ 中文": 5, "Hacker News": 16}
    picked, per_source, per_tag = [], {}, {}
    for it in uniq:
        src = it["source"]
        primary = it["tags"][0]
        if per_source.get(src, 0) >= source_caps.get(src, 10):
            continue
        if per_tag.get(primary, 0) >= tag_cap:
            continue
        picked.append(it)
        per_source[src] = per_source.get(src, 0) + 1
        per_tag[primary] = per_tag.get(primary, 0) + 1
        if len(picked) >= MAX_ITEMS:
            break
    # 基本按时间倒序，但不允许连续三条来自同一家（对调后面最近的异源条目）
    picked.sort(key=lambda x: x["publishedAt"], reverse=True)
    pool, mixed = picked[:], []
    while pool:
        pick = pool[0]
        if len(mixed) >= 2 and mixed[-1]["source"] == pick["source"] == mixed[-2]["source"]:
            for j in range(1, len(pool)):
                if pool[j]["source"] != pick["source"]:
                    pick = pool.pop(j)
                    break
            else:
                pool.pop(0)
        else:
            pool.pop(0)
        mixed.append(pick)
    return mixed


def write_outputs(items):
    now = datetime.now(timezone.utc)
    payload = {
        "generatedAt": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "site": SITE_URL,
        "count": len(items),
        "items": items,
    }
    pretty = json.dumps(payload, ensure_ascii=False, indent=2)

    with open(os.path.join(ROOT, "data", "news.json"), "w", encoding="utf-8") as f:
        f.write(pretty + "\n")
    with open(os.path.join(ROOT, "data", "news.js"), "w", encoding="utf-8") as f:
        f.write("/* 由 scripts/fetch_news.py 自动生成，不要手改 */\nwindow.QZ_NEWS = " + pretty + ";\n")

    # RSS 2.0
    def esc(s):
        return html.escape(s or "", quote=True)

    def rfc822(iso):
        dt = datetime.strptime(iso, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
        return dt.strftime("%a, %d %b %Y %H:%M:%S +0000")

    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        "<channel>",
        "  <title>轻栈 · 建站与 AI 资讯</title>",
        "  <link>%s/news/</link>" % SITE_URL,
        "  <description>从 Hacker News 与中文科技媒体里筛出的建站、云服务、AI 与开发工具资讯。</description>",
        "  <language>zh-CN</language>",
        "  <lastBuildDate>%s</lastBuildDate>" % now.strftime("%a, %d %b %Y %H:%M:%S +0000"),
        '  <atom:link href="%s/feed.xml" rel="self" type="application/rss+xml"/>' % SITE_URL,
    ]
    for it in items[:30]:
        parts += [
            "  <item>",
            "    <title>%s</title>" % esc(it["title"]),
            "    <link>%s</link>" % esc(it["url"]),
            '    <guid isPermaLink="false">%s</guid>' % esc(it["id"]),
            "    <pubDate>%s</pubDate>" % rfc822(it["publishedAt"]),
            "    <description>%s</description>" % esc("｜".join(it["tags"]) + ("：" + it["summary"] if it["summary"] else "")),
            "    <category>%s</category>" % esc(it["tags"][0]),
            "  </item>",
        ]
    parts += ["</channel>", "</rss>", ""]
    with open(os.path.join(ROOT, "feed.xml"), "w", encoding="utf-8") as f:
        f.write("\n".join(parts))


def main():
    t0 = time.time()
    items = build()
    if not items:
        print("没有抓到可用条目，保留旧文件。")
        return 1
    write_outputs(items)
    zh = sum(1 for i in items if i["lang"] == "zh")
    print("写入 %d 条（中文 %d / 英文 %d），耗时 %.1fs" % (len(items), zh, len(items) - zh, time.time() - t0))
    for i in items[:5]:
        print("  - [%s] %s (%s)" % (i["tags"][0], i["title"][:48], i["source"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
