# 组合式函数

::: tip 版本

- <Badge text="v0.14.0" type="info" /> 新增组合式函数
- <Badge text="v0.15.0" type="info" /> 新增 `initialData`、`resetOnExecute`、`onFinish` 选项，`error` 类型改为 `unknown`

:::

不了解组合式函数时，请先阅读 [组合式 API 常见问答](https://cn.vuejs.org/guide/extras/composition-api-faq.html) 和 [组合式函数](https://cn.vuejs.org/guide/reusability/composables.html)。

本库用 [vue-demi](https://github.com/vueuse/vue-demi) 和 [@vueuse/core](https://vueuse.org/) 同时支持 `vue2` 和 `vue3`。请先阅读它们的使用说明。

组合式函数把 `@vueuse/core` 作为可选依赖使用，支持版本范围为 `^9.0.0 || ^10.0.0 || ^11.0.0 || ^12.0.0 || ^13.0.0 || ^14.0.0 || ^15.0.0`。

::: code-group

```shell [npm]
npm install @vueuse/core
```

```shell [yarn]
yarn add @vueuse/core
```

```shell [pnpm]
pnpm add @vueuse/core
```

:::

在 `uni-app` 中使用较新版本的 `@vueuse/core` 遇到问题时，请查看 [dcloudio/uni-app#4604](https://github.com/dcloudio/uni-app/issues/4604) 中的解决方案。

从 `@uni-helper/uni-network/composables` 导入组合式函数即可使用。

```typescript
import { useUn } from "@uni-helper/uni-network/composables";
```

## useUn

`useUn` 的用法和 [useAxios](https://vueuse.org/integrations/useaxios/) 几乎完全一致。支持以下几种调用方式：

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

### 选项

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

### 返回值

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
