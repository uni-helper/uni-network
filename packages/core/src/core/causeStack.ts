import { defineSafeProperty } from "../utils/safeObject";

/**
 * 拼接被包装错误的堆栈。
 *
 * 只在库内使用，不从 core/index 导出。和 UnError 放在同一目录时，
 * `export *` 会把这两个符号变成公开 API，所以它们不进 core/index。
 */

/** stack 里的分隔符。Un.request 用它把调用点堆栈插到被包装错误前面 */
export const CAUSED_BY_SEPARATOR = "\nCaused by: ";

// 记住追加的段落。重复包装时只认这一段，不把错误消息或改写的 stack 当作 cause
const $causeStack = Symbol("causeStack");

/** 返回 cause 段在 stack 里的起点。没有追加过时返回 -1 */
export const getCauseStackIndex = (error: Error, stack: string) => {
  const causeStack = (error as any)[$causeStack];
  return typeof causeStack === "string" && stack.endsWith(causeStack)
    ? stack.length - causeStack.length
    : -1;
};

/**
 * 把被包装错误的 stack 加到 target.stack 末尾。
 *
 * cause 属性已经能取到原始错误，但很多上报工具只读 stack。拼进去后，
 * 这些工具能看到根因，不只看到本库这一层。
 * 读取 stack 前先判断类型。自定义 Error.prepareStackTrace 或只读的 stack
 * 都不能让错误构造失败。
 */
export const appendCauseStack = (target: Error, source?: Error) => {
  try {
    const sourceStack = source?.stack;
    const targetStack = target.stack;

    if (typeof sourceStack !== "string" || !sourceStack) {
      return;
    }
    if (typeof targetStack !== "string" || !targetStack) {
      return;
    }

    const causeStack = CAUSED_BY_SEPARATOR + sourceStack;
    target.stack = targetStack + causeStack;
    defineSafeProperty(target, $causeStack, { value: causeStack });
  } catch (_) {
    // 忽略自定义 stack hook 或只读 stack 导致的失败
  }
};
