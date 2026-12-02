# 默认配置

默认配置作用于每个请求。

## 全局默认配置

```typescript
import { un } from "@uni-helper/uni-network";

un.defaults.baseUrl = "https://api.example.com";
```

## 实例默认配置

```typescript
import { un } from "@uni-helper/uni-network";

// 创建实例时设置默认值
const instance = un.create({
  baseUrl: "https://api.example.com",
});

// 创建实例后修改默认值
instance.defaults.baseUrl = "https://api.another-example.com";
```

## 配置优先级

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
