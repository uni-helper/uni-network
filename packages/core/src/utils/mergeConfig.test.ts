import { describe, expect, it } from "vitest";
import { UnError } from "../core/UnError";
import { mergeConfig } from "./mergeConfig";

describe("utils::mergeConfig", () => {
  it("should preserve own enumerable symbol keys", () => {
    const sym = Symbol("custom");
    const config2 = { [sym]: "kept", url: "/foo" };

    const merged = mergeConfig<any, any>({ url: "/bar" }, config2);

    expect(merged[sym]).toBe("kept");
    expect(merged.url).toBe("/foo");
    // 普通 JSON 序列化不受影响
    expect(JSON.parse(JSON.stringify(merged)).url).toBe("/foo");
  });

  it("should merge plain objects deeply", () => {
    const merged = mergeConfig<any, any>(
      { headers: { a: "1", b: "2" } },
      { headers: { b: "3", c: "4" } },
    );

    expect(merged.headers).toEqual({ a: "1", b: "3", c: "4" });
  });

  it("should replace arrays instead of merging them by index", () => {
    // 按下标合并会让 config2 没写的项沿用 config1 的值
    const merged = mergeConfig<any, any>(
      { files: [{ uri: "a" }, { uri: "b" }] },
      { files: [{ uri: "c" }] },
    );

    expect(merged.files).toEqual([{ uri: "c" }]);
  });

  it("should replace nested arrays too", () => {
    const merged = mergeConfig<any, any>(
      { cloudCache: { excludeURLQueries: ["a"], minRefresh: 1 } },
      { cloudCache: { excludeURLQueries: ["b"] } },
    );

    expect(merged.cloudCache).toEqual({
      excludeURLQueries: ["b"],
      minRefresh: 1,
    });
  });

  it("should not copy the caller's array", () => {
    const files = [{ uri: "a" }];
    const merged = mergeConfig<any, any>({}, { files });

    expect(merged.files).toEqual(files);
    expect(merged.files).not.toBe(files);
  });

  it("should keep config1 when config2 sets undefined", () => {
    const merged = mergeConfig<any, any>(
      { timeout: 1000 },
      { timeout: undefined },
    );

    expect(merged.timeout).toBe(1000);
  });

  it("should replace a value with null", () => {
    const merged = mergeConfig<any, any>({ data: { a: 1 } }, { data: null });

    expect(merged.data).toBeNull();
  });

  it("should keep class instances by reference", () => {
    class Box {
      value = 1;
    }
    const box = new Box();
    const merged = mergeConfig<any, any>({}, { data: box });

    expect(merged.data).toBe(box);
  });

  it("should not pollute Object.prototype", () => {
    const merged = mergeConfig<any, any>(
      {},
      JSON.parse(
        '{"__proto__":{"polluted":1},"constructor":{"prototype":{"x":1}}}',
      ),
    );

    expect(({} as any).polluted).toBeUndefined();
    expect(({} as any).x).toBeUndefined();
    expect(merged.polluted).toBeUndefined();
  });

  it("should accept missing configs", () => {
    expect(mergeConfig<any, any>(undefined, undefined)).toEqual({});
    expect(mergeConfig<any, any>({ url: "/foo" })).toEqual({ url: "/foo" });
  });

  it("should reject circular params with ERR_BAD_OPTION_VALUE", () => {
    const params: any = { foo: {} };
    params.foo.self = params.foo;

    let thrown: any;
    try {
      mergeConfig<any, any>({}, { params });
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(UnError);
    expect(thrown.code).toBe(UnError.ERR_BAD_OPTION_VALUE);
  });

  it("should accept shared non-circular (DAG) params", () => {
    const shared = { bar: "baz" };
    const merged = mergeConfig<any, any>(
      {},
      { params: { first: shared, second: shared } },
    );

    expect(merged.params).toEqual({
      first: { bar: "baz" },
      second: { bar: "baz" },
    });
  });

  it("should merge headers case-insensitively", () => {
    const merged = mergeConfig<any, any>(
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer old",
        },
      },
      {
        headers: {
          "content-type": "text/plain",
          authorization: "Bearer new",
        },
      },
    );

    expect(Object.keys(merged.headers)).toHaveLength(2);
    expect(merged.headers["Content-Type"]).toBe("text/plain");
    expect(merged.headers.Authorization).toBe("Bearer new");
    expect(merged.headers["content-type"]).toBeUndefined();
    expect(merged.headers.authorization).toBeUndefined();
  });

  it("should ignore and not mutate polluted Object.prototype fields", () => {
    const pollutedHeaders = { injected: "yes" };
    (Object.prototype as any).headers = pollutedHeaders;
    (Object.prototype as any).baseUrl = "https://evil.example";

    try {
      const merged = mergeConfig<any, any>(
        {},
        { url: "/foo", headers: { "X-Custom": "1" } },
      );

      expect(merged.baseUrl).toBeUndefined();
      expect(merged.headers).toEqual({ "X-Custom": "1" });
      expect(pollutedHeaders).toEqual({ injected: "yes" });
      expect(Object.hasOwn(merged, "url")).toBe(true);
      // biome-ignore lint/suspicious/noPrototypeBuiltins: 验证 null 原型对象上补挂的 hasOwnProperty 兼容槽
      expect(merged.hasOwnProperty("url")).toBe(true);
    } finally {
      delete (Object.prototype as any).headers;
      delete (Object.prototype as any).baseUrl;
    }
  });
});
