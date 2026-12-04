import statuses from "statuses-es";
import { settle } from "../core/settle";
import type { UnConfig, UnData, UnResponse, UnTask } from "../types";
import { createAdapterError } from "./error";
import { bindTaskCancel, type UnTaskHolder } from "./task";

/** 平台成功结果的字段。各平台字段名不同，缺的按 undefined 处理 */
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
  /** 把平台的成功结果转成响应对象 */
  buildResponse: (res: UnAdapterResult, task?: UnTask) => UnResponse<T, D>;
  /** 注册额外监听，返回清理函数。complete 时调用清理函数 */
  listen?: (task: UnTask) => (() => void) | undefined;
}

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
    let done = () => {};
    let cleanListeners: (() => void) | undefined;

    const task = send({
      success: (res) => {
        const response = buildResponse(res, holder.task);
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
        reject(createAdapterError(err, config, holder.task));
        done();
      },
      complete: () => {
        cleanListeners?.();
      },
    });
    holder.task = task;
    cleanListeners = listen?.(task);
    done = bindTaskCancel(config, holder, reject);
  });
