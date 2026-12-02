import type { UnConfig, UnData, UnResponse, UnTask } from "../types";
import { appendCauseStack } from "./causeStack";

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

    // cause 设为不可枚举。cause 可能指回错误自身，可枚举时 JSON.stringify 会失败
    // https://github.com/axios/axios/pull/10913
    Object.defineProperty(this, "cause", {
      value: undefined,
      enumerable: false,
      writable: true,
      configurable: true,
    });
  }

  toJSON() {
    // 序列化结果保留 message、stack、config、code 和 status
    return {
      message: this.message,
      name: this.name,
      // @ts-expect-error no types
      description: this.description,
      // @ts-expect-error no types
      number: this.number,
      // @ts-expect-error no types
      fileName: this.fileName,
      // @ts-expect-error no types
      lineNumber: this.lineNumber,
      // @ts-expect-error no types
      columnNumber: this.columnNumber,
      stack: this.stack,
      config: this.config,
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
    const unError = new UnError(
      error?.message,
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
