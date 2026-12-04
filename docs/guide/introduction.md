# 介绍

`@uni-helper/uni-network` 是一个为 [uni-app](https://uniapp.dcloud.net.cn/) 和 [uni-app-x 蒸汽模式](https://doc.dcloud.net.cn/uni-app-x/) 打造的 [基于 Promise](https://javascript.info/promise-basics) 的 HTTP 客户端。

`@uni-helper/uni-network` 的灵感和大部分代码来自 `axios@0.27.2`。功能包括：

- 默认请求使用 [uni.request](https://uniapp.dcloud.net.cn/api/request/request.html)
- 上传文件使用 [uni.uploadFile](https://uniapp.dcloud.net.cn/api/request/network-file.html#uploadfile)
- 下载文件使用 [uni.downloadFile](https://uniapp.dcloud.net.cn/api/request/network-file.html#downloadfile)
- 支持 [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise) API
- [拦截请求和响应](../advanced/interceptors.md)
- [取消请求](../advanced/cancellation.md)
- [TypeScript 支持](../advanced/typescript-support.md)
- [组合式函数](../advanced/composition-api.md)
- [uni-app-x 适配](../advanced/uni-app-x.md)（蒸汽模式）
