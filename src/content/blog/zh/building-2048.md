---
title: 用 Web 技术写一个 2048
description: 从 4×4 棋盘、随机数字到滑动合并与移动端手势，记录一个 2048 小游戏的实现思路。
date: 2019-10-27
tags: [项目, 前端]
---

2048 曾经很火，玩法简单，却很容易让人一玩就是一下午。接触 Web 开发之后，我就想着用 JS 控制逻辑、CSS 实现效果，把它搬到浏览器里。游戏虽小，真写起来并不容易，最深的感受是：游戏的核心其实是算法。

源码在 [Personal2048](https://github.com/dalewang1995/Personal2048)。

## 核心知识点

主要逻辑在 `main2048.js` 里：

1. 表格渲染。用 `init()` 初始化 4×4 的二维数组，生成棋盘结构。
2. `updateBoardView()` 负责小方格的渲染。
3. `generateOneNumber()` 在随机位置生成数字。每次移动后都要先判断位置是否被占用，确保生成的数字有效。
4. `showNumberWithAnimation()` 统一处理数字的显示动画。
5. 键盘事件。通过 `event.keyCode` 监听上下左右，控制方块的移动方向。
6. 移动端适配。监听触摸事件，根据滑动方向和距离估算移动方向，过滤掉距离过小的滑动，减少误触。
7. `gameover()` 判断游戏是否结束。

## 随机生成数字

```js
// 随机一个位置
var randx = parseInt(Math.floor(Math.random() * 4));
var randy = parseInt(Math.floor(Math.random() * 4));

var times = 0;
while (times < 50) {
  if (board[randx][randy] === 0) break;
  randx = parseInt(Math.floor(Math.random() * 4));
  randy = parseInt(Math.floor(Math.random() * 4));
  times++;
}

if (times === 50) {
  for (var i = 0; i < 4; i++) {
    for (var j = 0; j < 4; j++) {
      if (board[i][j] === 0) {
        randx = i;
        randy = j;
      }
    }
  }
}
```

这段实现有个明显的缺陷：没有更快的办法找到空位，所以先随机尝试 50 次，超过之后再遍历数组兜底。它不算优雅，但确实能少做一点无谓的循环。

## 移动端手势

```js
// 去除用户的非滑动操作
if (
  Math.abs(deltax) < 0.1 * documentWidth &&
  Math.abs(deltay) < 0.1 * documentWidth
)
  return;
```

## 判断结束

```js
if (nospace(board) && nomove()) {
  gameover();
}
```

每次移动或生成新数字后都会执行这段判断：棋盘没有空位、也无法再移动时，游戏结束。

---

本文最初写于 2019 年，整理时移除了失效的在线试玩链接，保留了当时的实现思路和代码片段。
