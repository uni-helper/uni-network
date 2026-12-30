import statuses from "statuses-es";
import { settle } from "../core/settle";
import type { UnConfig, UnData, UnResponse, UnTask } from "../types";
import { createAdapterError } from "./error";
import { bindTaskCancel, type UnTaskHolder } from "./task";

/** 平台回调结果的字段。各平台字段名不同，缺的按 undefined 处理 */
export interface UnAdapterResult {
  data?: unknown;
  statusCode?: number;
  header?: unknown;
  headers?: unknown;
  errMsg?: string;
  errmsg?: string;
  msg?: string;
  message?: string;
  errno?: number;
  cookies?: string[];
  profile?: unknown;
  tempFilePath?: string;
  filePath?: string;
}

/** 三个适配器共用的 uni 回调 */
export interface UnAdapterHandlers {
  success: (res: UnAdapterResult) => void;
  fail: (err: unknown) => void;
  complete: () => void;
}

/**
 * 用状态码查状态文本。
 *
 * 支付宝小程序的 statusCode 可能不合法，此时 statuses 会抛错。
 */
export const buildStatusText = (statusCode?: number) => {
  if (typeof statusCode !== "number") {
    return undefined;
  }
  try {
    return statuses(statusCode)?.toString();
  } catch {
    return undefined;
  }
};

export interface UnAdapterOptions<T = UnData, D = UnData> {
  /** 发起 uni 调用，把平台的回调交给库处理 */
  send: (handlers: UnAdapterHandlers) => UnTask;
  /** 把平台的成功结果或 HTTP 状态错误结果转成响应对象 */
  buildResponse: (res: UnAdapterResult, task?: UnTask) => UnResponse<T, D>;
  /** 注册额外监听，返回清理函数。complete 时调用清理函数 */
  listen?: (task: UnTask) => (() => void) | undefined;
}

/**
 * 判断 fail 回调是否携带 HTTP 状态错误。
 *
 * 支付宝小程序对 HTTP 非 2xx 响应调用 fail 回调，errMsg 为
 * `request:fail http status error`，并附带 statusCode、data 和 header。
 * JSON 解析失败也会带 statusCode，但它的 errMsg 不是这条消息。
 */
const isHttpStatusFail = (
  error: unknown,
): error is UnAdapterResult & { errMsg: string; statusCode: number } => {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const errMsg = "errMsg" in error ? error.errMsg : undefined;
  const statusCode = "statusCode" in error ? error.statusCode : undefined;
  return (
    typeof errMsg === "string" &&
    /^[a-z]+:fail http status error\b/i.test(errMsg) &&
    typeof statusCode === "number" &&
    Number.isInteger(statusCode) &&
    statusCode >= 100
  );
};

/**
 * 三个适配器共用的流程：发请求、settle、清理监听、绑定取消。
 *
 * 各适配器只提供自己的 uni 调用、响应构造函数和要注册的监听。
 */
export const createAdapter = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
  { send, buildResponse, listen }: UnAdapterOptions<T, D>,
) =>
  new Promise<UnResponse<T, D>>((resolve, reject) => {
    const holder: UnTaskHolder = {};
    let settled = false;
    let cleanListeners: (() => void) | undefined;
    let unbindCancel: (() => void) | undefined;

    const detachListeners = () => {
      const listeners = cleanListeners;
      cleanListeners = undefined;
      listeners?.();
    };

    const cleanup = () => {
      detachListeners();
      const unbind = unbindCancel;
      unbindCancel = undefined;
      unbind?.();
    };

    const finish = (response: UnResponse<T, D>) => {
      settle<T, D, UnResponse<T, D>>(
        (val) => {
          resolve(val);
          cleanup();
        },
        (err) => {
          reject(err);
          cleanup();
        },
        response,
      );
    };

    const task = send({
      success: (res) => {
        if (settled) {
          return;
        }
        settled = true;
        finish(buildResponse(res, holder.task));
      },
      fail: (err) => {
        if (settled) {
          return;
        }
        settled = true;
        if (isHttpStatusFail(err)) {
          finish(buildResponse(err, holder.task));
          return;
        }
        reject(createAdapterError(err, config, holder.task));
        cleanup();
      },
      complete: () => {
        detachListeners();
      },
    });
    // send() 返回前已同步结算时，跳过监听注册和取消订阅。
    if (settled) {
      return;
    }
    holder.task = task;
    if (task) {
      cleanListeners = listen?.(task);
    }
    unbindCancel = bindTaskCancel(
      config,
      holder,
      (err) => {
        if (settled) {
          return;
        }
        settled = true;
        reject(err);
      },
      cleanup,
    );
  });
