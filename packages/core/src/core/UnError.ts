import type { UnConfig, UnData, UnResponse, UnTask } from "../types";
import { defineSafeProperty, toJSONObject } from "../utils/safeObject";
import { appendCauseStack } from "./causeStack";

const stringifySafely = (value: unknown): string => {
  try {
    return String(value);
  } catch {
    return "";
  }
};

const aggregateErrorMessage = (error: { errors: unknown[]; name?: string }) => {
  const message = error.errors
    .map((entry) => {
      try {
        return entry &&
          typeof entry === "object" &&
          "message" in entry &&
          entry.message
          ? stringifySafely(entry.message)
          : stringifySafely(entry);
      } catch {
        return "";
      }
    })
    .filter(Boolean)
    .join("; ");

  return message || error.name || "AggregateError";
};

/**
 * 请求错误类。
 *
 * 网络失败、超时、状态码不在 validateStatus 范围内时都会抛出这个错误。
 * 错误带有 code、config、task 和 response 等上下文。
 */
export class UnError<T = UnData, D = UnData> extends Error {
  // 错误码常量。和 axios 一致，方便按 code 分支
  static ERR_FR_TOO_MANY_REDIRECTS = "ERR_FR_TOO_MANY_REDIRECTS";
  static ERR_BAD_OPTION_VALUE = "ERR_BAD_OPTION_VALUE";
  static ERR_BAD_OPTION = "ERR_BAD_OPTION";
  static ERR_NETWORK = "ERR_NETWORK";
  static ERR_DEPRECATED = "ERR_DEPRECATED";
  static ERR_BAD_RESPONSE = "ERR_BAD_RESPONSE";
  static ERR_BAD_REQUEST = "ERR_BAD_REQUEST";
  static ERR_NOT_SUPPORT = "ERR_NOT_SUPPORT";
  static ERR_INVALID_URL = "ERR_INVALID_URL";
  static ERR_CANCELED = "ERR_CANCELED";
  static ECONNABORTED = "ECONNABORTED";
  static ETIMEDOUT = "ETIMEDOUT";
  static ECONNREFUSED = "ECONNREFUSED";

  code?: string;
  config?: UnConfig<T, D>;
  task?: UnTask;
  response?: UnResponse<T, D>;
  isUnError: boolean;
  status?: number;
  cause?: Error;

  constructor(
    message?: string,
    code?: string,
    config?: UnConfig<T, D>,
    task?: UnTask,
    response?: UnResponse<T, D>,
  ) {
    super(message);

    this.name = "UnError";

    this.code = code;
    this.config = config;
    this.task = task;
    if (response) {
      this.response = response;
      this.status = response.status ?? undefined;
    }

    this.isUnError = true;

    // cause 设为不可枚举，防止循环引用导致 JSON.stringify 失败。
    // 使用 null 原型描述符，防止 Object.prototype.get 污染导致构造抛错。
    // https://github.com/axios/axios/pull/10913
    defineSafeProperty(this, "cause", {
      value: undefined,
      enumerable: false,
      writable: true,
      configurable: true,
    });
  }

  toJSON() {
    // 序列化结果保留 message、stack、config、code 和 status。
    // toJSONObject 会移除 config 中的循环引用，并把 Set 转为数组。
    return {
      message: this.message,
      name: this.name,
      stack: this.stack,
      config: toJSONObject(this.config),
      code: this.code,
      status: this.status,
    } as {
      name: string;
      message?: string;
      stack?: string;
      config?: UnConfig<T, D>;
      code?: string;
      status?: number;
      [key: string]: any;
    };
  }

  /**
   * 把原生 Error 包装成 UnError。
   *
   * 保留原始错误的 name、status 和 cause，方便排查根因。
   */
  static from<TT = UnData, DD = UnData>(
    error?: Error,
    code?: string,
    config?: UnConfig<TT, DD>,
    task?: UnTask,
    response?: UnResponse<TT, DD>,
    customProps?: Record<string, any>,
  ) {
    // AggregateError 的 message 通常为空，错误详情位于 errors 数组中。
    let message = error?.message;
    if (
      !message &&
      error &&
      Array.isArray((error as any).errors) &&
      (error as any).errors.length > 0
    ) {
      message = aggregateErrorMessage(error as Error & { errors: unknown[] });
    }
    const unError = new UnError(
      message,
      // @ts-expect-error no types
      code || error?.code,
      config,
      task,
      response,
    );
    if (error && unError.cause == null) {
      unError.cause = error;
      // 只读 stack 的上报工具需要这一段才能看到根因
      appendCauseStack(unError, error);
    }
    unError.name = error?.name ?? "Error";
    // @ts-expect-error no types
    if (error?.status != null && unError.status == null) {
      // @ts-expect-error no types
      unError.status = error.status;
    }
    if (customProps) {
      Object.assign(unError, customProps);
    }
    return unError;
  }
}
