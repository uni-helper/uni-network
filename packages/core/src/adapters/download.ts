import type {
  UnConfig,
  UnData,
  UnHeaders,
  UnProfile,
  UnResponse,
  UnTask,
} from "../types";
import { buildDownloadConfig } from "../utils";
import { buildStatusText, createAdapter } from "./adapter";

/**
 * 下载适配器，封装 uni.downloadFile。
 *
 * 进度回调按 onDownloadProgress > onDownloadProgressUpdate > onProgress >
 * onProgressUpdate 的优先级取第一个。
 */
export const downloadAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): Promise<UnResponse<T, D>> => {
  const { onHeadersReceived } = config;

  // 四个进度回调按优先级取第一个配置了的
  const onProgressUpdate =
    config.onDownloadProgress ??
    config.onDownloadProgressUpdate ??
    config.onProgress ??
    config.onProgressUpdate;

  return createAdapter<T, D>(config, {
    send: (handlers) =>
      uni.downloadFile({
        ...buildDownloadConfig(config),
        ...handlers,
      }) as unknown as UnTask,
    buildResponse: (res, task) => ({
      errMsg: res.errMsg ?? res.errmsg ?? res.msg ?? res.message,
      errno: res.errno,
      tempFilePath: res.tempFilePath,
      filePath: res.filePath ?? undefined,
      profile: res.profile as UnProfile | undefined,
      status: res.statusCode,
      statusText: buildStatusText(res.statusCode),
      headers: (res.header ?? res.headers) as UnHeaders | undefined,
      config,
      data: {
        tempFilePath: res.tempFilePath,
        filePath: res.filePath ?? undefined,
      } as T,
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
