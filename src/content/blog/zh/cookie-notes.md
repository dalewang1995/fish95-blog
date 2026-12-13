---
title: Cookie 里到底有什么
description: 从 expires、max-age 到 domain、path 与 HttpOnly，重新梳理 Cookie 的关键属性，以及 session 与 session id 的关系。
date: 2019-10-27
tags: [浏览器, 前端]
---

## Cookie 比较重要的属性

### 过期时间（expires）

`expires` 的值是一个时间点，Cookie 的失效时刻就是它：

```js
var d = new Date();
d.setTime(d.getTime() + 5 * 60 * 1000); // 毫秒
document.cookie = 'foo=bar;path=/;expires=' + d.toGMTString() + ';';
// GMT 格式的时间
```

### 存活时间（max-age）

`max-age` 的值是一个以秒为单位的时间段，Cookie 的失效时刻 = 创建时刻 + max-age。

`max-age` 的默认值是 -1，即有效期为 session。它有三种可能值：

- 负数：有效期到关闭浏览器
- 0：删除 Cookie
- 正数：有效期为创建时刻 + max-age

```js
document.cookie = 'foo=bar;path=/;max-age=' + 5 * 60 + ';';
```

### 为什么有的过期时间是 1969？

```js
new Date('1969-12-31T23:59:59.000Z').getTime();
// -1000
```

这种 Cookie 实际上没有设置过期时间，是 Session Cookie，会一直存在到关闭浏览器。不同浏览器对它的展示并不一致：Firefox、Safari 显示为「会话」，Chrome、Opera 则显示 1969 年的时间戳。

### 应该设置哪个？

优先用 `expires`：各大浏览器的实现都足够一致，只要记得像上面的示例那样传 GMT 时间。

### domain 选项

`domain` 指定 Cookie 会被发送到哪些域。默认值是创建该 Cookie 的页面所在域名。

例如设置 `.tujia.com` 时，以下域名都可以使用：

- `fvt.tujia.com`
- `www.tujia.com`
- `m.tujia.com`

但设置 `.fvt.tujia.com` 时，`tujia.com` 和 `ddd.tujia.com` 都不可以使用。

```js
document.cookie = 'example=2; expires=Mon, 11 Nov 2026 07:34:46 GMT; domain=test.com;path=/';
```

关于 Cookie 域的详细讨论，可以参考 [Stack Overflow 上的这个回答](https://stackoverflow.com/questions/1062963/how-do-browser-cookie-domains-work)。

### path

`path` 的值会与 `/test`、`/test2` 等路径前缀匹配，任何以 `/test` 开头的路径都是合法的。只有在 `domain` 校验完成后，才会比较 `path`。默认值是发送 `Set-Cookie` 响应头的 URL 中的 path 部分。

`domain` 和 `path` 共同决定了 Cookie 何时会被浏览器自动放进请求头。没有设置时，域名默认取当前页面所在域，路径默认取当前页面所在目录。

### HttpOnly

一般来说，只有服务端操作 Cookie 才能保证必要的安全。需要阻止前端脚本读写时，服务端可以设置 HttpOnly，此时 `document.cookie` 读不到，也不能设置或修改。

## session 是什么？

session 是一个会话状态，不是实际存在的东西。

它的实现通常是服务端保存的一份数据结构，用来跟踪用户状态，可以放在集群、数据库或文件中。session id 则常常存在浏览器 Cookie 里，也就是常说的 token。

---

本文最初写于 2019 年，整理时保留了当时的示例，只修正了排版与个别笔误。
