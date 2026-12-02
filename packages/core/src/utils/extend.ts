import { forEach } from "./forEach";

/**
 * 把对象 b 的属性复制到对象 a。
 *
 * 函数属性绑定到 thisArg。本函数直接修改对象 a，并返回它。
 */
export const extend = (
  a: Record<string, any>,
  b: Record<string, any>,
  thisArg?: Record<string, any> | null | undefined,
  { allOwnKeys = false } = {},
) => {
  forEach(
    b,
    (val, key) => {
      a[key] = thisArg && typeof val === "function" ? val.bind(thisArg) : val;
    },
    { allOwnKeys },
  );
  return a;
};
