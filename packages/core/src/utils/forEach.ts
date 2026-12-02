/**
 * 遍历数组或对象。
 *
 * 数组：回调收到每项的值、索引和整个数组。
 * 对象：回调收到每个属性的值、键和整个对象。
 */
export function forEach(
  obj: Record<string, any> | Array<any> | undefined,
  fn: (...rest: any) => any,
  { allOwnKeys = false } = {},
) {
  if (obj === null || obj === undefined) return;

  let i: number;
  let l: number;

  // 非对象先包成数组，统一走下面的遍历
  const object = typeof obj !== "object" ? [obj] : obj;

  if (Array.isArray(object)) {
    for (i = 0, l = object.length; i < l; i++) {
      fn.call(null, object[i], i, object);
    }
  } else {
    // allOwnKeys 时跳过 constructor 和下划线开头的私有键
    const keys = allOwnKeys
      ? Object.getOwnPropertyNames(object).filter(
          (key) => key !== "constructor" && !key.startsWith("_"),
        )
      : Object.keys(object);
    const len = keys.length;
    let key: string;

    for (i = 0; i < len; i++) {
      key = keys[i];
      fn.call(null, object[key], key, object);
    }
  }
}
