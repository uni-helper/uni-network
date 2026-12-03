import statuses from "statuses-es";
import { settle } from "../core/settle";
import type { UnConfig, UnData, UnProfile, UnResponse, UnTask } from "../types";
import { buildDownloadConfig } from "../utils";
import { createAdapterError } from "./error";
import { bindTaskCancel } from "./task";

/**
 * 下载适配器，封装 uni.downloadFile。
 *
 * 逻辑和 uploadAdapter 一致，进度回调按
 * onDownloadProgress > onDownloadProgressUpdate > onProgress > onProgressUpdate
 * 的优先级取第一个。
 */
export const downloadAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
) =>
  new Promise<UnResponse<T, D>>((resolve, reject) => {
    const { onHeadersReceived } = config;

    // 四个进度回调按优先级取第一个配置了的
    const onProgressUpdate =
      config?.onDownloadProgress ??
      config?.onDownloadProgressUpdate ??
      config?.onProgress ??
      config?.onProgressUpdate;

    const downloadConfig = buildDownloadConfig(config);

    const holder: { task?: UnTask } = {};
    let done = () => {};

    const task = uni.downloadFile({
      ...downloadConfig,
      success: (res) => {
        let statusText: string | undefined;
        try {
          statusText = statuses(res?.statusCode)?.toString();
        } catch {
          // 支付宝小程序的 statusCode 可能不合法，statuses 会抛错
          statusText = undefined;
        }
        const response: UnResponse<T, D> = {
          // @ts-expect-error no types
          errMsg: res?.errMsg ?? res?.errmsg ?? res?.msg ?? res?.message,
          // @ts-expect-error no types
          errno: res?.errno,
          tempFilePath: res?.tempFilePath,
          filePath: res?.filePath ?? undefined,
          profile: res?.profile as UnProfile | undefined,
          status: res?.statusCode,
          statusText,
          // @ts-expect-error no types
          headers: res?.header ?? res?.headers,
          config,
          data: {
            tempFilePath: res?.tempFilePath,
            filePath: res?.filePath ?? undefined,
          } as T,
          task,
        };
        settle<T, D, UnResponse<T, D>>(
          (val) => {
            resolve(val);
            done();
          },
          (err) => {
            reject(err);
            done();
          },
          response,
        );
      },
      fail: (err) => {
        reject(createAdapterError(err, config, task));
        done();
      },
      complete: () => {
        if (onHeadersReceived) {
          task.offHeadersReceived?.(onHeadersReceived);
        }
        if (onProgressUpdate) {
          task.offProgressUpdate?.(onProgressUpdate);
        }
      },
    }) as unknown as UnTask;
    holder.task = task;

    if (onHeadersReceived) {
      task.onHeadersReceived?.(onHeadersReceived);
    }
    if (onProgressUpdate) {
      task.onProgressUpdate?.(onProgressUpdate);
    }

    done = bindTaskCancel(config, holder, reject);
  });
