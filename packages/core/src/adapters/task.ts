import { UnCanceledError } from "../core/UnCanceledError";
import type { UnCancelTokenListener } from "../core/UnCancelToken";
import type { UnConfig, UnData, UnTask } from "../types";

/** task 的容器。取消后清空，防止重复 abort */
export interface UnTaskHolder {
  task?: UnTask;
}

/**
 * 把 cancelToken 和 signal 接到 task 上，返回清理函数。
 *
 * uni-app-x 的 task 只提供部分方法，调用前先判断是否存在。
 *
 * 取消时先用 UnCanceledError reject，再调用 task.abort()。done() 退订监听，
 * 每条退出路径都要调用它，否则 signal 会一直持有回调。
 */
export const bindTaskCancel = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
  holder: UnTaskHolder,
  reject: (reason?: unknown) => void,
  onCleanup?: () => void,
) => {
  const { cancelToken, signal } = config;

  let canceled = false;
  let onCanceled: UnCancelTokenListener | undefined;

  const done = () => {
    cancelToken?.unsubscribe(onCanceled as UnCancelTokenListener);
    signal?.removeEventListener?.("abort", onCanceled);
  };

  const abort = (cancel?: unknown) => {
    if (canceled) {
      return;
    }
    canceled = true;

    const { task } = holder;
    holder.task = undefined;

    // signal 触发时 cancel 是 Event，要用 UnCanceledError 包一层；
    // cancelToken 直接把 UnCanceledError 传进来。signal 已 aborted 时没有参数
    const isEvent =
      typeof cancel === "object" && cancel !== null && "type" in cancel;
    reject(
      !cancel || isEvent
        ? new UnCanceledError(undefined, config, task)
        : cancel,
    );
    // 先退订取消监听并移除 task 回调，再调用 task.abort()。
    // 这样 task.abort() 抛错或同步触发 fail 时不会泄漏监听。
    done();
    onCleanup?.();
    task?.abort?.();
  };

  if (cancelToken || signal) {
    onCanceled = abort;
    cancelToken?.subscribe(abort);
    if (canceled) {
      return done;
    }
    signal?.aborted ? abort() : signal?.addEventListener?.("abort", abort);
  }

  return done;
};
