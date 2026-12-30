/**
 * 内部工具：处理原型安全的对象操作和 JSON 序列化。
 *
 * 本模块仅在库内使用，不从 `utils/index` 导出。
 */

const objectHasOwnProperty = Object.prototype.hasOwnProperty;
const objectToString = Object.prototype.toString;

/** 检查对象自有属性。兼容 ES2017，替代 `Object.hasOwn`。 */
export const hasOwn = (obj: object, key: PropertyKey): boolean =>
  objectHasOwnProperty.call(obj, key);

/** 判断属性名是否可能引发原型污染。 */
export const isUnsafeKey = (key: PropertyKey): boolean =>
  key === "__proto__" || key === "constructor" || key === "prototype";

/**
 * 判断对象是否为共享原型链的终止边界。
 *
 * 本函数将 `Object.prototype` 和继承链末端的 `null` 原型视为边界。
 * 源对象自身使用 `null` 原型时，本函数保留源对象的自有属性。
 */
export const isPrototypeBoundary = (
  obj: unknown,
  prototype: unknown,
  isSource: boolean,
): boolean => obj === Object.prototype || (!isSource && prototype === null);

/**
 * 沿原型链查找自有属性。查找时跳过 `Object.prototype` 和终止边界。
 *
 * 本函数区分实例或模板属性与 `Object.prototype` 污染属性。
 */
export const hasOwnInPrototypeChain = (
  thing: unknown,
  prop: PropertyKey,
): boolean => {
  let obj: any = thing;
  const seen: unknown[] = [];

  while (obj != null) {
    if (seen.indexOf(obj) !== -1) {
      return false;
    }
    seen.push(obj);

    const prototype = Object.getPrototypeOf(obj);
    if (isPrototypeBoundary(obj, prototype, obj === thing)) {
      return false;
    }

    if (hasOwn(obj, prop)) {
      return true;
    }

    obj = prototype;
  }

  return false;
};

/** 读取属性。忽略只存在于 `Object.prototype` 上的属性。 */
export const getSafeProp = <T = any>(
  obj: unknown,
  prop: PropertyKey,
): T | undefined =>
  obj != null && hasOwnInPrototypeChain(obj, prop)
    ? (obj as Record<PropertyKey, any>)[prop]
    : undefined;

/**
 * 使用 `null` 原型描述符定义属性。
 *
 * `Object.prototype.get` 或 `Object.prototype.set` 被污染时，普通描述符会导致 `Object.defineProperty` 抛错。
 */
export const defineSafeProperty = (
  target: object,
  key: PropertyKey,
  descriptor: PropertyDescriptor,
) => {
  const safeDescriptor = Object.assign(Object.create(null), descriptor);
  Object.defineProperty(target, key, safeDescriptor);
};

// 不可枚举的 hasOwnProperty 描述符，保持 null 原型对象的调用兼容性
const hasOwnPropertyDescriptor: PropertyDescriptor = Object.freeze(
  Object.assign(Object.create(null), {
    value: objectHasOwnProperty,
    enumerable: false,
    writable: true,
    configurable: true,
  }),
);

/** 给 `null` 原型对象添加不可枚举的 `hasOwnProperty` 方法。 */
export const attachHasOwnProperty = (target: object) => {
  Object.defineProperty(target, "hasOwnProperty", hasOwnPropertyDescriptor);
};

const isSafeAndFullyMutable = (obj: object): boolean => {
  if (!Object.isExtensible(obj)) {
    return false;
  }

  const props: PropertyKey[] = Object.getOwnPropertyNames(obj);
  if (Object.getOwnPropertySymbols) {
    props.push(...Object.getOwnPropertySymbols(obj));
  }

  return props.every((prop) => {
    if (isUnsafeKey(prop)) {
      return false;
    }
    const descriptor = Object.getOwnPropertyDescriptor(obj, prop);
    return (
      Boolean(descriptor) &&
      descriptor?.configurable === true &&
      descriptor?.writable === true
    );
  });
};

/**
 * 把对象和对象原型链上的成员扁平化为 `null` 原型对象。
 *
 * 本函数跳过 `Object.prototype` 上的成员和危险键名。本函数保留类实例和模板对象上的合法成员。
 */
export const toSafeFlatObject = <T>(thing: T): T => {
  if (
    thing == null ||
    (typeof thing !== "object" && typeof thing !== "function")
  ) {
    return thing;
  }

  const sourcePrototype = Object.getPrototypeOf(thing);
  if (sourcePrototype === null && isSafeAndFullyMutable(thing as object)) {
    return thing;
  }

  const result: Record<PropertyKey, any> = Object.create(null);
  const merged: Record<PropertyKey, boolean> = Object.create(null);
  const seen: unknown[] = [];
  let current: any = thing;

  while (current != null) {
    if (seen.indexOf(current) !== -1) {
      break;
    }
    seen.push(current);

    const prototype =
      current === thing ? sourcePrototype : Object.getPrototypeOf(current);
    if (isPrototypeBoundary(current, prototype, current === thing)) {
      break;
    }

    const props: PropertyKey[] = Object.getOwnPropertyNames(current);
    if (Object.getOwnPropertySymbols) {
      props.push(...Object.getOwnPropertySymbols(current));
    }

    for (const prop of props) {
      if (isUnsafeKey(prop)) {
        continue;
      }
      if (!hasOwn(merged, prop)) {
        result[prop] = (thing as Record<PropertyKey, any>)[prop];
        merged[prop] = true;
      }
    }

    current = prototype;
  }

  if (!hasOwn(result, "hasOwnProperty")) {
    attachHasOwnProperty(result);
  }

  return result as T;
};

const isBufferLike = (val: any): boolean =>
  val != null &&
  val.constructor != null &&
  typeof val.constructor.isBuffer === "function" &&
  val.constructor.isBuffer(val);

const isArrayBufferViewLike = (val: any): boolean =>
  typeof ArrayBuffer !== "undefined" && ArrayBuffer.isView
    ? ArrayBuffer.isView(val)
    : false;

/**
 * 把对象转为可安全 JSON 序列化的结构。
 *
 * 本函数用 `WeakSet` 记录当前访问路径。本函数移除循环引用，保留非循环共享引用。
 * 本函数把 `Set` 转为数组，并保留带 `toJSON` 方法的对象、`Buffer` 和 `ArrayBufferView`。
 */
export const toJSONObject = (obj: unknown): unknown => {
  const visited = new WeakSet<object>();

  const visit = (source: unknown): unknown => {
    if (source !== null && typeof source === "object") {
      if (visited.has(source)) {
        return undefined;
      }

      if (isBufferLike(source) || isArrayBufferViewLike(source)) {
        return source;
      }

      const tag = objectToString.call(source);
      if (tag === "[object ArrayBuffer]") {
        return source;
      }

      if (
        hasOwnInPrototypeChain(source, "toJSON") ||
        typeof (source as any).toJSON === "function"
      ) {
        return source;
      }

      visited.add(source);

      let target: any;
      if (tag === "[object Set]") {
        target = [];
        for (const value of source as Set<unknown>) {
          const reducedValue = visit(value);
          if (reducedValue !== undefined) {
            target.push(reducedValue);
          }
        }
      } else if (Array.isArray(source)) {
        target = [];
        for (let i = 0; i < source.length; i++) {
          const reducedValue = visit(source[i]);
          if (reducedValue !== undefined) {
            target[i] = reducedValue;
          }
        }
      } else {
        target = {};
        for (const key of Object.keys(source)) {
          const reducedValue = visit((source as Record<string, unknown>)[key]);
          if (reducedValue !== undefined) {
            target[key] = reducedValue;
          }
        }
      }

      visited.delete(source);
      return target;
    }

    return source;
  };

  return visit(obj);
};
