# uni-app-x 适配

`@uni-helper/uni-network` 支持 uni-app-x 的蒸汽模式（vapor），不支持 VDOM 模式。

## 蒸汽模式

蒸汽模式的逻辑层用 TS/JS 编写，本库是标准 npm 包，可以直接安装和使用。库只调用 `uni.request`、`uni.uploadFile` 和 `uni.downloadFile`，不依赖 DOM、Node.js API 或小程序专有接口。

| 平台                     | 状态 | 说明                                                     |
| ------------------------ | ---- | -------------------------------------------------------- |
| web                      | 可用 | 蒸汽模式编译到 web 时以 VDOM 运行，脚本仍是 TS/JS        |
| 微信小程序、支付宝小程序 | 可用 | 使用小程序自身的网络接口                                 |
| Android、iOS、HarmonyOS  | 可用 | 蒸汽模式按 JS 运行，拦截器和 Promise 行为与 uni-app 一致 |

## VDOM 模式

VDOM 模式指用 uts 编写页面的第一代 uni-app-x 项目。蒸汽模式编译到 web 时也以 VDOM 运行，但脚本仍是 TS/JS，不受此限制。

VDOM 模式的 script 用 uts 编写，编译为 Kotlin、Swift 或 ArkTS。这种模式没有完整的 JS 动态性，DCloud 的[官方说明](https://doc.dcloud.net.cn/uni-app-x/api/request.html)指出拦截器无法完全模拟。

本库不保证在 VDOM 模式下工作。需要拦截器、组合式函数或完整的 Promise 行为时，请在 manifest.json 中开启蒸汽模式。开启方式和模式差异见[蒸汽模式](https://doc.dcloud.net.cn/uni-app-x/app-vapor.html)。

## 超时和错误码

uni-app-x 的 App 端在 `fail` 回调里用 `errCode` 报告错误，不用 `errMsg` 的固定文案。

| 场景         | uni-app-x 的字段                         | 本库的 `UnError.code` |
| ------------ | ---------------------------------------- | --------------------- |
| 超时         | `errCode` 为 `5`，`errMsg` 为 `time out` | `ETIMEDOUT`           |
| 网络中断     | `errCode` 为 `600003`                    | `ERR_NETWORK`         |
| URL 格式错误 | `errCode` 为 `600009`                    | `ERR_NETWORK`         |
| 主动取消     | 调用 `task.abort()` 后进入 `fail`        | `ERR_CANCELED`        |

`fail` 回调的 `errCode` 只要为 `5`，就按超时处理；`errMsg` 包含 `timeout` 或 `time out` 也按超时处理。其它 `errCode` 归为 `ERR_NETWORK`。

## task 方法

uni-app-x 的 task 只提供部分方法：

| task           | 方法                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------- |
| `RequestTask`  | `abort`、`onHeadersReceived`、`offHeadersReceived`、`onChunkReceived`、`offChunkReceived` |
| `UploadTask`   | `abort`、`onProgressUpdate`                                                               |
| `DownloadTask` | `abort`、`onProgressUpdate`                                                               |

本库在调用这些方法前先判断是否存在。某平台没有的方法直接跳过，不会报错。所以 `onHeadersReceived` 在 `UploadTask` 和 `DownloadTask` 上不生效，`onProgressUpdate` 在 `RequestTask` 上也不生效。

`UnTask` 按这套差异声明，所有方法都是可选的。`UnTask` 不引用 `UniApp` 命名空间，也不依赖任何 uni 类型包。

## 示例

```typescript
import { un } from "@uni-helper/uni-network";

const response = await un.get<{ id: number; name: string }>("/user/12345");
console.log(response.data);
```

## 相关

- [uni-app-x 官方文档](https://doc.dcloud.net.cn/uni-app-x/)
- [蒸汽模式](https://doc.dcloud.net.cn/uni-app-x/app-vapor.html)
- [uni.request](https://doc.dcloud.net.cn/uni-app-x/api/request.html)
- [uni.uploadFile](https://doc.dcloud.net.cn/uni-app-x/api/upload-file.html)
- [uni.downloadFile](https://doc.dcloud.net.cn/uni-app-x/api/download-file.html)
