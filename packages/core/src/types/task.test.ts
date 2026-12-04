import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  UnData,
  UnHeaders,
  UnOnProgress,
  UnResponse,
  UnTask,
} from "./index";

/** 锁定 UnTask 的公开契约：方法全部可选，不依赖 `UniApp` 命名空间 */
describe("types::UnTask", () => {
  it("should accept a task that only exposes abort", () => {
    // uni-app-x 的 UploadTask / DownloadTask 只有 abort 和 onProgressUpdate
    const task: UnTask = { abort: () => {} };

    expectTypeOf(task.abort).toEqualTypeOf<(() => void) | undefined>();
    expect(task.abort).toBeInstanceOf(Function);
  });

  it("should keep every task method optional", () => {
    expectTypeOf<UnTask["onHeadersReceived"]>().toEqualTypeOf<
      | ((callback: (response?: { headers?: UnHeaders }) => void) => unknown)
      | undefined
    >();
    expectTypeOf<UnTask["onProgressUpdate"]>().toEqualTypeOf<
      ((callback: UnOnProgress) => unknown) | undefined
    >();
    expectTypeOf<UnTask["offChunkReceived"]>().toEqualTypeOf<
      | ((callback: (response?: { data?: ArrayBuffer }) => void) => unknown)
      | undefined
    >();
  });
});

describe("types::UnResponse", () => {
  it("should expose the task as UnTask", () => {
    expectTypeOf<NonNullable<UnResponse["task"]>>().toEqualTypeOf<UnTask>();
  });

  it("should keep the generic data type", () => {
    expectTypeOf<UnResponse<{ id: number }>["data"]>().toEqualTypeOf<
      { id: number } | undefined
    >();
    expectTypeOf<UnResponse["data"]>().toEqualTypeOf<UnData | undefined>();
  });
});
