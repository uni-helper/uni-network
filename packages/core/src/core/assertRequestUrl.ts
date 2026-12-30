import type { UnConfig, UnData } from "../types";
import { getSafeProp } from "../utils/safeObject";
import { UnError } from "./UnError";

/**
 * 检查请求地址是否存在。
 *
 * `url` 为 `null` 或 `undefined`，且没有 `baseUrl` 时抛 ERR_INVALID_URL。
 * 这类配置会把参数拼成 `?a=1` 这种只有查询串的地址，平台会把它解析为当前页面。
 * 只在库内使用，不从 core/index 导出。
 */
export const assertRequestUrl = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
) => {
  const url = getSafeProp(config, "url");

  if (url !== null && url !== undefined) {
    return;
  }

  if (getSafeProp(config, "baseUrl")) {
    return;
  }

  throw new UnError(
    `Invalid URL: url cannot be ${url === null ? "null" : "undefined"} when baseUrl is not set`,
    UnError.ERR_INVALID_URL,
    config,
  );
};
