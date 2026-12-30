import { noop, until } from "@vueuse/core";
import type { Ref, ShallowRef } from "vue-demi";
import { ref, shallowRef } from "vue-demi";
import type {
  UnCancelTokenSource,
  UnConfig,
  UnData,
  UnInstance,
  UnResponse,
} from "./index";
import { mergeConfig, UnError, un } from "./index";

/** 返回值结构与 useAxios v14.3.0 一致 */

export interface UseUnReturn<
  T = UnData,
  R = UnResponse<T>,
  _D = UnData,
  O extends UseUnOptions<T> = UseUnOptions<T>,
> {
  /** 响应对象 */
  response: ShallowRef<R | undefined>;
  /** 响应数据 */
  data: O extends UseUnOptionsWithInitialData<T> ? Ref<T> : Ref<T | undefined>;
  /** 请求是否已结束 */
  isFinished: Ref<boolean>;
  /** 请求是否进行中 */
  isLoading: Ref<boolean>;
  /** 请求是否已取消 */
  isAborted: Ref<boolean>;
  /** `isAborted` 别名 */
  isCanceled: Ref<boolean>;
  /** 错误 */
  error: ShallowRef<unknown | undefined>;
  /** 取消当前请求 */
  abort: (message?: string | undefined) => void;
  /** `abort` 别名 */
  cancel: (message?: string | undefined) => void;
}
export interface StrictUseUnReturn<
  T,
  R,
  D,
  O extends UseUnOptions<T> = UseUnOptions<T>,
> extends UseUnReturn<T, R, D, O> {
  /** 手动调用 */
  execute: (
    url?: string | UnConfig<T, D>,
    config?: UnConfig<T, D>,
  ) => Promise<StrictUseUnReturn<T, R, D, O>>;
}
export interface EasyUseUnReturn<T, R, D> extends UseUnReturn<T, R, D> {
  /** 手动调用 */
  execute: (
    url: string,
    config?: UnConfig<T, D>,
  ) => Promise<EasyUseUnReturn<T, R, D>>;
}
export interface UseUnOptionsBase<T = UnData> {
  /** 当 `useUn` 被调用时，是否自动发起请求 */
  immediate?: boolean;
  /**
   * 是否使用 shallowRef
   *
   * @default true
   */
  shallow?: boolean;
  /**
   * 发起新请求时是否中止上一个请求
   *
   * @default true
   */
  abortPrevious?: boolean;
  /**
   * 执行前是否把数据重置为 initialData
   *
   * @default false
   */
  resetOnExecute?: boolean;
  /** 出错时调用 */
  onError?: (e: unknown) => void;
  /** 请求成功时调用 */
  onSuccess?: (data: T) => void;
  /** 请求结束时调用 */
  onFinish?: () => void;
}
export interface UseUnOptionsWithInitialData<T> extends UseUnOptionsBase<T> {
  /** 请求返回前使用的初始数据 */
  initialData: T;
}
export type UseUnOptions<T = UnData> =
  | UseUnOptionsBase<T>
  | UseUnOptionsWithInitialData<T>;
type OverallUseUnReturn<T, R, D> =
  | StrictUseUnReturn<T, R, D>
  | EasyUseUnReturn<T, R, D>;

const isUnInstance = (val: any) =>
  !!val?.request && !!val?.download && !!val?.upload;

/**
 * 管理一次请求的响应、加载状态和取消操作。用法与 `useAxios` 接近。
 *
 * 传入 `url` 时默认立即发请求。不传 `url` 时用返回的 `execute` 手动触发。
 */
export function useUn<
  T = UnData,
  R = UnResponse<T>,
  D = UnData,
  O extends UseUnOptionsWithInitialData<T> = UseUnOptionsWithInitialData<T>,
>(
  url: string,
  config?: UnConfig<T, D>,
  options?: O,
): StrictUseUnReturn<T, R, D, O> & Promise<StrictUseUnReturn<T, R, D, O>>;
export function useUn<
  T = UnData,
  R = UnResponse<T>,
  D = UnData,
  O extends UseUnOptionsWithInitialData<T> = UseUnOptionsWithInitialData<T>,
>(
  url: string,
  instance?: UnInstance,
  options?: O,
): StrictUseUnReturn<T, R, D, O> & Promise<StrictUseUnReturn<T, R, D, O>>;
export function useUn<
  T = UnData,
  R = UnResponse<T>,
  D = UnData,
  O extends UseUnOptionsWithInitialData<T> = UseUnOptionsWithInitialData<T>,
>(
  url: string,
  config: UnConfig<T, D>,
  instance: UnInstance,
  options?: O,
): StrictUseUnReturn<T, R, D, O> & Promise<StrictUseUnReturn<T, R, D, O>>;
export function useUn<
  T = UnData,
  R = UnResponse<T>,
  D = UnData,
  O extends UseUnOptionsBase<T> = UseUnOptionsBase<T>,
>(
  url: string,
  config?: UnConfig<T, D>,
  options?: O,
): StrictUseUnReturn<T, R, D, O> & Promise<StrictUseUnReturn<T, R, D, O>>;
export function useUn<
  T = UnData,
  R = UnResponse<T>,
  D = UnData,
  O extends UseUnOptionsBase<T> = UseUnOptionsBase<T>,
>(
  url: string,
  instance?: UnInstance,
  options?: O,
): StrictUseUnReturn<T, R, D, O> & Promise<StrictUseUnReturn<T, R, D, O>>;
export function useUn<
  T = UnData,
  R = UnResponse<T>,
  D = UnData,
  O extends UseUnOptionsBase<T> = UseUnOptionsBase<T>,
>(
  url: string,
  config: UnConfig<T, D>,
  instance: UnInstance,
  options?: O,
): StrictUseUnReturn<T, R, D, O> & Promise<StrictUseUnReturn<T, R, D, O>>;
export function useUn<T = UnData, R = UnResponse<T>, D = UnData>(
  config?: UnConfig<T, D>,
): EasyUseUnReturn<T, R, D> & Promise<EasyUseUnReturn<T, R, D>>;
export function useUn<T = UnData, R = UnResponse<T>, D = UnData>(
  instance?: UnInstance,
): EasyUseUnReturn<T, R, D> & Promise<EasyUseUnReturn<T, R, D>>;
export function useUn<T = UnData, R = UnResponse<T>, D = UnData>(
  config?: UnConfig<T, D>,
  instance?: UnInstance,
): EasyUseUnReturn<T, R, D> & Promise<EasyUseUnReturn<T, R, D>>;

export function useUn<T = UnData, R = UnResponse<T>, D = UnData>(
  ...args: any[]
): OverallUseUnReturn<T, R, D> & Promise<OverallUseUnReturn<T, R, D>> {
  const url: string | undefined =
    typeof args[0] === "string" ? args[0] : undefined;
  const argsPlaceholder = typeof url === "string" ? 1 : 0;
  let defaultConfig: UnConfig<T, D> = {};
  let instance: UnInstance = un;
  let options: UseUnOptions<T> = {
    immediate: !!argsPlaceholder,
    shallow: true,
    abortPrevious: true,
  };

  if (args.length > 0 + argsPlaceholder) {
    // 这里不能用 instanceof，原因见 https://github.com/axios/axios/issues/737
    if (isUnInstance(args[0 + argsPlaceholder]))
      instance = args[0 + argsPlaceholder];
    else defaultConfig = args[0 + argsPlaceholder];
  }

  if (
    args.length > 1 + argsPlaceholder &&
    isUnInstance(args[1 + argsPlaceholder])
  )
    instance = args[1 + argsPlaceholder];
  if (
    (args.length === 2 + argsPlaceholder &&
      !isUnInstance(args[1 + argsPlaceholder])) ||
    args.length === 3 + argsPlaceholder
  ) {
    const providedOptions = args[args.length - 1] as
      | UseUnOptions<T>
      | undefined;
    if (providedOptions) {
      // 只传部分选项时，其余选项保留默认值。
      // 传了选项但没写 immediate，表示不自动请求
      options = {
        ...options,
        ...providedOptions,
        immediate: providedOptions.immediate ?? false,
      };
    }
  }

  const {
    shallow,
    onSuccess = noop,
    onError = noop,
    immediate,
    resetOnExecute = false,
  } = options;

  const initialData = (options as UseUnOptionsWithInitialData<T>).initialData;
  const response = shallowRef<UnResponse<T, D>>();
  const data = (shallow ? shallowRef : ref)(initialData) as Ref<T | undefined>;
  const isFinished = ref(false);
  const isLoading = ref(false);
  const isAborted = ref(false);
  const error = shallowRef<unknown>();

  const cancelTokenSource = un.CancelToken.source;
  let cancelToken: UnCancelTokenSource = cancelTokenSource();

  const abort = (message?: string) => {
    if (isFinished.value || !isLoading.value) return;
    cancelToken.cancel(message);
    cancelToken = cancelTokenSource();
    isAborted.value = true;
    isLoading.value = false;
    isFinished.value = false;
  };
  const loading = (loading: boolean) => {
    isLoading.value = loading;
    isFinished.value = !loading;
  };

  /** 把 data 重置为 initialData */
  const resetData = () => {
    if (resetOnExecute) data.value = initialData;
  };
  const waitUntilFinished = () =>
    new Promise<OverallUseUnReturn<T, R, D>>((resolve, reject) => {
      until(isFinished)
        .toBe(true)
        .then(() => (error.value ? reject(error.value) : resolve(result)));
    });
  const promise = {
    // biome-ignore lint/suspicious/noThenProperty: Expected.
    then: (...args) => waitUntilFinished().then(...args),
    catch: (...args) => waitUntilFinished().catch(...args),
    finally: (...args) => waitUntilFinished().finally(...args),
  } as Promise<OverallUseUnReturn<T, R, D>>;

  let executeCounter = 0;
  const execute: OverallUseUnReturn<T, R, D>["execute"] = (
    executeUrl: string | UnConfig<T, D> | undefined = url,
    config: UnConfig<T, D> = {},
  ) => {
    error.value = undefined;
    // config 形式也可以带 url
    const _url =
      typeof executeUrl === "string"
        ? executeUrl
        : (executeUrl?.url ?? url ?? config.url ?? defaultConfig.url);

    if (_url === undefined) {
      error.value = new UnError(
        "Invalid URL: url is required",
        UnError.ERR_INVALID_URL,
      );
      isFinished.value = true;
      return promise;
    }
    resetData();

    if (options.abortPrevious) abort();

    loading(true);

    executeCounter += 1;
    const currentExecuteCounter = executeCounter;
    isAborted.value = false;
    // 旧请求的结果晚于新请求返回时，不能写进新请求的状态
    const isStale = () => currentExecuteCounter !== executeCounter;

    const mergedConfig = mergeConfig<T, D>(
      defaultConfig,
      typeof executeUrl === "object" ? executeUrl : config,
    );

    instance<T, D>(_url, {
      ...mergedConfig,
      cancelToken: cancelToken.token,
    })
      .then((r) => {
        if (isAborted.value || isStale()) return;
        response.value = r;
        const result = r?.data as T;
        data.value = result;
        onSuccess(result);
      })
      .catch((error_: unknown) => {
        if (isStale()) return;
        error.value = error_;
        onError(error_);
      })
      .finally(() => {
        if (!isStale()) {
          options.onFinish?.();
          loading(false);
        }
      });
    return promise;
  };

  if (immediate && url) (execute as StrictUseUnReturn<T, R, D>["execute"])();

  const result = {
    response,
    data,
    error,
    finished: isFinished,
    loading: isLoading,
    isFinished,
    isLoading,
    cancel: abort,
    isAborted,
    canceled: isAborted,
    aborted: isAborted,
    isCanceled: isAborted,
    abort,
    execute,
  } as OverallUseUnReturn<T, R, D>;

  return {
    ...result,
    ...promise,
  };
}
