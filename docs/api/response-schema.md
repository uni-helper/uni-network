# 响应结构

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

`duration` 从 <Badge text="v1.1.0" type="info" /> 起提供。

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

使用 `catch`，或把 rejection 回调作为 `then` 的第二个参数时，可以从 `error` 对象读取响应。说明见[错误处理](../advanced/handling-errors.md)。
