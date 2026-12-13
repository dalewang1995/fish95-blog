---
title: 把这个博客搭起来
description: 这个站点怎么从 Markdown 变成线上页面：Astro、Cloudflare Pages、搜索、双语和评论。
date: 2026-12-13
tags: [Astro, 前端, 部署]
---

[上一篇](/blog/hello-world/)提到会写搭建过程，拖了几天，现在把细节补齐：选型、路由、搜索、部署和评论。主要是给自己留个记录，以后迁移时少踩一遍坑。

## 用了什么

内容是一堆 Markdown 文件，放在 Astro 的 content collections 里。构建时全部生成静态 HTML，线上没有服务端。

样式是手写的 CSS，二十来 KB，没有用 Tailwind 或组件库。交互只有主题切换、搜索和评论，都是原生脚本，没有前端框架。

托管在 Cloudflare Pages，GitHub Actions 负责构建和上传。评论用 giscus，数据存在仓库的 GitHub Discussions 里，不自建数据库。

## 内容和构建

每篇文章一个 `.md`，Frontmatter 几个字段：

```ts
const postSchema = z.object({
  title: z.string(),
  description: z.string(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
});
```

构建时过滤 `draft`、按日期排序、算阅读时间、生成上一篇/下一篇，顺便产出 RSS、sitemap 和搜索索引。阅读时间按中文 400 字/分钟算，统计前会去掉代码块和图片，不然代码多的文章会显示得很夸张。

现在 48 个页面，构建不到一秒。发布就是 commit + push，Actions 跑完大概半分钟，线上就换了。

## 双语

中文在根路径，英文统一放在 `/en/` 下。页面里的链接都走一个小模块，避免手拼：

```ts
export function postPath(lang: Lang, id: string): string {
  return lang === 'zh' ? `/blog/${id}/` : `/en/blog/${id}/`;
}
```

canonical 和 hreflang 由布局统一输出。只有另一语言确实有对应文章时，正文里才显示「English version」；没有就不显示，读者不会点进一个空页面。

语言偏好的处理比较克制：点 Header 的切换按钮时写 `localStorage`；第一次访问看 `navigator.languages`，非中文环境才跳 `/en/`。

```js
var stored = localStorage.getItem('lang');
if (stored === 'zh' || stored === 'en') return;
if (navigator.webdriver) return;
var preferred = String(navigator.languages?.[0] ?? navigator.language).toLowerCase();
if (!preferred || preferred.indexOf('zh') === 0) return;
location.replace('/en/');
```

我没做 IP 归属地判断。静态站点没有服务端，CDN 缓存会让响应和访客对不上；而且语言这种事，猜错的代价比不问还高。

## 字体和颜色

中文字体只用了锦楷一种，拉丁字母用 Charter，代码用系统等宽。锦楷的包很大，好在原样式表按 `unicode-range` 切成了很多子集，浏览器只会下载页面里真正出现的字。

字体样式表用 `media="print"` 先加载，完成后切回 `all`，这样首屏不会被字体文件堵住：

```html
<link rel="stylesheet" href="/fonts/tsanger-jinkai.css" media="print" onload="this.media='all'" />
```

颜色是一组 CSS 变量，浅色暖白 `#f4f4f0`，深色暖黑 `#181816`。默认跟系统主题走，手动切换后记到 `localStorage`。读偏好的那几行脚本必须内联在 `<head>` 里，晚一步执行就会看到页面先白后黑。

## 搜索

构建时把所有文章和周刊压成 `/search-index.json`：标题、描述、标签、日期、链接，正文截前 1200 字。现在整份不到 30KB，第一次打开搜索框才请求，之后在本地过滤。

没有引入分词库。按空格切词，每个词都要命中，标题、描述、标签、正文都参与，命中部分用 `<mark>` 标出来。键盘支持 `/` 打开、`↑↓` 选择、`Enter` 进入、`Esc` 关闭。没有搜索服务，也就没有额外的账号和日志。

## 部署

Pages 项目是 Direct Upload 创建的，构建交给 Actions：

- push 到 `main` 触发；
- 先看 `CLOUDFLARE_API_TOKEN` 在不在，不在就整份跳过；
- `npm ci && npm run build`；
- `wrangler-action` 执行 `pages deploy dist`。

token 检查是给自己留的后路：以后 fork 或者换仓库，没配 secret 时至少不会一直红。

Direct Upload 的项目不能事后改成 Pages 直连 Git。我选 Actions 的原因是构建环境由 workflow 决定，升级 Node 只改一处；代价是 Pages 自带的 Git 预览用不上，需要 preview 得自己加一步。

域名这块折腾最久。DNS 里加了 CNAME 指向 `pages.dev`，`www` 还是 522。查了一圈才发现，只在 DNS 加记录不够，还得在 Pages 的 Custom domains 里绑定这个域名，等证书签发完才正常。

## 评论

giscus 省掉了自建评论系统的数据库，读者用 GitHub 账号登录就能评论；代价也很直接：没有 GitHub 账号的人就参与不了。

每篇文章绑一个 Discussion，`mapping=specific`，slug 作为 `term`，`strict=1`，中英文共用同一串。giscus 是跨域 iframe，站点的 CSS 管不到里面，主题必须单独写一份，放在自己域名下，再通过 `data-theme` 传给 iframe。浅色、深色各一份，字体用 `@import` 把锦楷引进去。

站点切换主题时，用 `postMessage` 通知 iframe：

```ts
frame?.contentWindow?.postMessage(
  { giscus: { setConfig: { theme: themeUrl() } } },
  'https://giscus.app',
);
```

这段比看起来麻烦：iframe 可能还没加载完，要监听它出现；站点切主题时又得再发一次。

加载上，评论框离视口还有三屏就开始加载，滚到下面时一般已经好了。输入框放在底部，看完评论顺手就能打字。

## 踩过的坑

- Pages 的 Direct Upload 和 Git 集成是两条路，建项目时选错只能重建。
- 仓库没装 giscus App 或没开 Discussions 时，组件只会显示一行错误，文档里不太显眼。
- 有一次 `git push` 一直报 `HTTP/2 framing layer` 错误，重试也没用，改成 `git -c http.version=HTTP/1.1 push` 才推上去。
- 语言检测在 headless 浏览器里不可靠，脚本里遇到 `navigator.webdriver` 直接返回。

## 之后

如果重来，我会考虑换一个不强制 GitHub 登录的评论方案，比如 Waline。双语也有成本：改一个错别字要改两个文件，时间久了容易漏。

搜索索引现在很小，文章多了可能要分片；不过那是以后的事。

目前这套东西还够用：没有数据库和服务端要维护，内容都在 Git 里，构建出来是静态文件。真到要迁移，把 Markdown 拿走就行。

先这样写着，等问题真的出现再改。
