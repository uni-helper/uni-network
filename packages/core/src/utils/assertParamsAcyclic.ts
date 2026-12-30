import { UnError } from "../core/UnError";
import type { UnParams } from "../types";
import { hasOwn, isUnsafeKey } from "./safeObject";

const isPlainObject = (value: any) =>
  Object.prototype.toString.call(value) === "[object Object]";

const ownEnumerableKeys = (value: object): PropertyKey[] => {
  const keys: PropertyKey[] = Object.keys(value);
  if (Object.getOwnPropertySymbols && Object.getOwnPropertyDescriptor) {
    for (const key of Object.getOwnPropertySymbols(value)) {
      const descriptor = Object.getOwnPropertyDescriptor(value, key);
      if (descriptor?.enumerable) {
        keys.push(key);
      }
    }
  }
  return keys;
};

/**
 * 检查 params 是否有循环引用。有就抛 ERR_BAD_OPTION_VALUE。
 *
 * 序列化器遇到循环嵌套时不会报错，只会丢掉参数。拼出的地址看起来正常，
 * 但参数已经缺失，很难排查。所以序列化前先检查。
 *
 * 仅在本库内部使用，不从 utils/index 导出。
 */
export const assertParamsAcyclic = (params?: UnParams) => {
  const pending: { value: any; done?: boolean }[] = [{ value: params }];
  const active = new WeakSet<object>();
  const visited = new WeakSet<object>();

  while (pending.length > 0) {
    const entry = pending.pop();
    if (!entry) {
      continue;
    }

    const { value, done } = entry;

    // 只检查普通对象和数组。其它类型（含 URLSearchParams）由序列化器处理
    if (!isPlainObject(value) && !Array.isArray(value)) {
      continue;
    }

    if (done) {
      active.delete(value);
      continue;
    }

    if (active.has(value)) {
      throw new UnError(
        "Circular reference detected in params",
        UnError.ERR_BAD_OPTION_VALUE,
      );
    }

    if (visited.has(value)) {
      continue;
    }

    visited.add(value);
    active.add(value);
    pending.push({ value, done: true });

    for (const key of ownEnumerableKeys(value)) {
      if (isUnsafeKey(key)) {
        // 保留键可能存在于数组元素等未过滤字段中。只读取数据属性，不触发访问器。
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (descriptor && hasOwn(descriptor, "value")) {
          pending.push({ value: descriptor.value });
        }
      } else {
        pending.push({ value: value[key] });
      }
    }
  }
};
