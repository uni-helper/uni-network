import type { UnConfig, UnData } from "../types";

// 只合并普通对象。类实例、Date、Map 等按引用赋值，不做深拷贝
const isPlainObject = (value: unknown) => {
  if (Object.prototype.toString.call(value) !== "[object Object]") {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === null || prototype === Object.prototype;
};

const ownKeys = (source: object) => [
  ...Object.keys(source),
  ...Object.getOwnPropertySymbols(source).filter((key) =>
    Object.prototype.propertyIsEnumerable.call(source, key),
  ),
];

const mergeInto = (target: Record<PropertyKey, any>, source: object) => {
  for (const key of ownKeys(source)) {
    // 跳过危险属性名，防止原型污染
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      continue;
    }

    const value = (source as Record<PropertyKey, any>)[key];

    // undefined 表示没有配置，不覆盖已有值
    if (value === undefined) {
      continue;
    }

    if (Array.isArray(value)) {
      // 数组整体替换，不按下标合并
      target[key] = value.slice();
    } else if (isPlainObject(value)) {
      target[key] = mergeInto(
        isPlainObject(target[key]) ? target[key] : {},
        value,
      );
    } else {
      target[key] = value;
    }
  }

  return target;
};

/**
 * 合并实例默认配置和请求配置。优先级从低到高是 config1、config2。
 *
 * 普通对象逐层合并，数组整体替换，undefined 不覆盖已有值，symbol 键也保留。
 * 数组按下标合并会让请求里少写的项沿用实例默认值，例如 `files` 只传一个文件时
 * 还会带上实例默认配置里的其它文件。
 */
export function mergeConfig<T = UnData, D = UnData>(
  config1?: UnConfig<T, D>,
  config2?: UnConfig<T, D>,
) {
  const merged: Record<PropertyKey, any> = {};

  for (const source of [config1, config2]) {
    if (source != null && typeof source === "object") {
      mergeInto(merged, source);
    }
  }

  return merged;
}
