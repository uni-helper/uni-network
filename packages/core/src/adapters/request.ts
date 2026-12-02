import statuses from "statuses-es";
import { settle } from "../core/settle";
import type { UnConfig, UnData, UnResponse } from "../types";
import { buildRequestConfig } from "../utils";
import { createAdapterError } from "./error";
import { bindTaskCancel } from "./task";

/**
 * 普通请求适配器，封装 uni.request。
 *
 * 把 UnConfig 转成 uni.request 参数，挂上取消监听和 headers/chunk 回调，
 * 最后用 settle 决定 resolve 还是 reject。statusText 由 statuses-es 按
 * 状态码反查。各平台的字段名不同，errMsg/errmsg、header/headers 都做了兼容。
 */
export const requestAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
) =>
  new Promise<UnResponse<T, D>>((resolve, reject) => {
    const { onHeadersReceived, onChunkReceived } = config;

    const requestConfig = buildRequestConfig(config);

    const holder: { task?: UniApp.RequestTask } = {};
    // 取消监听要在创建 task 之后才能注册，success/fail 都晚于这里执行
    let done = () => {};

    // success 和 fail 都在 uni.request 返回之后才执行，这里同步拿到 task 即可
    const task = uni.request({
      ...requestConfig,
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
          cookies: res?.cookies,
          profile: res?.profile,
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
        if (onChunkReceived) {
          // @ts-expect-error uni-app types lost
          task.offChunkReceived?.(onChunkReceived);
        }
      },
    });
    holder.task = task;

    if (onHeadersReceived) {
      task.onHeadersReceived?.(onHeadersReceived);
    }
    if (onChunkReceived) {
      // @ts-expect-error uni-app types lost
      task.onChunkReceived?.(onChunkReceived);
    }

    done = bindTaskCancel(config, holder, reject);
  });
