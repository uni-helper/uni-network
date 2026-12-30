import { describe, expect, it, vi } from "vitest";
import { requestAdapter } from "../adapters";
import { CAUSED_BY_SEPARATOR } from "./causeStack";
import { Un } from "./Un";
import { UnError } from "./UnError";

describe("Axios", () => {
  it("should not throw if the config argument is omitted", () => {
    const un = new Un();

    expect(un.defaults).toStrictEqual({});
  });
});

describe("synchronous request interceptor failure", () => {
  const makeAdapter = (dispatched: unknown[]) => async (config: any) => {
    dispatched.push(config);
    return { config, status: 200, data: "ok" } as any;
  };

  const syncOptions = { synchronous: true } as const;

  it("should not dispatch when fulfilled throws and rejected is absent", async () => {
    const dispatched: unknown[] = [];
    const un = new Un();
    un.interceptors.request.use(
      () => {
        throw new Error("interceptor error");
      },
      undefined,
      syncOptions,
    );

    await expect(
      un.request({
        url: "https://example.com",
        adapter: makeAdapter(dispatched),
      } as any),
    ).rejects.toThrow("interceptor error");
    expect(dispatched).toHaveLength(0);
  });

  it("should not dispatch when paired rejected handler also throws", async () => {
    const dispatched: unknown[] = [];
    const un = new Un();
    un.interceptors.request.use(
      () => {
        throw new Error("interceptor error");
      },
      () => {
        throw new Error("rejection error");
      },
      syncOptions,
    );

    await expect(
      un.request({
        url: "https://example.com",
        adapter: makeAdapter(dispatched),
      } as any),
    ).rejects.toThrow("rejection error");
    expect(dispatched).toHaveLength(0);
  });

  it("should dispatch when paired rejected handler recovers", async () => {
    const dispatched: unknown[] = [];
    const un = new Un();
    un.interceptors.request.use(
      () => {
        throw new Error("interceptor error");
      },
      () =>
        ({
          url: "https://example.com",
          adapter: makeAdapter(dispatched),
        }) as any,
      syncOptions,
    );

    const response = await un.request({
      url: "https://example.com",
      adapter: makeAdapter(dispatched),
    } as any);
    expect(dispatched).toHaveLength(1);
    expect(response.data).toBe("ok");
  });

  it("should keep original config when sync rejected handler returns undefined", async () => {
    const dispatched: unknown[] = [];
    const un = new Un();
    un.interceptors.request.use(
      () => {
        throw new Error("interceptor error");
      },
      () => undefined,
      syncOptions,
    );

    const response = await un.request({
      url: "https://example.com",
      adapter: makeAdapter(dispatched),
    } as any);
    expect(dispatched).toHaveLength(1);
    expect(response.data).toBe("ok");
  });

  it("should not throw when sync request interceptor fulfilled is null or undefined", async () => {
    const dispatched: unknown[] = [];
    const un = new Un();
    un.interceptors.request.use(null, undefined, syncOptions);
    un.interceptors.request.use(undefined, undefined, syncOptions);

    const response = await un.request({
      url: "https://example.com",
      adapter: makeAdapter(dispatched),
    } as any);
    expect(dispatched).toHaveLength(1);
    expect(response.data).toBe("ok");
  });

  it("should still run response error interceptor when dispatch throws synchronously", async () => {
    const un = new Un();
    const seen: unknown[] = [];
    un.interceptors.response.use(undefined, (error) => {
      seen.push(error);
      return Promise.reject(error);
    });

    await expect(un.request({} as any)).rejects.toThrow(/Invalid URL/);
    expect(seen).toHaveLength(1);
  });

  it("should still run response error interceptor when sync request interceptor throws without rejected handler", async () => {
    const un = new Un();
    const seen: unknown[] = [];
    un.interceptors.request.use(
      () => {
        throw new Error("sync boom");
      },
      undefined,
      syncOptions,
    );
    un.interceptors.response.use(undefined, (error) => {
      seen.push(error);
      return { status: 200, data: "recovered" } as any;
    });

    const response = await un.request({
      url: "https://example.com",
      adapter: makeAdapter([]),
    } as any);
    expect(seen).toHaveLength(1);
    expect(response.data).toBe("recovered");
  });
});

describe("request error stack decoration", () => {
  it("should not throw when error.stack is not a string", async () => {
    // https://github.com/axios/axios/pull/11109
    const un = new Un();
    un.interceptors.request.use(() => {
      const error = new Error("boom");
      Object.defineProperty(error, "stack", { value: 123, writable: true });
      throw error;
    });

    await expect(un.request("/")).rejects.toThrow("boom");
  });

  it("should put caller frames ahead of the inlined cause stack", async () => {
    // https://github.com/axios/axios/pull/11142
    const un = new Un();
    const inner = new Error("inner cause");
    const causeSection = CAUSED_BY_SEPARATOR + inner.stack;

    const error = await un
      .request({
        url: "https://example.com",
        adapter: async () => {
          throw UnError.from(inner);
        },
      } as any)
      .catch((reason) => reason);

    expect(error.stack.endsWith(causeSection)).toBe(true);
    expect(error.stack.split(CAUSED_BY_SEPARATOR)).toHaveLength(2);
  });

  it("should preserve a short 1- or 2-line reconstructed caller stack", async () => {
    // https://github.com/axios/axios/pull/11132
    const un = new Un();
    const spy = vi
      .spyOn(Error, "captureStackTrace")
      .mockImplementation((target: any) => {
        target.stack = "Error\n    at caller (file.ts:1:1)";
      });

    try {
      const error = await un
        .request({
          url: "https://example.com",
          adapter: async () => {
            const err = new Error("fail");
            err.stack = "Error: fail\n    at adapter (adapter.ts:2:2)";
            throw err;
          },
        } as any)
        .catch((reason) => reason);

      expect(error.stack).toContain("at caller (file.ts:1:1)");
    } finally {
      spy.mockRestore();
    }
  });
});

describe("getUri", () => {
  it("should build the full url", () => {
    const un = new Un({
      baseUrl: "https://api.example.com/v1",
    } as any);

    expect(un.getUri({ url: "/user", params: { id: 1 } })).toBe(
      "https://api.example.com/v1/user?id=1",
    );
  });

  it("should accept omitting config when defaults.baseUrl is set", () => {
    const un = new Un({ baseUrl: "https://api.example.com" } as any);

    expect(un.getUri()).toBe("https://api.example.com");
  });

  it("should reject a nullish url without baseUrl", () => {
    // 请求也发不出去的配置，getUri 直接报错，不返回只有查询串的地址
    const un = new Un();

    expect(() => un.getUri({ params: { a: 1 } } as any)).toThrowError(
      /Invalid URL/,
    );
  });

  it("should reject a nullish url when built-in requestAdapter is passed directly", () => {
    const un = new Un();

    expect(() => un.getUri({ adapter: requestAdapter } as any)).toThrowError(
      /Invalid URL/,
    );
  });

  it("should reject circular params in getUri and get with ERR_BAD_OPTION_VALUE", async () => {
    const un = new Un({ baseUrl: "https://api.example.com" } as any);
    const params: any = { foo: {} };
    params.foo.self = params.foo;

    let getUriError: any;
    try {
      un.getUri({ url: "/user", params });
    } catch (error) {
      getUriError = error;
    }
    expect(getUriError).toBeInstanceOf(UnError);
    expect(getUriError.code).toBe(UnError.ERR_BAD_OPTION_VALUE);

    const requestError = await un
      .get("/user", { params })
      .catch((reason) => reason);
    expect(requestError).toBeInstanceOf(UnError);
    expect(requestError.code).toBe(UnError.ERR_BAD_OPTION_VALUE);
  });

  it("should accept a nullish url with baseUrl", () => {
    const un = new Un({ baseUrl: "https://api.example.com" } as any);

    expect(un.getUri({} as any)).toBe("https://api.example.com");
  });

  it("should skip the check for a custom adapter", () => {
    const un = new Un();

    expect(() => un.getUri({ adapter: async () => ({}) } as any)).not.toThrow();
  });

  it("should not skip handlers when runWhen calls eject", async () => {
    const un = new Un();
    const order: string[] = [];
    let secondId = -1;
    un.interceptors.request.use(
      (config) => {
        order.push("first");
        return config;
      },
      undefined,
      {
        synchronous: true,
        runWhen: () => {
          un.interceptors.request.eject(secondId);
          return true;
        },
      },
    );
    secondId = un.interceptors.request.use(
      (config) => {
        order.push("second");
        return config;
      },
      undefined,
      { synchronous: true },
    );

    await un.request({
      url: "https://example.com",
      adapter: async (config: any) => ({ config, status: 200, data: "ok" }),
    } as any);

    expect(order).toEqual(["first"]);
  });
});
