---
title: Vue 里的 provide / inject
description: 用 provide / inject 做跨层组件通信，以及如何借助响应式对象绕开它默认不响应的问题。
date: 2019-10-27
tags: [Vue, 前端]
---

在 Vue 项目里，如果需要跨组件通信，比如父组件 A 要把数据传给孙子组件 C，又不想引入 Vuex、事件总线或第三方库，`provide / inject` 是一个简单直接的选择。

## 什么是 provide / inject

`provide / inject` 是 Vue 2.2.0 增加的一对选项，需要一起使用：祖先组件向所有子孙后代注入依赖，不论层级多深，只要上下游关系还在就始终生效。

Vue 官方文档说明它主要服务于高阶插件和组件库，不推荐直接用于应用代码。但结合具体业务，它依然能发挥作用。

## 使用方式

- `provide`：`Object | () => Object`
- `inject`：`Array<string> | { [key: string]: string | Symbol | Object }`

```js
// A.vue
export default {
  // provide 是一个对象
  provide: {
    name: 'dale'
  }
}
```

```js
// B.vue
export default {
  // inject 是一个字符串数组
  inject: ['name'],
  mounted() {
    console.log(this.name); // dale
  }
}
```

需要注意的是，`provide` 和 `inject` 的绑定默认不是响应式的：祖先组件改变值，后代组件不会跟着更新。可以通过传入响应式对象解决。

```js
// A.vue
export default {
  data() {
    return {
      number: 0
    }
  },
  // provide 是一个返回对象的函数
  provide() {
    return {
      name: this.$data
    }
  }
}
```

这里的 `$data` 本身是响应式对象，所以 `number` 变化时，后代能收到更新。也可以用 `Vue.observable` 显式创建响应式对象：

```js
const observeObject = Vue.observable({ number: 0 })

export default {
  provide() {
    return {
      name: observeObject
    }
  }
}
```

响应式原理可以参考 [Vue 2 官方文档](https://cn.vuejs.org/v2/guide/reactivity.html)。

## 一个延伸用法

`app.vue` 是项目里第一个被渲染的组件，而且只会渲染一次，即使切换路由也不会重新渲染。利用这个特性，可以把 `this` 通过 `provide` 暴露出去，做一次性的全局状态管理，比如登录信息，而不必引入 Vuex。

```js
// app.vue
export default {
  provide() {
    return {
      app: this
    }
  }
}
```

```html
<!-- 子组件 -->
<template>
  <div>{{ app.userInfo }}</div>
</template>
<script>
export default {
  inject: ['app']
}
</script>
```

## 源码里发生了什么

Vue 2.x 中，`inject` 本质上是沿着 `$parent` 向上查找祖先的 `provide`：

```js
export function initInjections(vm) {
  const result = resolveInject(vm.$options.inject, vm)
  if (result) {
    Object.keys(result).forEach((key) => {
      defineReactive(vm, key, result[key])
    })
  }
}

export function resolveInject(inject, vm) {
  if (inject) {
    const result = Object.create(null)
    const keys = Object.keys(inject)

    for (let i = 0; i < keys.length; i++) {
      const key = keys[i]
      const provideKey = inject[key].from
      let source = vm
      // 循环向上，直到拿到祖先节点中的 provide 值
      while (source) {
        if (source._provided && hasOwn(source._provided, provideKey)) {
          result[key] = source._provided[provideKey]
          break
        }
        source = source.$parent
      }
    }
    return result
  }
}
```

`provide` 在 `initProvide` 中被挂到 `vm._provided` 上，供 `resolveInject` 读取：

```js
export function initProvide(vm) {
  const provide = vm.$options.provide
  if (provide) {
    vm._provided = typeof provide === 'function' ? provide.call(vm) : provide
  }
}
```

---

本文基于 Vue 2，最初写于 2019 年。Vue 3 的 Composition API 中也有同名的 `provide` / `inject`，但用法与响应式模型不同。
