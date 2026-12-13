---
title: 用 Canvas 压缩上传图片
description: 在图片上传前用 Canvas 缩放并转成 Blob，减少请求体积和后端的二次处理。
date: 2019-10-27
tags: [前端, Canvas]
---

## 图片上传前处理的意义

- 限制图片大小和尺寸，提升上传体验
- 前端直接处理成后端接口可接受的尺寸，减少二次处理，优化上传逻辑

## 代码实现

`Image` 对象代表嵌入的图像，`<img>` 标签每出现一次，就会创建一个 `Image` 对象。

```js
var eleFile = document.querySelector('#file');

// 压缩图片需要的一些元素和对象
var reader = new FileReader();
var img = new Image();
// 选择的文件对象
var file = null;

// 缩放图片需要的 canvas
var canvas = document.createElement('canvas');
var context = canvas.getContext('2d');

// base64 地址图片加载完毕后
img.onload = function () {
  // 图片原始尺寸
  var originWidth = this.width;
  var originHeight = this.height;
  // 最大尺寸限制
  var maxWidth = 400;
  var maxHeight = 400;
  // 目标尺寸
  var targetWidth = originWidth;
  var targetHeight = originHeight;

  // 图片尺寸超过 400x400 的限制
  if (originWidth > maxWidth || originHeight > maxHeight) {
    if (originWidth / originHeight > maxWidth / maxHeight) {
      // 更宽，按照宽度限定尺寸
      targetWidth = maxWidth;
      targetHeight = Math.round(maxWidth * (originHeight / originWidth));
    } else {
      targetHeight = maxHeight;
      targetWidth = Math.round(maxHeight * (originWidth / originHeight));
    }
  }

  // canvas 对图片进行缩放
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  // 清除画布
  context.clearRect(0, 0, targetWidth, targetHeight);
  // 图片压缩
  context.drawImage(img, 0, 0, targetWidth, targetHeight);

  // canvas 转为 blob 并上传
  canvas.toBlob(function (blob) {
    // 在这里发起图片上传请求
  }, file.type || 'image/png');
};

// 文件 base64 化，以便获知图片原始尺寸
reader.onload = function (e) {
  img.src = e.target.result;
};

eleFile.addEventListener('change', function (event) {
  file = event.target.files[0];
  // 选择的文件是图片
  if (file.type.indexOf('image') === 0) {
    reader.readAsDataURL(file);
  }
});
```

---

本文最初写于 2019 年，整理时调整了缩进并去掉了调试输出，逻辑保持不变。
