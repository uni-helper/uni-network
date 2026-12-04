import type { UnHeaders, UnOnProgress } from "./common";

/**
 * 请求、上传、下载任务。
 *
 * 各平台暴露的方法不同，统一声明为可选，调用前先判断是否存在。
 * 不引用 `UniApp` 命名空间，类型不依赖任何 uni 类型包。
 */
export interface UnTask {
  abort?(): void;
  onHeadersReceived?(
    callback: (response?: { headers?: UnHeaders }) => void,
  ): unknown;
  offHeadersReceived?(
    callback: (response?: { headers?: UnHeaders }) => void,
  ): unknown;
  onChunkReceived?(
    callback: (response?: { data?: ArrayBuffer }) => void,
  ): unknown;
  offChunkReceived?(
    callback: (response?: { data?: ArrayBuffer }) => void,
  ): unknown;
  onProgressUpdate?(callback: UnOnProgress): unknown;
  offProgressUpdate?(callback: UnOnProgress): unknown;
  [key: string]: unknown;
}
