import statuses from "statuses-es";
import { settle } from "../core/settle";
import type { UnConfig, UnData, UnResponse, UnTask } from "../types";
import { buildUploadConfig } from "../utils";
import { createAdapterError } from "./error";
import { bindTaskCancel } from "./task";

/**
 * 上传适配器，封装 uni.uploadFile。
 *
 * 逻辑和 requestAdapter 一致，另外把四个进度回调
 * （onUploadProgress / onUploadProgressUpdate / onProgress / onProgressUpdate）
 * 按优先级取第一个挂到 task 上。
 */
export const uploadAdapter = <T = UnData, D = UnData>(config: UnConfig<T, D>) =>
  new Promise<UnResponse<T, D>>((resolve, reject) => {
    const { onHeadersReceived } = config;

    // 四个进度回调按优先级取第一个配置了的
    const onProgressUpdate =
      config?.onUploadProgress ??
      config?.onUploadProgressUpdate ??
      config?.onProgress ??
      config?.onProgressUpdate;

    const uploadConfig = buildUploadConfig(config);

    const holder: { task?: UnTask } = {};
    let done = () => {};

    const task = uni.uploadFile({
      ...uploadConfig,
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
          status: res?.statusCode,
          statusText,
          // @ts-expect-error no types
          headers: res?.header ?? res?.headers,
          config,
          // @ts-expect-error no types
          data: res?.data,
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
