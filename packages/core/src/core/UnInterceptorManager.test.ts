import { describe, expect, it } from "vitest";
import { UnInterceptorManager } from "./UnInterceptorManager";

describe("core::UnInterceptorManager", () => {
  it("should trim trailing ejected handlers without changing earlier ids", () => {
    const manager = new UnInterceptorManager<string>();
    const first = manager.use((value) => value);
    const second = manager.use((value) => value);
    const third = manager.use((value) => value);

    manager.eject(third);
    manager.eject(second);
    // 尾部空洞被裁剪,数组不再无限增长
    expect((manager as any).handlers).toHaveLength(1);

    // 裁剪后 eject 首个也清空数组
    manager.eject(first);
    expect((manager as any).handlers).toHaveLength(0);
  });

  it("should keep middle holes and not shift ids", () => {
    const manager = new UnInterceptorManager<string>();
    const first = manager.use((value) => value);
    manager.use((value) => value);
    manager.eject(first);

    // 中间空洞保留,后续 id 顺序不变
    expect((manager as any).handlers).toHaveLength(2);
    expect((manager as any).handlers[0]).toBeNull();
  });

  it("should not reuse an id after trailing handlers are trimmed", () => {
    // https://github.com/axios/axios/pull/11139
    const manager = new UnInterceptorManager<string>();
    const first = manager.use((value) => value);
    manager.eject(first);

    const second = manager.use((value) => value);
    expect(second).not.toBe(first);

    // 拿旧 id 再 eject 一次,不能误删新拦截器
    manager.eject(first);
    let called = 0;
    manager.each(() => {
      called += 1;
    });
    expect(called).toBe(1);
  });

  it("should eject by a numeric string id from untyped callers", () => {
    const manager = new UnInterceptorManager<string>();
    const id = manager.use((value) => value);

    manager.eject(String(id) as any);

    expect((manager as any).handlers).toHaveLength(0);
  });
});

describe("core::UnInterceptorManager options", () => {
  it("should ignore options inherited only from Object.prototype", () => {
    // 原型被污染时不能改变拦截器行为
    (Object.prototype as any).synchronous = true;
    (Object.prototype as any).runWhen = () => false;

    try {
      const manager = new UnInterceptorManager<string>();
      manager.use((value) => value);

      const handler = (manager as any).handlers[0];
      expect(handler.synchronous).toBe(false);
      expect(handler.runWhen).toBeUndefined();
    } finally {
      delete (Object.prototype as any).synchronous;
      delete (Object.prototype as any).runWhen;
    }
  });

  it("should read options from a template object", () => {
    const runWhen = () => true;
    const manager = new UnInterceptorManager<string>();
    manager.use((value) => value, undefined, Object.create({ runWhen }));

    expect((manager as any).handlers[0].runWhen).toBe(runWhen);
  });

  it("should read own options", () => {
    const manager = new UnInterceptorManager<string>();
    manager.use((value) => value, undefined, { synchronous: true });

    expect((manager as any).handlers[0].synchronous).toBe(true);
  });

  it("should work without Object.hasOwn on ES2017 runtimes", () => {
    const originalHasOwn = Object.hasOwn;
    Object.defineProperty(Object, "hasOwn", {
      value: undefined,
      configurable: true,
      writable: true,
    });
    (Object.prototype as any).synchronous = true;
    try {
      const manager = new UnInterceptorManager<string>();
      const runWhen = () => true;
      manager.use((value) => value, undefined, { runWhen });

      const handler = (manager as any).handlers[0];
      expect(handler.synchronous).toBe(false);
      expect(handler.runWhen).toBe(runWhen);
    } finally {
      delete (Object.prototype as any).synchronous;
      Object.defineProperty(Object, "hasOwn", {
        value: originalHasOwn,
        configurable: true,
        writable: true,
      });
    }
  });

  it("should defer trimming when eject is called inside each", () => {
    const manager = new UnInterceptorManager<string>();
    const first = manager.use((value) => value);
    const second = manager.use((value) => value);
    const third = manager.use((value) => value);
    const seen: unknown[] = [];

    manager.each((handler) => {
      seen.push(handler);
      if (seen.length === 1) {
        manager.eject(third);
        manager.eject(second);
        // 遍历期间不裁剪，避免修改正在迭代的数组长度
        expect((manager as any).handlers).toHaveLength(3);
      }
    });

    expect(seen).toHaveLength(1);
    expect((manager as any).handlers).toHaveLength(1);
    manager.eject(first);
    expect((manager as any).handlers).toHaveLength(0);
  });

  it("should accept null fulfilled and rejected handlers", () => {
    const manager = new UnInterceptorManager<string>();
    const rejected = (error: unknown) => error;
    const id = manager.use(null, rejected);

    const handler = (manager as any).handlers[0];
    expect(handler.id).toBe(id);
    expect(handler.fulfilled).toBeNull();
    expect(handler.rejected).toBe(rejected);
  });
});
