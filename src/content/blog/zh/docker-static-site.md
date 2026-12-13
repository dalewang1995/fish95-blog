---
title: 用 Docker 部署前端静态页
description: 从 Docker 的基本概念出发，用 nginx 镜像打包前端构建产物，得到一个可迁移的静态站镜像。
date: 2019-10-30
tags: [Docker, 部署]
---

## 什么是 Docker

> Docker 最初是 dotCloud 公司创始人 Solomon Hykes 发起的一个内部项目，基于 dotCloud 多年的云服务技术，于 2013 年 3 月以 Apache 2.0 协议开源，主要代码在 GitHub 上维护。后来 Docker 加入了 Linux 基金会，并推动成立开放容器联盟（OCI）。

> Docker 使用 Go 语言开发，基于 Linux 内核的 cgroup、namespace 以及 Union FS 等技术，对进程进行封装隔离，属于操作系统层面的虚拟化。由于被隔离的进程独立于宿主和其他隔离进程，因此称为「容器」。它最初基于 LXC 实现，0.7 版本后改用 libcontainer，1.11 之后进一步使用 runC 和 containerd。

> Docker 在容器的基础上封装了文件系统、网络和进程隔离，极大简化了容器的创建与维护，因此比虚拟机更轻便。

## Docker 与前端应用的结合

前端应用使用 Docker 有几个直接的好处：

1. **环境一致性**：多台机器部署时，不需要逐台修改 Node 版本和依赖，一份镜像即可。
2. **方便迁移**：镜像拿走就能跑，不必担心目标机器的环境差异。
3. **快速部署与回滚**：依赖和静态资源在构建阶段就进了镜像，出现线上问题时可以快速回滚。

## 安装 Docker

macOS 上可以直接安装：

```bash
brew install --cask docker
```

安装完成后打开 Docker 应用即可。其他系统的安装方式见 [Docker 官方文档](https://docs.docker.com/engine/install/)。

## 用 Docker 部署前端应用

### 打包出 dist

以一个 Vue 小项目为例：

```bash
vue create docker-vue
cd docker-vue
yarn run build
```

构建后会生成 `dist` 目录，稍后把它打进镜像。

### 准备 nginx 镜像

```bash
docker pull nginx:1.14
docker image ls
```

### 修改 nginx 配置

在项目目录下新建 `nginx.conf`：

```nginx
user  nginx;
worker_processes  1;

error_log  /var/log/nginx/error.log warn;
pid        /var/run/nginx.pid;

events {
    worker_connections  1024;
}

http {
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    log_format  main  '$remote_addr - $remote_user [$time_local] "$request" '
                      '$status $body_bytes_sent "$http_referer" '
                      '"$http_user_agent" "$http_x_forwarded_for"';

    access_log  /var/log/nginx/access.log  main;

    sendfile        on;
    keepalive_timeout  65;

    server {
        listen 80 default_server;
        server_name _;

        location / {
            root /usr/share/nginx/html;
            index index.html;
            try_files $uri $uri/ /index.html;
        }
    }
}
```

### 编写 Dockerfile

在项目目录下新建 `Dockerfile`。每一条指令构建一层，描述该层应当如何构建：

```dockerfile
FROM nginx:1.14
LABEL maintainer "dale_na@163.com"
ADD ./dist/ /usr/share/nginx/html
ADD nginx.conf /etc/nginx/
EXPOSE 80
```

### 构建并启动

```bash
docker build -t dale_docker .
# --tag, -t：镜像的名字及标签

docker run -d -p 8080:80 dale_docker
# -d：后台运行容器并返回容器 ID
# -p：端口映射，格式为 主机端口:容器端口
```

打开 `http://localhost:8080/`，就能看到刚构建的页面。

### 排查问题的常用命令

1. 查看所有容器：`docker ps -a`
2. 实时查看日志：`docker logs -f 容器id`
3. 删除容器：`docker container rm 容器id`

---

本文最初写于 2019 年。整理时更新了安装命令和官方文档链接，镜像版本保留了原文的 `nginx:1.14`；现在实际使用可以直接换成 `nginx:stable-alpine`。
