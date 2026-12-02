# API

把配置传给导入的 `un` 即可发请求。

## un(config)

```typescript
import { un } from "@uni-helper/uni-network";

// 发起 POST 请求
un({
  method: "POST",
  url: "/user/12345",
  data: {
    firstName: "Fred",
    lastName: "Flintstone",
  },
});
```

## un(url[, config])

```typescript
import { un } from "@uni-helper/uni-network";

// 发起 GET 请求（默认请求方法）
un("/user/12345");
```

## 请求别名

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

## 挂载在 `un` 上的属性

以下属性直接从 `un` 取，无需额外导入：

- `un.create(config)`：创建实例，见[实例](./instance.md)
- `un.all(promises)`：`Promise.all` 的别名
- `un.VERSION`：当前版本号，取自包的 `package.json`
- `un.Un`：实例类，需要继承时使用
- `un.mergeConfig(config1, config2)`：合并两份配置。规则与发请求时合并实例默认配置和请求配置相同
- `un.UnError` / `un.isUnError`：错误类和类型守卫，见[错误处理](../advanced/handling-errors.md)
- `un.CanceledError` / `un.CancelToken` / `un.isCancel`：取消相关，见[取消请求](../advanced/cancellation.md)
- `un.HttpStatusCode`：HTTP 状态码常量
