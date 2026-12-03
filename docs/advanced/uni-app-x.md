# uni-app x 适配

`@uni-helper/uni-network` 支持 uni-app x。

## 结论

可以运行。库只调用 `uni.request`、`uni.uploadFile` 和 `uni.downloadFile`，不依赖 DOM、Node.js API 或小程序专有接口。

| 平台                                 | 状态     | 说明                                                     |
| ------------------------------------ | -------- | -------------------------------------------------------- |
| web                                  | 可用     | uni-app x 的 web 端和 uni-app 的 H5 行为一致             |
| 微信小程序、支付宝小程序             | 可用     | 走小程序自身的网络接口                                   |
| Android、iOS、HarmonyOS（蒸汽模式）  | 可用     | 蒸汽模式按 JS 运行，拦截器和 Promise 行为与 uni-app 一致 |
| Android、iOS、HarmonyOS（VDOM 模式） | 部分可用 | 见下文                                                   |

## VDOM 模式的限制

VDOM 模式的 script 用 uts 编写，编译为 Kotlin、Swift 或 ArkTS。这种模式没有完整的 JS 动态性，DCloud 的[官方说明](https://doc.dcloud.net.cn/uni-app-x/api/request.html)指出拦截器无法完全模拟，建议直接使用 `uni.request`，或者使用插件市场的拦截器插件。

本库在 VDOM 模式下的行为：

- `un.request`、`un.uploadFile` 和 `un.downloadFile` 的适配器可以直接调用。
- 拦截器能注册，但依赖动态属性的写法可能失败。
- 组合式函数 `useUn` 需要 Vue 和 `@vueuse/core`，只在蒸汽模式或 web 端使用。

需要完整的拦截器和组合式函数时，请使用蒸汽模式。

## 超时和错误码

uni-app x 的 App 端在 `fail` 回调里用 `errCode` 报告错误，不用 `errMsg` 的固定文案。

| 场景         | uni-app x 的字段                         | 本库的 `UnError.code` |
| ------------ | ---------------------------------------- | --------------------- |
| 超时         | `errCode` 为 `5`，`errMsg` 为 `time out` | `ETIMEDOUT`           |
| 网络中断     | `errCode` 为 `600003`                    | `ERR_NETWORK`         |
| URL 格式错误 | `errCode` 为 `600009`                    | `ERR_NETWORK`         |
| 主动取消     | 调用 `task.abort()` 后进入 `fail`        | `ERR_CANCELED`        |

`fail` 回调的 `errCode` 只要为 `5`，就按超时处理；`errMsg` 包含 `timeout` 或 `time out` 也按超时处理。其它 `errCode` 归为 `ERR_NETWORK`。

## task 方法

uni-app x 的 task 只提供部分方法：

| task           | 方法                                                                                      |
| -------------- | ----------------------------------------------------------------------------------------- |
| `RequestTask`  | `abort`、`onHeadersReceived`、`offHeadersReceived`、`onChunkReceived`、`offChunkReceived` |
| `UploadTask`   | `abort`、`onProgressUpdate`                                                               |
| `DownloadTask` | `abort`、`onProgressUpdate`                                                               |

本库在调用这些方法前先判断是否存在。某平台没有的方法直接跳过，不会报错。所以 `onHeadersReceived` 在 `UploadTask` 和 `DownloadTask` 上不生效，`onProgressUpdate` 在 `RequestTask` 上也不生效。

`UnTask` 按这套差异声明，所有方法都是可选的，也不引用 `UniApp` 命名空间——uni-app x 的类型包没有它。
项目里只装 `@dcloudio/uni-app-x`、不装 `@dcloudio/types` 时，本库的类型同样能用。

## 示例

```typescript
import { un } from "@uni-helper/uni-network";

// #ifdef APP-ANDROID || APP-IOS || APP-HARMONY
// uni-app x 的 App 端返回 UTSJSONObject，按需转换类型
const response = await un.get<Record<string, any>>("/user/12345");
console.log(response.data);
// #endif
```

## 相关

- [uni-app x 官方文档](https://doc.dcloud.net.cn/uni-app-x/)
- [uni.request](https://doc.dcloud.net.cn/uni-app-x/api/request.html)
- [uni.uploadFile](https://doc.dcloud.net.cn/uni-app-x/api/upload-file.html)
- [uni.downloadFile](https://doc.dcloud.net.cn/uni-app-x/api/download-file.html)
