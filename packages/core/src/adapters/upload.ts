import type { UnConfig, UnData, UnHeaders, UnResponse, UnTask } from "../types";
import { buildUploadConfig } from "../utils";
import { buildStatusText, createAdapter } from "./adapter";

/**
 * 上传适配器，封装 uni.uploadFile。
 *
 * 另外把四个进度回调（onUploadProgress / onUploadProgressUpdate /
 * onProgress / onProgressUpdate）按优先级取第一个注册到 task 上。
 */
export const uploadAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): Promise<UnResponse<T, D>> => {
  const { onHeadersReceived } = config;

  // 四个进度回调按优先级取第一个配置了的
  const onProgressUpdate =
    config.onUploadProgress ??
    config.onUploadProgressUpdate ??
    config.onProgress ??
    config.onProgressUpdate;

  return createAdapter<T, D>(config, {
    send: (handlers) =>
      uni.uploadFile({
        ...buildUploadConfig(config),
        ...handlers,
      }) as unknown as UnTask,
    buildResponse: (res, task) => ({
      errMsg: res.errMsg ?? res.errmsg ?? res.msg ?? res.message,
      errno: res.errno,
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
      if (onProgressUpdate) {
        task.onProgressUpdate?.(onProgressUpdate);
      }
      return () => {
        if (onHeadersReceived) {
          task.offHeadersReceived?.(onHeadersReceived);
        }
        if (onProgressUpdate) {
          task.offProgressUpdate?.(onProgressUpdate);
        }
      };
    },
  });
};
