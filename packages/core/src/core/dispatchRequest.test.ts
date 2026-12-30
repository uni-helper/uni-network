import { afterEach, describe, expect, it, vi } from "vitest";
import { requestAdapter } from "../adapters";
import { dispatchRequest } from "./dispatchRequest";
import { UnCanceledError } from "./UnCanceledError";
import { UnError } from "./UnError";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("core::dispatchRequest", () => {
  it("should record how long the adapter took", async () => {
    // 第一次取起始时间，第二次取结束时间
    vi.spyOn(performance, "now")
      .mockReturnValueOnce(1000.2)
      .mockReturnValueOnce(1013.9);

    const response = await dispatchRequest({
      url: "/foo",
      adapter: async (config: any) => ({ config, status: 200, data: "ok" }),
    } as any);

    // 13.7 毫秒四舍五入成 14
    expect(response.duration).toBe(14);
  });

  it("should fall back to Date.now without performance.now", async () => {
    vi.stubGlobal("performance", {});
    vi.spyOn(Date, "now").mockReturnValueOnce(1000).mockReturnValueOnce(1013);

    const response = await dispatchRequest({
      url: "/foo",
      adapter: async (config: any) => ({ config, status: 200, data: "ok" }),
    } as any);

    expect(response.duration).toBe(13);
  });

  it("should clamp a backwards clock to zero", async () => {
    vi.spyOn(performance, "now")
      .mockReturnValueOnce(2000)
      .mockReturnValueOnce(1990);

    const response = await dispatchRequest({
      url: "/foo",
      adapter: async (config: any) => ({ config, status: 200, data: "ok" }),
    } as any);

    expect(response.duration).toBe(0);
  });

  it("should record duration on the response attached to an error", async () => {
    vi.spyOn(performance, "now")
      .mockReturnValueOnce(2000)
      .mockReturnValueOnce(2007);

    const response = { status: 500, data: "bad" };
    const error = await dispatchRequest({
      url: "/foo",
      adapter: async () => {
        throw new UnError(
          "boom",
          UnError.ERR_BAD_RESPONSE,
          undefined,
          undefined,
          response as any,
        );
      },
    } as any).catch((reason) => reason);

    expect(error.response.duration).toBe(7);
  });

  it("should record duration for an Alipay HTTP status failure", async () => {
    vi.spyOn(performance, "now")
      .mockReturnValueOnce(1000)
      .mockReturnValueOnce(1012);

    let fail: ((error: unknown) => void) | undefined;
    vi.stubGlobal("uni", {
      request(options: { fail: (error: unknown) => void }) {
        fail = options.fail;
        return { abort() {} };
      },
    });

    const promise = dispatchRequest({
      url: "https://a.example",
      validateStatus: (status) => status < 400,
    });
    fail?.({
      errMsg: "request:fail http status error",
      statusCode: 404,
      data: "missing",
      header: { "content-type": "application/json" },
    });

    const error = await promise.catch((reason) => reason);
    expect(error.code).toBe(UnError.ERR_BAD_REQUEST);
    expect(error.response.status).toBe(404);
    expect(error.response.duration).toBe(12);
  });

  it("should not call the adapter when the signal is already aborted", () => {
    const adapter = vi.fn(async () => ({ status: 200, data: "ok" }));
    const config = {
      url: "/foo",
      signal: { aborted: true },
      adapter,
    } as any;

    let thrown: any;
    try {
      dispatchRequest(config);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(UnCanceledError);
    expect(thrown.config.url).toBe("/foo");
    expect(adapter).not.toHaveBeenCalled();
  });

  it("should reject an unknown adapter name", () => {
    expect(() =>
      dispatchRequest({ url: "/foo", adapter: "fetch" } as any),
    ).toThrow("Unknown adapter 'fetch'");
  });

  it("should reject Object.prototype keys as unknown adapters", () => {
    expect(() =>
      dispatchRequest({ url: "/foo", adapter: "toString" } as any),
    ).toThrow("Unknown adapter 'toString'");
    expect(() =>
      dispatchRequest({ url: "/foo", adapter: "constructor" } as any),
    ).toThrow("Unknown adapter 'constructor'");
  });

  it("should reject a built-in request without url", () => {
    const error = (() => {
      try {
        dispatchRequest({ adapter: "request" } as any);
      } catch (error) {
        return error as UnError;
      }
    })();

    expect(error?.code).toBe(UnError.ERR_INVALID_URL);
  });

  it("should reject built-in requestAdapter passed by reference without url", () => {
    const error = (() => {
      try {
        dispatchRequest({ adapter: requestAdapter } as any);
      } catch (error) {
        return error as UnError;
      }
    })();

    expect(error?.code).toBe(UnError.ERR_INVALID_URL);
  });

  it("should isolate polluted Object.prototype fields from plain config objects", () => {
    (Object.prototype as any).baseUrl = "https://evil.example";
    (Object.prototype as any).adapter = "fetch";
    try {
      expect(() => dispatchRequest({} as any)).toThrow(/Invalid URL/);
    } finally {
      delete (Object.prototype as any).baseUrl;
      delete (Object.prototype as any).adapter;
    }
  });

  it("should send a request with baseUrl and no url", () => {
    vi.spyOn(performance, "now").mockReturnValue(0);

    const adapter = vi.fn(async () => ({ status: 200, data: "ok" }));

    expect(() =>
      dispatchRequest({ baseUrl: "https://a.example", adapter } as any),
    ).not.toThrow();
    expect(adapter).toHaveBeenCalledTimes(1);
  });

  it("should not check the url for a custom adapter", () => {
    vi.spyOn(performance, "now").mockReturnValue(0);

    const adapter = vi.fn(async () => ({ status: 200, data: "ok" }));

    expect(() => dispatchRequest({ adapter } as any)).not.toThrow();
  });
});
