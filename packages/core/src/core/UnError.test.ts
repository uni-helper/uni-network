import { describe, expect, it } from "vitest";
import { CAUSED_BY_SEPARATOR, getCauseStackIndex } from "./causeStack";
import { UnError } from "./UnError";

describe("core::UnError", () => {
  it("should create an Error with message, config, code, task, response, stack and isUnError", () => {
    const task = { path: "/foo" };
    const response = { status: 200, data: { foo: "bar" } };
    const error = new UnError(
      "Boom!",
      "ESOMETHING",
      { foo: "bar" },
      task,
      response,
    );
    expect(error instanceof Error).toBe(true);
    expect(error.message).toBe("Boom!");
    expect(error.config).toEqual({ foo: "bar" });
    expect(error.code).toBe("ESOMETHING");
    expect(error.task).toBe(task);
    expect(error.response).toBe(response);
    expect(error.isUnError).toBe(true);
    expect(error.stack).toBeDefined();
  });
  it("should create an Error that can be serialized to JSON", () => {
    // Attempting to serialize task and response results in
    //    TypeError: Converting circular structure to JSON
    const task = { path: "/foo" };
    const response = { status: 200, data: { foo: "bar" } };
    const error = new UnError(
      "Boom!",
      "ESOMETHING",
      { foo: "bar" },
      task,
      response,
    );
    const json = error.toJSON();
    expect(json.message).toBe("Boom!");
    expect(json.config).toEqual({ foo: "bar" });
    expect(json.code).toBe("ESOMETHING");
    expect(json.status).toBe(200);
    expect(json.task).toBe(undefined);
    expect(json.response).toBe(undefined);
  });

  describe("core::createError.from", () => {
    it("should add config, config, task and response to error", () => {
      const error = new Error("Boom!");
      const task = { path: "/foo" };
      const response = { status: 200, data: { foo: "bar" } };

      const urError = UnError.from(
        error,
        "ESOMETHING",
        { foo: "bar" },
        task,
        response,
      );
      expect(urError.config).toEqual({ foo: "bar" });
      expect(urError.code).toBe("ESOMETHING");
      expect(urError.task).toBe(task);
      expect(urError.response).toBe(response);
      expect(urError.isUnError).toBe(true);
    });

    it("should return error", () => {
      const error = new Error("Boom!");
      expect(
        UnError.from(error, "ESOMETHING", { foo: "bar" }) instanceof UnError,
      ).toBeTruthy();
    });

    it("should preserve status property from original error when response is not provided", () => {
      const error = new Error("Network Error");
      // @ts-expect-error no types
      error.status = 404;

      const unError = UnError.from(error, "ERR_NETWORK", { foo: "bar" });
      expect(unError.status).toBe(404);
    });

    it("should use response.status over error.status when response is provided", () => {
      const error = new Error("Error");
      // @ts-expect-error no types
      error.status = 500;
      const response = { status: 404 };

      const unError = UnError.from(
        error,
        "ERR_BAD_REQUEST",
        {},
        undefined,
        response,
      );
      expect(unError.status).toBe(404);
    });
  });

  it("should be a native error as checked by the NodeJS `isNativeError` function", () => {
    if (typeof process !== "undefined" && process.release.name === "node") {
      const { isNativeError } = require("node:util/types");
      expect(isNativeError(new UnError("My UnError"))).toBeTruthy();
    }
  });

  it("should create an error using one of the static class properties as an error code", () => {
    const myError = new UnError("My UnError", UnError.ECONNABORTED);
    expect(myError.code).toEqual(UnError.ECONNABORTED);
  });

  it("should have status property when response was passed to the constructor", () => {
    const err = new UnError("test", "foo", {}, {}, { status: 400 });
    expect(err.status).toBe(400);
  });
});

it("should keep cause non-enumerable to avoid circular JSON failures", () => {
  const inner = new Error("inner");
  const error = UnError.from(inner);
  expect(error.cause).toBe(inner);
  expect(JSON.parse(JSON.stringify(error)).message).toBe("inner");
  expect(Object.keys(error)).not.toContain("cause");
});

it("should append the wrapped error stack under a Caused by marker", () => {
  const inner = new Error("inner");
  const causeSection = CAUSED_BY_SEPARATOR + inner.stack;

  const error = UnError.from(inner);
  const stack = error.stack as string;

  expect(stack.endsWith(causeSection)).toBe(true);
  expect(getCauseStackIndex(error, stack)).toBe(
    stack.length - causeSection.length,
  );
});

it("should not treat a stack without the appended section as a cause section", () => {
  const error = UnError.from(new Error("inner"));

  // 用户改写过的 stack 里可能出现相同字样，只认自己拼进去的那一段
  const rewritten = `UnError: inner${CAUSED_BY_SEPARATOR}something else`;
  expect(getCauseStackIndex(error, rewritten)).toBe(-1);
});

it("should serialize circular config, Set, and DAG references safely in toJSON", () => {
  const shared = { ok: true };
  const data: any = { a: shared, b: shared, tags: new Set(["x", "y"]) };
  data.self = data;
  const error = new UnError("boom", UnError.ERR_NETWORK, {
    url: "/foo",
    data,
  });

  const parsed = JSON.parse(JSON.stringify(error));
  expect(parsed.config.url).toBe("/foo");
  expect(parsed.config.data.a).toEqual({ ok: true });
  expect(parsed.config.data.b).toEqual({ ok: true });
  expect(parsed.config.data.tags).toEqual(["x", "y"]);
  expect(parsed.config.data.self).toBeUndefined();
});

it("should synthesize message from AggregateError errors in UnError.from", () => {
  const agg = new AggregateError([new Error("e1"), new Error("e2")], "");
  const error = UnError.from(agg);

  expect(error.message).toBe("e1; e2");
});

it("should not fail constructing UnError when Object.prototype.get is polluted", () => {
  (Object.prototype as any).get = () => "bad";
  let error: UnError;
  try {
    error = UnError.from(new Error("inner"));
  } finally {
    delete (Object.prototype as any).get;
  }
  expect(error.message).toBe("inner");
  expect(error.cause).toBeInstanceOf(Error);
});
