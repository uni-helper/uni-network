import type {
  UnConfig,
  UnData,
  UnHeaders,
  UnProfile,
  UnResponse,
  UnTask,
} from "../types";
import { buildRequestConfig } from "../utils";
import { buildStatusText, createAdapter } from "./adapter";

/**
 * 普通请求适配器，封装 uni.request。
 *
 * 把 UnConfig 转成 uni.request 参数，注册 headers/chunk 回调，
 * 由内部适配器工具处理 settle、清理和取消。statusText 由状态码反查。
 * 各平台的字段名不同，errMsg/errmsg、header/headers 都做了兼容。
 */
export const requestAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): Promise<UnResponse<T, D>> => {
  const { onHeadersReceived, onChunkReceived } = config;

  return createAdapter<T, D>(config, {
    send: (handlers) =>
      uni.request({
        ...buildRequestConfig(config),
        ...handlers,
      }) as unknown as UnTask,
    buildResponse: (res, task) => ({
      errMsg: res.errMsg ?? res.errmsg ?? res.msg ?? res.message,
      errno: res.errno,
      cookies: res.cookies,
      profile: res.profile as UnProfile | undefined,
      status: res.statusCode,
      statusText: buildStatusText(res.statusCode),
      headers: (res.header ?? res.headers) as UnHeaders | undefined,
      config,
      data: res.data as T,
      task,
    }),
    listen: (task) => {
      if (onHeadersReceived) {
        task.onHeadersReceived?.(onHeadersReceived);
      }
      if (onChunkReceived) {
        task.onChunkReceived?.(onChunkReceived);
      }
      return () => {
        if (onHeadersReceived) {
          task.offHeadersReceived?.(onHeadersReceived);
        }
        if (onChunkReceived) {
          task.offChunkReceived?.(onChunkReceived);
        }
      };
    },
  });
};
