# 构建与环境支持

`@uni-helper/uni-network` 使用 `tsdown` 把语法转译到 `ES2017`（即 `ES8`）。`uni` API 由 `uni-app` 官方插件在构建时处理。其它 API 需要按实际情况手动注入 polyfill。

需要更好的兼容性时，请参考[这里](https://vitesse-docs.netlify.app/getting-started/deployment#%E5%85%BC%E5%AE%B9%E6%80%A7)。
