---
title: 可访问性不是额外工作
description: 一次把站点做到键盘可用、屏幕阅读器友好、尊重用户偏好的实践记录，以及几个容易被忽略的细节。
date: 2026-11-20
tags: [可访问性, 前端]
---

很多人把可访问性（accessibility）当成项目末尾的检查项：等界面做完了，再补上 aria 标签。但真正做下来会发现，它更像一种约束条件——越早纳入，设计越清晰，代码也越简单。

## 键盘是第一等公民

用 <kbd>Tab</kbd> 走一遍站点，是成本最低的可用性测试。这个站做了几件小事：

- 页面顶部有「跳到正文」链接，第一次按 Tab 就会出现
- 所有可交互元素都有可见的焦点环
- 搜索框支持 <kbd>/</kbd> 唤起、<kbd>↑</kbd><kbd>↓</kbd> 选择、<kbd>Esc</kbd> 关闭

焦点样式不应该被粗暴地用 `outline: none` 抹掉。更细的做法是区分输入方式：

```css
:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

/* 鼠标点击时不显示焦点环，键盘导航时保留 */
:focus:not(:focus-visible) {
  outline: none;
}
```

## 尊重用户的系统偏好

如果用户在系统里开启了「减少动态效果」，网站的动画就应该安静下来：

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

深色模式同理。默认跟随系统，同时允许手动切换，并把选择存进 `localStorage`。

## 对比度与语义

正文颜色不是纯黑，而是一个略带温度的深灰，在暖白背景上的对比度仍然超过 7:1。结构上尽量使用 `header`、`nav`、`main`、`article`、`footer`，标题层级不跳级——屏幕阅读器依赖这些信息建立页面结构。

一个常被忽略的细节：**用视觉隐藏而不是 `display: none` 来保留给屏幕阅读器的标题**。

```css
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
```

## 一份可以照着做的清单

1. 用键盘完整走一遍所有流程
2. 检查焦点是否始终可见、顺序是否合理
3. 用系统深色模式和减少动效模式各看一遍
4. 检查文字对比度是否达到 WCAG AA
5. 为图片写 alt，为纯图标按钮写 aria-label
6. 用屏幕阅读器（VoiceOver 或 NVDA）听一遍首页和一篇文章

这些检查加起来用不了半小时，却能决定一部分人能不能读完你的文章。可访问性不是给「少数人」的特殊照顾——每个人都可能在某个时刻是那个「少数人」。
