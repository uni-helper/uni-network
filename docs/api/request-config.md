# 请求配置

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

  // upload 专用：文件路径。files 和 filePath 至少填写一个
  //
  // download 专用：文件下载后的本地存储路径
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

::: tip 版本

- <Badge text="v0.21.0" type="info" /> 新增 `allowAbsoluteUrls`
- <Badge text="v0.23.0" type="info" /> 新增 `enableCookie`、`cloudCache`、`defer`
- <Badge text="v1.1.0" type="info" /> 新增 `params` 循环引用检查，序列化前抛出 `ERR_BAD_OPTION_VALUE`，自定义 `paramsSerializer` 也一样

:::
