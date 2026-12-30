import { isBuiltinAdapter } from "../adapters";
import type { UnConfig, UnData, UnResponse } from "../types";
import { buildFullPath, buildUrl, mergeConfig } from "../utils";
import { assertRequestUrl } from "./assertRequestUrl";
import { getCauseStackIndex } from "./causeStack";
import { dispatchRequest, resolveAdapter } from "./dispatchRequest";
import {
  UnInterceptorManager,
  type UnInterceptorManagerHandlerFulfilled,
  type UnInterceptorManagerHandlerRejected,
} from "./UnInterceptorManager";

/**
 * 请求核心类，对应 axios 的 Axios 类。
 *
 * 实例保存默认配置和请求、响应拦截器。所有别名方法（get、post、download 等）
 * 最后都调用 `_request`：合并配置，通过请求拦截器，交给 dispatchRequest 发请求，
 * 再通过响应拦截器。
 */
export class Un<T = UnData, D = UnData> {
  /** 实例默认配置。每次请求都和传入的 config 合并 */
  defaults: UnConfig<T, D>;

  interceptors: {
    request: UnInterceptorManager<UnConfig<T, D>, T, D>;
    response: UnInterceptorManager<UnResponse<T, D>, T, D>;
  };

  constructor(instanceConfig?: UnConfig<T, D>) {
    this.defaults = instanceConfig || {};
    this.interceptors = {
      request: new UnInterceptorManager(),
      response: new UnInterceptorManager(),
    };
  }

  /**
   * 真正的发请求逻辑，request() 只是包了一层错误堆栈装饰。
   *
   * 请求拦截器默认异步执行（走 Promise 链）；如果所有拦截器都声明了
   * `synchronous: true`，则同步执行以减少延迟，失败时靠配对的 onRejected
   * 恢复后才继续发请求。
   */
  private _request<TT = T, DD = D, R = UnResponse<TT, DD>>(
    configOrUrl: string | UnConfig<TT, DD>,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    const _config =
      typeof configOrUrl === "string"
        ? { ...config, url: configOrUrl }
        : { ...configOrUrl, ...config };

    const mergedConfig = mergeConfig<any, any>(this.defaults, _config);

    // 收集请求拦截器。unshift 让后注册的排在前面，
    // 所以请求拦截器按注册的相反顺序执行。
    // runWhen 返回 false 时，本次请求跳过该拦截器
    const requestInterceptorChain: (
      | UnInterceptorManagerHandlerFulfilled<UnConfig<T, D>>
      | UnInterceptorManagerHandlerRejected
      | null
      | undefined
    )[] = [];
    let synchronousRequestInterceptors = true;
    this.interceptors.request.each((interceptor) => {
      if (
        typeof interceptor.runWhen === "function" &&
        interceptor.runWhen(mergedConfig) === false
      ) {
        return;
      }
      synchronousRequestInterceptors =
        synchronousRequestInterceptors && (interceptor?.synchronous ?? false);
      requestInterceptorChain.unshift(
        interceptor.fulfilled,
        interceptor.rejected,
      );
    });

    // 响应拦截器按注册顺序执行，直接 push
    const responseInterceptorChain: (
      | UnInterceptorManagerHandlerFulfilled<UnResponse<T, D>>
      | UnInterceptorManagerHandlerRejected
      | null
      | undefined
    )[] = [];
    this.interceptors.response.each((interceptor) => {
      responseInterceptorChain.push(
        interceptor.fulfilled,
        interceptor.rejected,
      );
    });

    // 链中每一步的返回值类型都会变化，这里用 any 放宽
    let promise: any;
    let i = 0;
    let len = 0;

    if (!synchronousRequestInterceptors) {
      const chain: (
        | UnInterceptorManagerHandlerFulfilled<UnConfig<T, D>>
        | UnInterceptorManagerHandlerRejected
        | UnInterceptorManagerHandlerFulfilled<UnResponse<T, D>>
        | null
        | undefined
      )[] = [dispatchRequest.bind(this), undefined];
      chain.unshift(...requestInterceptorChain);
      chain.push(...responseInterceptorChain);
      len = chain.length;

      promise = Promise.resolve(mergedConfig);

      while (i < len) {
        promise = promise.then(chain[i++], chain[i++]);
      }

      return promise;
    }

    len = requestInterceptorChain.length;

    let newConfig = mergedConfig;

    i = 0;

    while (i < len) {
      const onFulfilled = requestInterceptorChain[i++] as
        | UnInterceptorManagerHandlerFulfilled<UnConfig<T, D>>
        | null
        | undefined;
      const onRejected = requestInterceptorChain[i++] as
        | UnInterceptorManagerHandlerRejected
        | null
        | undefined;
      try {
        newConfig =
          typeof onFulfilled === "function"
            ? onFulfilled(newConfig)
            : newConfig;
      } catch (error) {
        // 同步请求拦截器抛错后，只有配对的失败处理函数成功返回时才继续发请求。
        // 无论是否恢复，请求都继续经过响应拦截器链。
        // https://github.com/axios/axios/pull/11071
        if (typeof onRejected !== "function") {
          promise = Promise.reject(error);
          break;
        }
        promise = Promise.resolve()
          .then(() => onRejected.call(this, error))
          .then((resolvedConfig) =>
            dispatchRequest.call(this, resolvedConfig ?? newConfig),
          );
        break;
      }
    }

    if (!promise) {
      try {
        promise = dispatchRequest.call(this, newConfig);
      } catch (error) {
        promise = Promise.reject(error);
      }
    }

    i = 0;
    len = responseInterceptorChain.length;

    while (i < len) {
      promise = promise.then(
        responseInterceptorChain[i++],
        responseInterceptorChain[i++],
      );
    }

    return promise;
  }

  /**
   * 发起请求。
   *
   * 出错时把调用点的堆栈加到错误堆栈上，方便定位发起请求的业务代码。
   */
  async request<TT = T, DD = D, R = UnResponse<TT, DD>>(
    configOrUrl: string | UnConfig<TT, DD>,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    try {
      return await this._request(configOrUrl, config);
    } catch (error) {
      if (error instanceof Error) {
        let dummy: any = {};
        let stack = "";
        try {
          Error.captureStackTrace
            ? Error.captureStackTrace(dummy)
            : // biome-ignore lint/suspicious/noAssignInExpressions: follow axios implementation
              (dummy = new Error());
          // 部分环境下 dummy.stack 不是字符串，先判断类型再切片
          // https://github.com/axios/axios/pull/11109
          if (typeof dummy.stack === "string") {
            const firstNewlineIndex = dummy.stack.indexOf("\n");
            stack =
              firstNewlineIndex === -1
                ? ""
                : dummy.stack.slice(firstNewlineIndex + 1);
          }

          if (!error.stack) {
            error.stack = stack;
          } else if (stack) {
            const firstNewlineIndex = stack.indexOf("\n");
            const secondNewlineIndex =
              firstNewlineIndex === -1
                ? -1
                : stack.indexOf("\n", firstNewlineIndex + 1);
            // 去掉堆栈前两行后用于去重。堆栈不足两行时保留完整堆栈。
            // https://github.com/axios/axios/pull/11132
            const duplicateCheckSuffix =
              secondNewlineIndex === -1
                ? stack
                : stack.slice(secondNewlineIndex + 1);
            // UnError.from 可能已把被包装错误的 stack 加到末尾。
            // 调用点堆栈要插在它前面，否则只读 stack 的监控会把根因当作调用位置
            const currentStack = String(error.stack);
            const causeIndex = getCauseStackIndex(error, currentStack);
            const stackHead =
              causeIndex === -1
                ? currentStack
                : currentStack.slice(0, causeIndex);
            const causeSection =
              causeIndex === -1 ? "" : currentStack.slice(causeIndex);
            if (!stackHead.endsWith(duplicateCheckSuffix)) {
              error.stack = `${stackHead}\n${stack}${causeSection}`;
            }
          }
        } catch (_) {
          // 忽略自定义 stack hook 或只读 stack 导致的失败
        }
      }
      throw error;
    }
  }

  download<TT = T, DD = D, R = UnResponse<TT, DD>>(
    configOrUrl: string | UnConfig<TT, DD>,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request(configOrUrl, { ...config, adapter: "download" });
  }

  upload<TT = T, DD = D, R = UnResponse<TT, DD>>(
    configOrUrl: string | UnConfig<TT, DD>,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request(configOrUrl, { ...config, adapter: "upload" });
  }

  get<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "GET",
      url,
    });
  }

  delete<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "DELETE",
      url,
    });
  }

  head<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "HEAD",
      url,
    });
  }

  options<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "OPTIONS",
      url,
    });
  }

  trace<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "TRACE",
      url,
    });
  }

  connect<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "CONNECT",
      url,
    });
  }

  post<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    data?: DD,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "POST",
      url,
      data,
    });
  }

  put<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    data?: DD,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "PUT",
      url,
      data,
    });
  }

  patch<TT = T, DD = D, R = UnResponse<TT, DD>>(
    url: string,
    data?: DD,
    config?: UnConfig<TT, DD>,
  ): Promise<R> {
    return this.request({
      ...config,
      method: "PATCH",
      url,
      data,
    });
  }

  /** 合并默认配置后生成完整请求地址（含 baseUrl 和 params），不发请求 */
  getUri(config?: UnConfig<T, D>) {
    const mergedConfig = mergeConfig(this.defaults, config);
    // 和真正发请求时一样校验地址，避免返回一个请求也发不出去的地址
    const url = mergedConfig.url;
    if ((url === null || url === undefined) && !mergedConfig.baseUrl) {
      if (isBuiltinAdapter(resolveAdapter(mergedConfig))) {
        assertRequestUrl(mergedConfig);
      }
    }
    const fullPath = buildFullPath(
      mergedConfig?.baseUrl ?? "",
      mergedConfig?.url ?? "",
      mergedConfig?.allowAbsoluteUrls ?? true,
      mergedConfig,
    );
    return buildUrl(
      fullPath,
      mergedConfig?.params,
      mergedConfig?.paramsSerializer,
    );
  }
}
