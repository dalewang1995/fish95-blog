---
title: 带你了解 fetch
description: fetch 的优缺点、一次 POST 示例，以及今天再回看时应该补上的 AbortController。
date: 2018-07-10
tags: [JavaScript, 异步]
---

## fetch 简介

Fetch API 基于 Promise 设计。如果还不熟悉 Promise，可以先读 MDN 的 Promise 教程；旧浏览器不支持 Promise 时，需要 polyfill。

相比传统的 Ajax 回调，fetch 用 `then` 做链式调用，返回值也是 Promise，能避免多层回调嵌套。但它不是一个开箱即用的 API，通常还要做一层简单封装。

## 优点

- 基于 Promise，异步请求更合理
- 职责拆分清楚：Request、Response、Headers 各自承担方法和属性
- 链式调用让代码更简洁
- 可以配合 `async/await` 使用

## 缺点

- 浏览器兼容性不如 Ajax
- 原生 API 偏底层，实际使用需要封装

## 一个 POST 示例

```js
fetch('/users', {
  method: 'post',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Hubot',
    login: 'hubot'
  })
});
```

## 补记

原文写作时还无法中断 fetch 请求，这一点后来已经改变：可以用 `AbortController` 取消请求，读取 `Response.body` 也能获得下载进度。

```js
const controller = new AbortController();

fetch('/users', { signal: controller.signal }).catch((err) => {
  if (err.name === 'AbortError') {
    // 请求已取消
  }
});

controller.abort();
```

---

本文最初写于 2018 年，整理时补充了 AbortController 这一节，其余内容保持原样。
