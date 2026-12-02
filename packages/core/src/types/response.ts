import type { UnData, UnHeaders, UnProfile } from "./common";
import type { UnConfig } from "./config";
import type { UnTask } from "./task";

export interface UnResponse<T = UnData, D = UnData> {
  /** 平台返回的消息。成功时通常是 request:ok、uploadFile:ok 这类消息 */
  errMsg?: string;
  /** 错误码 */
  errno?: number;
  /** 请求过程中的调试信息 */
  profile?: UnProfile;

  /** 请求配置 */
  config?: UnConfig<T, D>;
  /** 对应的 task */
  task?: UnTask;

  /** 服务器返回的 HTTP 状态码 */
  status?: number;
  /** 由状态码查到的 HTTP 状态文本。uni.request 不返回该字段 */
  statusText?: string;
  /** 服务器返回的响应头 */
  headers?: UnHeaders;
  /**
   * 服务器响应数据
   *
   * download 适配器在这里放入 `{ tempFilePath, filePath }`
   */
  data?: T;

  /**
   * 适配器耗时，单位毫秒
   *
   * 只统计适配器执行期间，不含拦截器和后处理。请求失败但有响应时，
   * 从 `error.response.duration` 读取
   */
  duration?: number;

  /**
   * Request 特有
   *
   * 服务器返回的 cookies
   */
  cookies?: string[];
  /**
   * Download 特有
   *
   * 临时本地文件路径
   *
   * 没有传入 filePath 时返回。下载的文件存到临时文件
   */
  tempFilePath?: string;
  /**
   * Download 特有
   *
   * 本地文件路径
   *
   * 传入 filePath 时返回，值和传入的 filePath 相同
   */
  filePath?: string;
}
