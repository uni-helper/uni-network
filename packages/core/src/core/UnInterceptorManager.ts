import type { UnConfig, UnData } from "../types";
import { getSafeProp } from "../utils/safeObject";

export interface UnInterceptorOptions<T = UnData, D = UnData> {
  synchronous?: boolean;
  runWhen?: ((config: UnConfig<T, D>) => boolean) | null;
}

export type UnInterceptorManagerHandlerFulfilled<V> = (
  value: V,
) => V | Promise<V>;

export type UnInterceptorManagerHandlerRejected = (error: any) => any;

export interface UnInterceptorManagerHandler<V, T = V, D = UnData>
  extends UnInterceptorOptions<T, D> {
  fulfilled?: UnInterceptorManagerHandlerFulfilled<V> | null;
  rejected?: UnInterceptorManagerHandlerRejected | null;
}

/**
 * 拦截器管理器，请求和响应各用一个实例。
 *
 * `use()` 返回 id，`eject(id)` 移除对应的拦截器。
 *
 * id 由自增计数器分配，不复用。`eject` 会裁剪末尾空位，避免数组无限增长。
 * 如果 id 按数组下标生成，裁剪后新注册的拦截器会拿到已经发出的 id，
 * 长期持有旧 id 的代码就会误删新拦截器。
 * https://github.com/axios/axios/pull/11139
 */

// 不用 TS 的调用方可能把 id 存成 "0" 这种字符串再传回来，规范数字字符串按数字处理
const normalizeHandlerId = (id: number | string) => {
  if (typeof id === "string" && id !== "" && String(Number(id)) === id) {
    return Number(id);
  }
  return id;
};

export class UnInterceptorManager<V, T = V, D = UnData> {
  private handlers: (
    | (UnInterceptorManagerHandler<V, T, D> & { id: number })
    | null
  )[] = [];
  private nextId = 0;
  private iterationDepth = 0;

  private trimHandlers() {
    // 删除末尾连续的空位，控制数组长度。
    // 保留中间的空位，保持现有拦截器的顺序。
    // https://github.com/axios/axios/pull/11087
    while (
      this.handlers.length > 0 &&
      this.handlers[this.handlers.length - 1] === null
    ) {
      this.handlers.pop();
    }
  }

  /** 注册拦截器，返回用于 eject 的 id */
  use(
    fulfilled?: UnInterceptorManagerHandlerFulfilled<V> | null,
    rejected?: UnInterceptorManagerHandlerRejected | null,
    options?: UnInterceptorOptions<T, D>,
  ) {
    const id = this.nextId;
    this.nextId += 1;
    this.handlers.push({
      id,
      fulfilled,
      rejected,
      // 只认对象自身或类/模板上的选项。Object.prototype 上被污染的同名属性不算
      synchronous: getSafeProp(options, "synchronous") ?? false,
      runWhen: getSafeProp(options, "runWhen"),
    });
    return id;
  }

  /** 移除指定 id 的拦截器 */
  eject(id: number) {
    const handlerId = normalizeHandlerId(id);
    const index = this.handlers.findIndex(
      (handler) => handler?.id === handlerId,
    );
    if (index !== -1) {
      this.handlers[index] = null;
    }
    // 遍历期间延迟裁剪，避免修改正在遍历的数组。
    if (this.iterationDepth === 0) {
      this.trimHandlers();
    }
  }

  /** 移除全部拦截器 */
  clear() {
    this.handlers = [];
  }

  /** 遍历所有有效拦截器（跳过已 eject 的空位） */
  each(fn: (handler: UnInterceptorManagerHandler<V, T, D>) => any) {
    this.iterationDepth += 1;
    try {
      for (const handler of this.handlers) {
        if (handler && fn) {
          fn(handler);
        }
      }
    } finally {
      this.iterationDepth -= 1;
      if (this.iterationDepth === 0) {
        this.trimHandlers();
      }
    }
  }
}
