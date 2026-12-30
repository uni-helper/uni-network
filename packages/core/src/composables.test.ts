import { afterEach, describe, expect, it, vi } from "vitest";
import { useUn } from "./composables";
import { UnError } from "./core";

interface RequestCall {
  url?: string;
  success: (res: { statusCode: number; data?: unknown }) => void;
  fail: (err: { errMsg?: string }) => void;
  complete: () => void;
}

const createTask = () => ({
  aborted: false,
  abort() {
    this.aborted = true;
  },
  onHeadersReceived() {},
  offHeadersReceived() {},
  onChunkReceived() {},
  offChunkReceived() {},
  onProgressUpdate() {},
  offProgressUpdate() {},
});

const installUni = () => {
  const calls: RequestCall[] = [];
  const task = createTask();
  vi.stubGlobal("uni", {
    request: (options: RequestCall) => {
      calls.push(options);
      return task;
    },
  });
  return { calls, task };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("composables::useUn", () => {
  it("should resolve with the response and call onSuccess/onFinish", async () => {
    const { calls } = installUni();
    const onSuccess = vi.fn();
    const onFinish = vi.fn();
    const result = useUn(
      "https://a.example/user",
      {},
      {
        immediate: true,
        onSuccess,
        onFinish,
      },
    );

    calls[0].success({ statusCode: 200, data: { id: 1 } });
    await result;

    expect(result.data.value).toEqual({ id: 1 });
    expect(result.response.value?.status).toBe(200);
    expect(result.isLoading.value).toBe(false);
    expect(result.isFinished.value).toBe(true);
    expect(onSuccess).toHaveBeenCalledWith({ id: 1 });
    expect(onFinish).toHaveBeenCalled();
  });

  it("should reject and call onError when the request fails", async () => {
    const { calls } = installUni();
    const onError = vi.fn();
    const result = useUn(
      "https://a.example/user",
      {},
      {
        immediate: true,
        onError,
      },
    );

    calls[0].fail({ errMsg: "request:fail timeout" });
    const error = await result.then(
      () => undefined,
      (reason) => reason,
    );

    expect(error).toBeInstanceOf(UnError);
    expect(error.code).toBe(UnError.ETIMEDOUT);
    expect(result.error.value).toBe(error);
    expect(onError).toHaveBeenCalledWith(error);
    expect(result.isFinished.value).toBe(true);
  });

  it("should abort the in-flight task", async () => {
    const { calls, task } = installUni();
    const result = useUn("https://a.example/user", {}, { immediate: true });

    expect(calls).toHaveLength(1);
    result.abort();
    await result.catch(() => undefined);

    expect(task.aborted).toBe(true);
    expect(result.isAborted.value).toBe(true);
    expect(result.isFinished.value).toBe(true);
  });

  it("should request the url in the config passed to execute", async () => {
    const { calls } = installUni();
    const result = useUn("https://a.example/a", {}, { immediate: false });

    result.execute({ url: "https://a.example/b" });
    expect(calls[0].url).toBe("https://a.example/b");

    calls[0].success({ statusCode: 200, data: "ok" });
    await result;
  });

  it("should keep the defaults when only some options are passed", async () => {
    const { calls, task } = installUni();
    const result = useUn("https://a.example/user", {}, { immediate: true });

    result.execute();
    calls[1].success({ statusCode: 200, data: "ok" });
    await result;

    // abortPrevious 默认开启，第一个请求的 task 应被中止
    expect(task.aborted).toBe(true);
  });

  it("should not keep the cancel error of the previous request", async () => {
    const { calls } = installUni();
    const result = useUn("https://a.example/user", {}, { immediate: true });

    result.execute();
    calls[1].success({ statusCode: 200, data: "ok" });
    await result;

    expect(result.error.value).toBeUndefined();
    expect(result.data.value).toBe("ok");
  });

  it("should reject with ERR_INVALID_URL when no url is provided", async () => {
    installUni();
    const result = useUn();

    // @ts-expect-error 测试运行时不传 url 的情况
    const promise = result.execute();
    const error = await promise.then(
      () => undefined,
      (reason: unknown) => reason,
    );

    expect(error).toHaveProperty("code", UnError.ERR_INVALID_URL);
    expect(error).toHaveProperty("message", "Invalid URL: url is required");
    expect(result.isFinished.value).toBe(true);
  });

  it("should keep initialData until the response arrives", async () => {
    installUni();
    const result = useUn(
      "https://a.example/user",
      {},
      {
        immediate: false,
        initialData: { id: 9 },
      },
    );

    expect(result.data.value).toEqual({ id: 9 });
  });

  it("should support .finally() on the returned thenable", async () => {
    const { calls } = installUni();
    const onFinally = vi.fn();
    const result = useUn("https://a.example/user", {}, { immediate: true });

    const done = result.finally(onFinally);
    calls[0].success({ statusCode: 200, data: "ok" });
    await done;

    expect(onFinally).toHaveBeenCalledTimes(1);
  });

  it("should fall back to defaultConfig.url when execute is called without url", async () => {
    const { calls } = installUni();
    const result = useUn({ url: "https://a.example/from-config" });

    // @ts-expect-error 测试运行时从 defaultConfig.url 回退
    result.execute();
    expect(calls[0].url).toBe("https://a.example/from-config");

    calls[0].success({ statusCode: 200, data: "ok" });
    await result;
  });

  it("should deep-merge defaultConfig and execute config headers", async () => {
    const { calls } = installUni();
    const result = useUn(
      "https://a.example/user",
      { headers: { "X-App": "1" } },
      { immediate: false },
    );

    result.execute({ headers: { "X-Req": "2" } });
    expect((calls[0] as any).header).toEqual({ "X-App": "1", "X-Req": "2" });

    calls[0].success({ statusCode: 200, data: "ok" });
    await result;
  });

  it("should invoke onFinish only once when a previous request is superseded", async () => {
    const { calls } = installUni();
    const onFinish = vi.fn();
    const result = useUn(
      "https://a.example/user",
      {},
      { immediate: true, onFinish },
    );

    result.execute();
    // 等待第一个请求的取消 reject 完成微任务
    await Promise.resolve();
    await Promise.resolve();
    expect(onFinish).not.toHaveBeenCalled();

    calls[1].success({ statusCode: 200, data: "ok" });
    await result;
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});
