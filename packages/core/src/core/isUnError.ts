import type { UnData } from "../types";
import type { UnError } from "./UnError";

/**
 * 判断一个值是否为 UnError。
 *
 * 小程序环境可能加载多个类副本，`instanceof` 不可靠，所以检查 `isUnError` 标记。
 */
export const isUnError = <T = UnData, D = UnData>(
  value: any,
): value is UnError<T, D> => value?.isUnError === true;
