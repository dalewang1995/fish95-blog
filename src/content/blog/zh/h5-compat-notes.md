---
title: H5 兼容性小记：短信、返回键与验证码填充
description: 三个早年踩过的 H5 坑：短信与电话链接、监听返回键，以及 iOS 验证码自动填充。
date: 2019-10-27
tags: [H5, 前端]
---

这些都是 2018 年前后做移动端页面时记下的问题，行为依赖当时的 iOS 与微信版本，今天未必完全一致，但思路仍有参考价值。

## 短信与电话

短信内容需要先转码，iOS 和 Android 的拼接方式不同：

```js
// 浏览器的用户代理报头
const u = navigator.userAgent;
let smsurl = '';
const smstextArea = encodeURIComponent(textArea);

if (/(iPhone|iPad|iPod|iOS)/i.test(u)) {
  smsurl = `sms:${customerPhone}&body=${smstextArea}`;
} else {
  smsurl = `sms:${customerPhone}?body=${smstextArea}`;
}
```

对应的 HTML 写法：

```html
<!-- Android -->
<a href="sms:13100000000?body=我是短信内容">发送短信</a>
<!-- iOS -->
<a href="sms:13100000000&body=我是短信内容">发送短信</a>
```

打电话则简单得多：

```html
<a href="tel:13100000000">联系我</a>
```

几个注意点：

- 一次发多条短信，大多数手机都不支持
- 在微信里打开 H5 调起系统短信时，会有弹窗提示
- 电话号码带分机号（`#`）时需要转成 `%23`

## 监听返回键

一个典型场景：登录页 → 列表页 → 详情页。从列表页返回应该直接退出，详情页返回则回到列表。

传统做法是塞一条历史记录，再监听 `popstate`：

```js
pushHistory();

window.addEventListener(
  'popstate',
  function () {
    // 根据自己的需求处理返回
  },
  false
);

function pushHistory() {
  const state = { title: 'title', url: '#' };
  window.history.pushState(state, 'title', '#');
}
```

另一种思路是利用页面的可见性：给页面加一条历史记录，离开时 `hidden` 会发生变化，再据此判断用户是否按了返回。

```js
const hiddenProperty =
  'hidden' in document
    ? 'hidden'
    : 'webkitHidden' in document
      ? 'webkitHidden'
      : 'mozHidden' in document
        ? 'mozHidden'
        : null;

const visibilityChangeEvent = hiddenProperty.replace(/hidden/i, 'visibilitychange');

const onVisibilityChange = function () {
  if (document[hiddenProperty]) {
    console.log('页面非激活');
  } else {
    console.log('页面激活');
  }
};

document.addEventListener(visibilityChangeEvent, onVisibilityChange);
```

`pushState` 在低版本微信浏览器里存在问题，后一种方法在 Android 4.0 以上基本可用，更低版本则取决于内核版本。

## iOS 验证码自动填充

iOS 12 之后支持验证码填充：收到短信时，验证码会显示在原生输入法上方，点一下就能填进输入框。

当时遇到的几个问题：

1. 验证码被填了两次。给输入框设置 `type="tel"` 和 `maxlength="4"`，可以限制只输入固定长度。
2. 输入框默认的黄色背景。可以用下面的样式覆盖：

```css
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
input:-webkit-autofill:active {
  -webkit-box-shadow: 0 0 0 60px #fff inset !important;
  background-color: #fff !important;
  background-clip: content-box !important;
}
```

3. Apple 文档建议给输入框加 `autocomplete="one-time-code"` 和对应的 `id`，但实测加与不加没有明显差别。
4. 最终的做法是：自动 `blur()` 后，等用户再次 `focus()`，验证码就会被带出来。

另外两点当时没有解决：

- 在微信里，H5 页面可以在不重新唤起键盘的情况下显示验证码
- iOS 的系统级填充有时会把验证码填进错误的输入框

---

本文整理自 2018 年前后的三篇笔记，合并时统一了标题层级和代码格式，结论保留当时的实测结果。
