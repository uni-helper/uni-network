import type { UnConfig, UnData } from "../types";
import { buildFullPath } from "./buildFullPath";
import { buildUrl } from "./buildUrl";

/**
 * 生成适配器请求地址：baseUrl + url + params。
 *
 * 三个适配器的地址规则一致，统一走这里，避免各写一份。
 */
export const buildAdapterUrl = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
) =>
  buildUrl(
    buildFullPath(
      config.baseUrl ?? "",
      config.url ?? "",
      config.allowAbsoluteUrls ?? true,
      config,
    ),
    config.params,
    config.paramsSerializer,
  );

/**
 * 剔除值为 null 或 undefined 的字段。
 *
 * 这些字段不传给 uni API，避免覆盖 uni API 自己的默认值。
 * 不用 `Object.fromEntries`，部分小程序的 JS 引擎还没有它。
 */
export const pickDefined = <T extends Record<string, any>>(source: T) => {
  const result: Record<string, any> = {};
  for (const key of Object.keys(source)) {
    if (source[key] != null) {
      result[key] = source[key];
    }
  }
  return result;
};
