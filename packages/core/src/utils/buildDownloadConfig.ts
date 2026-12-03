import type { UnConfig, UnData } from "../types";
import { buildAdapterUrl, pickDefined } from "./buildAdapterConfig";

/**
 * 把 UnConfig 转成 uni.downloadFile 需要的参数。
 *
 * 值为 null 或 undefined 的字段会被剔除，不传给 uni.downloadFile。
 */
export const buildDownloadConfig = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): Parameters<Uni["downloadFile"]>[0] =>
  pickDefined({
    url: buildAdapterUrl(config),
    header: config.headers,
    timeout: config.timeout,
    filePath: config.filePath,
  }) as unknown as Parameters<Uni["downloadFile"]>[0];
