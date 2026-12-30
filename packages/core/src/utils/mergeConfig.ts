import type { UnConfig, UnData } from "../types";
import { assertParamsAcyclic } from "./assertParamsAcyclic";
import { attachHasOwnProperty, hasOwn, isUnsafeKey } from "./safeObject";

// 只合并普通对象。类实例、Date、Map 等按引用赋值，不做深拷贝
const isPlainObject = (value: unknown): value is Record<PropertyKey, any> => {
  if (Object.prototype.toString.call(value) !== "[object Object]") {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
};

const ownKeys = (source: object): PropertyKey[] => {
  const keys: PropertyKey[] = Object.keys(source);
  if (typeof Object.getOwnPropertySymbols === "function") {
    for (const key of Object.getOwnPropertySymbols(source)) {
      if (Object.prototype.propertyIsEnumerable.call(source, key)) {
        keys.push(key);
      }
    }
  }
  return keys;
};

/**
 * 用迭代方式合并 `params`，并在合并后检查循环引用。
 *
 * 循环嵌套的 `params` 会抛出 `ERR_BAD_OPTION_VALUE`，不会导致栈溢出。
 */
const mergeParams = (a: unknown, b: unknown) => {
  const pending: {
    base: Record<PropertyKey, any>;
    source: Record<PropertyKey, any>;
    result: Record<PropertyKey, any>;
  }[] = [];
  const copies = new WeakMap<
    object,
    WeakMap<object, Record<PropertyKey, any>>
  >();
  const empty: Record<PropertyKey, any> = {};

  const copy = (target: unknown, source: unknown): any => {
    if (!isPlainObject(source)) {
      return Array.isArray(source) ? source.slice() : source;
    }

    const base = isPlainObject(target) ? target : empty;
    let bases = copies.get(source);
    if (!bases) {
      bases = new WeakMap();
      copies.set(source, bases);
    }
    const existing = bases.get(base);
    if (existing) {
      return existing;
    }

    const result: Record<PropertyKey, any> = {};
    bases.set(base, result);
    pending.push({ base, source, result });
    return result;
  };

  const result = b === undefined ? copy(undefined, a) : copy(a, b);
  while (pending.length > 0) {
    const item = pending.pop();
    if (!item) {
      continue;
    }
    const { base, source, result: target } = item;
    const baseKeys = new Set(ownKeys(base));
    const sourceKeys = new Set(ownKeys(source));
    const keys = new Set<PropertyKey>([...baseKeys, ...sourceKeys]);

    for (const key of keys) {
      if (isUnsafeKey(key)) {
        continue;
      }
      const hasSource = sourceKeys.has(key);
      const value = hasSource ? source[key] : undefined;
      const previous =
        (!hasSource || isPlainObject(value)) && baseKeys.has(key)
          ? base[key]
          : undefined;
      target[key] = hasSource
        ? copy(previous, value)
        : copy(undefined, previous);
    }
  }

  assertParamsAcyclic(result);
  return result;
};

/**
 * 合并普通对象。
 *
 * `caseless` 为 `true` 时忽略键名大小写（用于 `headers`）。`WeakMap` 用于防止循环引用导致栈溢出。
 */
const mergePlainObject = (
  target: Record<PropertyKey, any>,
  source: object,
  caseless: boolean,
  seen: WeakMap<object, Record<PropertyKey, any>>,
) => {
  const lowerCaseKeys: Record<string, string> | null = caseless
    ? Object.create(null)
    : null;

  if (lowerCaseKeys) {
    for (const existingKey of Object.keys(target)) {
      lowerCaseKeys[existingKey.toLowerCase()] = existingKey;
    }
  }

  seen.set(source, target);

  for (const key of ownKeys(source)) {
    // 跳过危险属性名，防止原型污染
    if (isUnsafeKey(key)) {
      continue;
    }

    const value = (source as Record<PropertyKey, any>)[key];

    // undefined 表示没有配置，不覆盖已有值
    if (value === undefined) {
      continue;
    }

    let targetKey: PropertyKey = key;
    if (lowerCaseKeys && typeof key === "string") {
      const lowerKey = key.toLowerCase();
      const knownKey = lowerCaseKeys[lowerKey];
      if (knownKey !== undefined && hasOwn(target, knownKey)) {
        targetKey = knownKey;
      } else {
        lowerCaseKeys[lowerKey] = key;
      }
    }

    if (Array.isArray(value)) {
      // 数组整体替换，不按下标合并
      target[targetKey] = value.slice();
    } else if (isPlainObject(value)) {
      const seenCopy = seen.get(value);
      if (seenCopy) {
        target[targetKey] = seenCopy;
      } else {
        const existing = hasOwn(target, targetKey)
          ? target[targetKey]
          : undefined;
        const nextTarget = isPlainObject(existing) ? existing : {};
        target[targetKey] = mergePlainObject(nextTarget, value, false, seen);
      }
    } else {
      target[targetKey] = value;
    }
  }

  return target;
};

/**
 * 合并实例默认配置和请求配置。`config2` 优先级高于 `config1`。
 *
 * 普通对象逐层合并。数组整体替换，不按下标合并。
 * `headers` 忽略键名大小写。`undefined` 不覆盖已有值。保留 symbol 键。
 * `params` 在合并后检查循环引用。
 */
export function mergeConfig<T = UnData, D = UnData>(
  config1?: UnConfig<T, D>,
  config2?: UnConfig<T, D>,
) {
  // 返回 null 原型对象。防止 Object.prototype 上的污染值进入配置。
  const merged: Record<PropertyKey, any> = Object.create(null);
  attachHasOwnProperty(merged);

  const hasConfig1 = config1 != null && typeof config1 === "object";
  const hasConfig2 = config2 != null && typeof config2 === "object";
  const sources: object[] = [];
  if (hasConfig1) {
    sources.push(config1);
  }
  if (hasConfig2) {
    sources.push(config2);
  }

  const allKeys = new Set<PropertyKey>();
  for (const source of sources) {
    for (const key of ownKeys(source)) {
      if (!isUnsafeKey(key)) {
        allKeys.add(key);
      }
    }
  }

  for (const key of allKeys) {
    if (key === "params") {
      const a =
        hasConfig1 && hasOwn(config1, key)
          ? (config1 as Record<PropertyKey, any>)[key]
          : undefined;
      const b =
        hasConfig2 && hasOwn(config2, key)
          ? (config2 as Record<PropertyKey, any>)[key]
          : undefined;
      if (a !== undefined || b !== undefined) {
        merged[key] = mergeParams(a, b);
      }
      continue;
    }

    const seen = new WeakMap<object, Record<PropertyKey, any>>();
    const isHeaders = key === "headers";
    for (const source of sources) {
      if (!hasOwn(source, key)) {
        continue;
      }
      const value = (source as Record<PropertyKey, any>)[key];
      if (value === undefined) {
        continue;
      }
      if (Array.isArray(value)) {
        merged[key] = value.slice();
      } else if (isPlainObject(value)) {
        const existing = hasOwn(merged, key) ? merged[key] : undefined;
        const nextTarget = isPlainObject(existing) ? existing : {};
        merged[key] = mergePlainObject(nextTarget, value, isHeaders, seen);
      } else {
        merged[key] = value;
      }
    }
  }

  return merged;
}
