import { adapters, isBuiltinAdapter } from "../adapters";
import type { UnAdapter, UnConfig, UnData } from "../types";
import { hasOwn, toSafeFlatObject } from "../utils/safeObject";
import { assertRequestUrl } from "./assertRequestUrl";
import { isUnCancel } from "./isUnCancel";
import { UnCanceledError } from "./UnCanceledError";
import { UnError } from "./UnError";

// 发请求前检查是否已取消；已取消就直接抛错，不真正发请求
const throwIfCancellationRequested = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
) => {
  if (config.cancelToken) {
    config.cancelToken?.throwIfRequested();
  }

  if (config.signal?.aborted) {
    throw new UnCanceledError(undefined, config);
  }
};

/**
 * 计算耗时，单位毫秒。
 *
 * 四舍五入成整数，和 Date.now 的结果一致。系统时间回拨时差值为负，夹到 0。
 */
const elapsedSince = (now: () => number, start: number) =>
  Math.max(0, Math.round(now() - start));

/**
 * 解析请求使用的适配器。
 *
 * 未传 `adapter` 时返回内置 `request` 适配器。字符串名称只匹配 `adapters` 的自有属性。
 */
export const resolveAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): UnAdapter<T, D> => {
  if (typeof config.adapter === "string") {
    // 只查自有属性。防止 "toString" 或 "constructor" 命中原型方法。
    if (!hasOwn(adapters, config.adapter)) {
      throw new UnError(`Unknown adapter '${config.adapter}'`);
    }
    return adapters[config.adapter as keyof typeof adapters];
  }
  if (typeof config.adapter === "function") {
    return config.adapter;
  }
  return adapters.request;
};

/**
 * 拦截器链的最后一环：选好适配器真正发请求。
 *
 * 请求前和响应后都会再检查一次取消状态；如果是请求期间被取消，
 * 就直接抛 UnCanceledError，不再抛底层 API 的原始错误。
 *
 * 成功响应和带响应的失败都会写上 duration，用来评估适配器本身的耗时。
 */
export const dispatchRequest = <T = UnData, D = UnData>(
  _config: UnConfig<T, D>,
) => {
  // 扁平化拦截器返回的对象。防止 Object.prototype 污染影响请求配置。
  const config = toSafeFlatObject(_config);

  throwIfCancellationRequested(config);

  const adapter = resolveAdapter(config);

  // 内置适配器需要请求地址。自定义适配器自行决定目标地址。
  if (isBuiltinAdapter(adapter)) {
    assertRequestUrl(config);
  }

  // performance.now 不受系统时间调整影响，没有时退回 Date.now
  const now =
    typeof performance !== "undefined" && typeof performance.now === "function"
      ? () => performance.now()
      : () => Date.now();
  const start = now();

  return adapter(config).then(
    (response) => {
      throwIfCancellationRequested(config);

      response.duration = elapsedSince(now, start);

      return response;
    },
    (error) => {
      if (!isUnCancel(error)) {
        throwIfCancellationRequested(config);

        if (error?.response) {
          error.response.duration = elapsedSince(now, start);
        }
      }
      throw error;
    },
  );
};
