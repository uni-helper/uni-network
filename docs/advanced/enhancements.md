# 高级功能

::: tip WIP

该部分目前较简单。欢迎 PR 贡献！🫡

:::

缓存、去重、重试等高级功能，建议配合 [@tanstack/query](https://tanstack.com/query/)、[swrv](https://docs-swrv.netlify.app/)、[vue-request](https://www.attojs.com/)、[alova](https://alova.js.org/zh-CN/) 等库使用。

不想引入过多库增大体积时，可以参考以下内容实现部分高级功能。

## 缓存

参考 [Axios 如何缓存请求数据](https://juejin.cn/post/6974902702400602148)。

## 去重

参考 [Axios 如何取消重复请求](https://juejin.cn/post/6955610207036801031) 和 [Axios 如何取消重复请求？取消重复请求方法有哪几种？](https://apifox.com/apiskills/axios-repeated-request/)。

## 重试

参考 [Axios 如何实现请求重试？](https://juejin.cn/post/6973812686584807432)。

## 响应失败不抛出错误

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

## 无感刷新登录态

有些情况下，希望无感刷新登录态，避免登录态过期后要求用户手动登录。

如果有可以用过期登录态换取新登录态的接口，参考 [uni-ajax - FAQ - 无感刷新 Token](https://uniajax.ponjs.com/guide/question#%E6%97%A0%E6%84%9F%E5%88%B7%E6%96%B0-token)。该实现稍作修改也适用于双登录态认证系统。

使用双登录态认证系统时，参考 [项目中前端如何实现无感刷新 token！](https://juejin.cn/post/7254572706536734781) 和 [基于 Axios 封装一个完美的双 token 无感刷新](https://juejin.cn/post/7271139265442021391)。

## 全局请求加载

参考 [uni-ajax - FAQ - 配置全局请求加载](https://uniajax.ponjs.com/guide/question#%E9%85%8D%E7%BD%AE%E5%85%A8%E5%B1%80%E8%AF%B7%E6%B1%82%E5%8A%A0%E8%BD%BD)。这类做法不适用于局部加载展示。
