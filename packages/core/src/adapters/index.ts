import { downloadAdapter } from "./download";
import { requestAdapter } from "./request";
import { uploadAdapter } from "./upload";

/**
 * 内置适配器，key 对应 config.adapter 可填的字符串值。
 * 默认使用 requestAdapter。
 */
export const adapters = {
  download: downloadAdapter,
  request: requestAdapter,
  upload: uploadAdapter,
};

/** 按函数引用判断适配器是否为内置适配器。 */
export const isBuiltinAdapter = (adapter: unknown): boolean =>
  adapter === requestAdapter ||
  adapter === uploadAdapter ||
  adapter === downloadAdapter;

export * from "./download";
export * from "./request";
export * from "./upload";
