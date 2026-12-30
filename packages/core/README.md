# @uni-helper/uni-network

<p align="center">
  <img
    src="https://cdn.jsdelivr.net/gh/uni-helper/uni-network@main/logo.svg"
    alt="logo"
    width="256"
    height="256"
  >
</p>

<p align="center">
  <a href="https://github.com/uni-helper/uni-network/blob/main/LICENSE"
    ><img
      src="https://img.shields.io/github/license/uni-helper/uni-network?style=for-the-badge&labelColor=005947&color=eee"
      alt="License"
    ></a
  >
  <a href="https://github.com/uni-helper/uni-network/stargazers"
    ><img
      src="https://img.shields.io/github/stars/uni-helper/uni-network?style=for-the-badge&labelColor=005947&color=eee"
      alt="GitHub Stars"
    ></a
  >
  <a href="https://npmx.dev/package/@uni-helper/uni-network"
    ><img
      src="https://img.shields.io/npm/v/@uni-helper/uni-network?style=for-the-badge&labelColor=005947&color=eee"
      alt="NPM version"
    ></a
  >
  <a href="https://npmx.dev/package/@uni-helper/uni-network"
    ><img
      src="https://img.shields.io/npm/dm/@uni-helper/uni-network?style=for-the-badge&labelColor=005947&color=eee"
      alt="npm downloads"
    ></a
  >
  <a href="https://app.netlify.com/sites/uni-network/deploys"
    ><img
      src="https://api.netlify.com/api/v1/badges/a00f6b6f-9d1d-4788-aa78-a7db02bac5f0/deploy-status"
      alt="Netlify"
    ></a
  >
</p>
<p align="center">
  <a href="https://github.com/ModyQyW"
    ><img
      src="https://img.shields.io/badge/Author%20%26%20Maintainer-ModyQyW-blue?style=for-the-badge"
      alt="Author & Maintainer"
    ></a
  >
</p>

为 `uni-app` 和 `uni-app-x` 蒸汽模式打造的基于 `Promise` 的 HTTP 客户端。要求 `node>=18`。

[VitePress 在线文档](https://uni-helper.js.org/uni-network)

不想看文档？直接问 AI 🤖 <a href="https://deepwiki.com/uni-helper/uni-network"><img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki"></a>

> **请考虑持续[赞助](https://github.com/ModyQyW/sponsors)以维持该项目的持续健康发展，非常感谢！🙏**

- [@uni-helper/uni-network](#uni-helperuni-network)
  - [指南](#指南)
    - [介绍](#介绍)
    - [起步](#起步)
    - [基本用例](#基本用例)
      - [GET 请求](#get-请求)
      - [使用 async/await 的 GET 请求](#使用-asyncawait-的-get-请求)
      - [POST 请求](#post-请求)
      - [上传文件](#上传文件)
      - [下载文件](#下载文件)
      - [并发请求](#并发请求)
  - [API](#api)
    - [API](#api-1)
      - [`un(config)`](#unconfig)
      - [`un(url[, config])`](#unurl-config)
      - [请求别名](#请求别名)
    - [挂载在 `un` 上的属性](#挂载在-un-上的属性)
    - [实例](#实例)
      - [`un.create([config])`](#uncreateconfig)
      - [实例方法](#实例方法)
    - [请求配置](#请求配置)（v0.21.0+）
    - [响应结构](#响应结构)（v1.1.0+）
    - [默认配置](#默认配置)
      - [全局配置默认值](#全局配置默认值)
      - [自定义实例默认值](#自定义实例默认值)
      - [配置的优先级](#配置的优先级)
  - [进阶](#进阶)
    - [拦截器](#拦截器)（v1.1.0+）
      - [添加拦截器](#添加拦截器)
      - [移除拦截器](#移除拦截器)
      - [拦截器选项](#拦截器选项)
      - [多个拦截器](#多个拦截器)
    - [错误处理](#错误处理)（v0.24.0+）
      - [错误码](#错误码)
      - [响应耗时与堆栈](#响应耗时与堆栈)
    - [取消请求](#取消请求)
      - [AbortController](#abortcontroller)
      - [CancelToken](#canceltoken)
    - [TypeScript 支持](#typescript-支持)
    - [高级功能](#高级功能)
      - [缓存](#缓存)
      - [去重](#去重)
      - [重试](#重试)
      - [响应失败不抛出错误](#响应失败不抛出错误)
      - [无感刷新登录态](#无感刷新登录态)
      - [全局请求加载](#全局请求加载)
    - [组合式函数](#组合式函数)（v0.14.0+）
  - [其它](#其它)
    - [构建与环境支持](#构建与环境支持)
    - [比较](#比较)
  - [资源](#资源)
  - [致谢](#致谢)
  - [参与贡献](#参与贡献)
  - [许可证](#许可证)

## 指南

### 介绍

`@uni-helper/uni-network` 是一个为 [uni-app](https://uniapp.dcloud.net.cn/) 和 [uni-app-x 蒸汽模式](https://doc.dcloud.net.cn/uni-app-x/) 打造的 [基于 Promise](https://javascript.info/promise-basics) 的 HTTP 客户端。

`@uni-helper/uni-network` 的灵感和大部分代码来自 `axios@0.27.2`。功能包括：

- 默认请求使用 [uni.request](https://uniapp.dcloud.net.cn/api/request/request.html)
- 上传文件使用 [uni.uploadFile](https://uniapp.dcloud.net.cn/api/request/network-file.html#uploadfile)
- 下载文件使用 [uni.downloadFile](https://uniapp.dcloud.net.cn/api/request/network-file.html#downloadfile)
- 支持 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) API
- [拦截](#拦截器)请求和响应
- [取消请求](#取消请求)
- [TypeScript 支持](#typescript-支持)
- [组合式函数](#组合式函数)

### 起步

`@uni-helper/uni-network` 需要 `node>=18`。建议使用 Node.js 的 LTS 版本。

- npm

  ```shell
  npm install @uni-helper/uni-network
  ```

- yarn

  ```shell
  yarn add @uni-helper/uni-network
  ```

  > 使用 yarn v2 或更高版本时，请按[文档](https://yarnpkg.com/configuration/yarnrc/#nodeLinker)把 `nodeLinker` 设为 `node_modules`。

- pnpm

  ```shell
  pnpm add @uni-helper/uni-network
  ```

  > 使用 pnpm 时，请按[文档](https://pnpm.io/npmrc#shamefully-hoist)把 `shamefully-hoist` 设为 `true`。
> 目前不支持 `uni_modules`，也没有人力维护 `uni_modules` 版本。欢迎 PR 贡献。🫡

### 基本用例

#### GET 请求

```typescript
import { un } from "@uni-helper/uni-network";

// 请求特定 ID 的用户数据
un.get("/user?ID=12345")
  .then((response) => {
    // 处理响应
    console.log("response", response);
  })
  .catch((error) => {
    // 处理错误
    console.log("error", error);
  })
  .finally(() => {
    // 总是会执行
  });

// 上述请求和以下等同
un.get("/user", {
  params: {
    ID: "12345",
  },
})
  .then((response) => {
    console.log("response", response);
  })
  .catch((error) => {
    console.log("error", error);
  })
  .finally(() => {
    // 总是会执行
  });
```

> `un` 是 `uni` 和 `network` 的首字母缩写。导入时可以改名，例如 `import { un as uniNetwork } from "@uni-helper/uni-network";`。

#### 使用 async/await 的 GET 请求

```typescript
import { un } from "@uni-helper/uni-network";

async function getUser() {
  try {
    const response = await un.get("/user?ID=12345");
    console.log(response);
  } catch (error) {
    console.error(error);
  }
}
```

#### POST 请求

```typescript
import { un } from "@uni-helper/uni-network";

un.post("/user", {
  firstName: "Fred",
  lastName: "Flintstone",
})
  .then(function (response) {
    console.log(response);
  })
  .catch(function (error) {
    console.log(error);
  })
  .finally(() => {});
```

#### 上传文件

`un.upload` 调用 `uni.uploadFile`。`filePath` 和 `files` 至少填写一个（`files` 不支持小程序）。`name` 是服务器读取文件的键。

```typescript
import { un } from "@uni-helper/uni-network";

uni.chooseImage({
  success: (res) => {
    un.upload("https://example.com/upload", {
      filePath: res.tempFilePaths[0],
      name: "file",
      // 作为额外的表单数据一起提交
      formData: { userId: "12345" },
    })
      .then((response) => {
        // upload 适配器的 data 是服务器返回的字符串
        console.log(response.status, response.data);
      })
      .catch((error) => {
        console.log(error);
      });
  },
});
```

#### 下载文件

`un.download` 调用 `uni.downloadFile`。不传 `filePath` 时文件存到临时路径，路径在 `response.tempFilePath`。传入 `filePath` 时，`response.filePath` 返回同一个值。

```typescript
import { un } from "@uni-helper/uni-network";

// 下载到临时路径
un.download("https://example.com/file.pdf").then((response) => {
  console.log(response.tempFilePath);
});

// 下载到指定路径
un.download("https://example.com/file.pdf", {
  filePath: "/user/downloads/file.pdf",
}).then((response) => {
  console.log(response.filePath);
});
```

上传和下载都可以在配置里传进度回调，见[请求配置](#请求配置)。

#### 并发请求

```typescript
import { un } from "@uni-helper/uni-network";

function getUserAccount() {
  return un.get("/user/12345");
}

function getUserPermissions() {
  return un.get("/user/12345/permissions");
}

Promise.all([getUserAccount(), getUserPermissions()]).then((responses) => {
  const userAccount = responses[0];
  const userPermissions = responses[1];
});
```

以上用例可以帮你看懂 `@uni-helper/uni-network` 的基本用法。可以动手试一下，也可以继续往下阅读。

## API

### API

把配置传给导入的 `un` 即可发请求。

#### `un(config)`

```typescript
import { un } from "@uni-helper/uni-network";

// 发起 POST 请求
un({
  method: "post",
  url: "/user/12345",
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

#### `un(url[, config])`

```typescript
import { un } from "@uni-helper/uni-network";

// 发起 GET 请求（默认请求方法）
un("/user/12345");
```

#### 请求别名

所有请求方法都有别名。使用别名时，不要在 `config` 中写 `url`、`method`、`data`。同时写入时，别名中的值覆盖 `config` 中的值。

- `un.request(config)`
- `un.download(config)`
- `un.upload(config)`
- `un.get(url[, config])`
- `un.delete(url[, config])`
- `un.head(url[, config])`
- `un.options(url[, config])`
- `un.trace(url[, config])`
- `un.connect(url[, config])`
- `un.post(url[, data[, config]])`
- `un.put(url[, data[, config]])`
- `un.patch(url[, data[, config]])`

#### 挂载在 `un` 上的属性

以下属性直接从 `un` 取，无需额外导入：

- `un.create(config)`：创建实例，见[实例](#实例)
- `un.all(promises)`：`Promise.all` 的别名
- `un.VERSION`：当前版本号，取自包的 `package.json`
- `un.Un`：实例类，需要继承时使用
- `un.mergeConfig(config1, config2)`：合并两份配置。规则与发请求时合并实例默认配置和请求配置相同
- `un.UnError` / `un.isUnError`：错误类和类型守卫，见[错误处理](#错误处理)
- `un.CanceledError` / `un.CancelToken` / `un.isCancel`：取消相关，见[取消请求](#取消请求)
- `un.HttpStatusCode`：HTTP 状态码常量

### 实例

可以用自定义配置创建实例。

#### `un.create([config])`

```typescript
import { un } from "@uni-helper/uni-network";

const instance = un.create({
  baseUrl: "https://some-domain.com/api/",
  timeout: 1000,
  headers: { "X-Custom-Header": "foobar" },
});

instance.request({
  method: "POST",
  url: "/user/12345",
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

#### 实例方法

以下是实例方法。传入的配置与实例配置合并。

- `un.request(config)`
- `un.download(config)`
- `un.upload(config)`
- `un.get(url[, config])`
- `un.delete(url[, config])`
- `un.head(url[, config])`
- `un.options(url[, config])`
- `un.trace(url[, config])`
- `un.connect(url[, config])`
- `un.post(url[, data[, config]])`
- `un.put(url[, data[, config]])`
- `un.patch(url[, data[, config]])`
- `un.getUri([config])`

### 请求配置

以下是创建请求时可以用的配置项。只有 `url` 是必需的。未指定 `method` 时使用 `GET`，`adapter` 默认为 `request`。

```typescript
const config = {
  // `url` 是请求的服务器地址
  url: "/user",

  // `baseUrl` 加在 `url` 前面。`url` 是绝对地址且 `allowAbsoluteUrls` 为 true 时不加
  // 设置 `baseUrl` 后，实例方法可以只传相对地址
  baseUrl: "https://some-domain.com/api/",

  // 是否允许绝对地址覆盖 `baseUrl`
  // 为 true（默认）时，绝对地址的 `url` 覆盖 `baseUrl`
  // 为 false 时，绝对地址的 `url` 也加 `baseUrl` 前缀
  allowAbsoluteUrls: true,

  // 请求头。合并配置时忽略键名大小写，请求配置覆盖默认配置
  // 不能设置 Referer
  headers: {
    "content-type": "application/json",
  },

  // `params` 是随请求发送的查询参数
  // 必须是普通对象或 URLSearchParams 对象
  // 小程序通常没有 URLSearchParams，需要自行注入 polyfill，例如 core-js
  // 不能有循环引用。序列化前会检查并抛出 ERR_BAD_OPTION_VALUE，自定义 paramsSerializer 也一样
  params: {
    ID: "12345",
  },

  // `paramsSerializer` 是序列化 `params` 的可选方法
  // 默认使用 [fast-querystring](https://github.com/anonrig/fast-querystring)，嵌套值需要自行处理
  // [picoquery](https://github.com/43081j/picoquery) 在 fast-querystring 基础上支持嵌套值，可配置性更高
  // [qs](https://github.com/ljharb/qs) 包含较多兼容代码，体积较大，如无必要不建议使用
  // [qs](https://github.com/ljharb/qs) v6.10.0 引入 `get-intrinsic`，在微信小程序和微信小程序插件中使用会报错，可改用 v6.9.7
  // [query-string](https://github.com/sindresorhus/query-string) 体积和性能较好，支持完善
  // [query-string](https://github.com/sindresorhus/query-string) 依赖 [decode-uri-component](https://github.com/SamVerschueren/decode-uri-component)。后者使用了部分小程序（如支付宝小程序）不支持的语法（可选的 catch 参数），需要自行修改
  paramsSerializer: (params) => {
    /* 返回一个字符串 */
  },

  // `timeout` 是超时时间，单位毫秒
  // 请求时间超过 `timeout` 时中断请求
  // 设为 Number.POSITIVE_INFINITY 表示不超时
  // 默认值来自实际调用的 uni API，见 https://uniapp.dcloud.net.cn/collocation/manifest.html#networktimeout
  timeout: 1000,

  // `adapter` 指定处理请求的方式
  // 可以是 'request'、'upload'、'download' 之一
  // 也可以是返回有效响应的函数
  // 使用 un.request、un.download、un.upload、un.get 等别名时不需要指定
  // 默认为 'request'
  adapter: (config) => {
    /* ... */
  },

  // `validateStatus` 决定状态码是否算成功
  // 返回 true 时 resolve。返回 false 或 null 时 reject
  // 设为 null 时接受全部状态码
  // 默认只接受 2xx
  validateStatus: function (status) {
    return status >= 200 && status < 300; // 默认值
  },

  // 取消请求用
  // 说明见取消请求页面
  signal: new AbortController().signal,

  // 取消请求用
  // 说明见取消请求页面
  cancelToken: new CancelToken(function (cancel) {
    /* ... */
  }),

  // 监听响应头事件
  // 比请求完成事件更早触发
  onHeadersReceived: (result) => {
    /* ... */
  },

  // request 专用
  // 请求方法
  // 默认为 'GET'
  method: "GET",

  // request 专用
  // `data` 是请求体
  // 类型为 string、ArrayBuffer 或 Record<string, any> 之一
  data: {
    firstName: "Fred",
  },
  // 这也是可行的
  // data: 'Country=Brasil&City=Belo Horizonte',

  // request 专用
  // 返回数据的类型
  // 设为 json 时对返回的数据执行一次 JSON.parse
  // 默认为 'json'
  dataType: "json",

  // request 专用
  // 响应数据类型，可为 'text' 或 'arraybuffer'
  // 默认为 'text'
  responseType: "text",

  // request 专用
  // 是否校验 SSL 证书
  // 默认为 true
  sslVerify: true,

  // request 专用
  // 跨域请求是否携带凭证
  // 默认为 false
  withCredentials: false,

  // request 专用
  // DNS 解析是否优先使用 IPv4
  // 默认为 false
  firstIpv4: false,

  // request 专用
  // 是否启用 HTTP/2
  // 默认为 false
  enableHttp2: false,

  // request 专用
  // 是否启用 QUIC
  // 默认为 false
  enableQuic: false,

  // request 专用
  // 是否启用缓存
  // 默认为 false
  enableCache: false,

  // request 专用
  // 是否启用 HttpDNS
  // 默认为 false
  enableHttpDNS: false,

  // request 专用
  // HttpDNS 服务商 ID
  httpDNSServiceId: "",

  // request 专用
  // 是否启用 Transfer-Encoding chunked
  // 默认为 false
  enableChunked: false,

  // request 专用
  // WLAN 下是否使用移动网络发送请求
  // 默认为 false
  forceCellularNetwork: false,

  // request 专用
  // 监听 Transfer-Encoding Chunk Received 事件
  // 收到新的 chunk 时触发
  onChunkReceived: (response) => {
    /* ... */
  },

  // request 专用
  // 是否允许在请求头中编辑 Cookie
  // 默认为 false
  enableCookie: false,

  // request 专用
  // 是否启用云加速
  // 默认为 false。设为对象可以进一步配置缓存
  cloudCache: {
    // 指定查询参数中哪些字段不作为缓存依据
    excludeURLQueries: [],
    // 云加速缓存的最快刷新时间
    // 单位 s
    minRefresh: 0,
  },

  // request 专用
  // 当前请求是否延时至首屏渲染后发送
  // 默认为 false
  defer: false,

  // upload 专用
  // 上传文件列表。files 和 filePath 至少填写一个
  // 使用本参数时 filePath 和 name 无效
  // 小程序不支持
  files: [],

  // upload 专用
  // 文件类型
  fileType: "image", // image, video, audio

  // upload 专用
  // 文件对象
  file: new File(),

  // upload 专用
  // 文件路径，files 和 filePath 必填一个
  //
  // download 专用
  // 文件下载后存储的本地路径
  filePath: "/fake/path",

  // upload 专用
  // 文件对应的键。服务器端用这个键获取文件内容
  name: "file",

  // upload 专用
  // 对象。作为额外的表单数据随请求发送
  formData: {},

  // download 专用
  // 下载进度变化时触发
  // 优先级 onDownloadProgress > onDownloadProgressUpdate > onProgress > onProgressUpdate
  onDownloadProgress: (response) => {
    /* ... */
  },

  // download 专用
  // 下载进度变化时触发
  // 优先级 onDownloadProgress > onDownloadProgressUpdate > onProgress > onProgressUpdate
  onDownloadProgressUpdate: (response) => {
    /* ... */
  },

  // upload 专用
  // 上传进度变化时触发
  // 优先级 onUploadProgress > onUploadProgressUpdate > onProgress > onProgressUpdate
  onUploadProgress: (response) => {
    /* ... */
  },

  // upload 专用
  // 上传进度变化时触发
  // 优先级 onUploadProgress > onUploadProgressUpdate > onProgress > onProgressUpdate
  onUploadProgressUpdate: (response) => {
    /* ... */
  },

  // upload 和 download 专用
  // 上传/下载进度变化时触发
  // 优先级 onUploadProgress / onDownloadProgress > onUploadProgressUpdate / onDownloadProgressUpdate > onProgress > onProgressUpdate
  onProgress: (response) => {
    /* ... */
  },

  // upload 和 download 专用
  // 上传/下载进度变化时触发
  // 优先级 onUploadProgress / onDownloadProgress > onUploadProgressUpdate / onDownloadProgressUpdate > onProgress > onProgressUpdate
  onProgressUpdate: (response) => {
    /* ... */
  },
};
```

> 版本：
>
> - v0.21.0 新增 `allowAbsoluteUrls`
> - v0.23.0 新增 `enableCookie`、`cloudCache`、`defer`
> - v1.1.0 新增 `params` 循环引用检查，序列化前抛出 `ERR_BAD_OPTION_VALUE`，自定义 `paramsSerializer` 也一样

### 响应结构

`then` 的回调收到以下响应对象。

```typescript
const response = {
  // `errMsg` 是平台返回的消息。成功时通常是 `request:ok`、`uploadFile:ok` 这类消息
  errMsg: "",

  // `errno` 是可选错误码
  errno: 0,

  // `profile` 是可选调试信息。request 和 download 适配器透传，内容由平台决定
  profile: {},

  // `config` 是请求配置
  config: {},

  // `task` 是对应的 task
  task: {},

  // `status` 是服务器返回的 HTTP 状态码
  status: 200,

  // `statusText` 是由状态码查到的 HTTP 状态文本。uni.request 不返回该字段
  statusText: "OK",

  // `headers` 是服务器返回的响应头
  // 可以使用方括号语法访问，例如: `response.headers['content-type']`
  headers: {},

  // 适配器耗时，单位毫秒
  // 只统计适配器执行期间，不含拦截器和后处理
  // 请求失败但有响应时，从 `error.response.duration` 读取
  duration: 0,

  // `data` 是服务器返回的数据
  // request 适配器返回 uni.request 的 data，类型受 dataType 和 responseType 影响
  // upload 适配器返回服务器返回的字符串
  // download 适配器在这里放入 `{ tempFilePath, filePath }`
  data: {},

  // request 特有
  // 服务器返回的 cookies
  cookies: [],

  // download 特有
  // 临时本地文件路径
  // 没有传入 filePath 时返回。下载的文件存到临时文件
  tempFilePath: "",

  // download 特有
  // 本地文件路径
  // 传入 filePath 时返回，值和传入的 filePath 相同
  filePath: "",
};
```

`duration` 是 v1.1.0 新增的字段。

`then` 的回调收到这样的响应：

```typescript
un.get("/user/12345").then((response) => {
  console.log("errMsg", response?.errMsg);
  console.log("errno", response?.errno);
  console.log("profile", response?.profile);
  console.log("config", response?.config);
  console.log("status", response?.status);
  console.log("statusText", response?.statusText);
  console.log("headers", response?.headers);
  console.log("data", response?.data);
  console.log("cookies", response?.cookies);
  console.log("tempFilePath", response?.tempFilePath);
  console.log("filePath", response?.filePath);
});
```

当使用 `catch`，或者传递一个 `rejection callback` 作为 `then` 的第二个参数时，响应可以作为 `error` 对象被使用，正如在 [错误处理](#错误处理) 部分解释的那样。

### 默认配置

默认配置作用于每个请求。

#### 全局配置默认值

```typescript
import { un } from "@uni-helper/uni-network";

un.defaults.baseUrl = "https://api.example.com";
```

#### 自定义实例默认值

```typescript
import { un } from "@uni-helper/uni-network";

// 创建实例时设置默认值
const instance = un.create({
  baseUrl: "https://api.example.com",
});

// 创建实例后修改默认值
instance.defaults.baseUrl = "https://api.another-example.com";
```

#### 配置的优先级

配置按优先级合并。从低到高为：内置默认值、实例的 `defaults`、请求的 `config`。示例：

```typescript
// 用库的默认配置创建实例
// 此时超时时间取自实际调用的 uni API
const instance = un.create();

// 修改实例的超时时间
// 现在，这个实例的所有请求在 2.5 秒后超时
instance.defaults.timeout = 2500;

// 这个请求需要更长时间，单独修改超时时间
instance.get("/longRequest", {
  timeout: 5000,
});
```

## 进阶

### 拦截器

在 `then` 或 `catch` 处理请求和响应之前拦截它们。

#### 添加拦截器

可以全局添加请求拦截器或响应拦截器。

```typescript
import { un } from "@uni-helper/uni-network";

// 添加请求拦截器
un.interceptors.request.use(
  function (config) {
    // 发请求前做些什么
    return config;
  },
  function (error) {
    // 处理请求错误
    return Promise.reject(error);
  },
);

// 添加响应拦截器
un.interceptors.response.use(
  function (response) {
    // 状态码在 2xx 范围内时调用
    // 处理响应数据
    return response;
  },
  function (error) {
    // 状态码不在 2xx 范围内时调用
    // 处理响应错误
    return Promise.reject(error);
  },
);
```

也可以给自定义实例添加拦截器。

```typescript
import { un } from "@uni-helper/uni-network";

// 创建实例
const instance = un.create();

// 添加请求拦截器
instance.interceptors.request.use(() => {
  /* ... */
});

// 添加响应拦截器
instance.interceptors.response.use(() => {
  /* ... */
});
```

#### 移除拦截器

可以移除单个拦截器。

```typescript
import { un } from "@uni-helper/uni-network";

// 添加请求拦截器
const requestInterceptor = un.interceptors.request.use(() => {
  /* ... */
});
// 移除请求拦截器
un.interceptors.request.eject(requestInterceptor);

// 添加响应拦截器
const responseInterceptor = un.interceptors.response.use(() => {
  /* ... */
});
// 移除响应拦截器
un.interceptors.response.eject(responseInterceptor);
```

从 v1.1.0 起，`use` 返回的 id 由自增计数器分配，不会复用。移除拦截器后，之前拿到的 id 仍然只对应原来那个拦截器，不会误删新注册的拦截器。

也可以移除所有请求或响应的拦截器。

```typescript
import { un } from "@uni-helper/uni-network";

// 创建实例
const instance = un.create();

// 添加请求拦截器
instance.interceptors.request.use(() => {
  /* ... */
});
// 移除所有请求拦截器
instance.interceptors.request.clear();

// 添加响应拦截器
instance.interceptors.response.use(() => {
  /* ... */
});
// 移除所有响应拦截器
instance.interceptors.response.clear();
```

#### 拦截器选项

添加请求拦截器时，本库默认按异步处理。主线程被阻塞时，请求执行会延迟。原因是底层为拦截器创建了 `Promise`，请求被放到调用栈末尾。

请求拦截器是同步的时候，可以在选项对象中加一个标志，让本库同步执行代码，避免这个延迟。

```typescript
import { un } from "@uni-helper/uni-network";

un.interceptors.request.use(
  (config) => {
    config.headers = { ...config.headers, test: "I am only a header!" };
    return config;
  },
  undefined,
  { synchronous: true },
);
```

要根据运行时检查决定是否执行某个拦截器，可以在 `options` 对象中设置 `runWhen` 函数。只有返回值为 `false` 时，拦截器不执行。该函数和 `config` 对象一起调用，也可以绑定自己的参数。只有一个异步请求拦截器需要在特定时间运行时，这个选项很方便。

```typescript
import { un } from "@uni-helper/uni-network";

const onGetCall = (config) => config.method?.toUpperCase() === "GET";
un.interceptors.request.use(
  (config) => {
    config.headers = { ...config.headers, test: "special get headers" };
    return config;
  },
  undefined,
  { runWhen: onGetCall },
);
```

#### 多个拦截器

假设添加了多个响应拦截器，且响应为 `fulfilled` 状态：

- 按添加顺序执行每个拦截器
- 只返回最后一个拦截器的结果
- 每个拦截器收到前一个拦截器的结果
- `fulfilled` 拦截器抛出时：
  - 后面的 `fulfilled` 拦截器不调用
  - 后面的 `rejection` 拦截器调用
  - 错误被捕获后，后面的另一个 `fulfilled` 拦截器再次调用，与 `Promise` 链的行为相同

### 错误处理

状态码不在 `2xx` 范围内时，响应视为错误。

支付宝小程序对 HTTP 非 2xx 响应调用 `fail` 回调。从 v1.3.2 起，本库把这类失败当作响应错误处理。`error.response` 包含响应数据、状态码和响应头。`error.status` 等于响应状态码。`validateStatus` 决定 resolve 或 reject。

```typescript
import { un } from "@uni-helper/uni-network";

un.get("/user/12345").catch((error) => {
  if (error.response) {
    // 请求已发出并收到响应，但状态码不在 2xx 范围内
    console.log(error.response.data);
    console.log(error.response.status);
    console.log(error.response.headers);
  } else if (error.task) {
    // 请求已成功发起，但没有收到响应
    // `error.task` 是 task 实例
    console.log(error.task);
  } else {
    // 发请求的过程出错
    console.log("Error", error.message);
  }
  console.log(error.config);
});
```

使用 `validateStatus` 自定义哪些状态码视为错误。

```typescript
import { un } from "@uni-helper/uni-network";

un.get("/user/12345", {
  validateStatus: (status) => {
    return status < 500; // 状态码小于 500 时视为成功
  },
});
```

需要语义化的状态码时，可以使用导出的 `HttpStatusCode`、挂在 `un` 上的状态码，或 [statuses-es](https://github.com/esm-ts/statuses-es)、[http-status-codes](https://github.com/prettymuchbryce/http-status-codes)、[node-http-status](https://github.com/adaltas/node-http-status)。

`HttpStatusCode` 提供 Cloudflare 状态码 `520` 到 `526`。`413` 和 `422` 的 RFC 9110 别名从 v1.0.0 起提供。

```typescript
import { un, HttpStatusCode } from "@uni-helper/uni-network";

un.get("/user/12345", {
  validateStatus: (status) => {
    return status < HttpStatusCode.InternalServerError; // 状态码小于 500 时视为成功
    // return status < un.HttpStatusCode.InternalServerError; // 也可以使用挂载在 un 上的状态码
  },
});
```

调用 `toJSON` 可以序列化错误信息。`toJSON` 会移除 `config` 中的循环引用，并把 `Set` 转为数组。

```typescript
un.get("/user/12345").catch((error) => {
  console.log(error.toJSON());
});
```

需要区分 `UnError` 和其它错误时，用导出的 `isUnError` 判断。

```typescript
import { un, isUnError } from "@uni-helper/uni-network";

un.get("/user/12345").catch((error) => {
  if (isUnError(error)) {
    /* ... */
  } else {
    /* ... */
  }
});
```

#### 错误码

`UnError` 的 `code` 字段标出错误来源，可以在 `catch` 中按它分支。

| `code`                 | 场景                                                                                                             |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `ERR_NETWORK`          | `uni.request` / `uni.uploadFile` / `uni.downloadFile` 的 `fail` 回调不是 HTTP 状态错误，且 `errMsg` 不是下面两种 |
| `ETIMEDOUT`            | 请求超时。`errMsg` 为 `request:fail timeout`，或 uni-app-x 的 `errCode` 为 5                                     |
| `ERR_CANCELED`         | 主动取消，`errMsg` 为 `request:fail abort`                                                                       |
| `ERR_BAD_REQUEST`      | 状态码 4xx，且 `validateStatus` 返回 `false`                                                                     |
| `ERR_BAD_RESPONSE`     | 其它状态码（5xx 等），且 `validateStatus` 返回 `false`                                                           |
| `ERR_INVALID_URL`      | `url` 或 `baseUrl` 写成 `http:foo` 这种缺少 `//` 的形式，或没有提供 `url`                                        |
| `ERR_BAD_OPTION_VALUE` | `params` 里有循环引用，序列化前就会报错（新增于 v1.1.0）                                                         |

这些值也挂在 `UnError` 上，例如 `UnError.ERR_NETWORK`。`ERR_FR_TOO_MANY_REDIRECTS`、`ERR_BAD_OPTION`、`ERR_DEPRECATED`、`ERR_NOT_SUPPORT`、`ECONNABORTED`、`ECONNREFUSED` 是为对齐 `axios` 保留的常量，本库不会主动抛出。其中 `ECONNREFUSED` 从 v0.24.0 起提供。

#### 响应耗时与堆栈

- 成功响应和带响应的错误都有 `duration`（新增于 v1.1.0）。单位毫秒，只统计适配器执行期间，不含拦截器和后处理。
- 从 v1.1.0 起，用 `UnError.from` 包装原始错误时，原始堆栈接在 `error.stack` 末尾，并加 `Caused by: ` 前缀。原始错误在 `error.cause`。只读 `stack` 的上报工具也能看到根因。
- `error.cause` 从 v1.0.0 起是不可枚举属性。`JSON.stringify` 不会因循环引用报错。

### 取消请求

#### AbortController

支持用 [AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController) 取消请求。使用前需要引入 polyfill。

**abortcontroller-polyfill**

- npm

  ```shell
  npm install abortcontroller-polyfill@^1.7.5
  ```

- yarn

  ```shell
  yarn add abortcontroller-polyfill@^1.7.5
  ```

- pnpm

  ```shell
  pnpm add abortcontroller-polyfill@^1.7.5
  ```

在 `App.vue` 中尽量早地导入。导入后可以全局使用。

```vue
<script setup>
// 尽量早地导入。导入后可以全局使用
import 'abortcontroller-polyfill/dist/abortcontroller-polyfill-only';
</script>
```

**abort-controller**

- npm

  ```shell
  npm install abort-controller@^3.0.0
  ```

- yarn

  ```shell
  yarn add abort-controller@^3.0.0
  ```

- pnpm

  ```shell
  pnpm add abort-controller@^3.0.0
  ```

必须导入后使用，不能全局使用。

```typescript
import { un } from "@uni-helper/uni-network";
// 必须导入后使用
import AbortController from "abort-controller/dist/abort-controller";
// ❌ 错误做法 1
// import AbortController from 'abort-controller';
// ❌ 错误做法 2
// import 'abort-controller/polyfill';

const controller = new AbortController();

un.get("/foo/bar", {
  signal: controller.signal,
}).then(function (response) {
  //...
});
// 取消请求
controller.abort();
```

#### CancelToken

也可以用 `CancelToken` 取消请求。

```typescript
import { un } from "@uni-helper/uni-network";

const CancelToken = un.CancelToken;
const source = CancelToken.source();

un.get("/user/12345", {
  cancelToken: source.token,
}).catch(function (error) {
  if (un.isCancel(error)) {
    console.log("Request canceled", error.message);
  } else {
    // 处理错误
  }
});

un.post(
  "/user/12345",
  {
    name: "new name",
  },
  {
    cancelToken: source.token,
  },
);
// 取消请求。信息是可选的
source.cancel("Operation canceled by the user.");
```

也可以给 `CancelToken` 构造函数传入一个执行函数，创建 `CancelToken` 实例。

```typescript
import { un } from "@uni-helper/uni-network";

const CancelToken = un.CancelToken;
let cancel;

un.get("/user/12345", {
  cancelToken: new CancelToken(function executor(c) {
    cancel = c;
  }),
});

// 取消请求
cancel();
```
> 同一个 `CancelToken` 或 `AbortController` 可以取消多个请求。

> 发起请求时如果已经取消，请求立即取消，不会真正发出。

### TypeScript 支持

`@uni-helper/uni-network` 用 TypeScript 编写，提供完整的 TypeScript 支持。

最常见的类型问题是：调用 API 时拿不到响应数据和请求数据的类型。

```typescript
import { un } from "@uni-helper/uni-network";

// response 的类型是 UnResponse<UnData, UnData>
// response.data 的类型是 UnData，但需要 Record<string, any>
const response = await un({
  method: "post",
  url: "/user/12345",
  // 以下 data 的类型是 UnData，但需要 Record<string, string>
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

设置两个泛型类型即可解决。两个泛型类型依次对应响应数据和请求数据的类型。

```typescript
import { un } from "@uni-helper/uni-network";

// response 的类型是 UnResponse<Record<string, any>, Record<string, string>>
// response.data 的类型是 Record<string, any>
const response = await un<
  Record<string, any>, // 对应 response.data 类型
  Record<string, string> // 对应传参中 data 类型
>({
  method: "post",
  url: "/user/12345",
  // 以下 data 的类型是 Record<string, string>
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

另一个常见的类型问题是：使用响应拦截器后，响应类型不正确。

```typescript
import { un } from "@uni-helper/uni-network";

// 添加响应拦截器直接返回 response.data
un.interceptors.response.use((response) => response.data as any);

// response 的类型是 UnResponse<UnData, UnData>，但需要 Record<string, any>
// response.data 的类型是 UnData，但需要 Record<string, any>
const response = await un({
  method: "post",
  url: "/user/12345",
  // 以下 data 的类型是 UnData，但需要 Record<string, string>
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

设置三个泛型类型即可解决。三个泛型类型依次对应响应数据、请求数据、响应的类型。

```typescript
import { un } from "@uni-helper/uni-network";

// 添加响应拦截器直接返回 response.data
un.interceptors.response.use((response) => response.data as any);

// response 的类型是 Record<string, any>
// response.data 的类型是 Record<string, any>
const response = await un<
  Record<string, any>, // 对应 response.data 类型
  Record<string, string>, // 对应传参中 data 类型
  Record<string, any> // 对应 response 类型
>({
  method: "post",
  url: "/user/12345",
  // 以下 data 的类型是 Record<string, string>
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

> 只修改响应类型、不改其它类型时，仍要写三个泛型类型。这和 `axios` 的泛型设计不同，原因是 `uni-app` 对数据类型要求更严格。`as any` 类型断言的原因相同。

可以从 `@uni-helper/uni-network` 导入 `UnData`，保持前两个泛型类型的默认值。

```typescript
import { un, type UnData } from "@uni-helper/uni-network";

// 添加响应拦截器直接返回 response.data
un.interceptors.response.use((response) => response.data as any);

// response 的类型是 Record<string, any>
// response.data 的类型是 UnData
const response = await un<
  UnData, // 对应 response.data 类型
  UnData, // 对应传参中 data 类型
  Record<string, any> // 对应 response 类型
>({
  method: "post",
  url: "/user/12345",
  // 以下 data 的类型是 UnData
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

### 高级功能

缓存、去重、重试等高级功能，建议配合 [@tanstack/query](https://tanstack.com/query/)、[swrv](https://docs-swrv.netlify.app/)、[vue-request](https://www.attojs.com/)、[alova](https://alova.js.org/zh-CN/) 等库使用。

不想引入过多库增大体积时，可以参考以下内容实现部分高级功能。

#### 缓存

参考 [Axios 如何缓存请求数据](https://juejin.cn/post/6974902702400602148)。

#### 去重

参考 [Axios 如何取消重复请求](https://juejin.cn/post/6955610207036801031) 和 [Axios 如何取消重复请求？取消重复请求方法有哪几种？](https://apifox.com/apiskills/axios-repeated-request/)。

#### 重试

参考 [Axios 如何实现请求重试？](https://juejin.cn/post/6973812686584807432)。

#### 响应失败不抛出错误

有些情况下，不希望响应失败抛出错误。这时可以用响应拦截器处理。

```typescript
import { un } from "@uni-helper/uni-network";

// 添加响应拦截器
un.interceptors.response.use(
  (response) => response,
  // 直接返回错误，不再需要用 catch 捕获
  // 返回值可能是 UnError 类型
  (error) => error,
);
```

#### 无感刷新登录态

有些情况下，希望无感刷新登录态，避免登录态过期后要求用户手动登录。

如果有可以用过期登录态换取新登录态的接口，参考 [uni-ajax - FAQ - 无感刷新 Token](https://uniajax.ponjs.com/guide/question#%E6%97%A0%E6%84%9F%E5%88%B7%E6%96%B0-token)。该实现稍作修改也适用于双登录态认证系统。

使用双登录态认证系统时，参考 [项目中前端如何实现无感刷新 token！](https://juejin.cn/post/7254572706536734781) 和 [基于 Axios 封装一个完美的双 token 无感刷新](https://juejin.cn/post/7271139265442021391)。

#### 全局请求加载

参考 [uni-ajax - FAQ - 配置全局请求加载](https://uniajax.ponjs.com/guide/question#%E9%85%8D%E7%BD%AE%E5%85%A8%E5%B1%80%E8%AF%B7%E6%B1%82%E5%8A%A0%E8%BD%BD)。这类做法不适用于局部加载展示。

### 组合式函数

不了解组合式函数时，请先阅读 [组合式 API 常见问答](https://cn.vuejs.org/guide/extras/composition-api-faq.html) 和 [组合式函数](https://cn.vuejs.org/guide/reusability/composables.html)。

本库用 [vue-demi](https://github.com/vueuse/vue-demi) 和 [@vueuse/core](https://vueuse.org/) 同时支持 `vue2` 和 `vue3`。请先阅读它们的使用说明。

组合式函数把 `@vueuse/core` 作为可选依赖使用，支持版本范围为 `^9.0.0 || ^10.0.0 || ^11.0.0 || ^12.0.0 || ^13.0.0 || ^14.0.0 || ^15.0.0`。

- npm

  ```shell
  npm install @vueuse/core
  ```

- yarn

  ```shell
  yarn add @vueuse/core
  ```

- pnpm

  ```shell
  pnpm add @vueuse/core
  ```

> 在 `uni-app` 中使用较新版本的 `@vueuse/core` 遇到问题时，请查看 [dcloudio/uni-app#4604](https://github.com/dcloudio/uni-app/issues/4604) 中的解决方案。

> 版本：
>
> - v0.14.0 新增组合式函数
> - v0.15.0 新增 `initialData`、`resetOnExecute`、`onFinish` 选项，`error` 类型改为 `unknown`

从 `@uni-helper/uni-network/composables` 导入组合式函数即可使用。

```typescript
import { useUn } from "@uni-helper/uni-network/composables";
```

`useUn` 的用法和 [useAxios](https://vueuse.org/integrations/useaxios/) 基本一致。支持以下几种调用方式：

```typescript
// 传入 url，默认立即发起请求（immediate 默认为 true）
useUn(url, config?, options?);
useUn(url, instance?, options?);
useUn(url, config, instance, options?);

// 不传 url，等待手动调用 execute
useUn(config?);
useUn(instance?);
useUn(config, instance?);
```

传 `url` 时，第二个参数是 `config` 还是实例 `un`，按对象类型自动区分；不传 `url` 时看第一个参数。没有传实例时使用全局的 `un`。不传 `url` 的形式在类型声明里没有 `options` 参数，需要选项时用传 `url` 的形式，把 `immediate` 设为 `false`，再用 `execute` 手动触发。

选项：

```typescript
interface UseUnOptions<T> {
  // 当 useUn 被调用时，是否自动发起请求
  // 不传 options 且传入 url 时默认为 true，其余情况默认为 false
  immediate?: boolean;
  // 是否使用 shallowRef，默认为 true
  shallow?: boolean;
  // 是否在新请求发起时中止之前的请求，默认为 true
  abortPrevious?: boolean;
  // 是否在执行前将请求数据重置为 initialData，默认为 false
  resetOnExecute?: boolean;
  // 在请求还未响应时使用的响应数据
  initialData?: T;
  // 发生错误时调用
  onError?: (e: unknown) => void;
  // 成功请求时调用
  onSuccess?: (data: T) => void;
  // 请求结束时调用
  onFinish?: () => void;
}
```

只传部分选项时，其余选项取默认值。例如 `{ immediate: false }` 不会关闭 `shallow` 和 `abortPrevious`。

传了 `options` 但没写 `immediate` 时，即使传入 `url` 也不会自动发起请求，需要自动请求就显式写 `immediate: true`。

返回值：

```typescript
const {
  // Un 响应
  response,
  // Un 响应数据
  data,
  // 发生的错误
  error,
  // 是否已经结束
  isFinished,
  // 是否正在请求
  isLoading,
  // 是否已经取消
  isAborted,
  // 取消当前请求
  abort,
  // 手动调用，可以传入新的 url 或 config
  execute,
} = useUn("/user/12345");
```

- `isCanceled` 是 `isAborted` 的别名，`cancel` 是 `abort` 的别名，`finished`、`loading`、`canceled`、`aborted` 也一并返回。
- `execute` 支持两种写法：传 url 字符串，或传带 `url` 的 config。
- `useUn` 和 `execute` 返回的对象支持 `then`、`catch` 和 `finally`。请求结束时 resolve，出错时 reject，可以直接 `await`。
- `execute` 用 `mergeConfig` 合并默认配置和单次调用配置。新请求中止旧请求时，`onFinish` 只在新请求结束后调用一次。

```typescript
// 第二个参数是请求配置，选项要放在第三个参数
const { data, execute } = useUn("/user/12345", {}, { immediate: false });

await execute();
```

## 其它

### 构建与环境支持

`@uni-helper/uni-network` 使用 `tsdown` 把语法转译到 `ES2017`（即 `ES8`）。`uni` API 由 `uni-app` 官方插件在构建时处理。其它 API 需要按实际情况手动注入 polyfill。

需要更好的兼容性时，请参考[这里](https://vitesse-docs.netlify.app/getting-started/deployment#%E5%85%BC%E5%AE%B9%E6%80%A7)。

### 比较

最常见的比较是 `axios` 和 `@uni-helper/uni-network` 的比较。

`axios` 很好用，`@uni-helper/uni-network` 的灵感也源于 `axios`。但 `axios` 有几个相对严重的问题。

- `axios` 面向浏览器和 Node.js。即使使用了 `adapter`，某些底层功能也可能在小程序内报错。
- `axios` 体积较大，会占用宝贵的小程序空间。
- 要获得良好的 TypeScript 体验，需要修改 `axios` 的大部分类型定义。

如果因为某些原因仍要使用 `axios`，可以查看 [@uni-helper/axios-adapter](https://github.com/uni-helper/axios-adapter) 获取 `adapter` 支持。

以下是 `@uni-helper/uni-network` 与其它库的比较。信息过时时，欢迎提交 ISSUE 或 PR。

|                              | `axios`                                                                                                                                                              | `luch-request`                                                                                                                                                                                   | `uni-ajax`                                                                                                                                                                       | `@uni-helper/uni-network`                                                                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 基本信息                     | [![npm](https://img.shields.io/npm/v/axios)](https://www.npmjs.com/package/axios) [![npm](https://img.shields.io/npm/dw/axios)](https://www.npmjs.com/package/axios) | [![npm](https://img.shields.io/npm/v/luch-request)](https://www.npmjs.com/package/luch-request) [![npm](https://img.shields.io/npm/dw/luch-request)](https://www.npmjs.com/package/luch-request) | [![npm](https://img.shields.io/npm/v/uni-ajax)](https://www.npmjs.com/package/uni-ajax) [![npm](https://img.shields.io/npm/dw/uni-ajax)](https://www.npmjs.com/package/uni-ajax) | [![npm](https://img.shields.io/npm/v/@uni-helper/uni-network)](https://www.npmjs.com/package/@uni-helper/uni-network) [![npm](https://img.shields.io/npm/dw/@uni-helper/uni-network)](https://www.npmjs.com/package/@uni-helper/uni-network) |
| 开发语言                     | JavaScript                                                                                                                                                           | JavaScript                                                                                                                                                                                       | JavaScript                                                                                                                                                                       | TypeScript                                                                                                                                                                                                                                   |
| 类型支持                     | `index.d.ts`（没有考虑 `uni-app`）                                                                                                                                   | `index.d.ts`（泛型支持较差）                                                                                                                                                                     | `index.d.ts`                                                                                                                                                                     | 包含                                                                                                                                                                                                                                         |
| 运行环境                     | 浏览器和 `Node.js`                                                                                                                                                   | `uni-app`                                                                                                                                                                                        | `uni-app`                                                                                                                                                                        | `uni-app` 和 `uni-app-x`                                                                                                                                                                                                                     |
| `Promise`                    | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| `uni_modules`                | ×                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | ×                                                                                                                                                                                                                                            |
| `npm` 包                     | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 实例化                       | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 请求说明                     | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 请求头 headers               | `AxiosHeaders`                                                                                                                                                       | 普通对象                                                                                                                                                                                         | 普通对象                                                                                                                                                                         | 普通对象                                                                                                                                                                                                                                     |
| 请求参数 params              | `AxiosURLSearchParams`                                                                                                                                               | 普通对象                                                                                                                                                                                         | 普通对象                                                                                                                                                                         | 普通对象或 `URLSearchParams` 对象                                                                                                                                                                                                            |
| 请求转换 `transformRequest`  | √                                                                                                                                                                    | ×                                                                                                                                                                                                | ×                                                                                                                                                                                | ×                                                                                                                                                                                                                                            |
| 响应说明                     | √                                                                                                                                                                    | ×                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 响应转换 `transformResponse` | √                                                                                                                                                                    | ×                                                                                                                                                                                                | ×                                                                                                                                                                                | ×                                                                                                                                                                                                                                            |
| 任务说明                     | ×（没有考虑 `uni-app`  任务）                                                                                                                                        | ×                                                                                                                                                                                                | √（只有 `requestTask`  说明）                                                                                                                                                    | √（只有简单说明）                                                                                                                                                                                                                            |
| 适配器                       | √（内置 `xhr` 和 `http`）                                                                                                                                            | ×                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| `uni.request`                | ×（自行开发，还需要覆写类型）                                                                                                                                        | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| `uni.downloadFile`           | ×（自行开发，还需要覆写类型）                                                                                                                                        | √                                                                                                                                                                                                | ×（自行开发，还需要覆写类型）                                                                                                                                                    | √                                                                                                                                                                                                                                            |
| `uni.uploadFile`             | ×（自行开发，还需要覆写类型）                                                                                                                                        | √                                                                                                                                                                                                | ×（自行开发，还需要覆写类型）                                                                                                                                                    | √                                                                                                                                                                                                                                            |
| 请求拦截器                   | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 响应拦截器                   | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 配置说明                     | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 取消请求说明                 | √                                                                                                                                                                    | ×                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 错误处理说明                 | √                                                                                                                                                                    | ×                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |
| 测试                         | 完善                                                                                                                                                                 | 部分                                                                                                                                                                                             | 无                                                                                                                                                                               | 部分                                                                                                                                                                                                                                         |
| 使用示例                     | √                                                                                                                                                                    | √                                                                                                                                                                                                | √                                                                                                                                                                                | √                                                                                                                                                                                                                                            |

## 资源

- [改动日志](https://github.com/uni-helper/uni-network/blob/main/CHANGELOG.md)

## 致谢

根据字母顺序排序。

- [@tanstack/query](https://tanstack.com/query/)
- [alova](https://alova.js.org/zh-CN/)
- [axios](https://axios-http.com/)
- [luch-request](https://github.com/lei-mu/luch-request)
- [swr](https://swr.vercel.app/)
- [swrv](https://docs-swrv.netlify.app/)
- [uni-ajax](https://uniajax.ponjs.com/)
- [vue-request](https://www.attojs.com/)
- [VueUse](https://vueuse.org/)

## 参与贡献

欢迎提交 PR！请先阅读[贡献指南](https://github.com/uni-helper/uni-network/blob/main/CONTRIBUTING.md)。

## 许可证

[MIT](https://github.com/uni-helper/uni-network/blob/main/LICENSE)
