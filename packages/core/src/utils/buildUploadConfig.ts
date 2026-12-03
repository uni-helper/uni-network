import type { UnConfig, UnData } from "../types";
import { buildAdapterUrl, pickDefined } from "./buildAdapterConfig";

/**
 * 把 UnConfig 转成 uni.uploadFile 需要的参数。
 *
 * 值为 null 或 undefined 的字段会被剔除，不传给 uni.uploadFile。
 */
export const buildUploadConfig = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): Parameters<Uni["uploadFile"]>[0] =>
  pickDefined({
    url: buildAdapterUrl(config),
    files: config.files,
    fileType: config.fileType,
    file: config.file,
    filePath: config.filePath,
    name: config.name,
    header: config.headers,
    timeout: config.timeout,
    formData: config.formData,
  }) as unknown as Parameters<Uni["uploadFile"]>[0];
