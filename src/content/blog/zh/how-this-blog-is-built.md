---
title: 把这个博客搭起来
description: 从 Astro 静态生成、双语路由、站内搜索，到 Cloudflare Pages 自动部署和 giscus 评论，记录这个小站背后的实现与踩过的坑。
date: 2026-12-13
tags: [Astro, 前端, 部署]
---

[上一篇](/blog/hello-world/)说想写写这个小站是怎么搭的。拖了几天，现在把实现细节一次写完：技术选型、双语与搜索、部署与评论，以及过程中真实踩过的坑。不是教程，更像一份施工记录。

## 一页纸技术栈

| 层 | 选择 | 说明 |
| --- | --- | --- |
| 内容 | Markdown + Astro Content Collections | 内容就是仓库里的纯文本 |
| 页面 | Astro 静态输出 | 构建时生成 HTML，不经过服务端 |
| 样式 | 手写 CSS | 一份变量表，约 20KB |
| 交互 | 原生脚本，内联 | 无前端框架，按需加载 |
| 搜索 | 构建时 JSON 索引 | 首次打开搜索框才请求 |
| 部署 | Cloudflare Pages + GitHub Actions | push 即发布 |
| 评论 | giscus + GitHub Discussions | 不自建数据库 |

## 内容就是 Markdown

每篇文章是一个 Markdown 文件，Frontmatter 只有五个字段：标题、描述、日期、标签、是否草稿。中文和英文各一个集合，schema 共用：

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

剩下的工作都在构建时完成：过滤草稿、按日期排序、计算阅读时间（中文按每分钟 400 字）、生成上一篇/下一篇、RSS、sitemap 和搜索索引。四十多个页面构建不到一秒，发布就是一次 `git push`。

## 双语不是复制两份

中文在根路径，英文统一放在 `/en/` 下。所有链接由一个小模块生成，页面里只写 `postPath(lang, id)`，不手拼字符串：

```ts
export function postPath(lang: Lang, id: string): string {
  return lang === 'zh' ? `/blog/${id}/` : `/en/blog/${id}/`;
}
```

页面头部同时输出 canonical 和 hreflang。只有当另一语言存在对应译文时，文章里才显示「English version」的提示，否则安静地不显示——不机翻，也不假装完整。

语言偏好也自己管：点击 Header 的切换按钮时写入 `localStorage`，首次访问则看 `navigator.languages`。这里刻意没有做 IP 归属地判断：静态站点没有服务端，CDN 缓存又会让响应与访客错位；更重要的是，语言本来就该由用户决定，而不是由 IP 猜。

```js
var stored = localStorage.getItem('lang');
if (stored === 'zh' || stored === 'en') return;
if (navigator.webdriver) return; // 爬虫的 navigator.language 不可靠
var preferred = String(navigator.languages?.[0] ?? navigator.language).toLowerCase();
if (!preferred || preferred.indexOf('zh') === 0) return;
location.replace('/en/');
```

这段脚本放在首页 head 里，只在没有偏好时执行；只有检测到非中文环境才跳去 `/en/`，中文用户不会被无故重定向。

## 排版：一种中文字体，两套颜色

中文主字体是锦楷（TsangerJinKai02），拉丁文字用 Charter，等宽用系统字体。锦楷按 `unicode-range` 切成近百个子集，浏览器只下载页面实际出现的字形。字体样式表用非阻塞方式加载，避免首屏等字体：

```html
<link rel="stylesheet" href="/fonts/tsanger-jinkai.css" media="print" onload="this.media='all'" />
```

颜色只有一组变量：暖白纸面 `#f4f4f0`、暖黑 `#181816`、墨色文字、低对比度分隔线。默认跟随系统主题，用户手动切换后写入 `localStorage`；读取偏好的脚本放在 head 的内联代码里，在首次绘制前执行，所以不会出现「先白后黑」的闪烁。

## 搜索：30KB 索引，零后端

构建时把所有文章和周刊压成一份 JSON：标题、描述、标签、日期、链接，以及正文前 1200 字。现在整份索引不到 30KB，第一次打开搜索框时才请求，之后在本地过滤。

匹配规则很朴素：空格分词，每个词都要命中，标题、描述、标签、正文都参与；命中词用 `<mark>` 标出。键盘操作是完整的：`/` 打开，`↑↓` 选择，`Enter` 进入，`Esc` 关闭并把焦点还给触发按钮。没有搜索服务、没有账号，也没有请求日志。

## 部署：一次 push，剩下的交给 Actions

托管在 Cloudflare Pages，部署由 GitHub Actions 完成：

- push 到 `main` 触发，也保留手动触发；
- 先检查 `CLOUDFLARE_API_TOKEN` 是否存在，没有就跳过，避免迁移仓库或 fork 时一直红灯；
- `npm ci && npm run build`；
- 用 `wrangler-action` 执行 `pages deploy dist`。

同一条流水线设置了 `concurrency`，连续提交时会取消正在进行的旧任务，避免旧构建最后完成、覆盖新版本。

这里有个容易忽略的点：Pages 项目如果是 Direct Upload 创建的，不能事后改成 Git 连接。我一开始就没让 Pages 直接拉仓库，而是让 Actions 构建后用 wrangler 上传——构建环境、Node 版本和依赖完全可控，也不依赖 Pages 的构建镜像。

自定义域名也踩过一次坑。DNS 里加了一条 CNAME 指向 `pages.dev`，访问 `www` 仍然报 522。原因是只加了 DNS 记录，没有在 Pages 项目里绑定这个域名；补上 Custom domain 之后，证书签发和解析才真正生效。DNS 只负责把流量指过来，Host 是否被项目接受是另一回事。

## 评论：giscus 与一套自己的主题

评论用 giscus：数据存在仓库的 GitHub Discussions 里，登录用 GitHub 账号，不需要自建数据库。每篇文章按 slug 绑定一个 Discussion（`mapping=specific`、`strict=1`），中英文共用同一串评论。

giscus 是跨域 iframe，站点的字体和颜色进不去，所以主题必须单独写一份 CSS，放在自己的域名下，通过 `data-theme` 传给 iframe。我做了浅色和深色两份，变量对齐站点配色，字体用 `@import` 引入同一套锦楷子集。

切换站点主题时，通过 `postMessage` 通知 iframe 换主题：

```ts
frame?.contentWindow?.postMessage(
  { giscus: { setConfig: { theme: themeUrl() } } },
  'https://giscus.app',
);
```

另外两处小优化：评论区在距视口约三屏时提前加载，读者滚到时基本已经就绪；输入框放在底部，读完评论顺手就能写。

## 几个真实的坑

- **项目类型**：Direct Upload 的 Pages 项目不能转换成 Git 集成。选型时要想清楚，是「Pages 拉代码」还是「Actions 推产物」。
- **HTTP/2**：某次 `git push` 连续报 `HTTP/2 framing layer` 错误，改用 `git -c http.version=HTTP/1.1 push` 才成功。网络中间层不稳定时，退回 HTTP/1.1 往往比反复重试有效。
- **giscus**：仓库要安装 giscus App 并开启 Discussions，否则组件只会显示一行错误。
- **爬虫**：语言检测在 headless 环境里并不可靠，脚本跳过 `navigator.webdriver`，避免影响收录。

## 取舍

这套方案不适合所有人：评论依赖 GitHub 账号，会把一部分读者挡在门外；搜索索引随文章数线性增长；双语内容需要自己维护两份 Markdown。

但对我而言，它的边界很清楚：没有数据库、没有服务端、没有前端框架，所有内容都是 Git 里的纯文本，构建产物是几十个静态文件。十年后即使 Astro 不再流行，Markdown 还在，迁移也只是换一个生成器的事。

这大概就是「安静」的技术含义：不是没有技术，而是技术退到内容后面，平时不出声。
