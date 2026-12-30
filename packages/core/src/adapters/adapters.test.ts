import { afterEach, describe, expect, it, vi } from "vitest";
import { UnCancelToken } from "../core/UnCancelToken";
import { UnError } from "../core/UnError";
import type { UnConfig } from "../types";
import { downloadAdapter } from "./download";
import { requestAdapter } from "./request";
import { uploadAdapter } from "./upload";

// 模拟 task，记录 aborted 状态和注册的监听
const createTask = () => {
  const listeners = new Set<(value: any) => void>();
  return {
    aborted: false,
    progressListeners: new Set<(value: any) => void>(),
    abort() {
      this.aborted = true;
    },
    onHeadersReceived(fn: (value: any) => void) {
      listeners.add(fn);
    },
    offHeadersReceived(fn: (value: any) => void) {
      listeners.delete(fn);
    },
    onChunkReceived(fn: (value: any) => void) {
      listeners.add(fn);
    },
    offChunkReceived(fn: (value: any) => void) {
      listeners.delete(fn);
    },
    onProgressUpdate(fn: (value: any) => void) {
      this.progressListeners.add(fn);
    },
    offProgressUpdate(fn: (value: any) => void) {
      this.progressListeners.delete(fn);
    },
    get listenerCount() {
      return listeners.size;
    },
  };
};

const installUni = (impl: "request" | "uploadFile" | "downloadFile") => {
  const task = createTask();
  const calls: any[] = [];
  const api = vi.fn((options: any) => {
    calls.push(options);
    return task;
  });

  vi.stubGlobal("uni", {
    request: impl === "request" ? api : vi.fn(),
    uploadFile: impl === "uploadFile" ? api : vi.fn(),
    downloadFile: impl === "downloadFile" ? api : vi.fn(),
  });

  return { task, calls, api };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("adapters::request", () => {
  it("should resolve with status, headers and data", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    calls[0].success({
      statusCode: 200,
      header: { "content-type": "application/json" },
      data: { ok: true },
      errMsg: "request:ok",
    });

    const response = await promise;
    expect(response.status).toBe(200);
    expect(response.statusText).toBe("OK");
    expect(response.headers).toEqual({ "content-type": "application/json" });
    expect(response.data).toEqual({ ok: true });
  });

  it("should reject an error status with ERR_BAD_REQUEST", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({
      url: "https://a.example",
      validateStatus: (status) => status < 400,
    });

    calls[0].success({ statusCode: 404, data: "missing" });

    const error = await promise.catch((reason) => reason);
    expect(error).toBeInstanceOf(UnError);
    expect(error.code).toBe(UnError.ERR_BAD_REQUEST);
    expect(error.response.status).toBe(404);
  });

  it("should map the abort message to ERR_CANCELED", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    calls[0].fail({ errMsg: "request:fail abort" });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_CANCELED);
  });

  it("should map the timeout message to ETIMEDOUT", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    calls[0].fail({ errMsg: "request:fail timeout" });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ETIMEDOUT);
  });

  it("should map the uni-app-x errCode 5 to ETIMEDOUT", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    // uni-app-x 的 App 端把超时报告为 errCode 5 和 time out
    calls[0].fail({ errCode: 5, errMsg: "time out" });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ETIMEDOUT);
  });

  it("should map other failures to ERR_NETWORK", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    calls[0].fail({ errMsg: "request:fail network error" });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_NETWORK);
  });

  it("should surface the response on an Alipay HTTP status failure", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({
      url: "https://a.example",
      validateStatus: (status) => status < 400,
    });

    calls[0].fail({
      errMsg: "request:fail http status error",
      statusCode: 404,
      data: "missing",
      header: { "content-type": "application/json" },
    });

    const error = await promise.catch((reason) => reason);
    expect(error).toBeInstanceOf(UnError);
    expect(error.code).toBe(UnError.ERR_BAD_REQUEST);
    expect(error.message).toBe("Request failed with status code 404");
    expect(error.status).toBe(404);
    expect(error.response.status).toBe(404);
    expect(error.response.statusText).toBe("Not Found");
    expect(error.response.data).toBe("missing");
    expect(error.response.headers).toEqual({
      "content-type": "application/json",
    });
    expect(error.response.errMsg).toBe("request:fail http status error");
  });

  it("should resolve an Alipay HTTP status failure accepted by validateStatus", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({
      url: "https://a.example",
      validateStatus: (status) => status < 500,
    });

    calls[0].fail({
      errMsg: "request:fail http status error",
      statusCode: 404,
      data: "missing",
      header: { "content-type": "application/json" },
    });

    const response = await promise;
    expect(response.status).toBe(404);
    expect(response.statusText).toBe("Not Found");
    expect(response.data).toBe("missing");
    expect(response.headers).toEqual({
      "content-type": "application/json",
    });
  });

  it("should not treat an Alipay JSON parse failure as an HTTP response", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    calls[0].fail({
      errMsg: "request:fail JSON parse data error",
      statusCode: 200,
      data: "not json",
      header: {},
    });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_NETWORK);
    expect(error.response).toBeUndefined();
  });

  it("should abort the task on signal", async () => {
    const { calls, task } = installUni("request");
    const controller = new AbortController();
    const promise = requestAdapter({
      url: "https://a.example",
      signal: controller.signal,
    });

    controller.abort();

    // 先 reject 再 abort
    const error = await promise.catch((reason) => reason);
    expect(error).toBeInstanceOf(UnError);
    expect(error.code).toBe(UnError.ERR_CANCELED);
    expect(task.aborted).toBe(true);
    expect(calls).toHaveLength(1);
  });

  it("should abort the task on cancel token", async () => {
    const { task } = installUni("request");
    const source = UnCancelToken.source();
    const promise = requestAdapter({
      url: "https://a.example",
      cancelToken: source.token,
    });

    source.cancel("stop");

    const error = await promise.catch((reason) => reason);
    expect(error.message).toBe("stop");
    expect(task.aborted).toBe(true);
  });

  it("should not call the task again after cancel", async () => {
    const { task } = installUni("request");
    const source = UnCancelToken.source();
    const promise = requestAdapter({
      url: "https://a.example",
      cancelToken: source.token,
    });

    source.cancel();
    // 第二次取消不应再调用 abort
    const abort = vi.spyOn(task, "abort");
    source.cancel();
    expect(abort).not.toHaveBeenCalled();

    // 接住取消产生的 reject，否则会被当成未处理错误
    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_CANCELED);
  });

  it("should detach the signal listener on completion", async () => {
    const { calls } = installUni("request");
    const controller = new AbortController();
    const remove = vi.spyOn(controller.signal, "removeEventListener");
    const promise = requestAdapter({
      url: "https://a.example",
      signal: controller.signal,
    });

    calls[0].success({ statusCode: 200, data: "ok" });
    await promise;

    expect(remove).toHaveBeenCalled();
  });

  it("should fall back to undefined statusText for an unknown code", async () => {
    const { calls } = installUni("request");
    const promise = requestAdapter({ url: "https://a.example" });

    calls[0].success({ statusCode: 0, data: "ok" });
    const response = await promise;

    expect(response.statusText).toBeUndefined();
  });

  it("should remove the header listener on completion", async () => {
    const { calls, task } = installUni("request");
    const onHeadersReceived = vi.fn();
    const promise = requestAdapter({
      url: "https://a.example",
      onHeadersReceived,
    });

    expect(task.listenerCount).toBe(1);
    // 平台先调 success 再调 complete
    calls[0].success({ statusCode: 200, data: "ok" });
    calls[0].complete({});
    await promise;

    expect(task.listenerCount).toBe(0);
  });

  it("should abort all concurrent requests sharing one cancel token", async () => {
    const tasks = [createTask(), createTask(), createTask()];
    let index = 0;
    vi.stubGlobal("uni", {
      request: vi.fn(() => tasks[index++]),
      uploadFile: vi.fn(),
      downloadFile: vi.fn(),
    });

    const source = UnCancelToken.source();
    const promises = [
      requestAdapter({ url: "https://a.example/1", cancelToken: source.token }),
      requestAdapter({ url: "https://a.example/2", cancelToken: source.token }),
      requestAdapter({ url: "https://a.example/3", cancelToken: source.token }),
    ];

    source.cancel("batch cancel");
    const results = await Promise.all(
      promises.map((p) => p.catch((reason) => reason)),
    );

    expect(tasks.map((t) => t.aborted)).toEqual([true, true, true]);
    for (const err of results) {
      expect(err).toBeInstanceOf(UnError);
      expect(err.code).toBe(UnError.ERR_CANCELED);
      expect(err.message).toBe("batch cancel");
    }
  });

  it("should not leak signal listener when cancelToken is already canceled", async () => {
    installUni("request");
    const source = UnCancelToken.source();
    source.cancel("already canceled");
    const controller = new AbortController();
    const add = vi.spyOn(controller.signal, "addEventListener");

    const error = await requestAdapter({
      url: "https://a.example",
      cancelToken: source.token,
      signal: controller.signal,
    }).catch((reason) => reason);

    expect(error.code).toBe(UnError.ERR_CANCELED);
    expect(add).not.toHaveBeenCalled();
  });

  it("should detach listeners on cancel even when complete never fires or abort throws", async () => {
    const { task } = installUni("request");
    task.abort = () => {
      throw new Error("abort boom");
    };
    let triggerAbort: (() => void) | undefined;
    const remove = vi.fn();
    const signal = {
      aborted: false,
      addEventListener: (_event: string, listener: () => void) => {
        triggerAbort = listener;
      },
      removeEventListener: remove,
    };
    const onHeadersReceived = vi.fn();

    const promise = requestAdapter({
      url: "https://a.example",
      signal,
      onHeadersReceived,
    });

    expect(task.listenerCount).toBe(1);
    expect(() => triggerAbort?.()).toThrow("abort boom");
    const error = await promise.catch((reason) => reason);

    expect(error.code).toBe(UnError.ERR_CANCELED);
    expect(task.listenerCount).toBe(0);
    expect(remove).toHaveBeenCalled();
  });

  it("should not leak listeners or subscriptions when send fails synchronously", async () => {
    const task = createTask();
    vi.stubGlobal("uni", {
      request: vi.fn((options: any) => {
        options.fail({ errMsg: "request:fail network error" });
        return task;
      }),
      uploadFile: vi.fn(),
      downloadFile: vi.fn(),
    });
    const controller = new AbortController();
    const add = vi.spyOn(controller.signal, "addEventListener");
    const onHeadersReceived = vi.fn();

    const error = await requestAdapter({
      url: "https://a.example",
      signal: controller.signal,
      onHeadersReceived,
    }).catch((reason) => reason);

    expect(error.code).toBe(UnError.ERR_NETWORK);
    expect(task.listenerCount).toBe(0);
    expect(add).not.toHaveBeenCalled();
  });

  it("should still reject on cancel when uni.request returns undefined", async () => {
    vi.stubGlobal("uni", {
      request: vi.fn(() => undefined),
      uploadFile: vi.fn(),
      downloadFile: vi.fn(),
    });
    const controller = new AbortController();

    const promise = requestAdapter({
      url: "https://a.example",
      signal: controller.signal,
      onHeadersReceived: vi.fn(),
    });

    controller.abort();
    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_CANCELED);
  });
});

describe("adapters::upload", () => {
  it("should pick the first configured progress callback", async () => {
    const { task } = installUni("uploadFile");
    const first = vi.fn();
    const second = vi.fn();

    uploadAdapter({
      url: "https://a.example",
      onUploadProgressUpdate: first,
      onProgress: second,
    } as UnConfig);

    expect(task.progressListeners.has(first)).toBe(true);
    expect(task.progressListeners.has(second)).toBe(false);
  });

  it("should resolve with the server data", async () => {
    const { calls } = installUni("uploadFile");
    const promise = uploadAdapter({
      url: "https://a.example",
      filePath: "/tmp/a.png",
    } as UnConfig);

    calls[0].success({ statusCode: 201, data: "created" });

    const response = await promise;
    expect(response.status).toBe(201);
    expect(response.data).toBe("created");
  });

  it("should map the upload abort message", async () => {
    const { calls } = installUni("uploadFile");
    const promise = uploadAdapter({ url: "https://a.example" } as UnConfig);

    calls[0].fail({ errMsg: "uploadFile:fail abort" });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_CANCELED);
  });
});

describe("adapters::download", () => {
  it("should put the file paths into data", async () => {
    const { calls } = installUni("downloadFile");
    const promise = downloadAdapter({ url: "https://a.example" } as UnConfig);

    calls[0].success({ statusCode: 200, tempFilePath: "/tmp/a.png" });

    const response = await promise;
    expect(response.tempFilePath).toBe("/tmp/a.png");
    expect(response.data).toEqual({
      tempFilePath: "/tmp/a.png",
      filePath: undefined,
    });
  });

  it("should remove the progress listener on completion", async () => {
    const { calls, task } = installUni("downloadFile");
    const onDownloadProgress = vi.fn();
    const promise = downloadAdapter({
      url: "https://a.example",
      onDownloadProgress,
    } as UnConfig);

    expect(task.progressListeners.size).toBe(1);
    // 平台先调 success 再调 complete
    calls[0].success({ statusCode: 200, tempFilePath: "/tmp/a.png" });
    calls[0].complete({});
    await promise;

    expect(task.progressListeners.size).toBe(0);
  });

  it("should map the download timeout message", async () => {
    const { calls } = installUni("downloadFile");
    const promise = downloadAdapter({ url: "https://a.example" } as UnConfig);

    calls[0].fail({ errMsg: "downloadFile:fail timeout" });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ETIMEDOUT);
  });
});
