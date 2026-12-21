import { UnError } from "../core/UnError";
import type { UnConfig, UnData, UnTask } from "../types";

/** 读取 uni fail 回调的 errMsg 和 errCode。字段缺失或类型不对时返回空对象 */
const readFailResult = (error: unknown) => {
  if (typeof error !== "object" || error === null) {
    return {};
  }
  return {
    errMsg:
      "errMsg" in error && typeof error.errMsg === "string"
        ? error.errMsg
        : undefined,
    errCode:
      "errCode" in error && typeof error.errCode === "number"
        ? error.errCode
        : undefined,
  };
};

/**
 * 把不带 HTTP 响应的 uni fail 回调转成 UnError。
 *
 * 取消和超时按 errMsg 判断。uni-app-x 的 App 端把超时报告为 errCode 5 和
 * `time out`，所以 errCode 也要一起判断。其它错误归为 ERR_NETWORK。
 */
export const createAdapterError = <T = UnData, D = UnData>(
  error: unknown,
  config: UnConfig<T, D>,
  task?: UnTask,
) => {
  const { errMsg = "", errCode } = readFailResult(error);

  // request:fail abort、uploadFile:fail abort、downloadFile:fail abort
  if (/^[a-z]+:fail abort\b/i.test(errMsg)) {
    return new UnError(errMsg, UnError.ERR_CANCELED, config, task);
  }

  // 超时。uni-app-x 的 App 端用 errCode 5 和 time out
  if (errCode === 5 || /time\s?out/i.test(errMsg)) {
    return new UnError(errMsg, UnError.ETIMEDOUT, config, task);
  }

  return new UnError(errMsg, UnError.ERR_NETWORK, config, task);
};
