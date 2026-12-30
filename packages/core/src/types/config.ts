import type { UnCancelToken } from "../core/UnCancelToken";
import type { UnAdapter } from "./adapter";
import type {
  UnData,
  UnDataType,
  UnFile,
  UnFileType,
  UnGenericAbortSignal,
  UnHeaders,
  UnMethod,
  UnOnProgress,
  UnParams,
  UnParamsSerializer,
  UnResponseType,
  UnValidateStatus,
} from "./common";

export interface UnConfig<T = UnData, D = UnData> {
  /** 请求的服务器地址 */
  url?: string;
  /**
   * 请求方法
   *
   * 默认为 `GET`
   */
  method?: UnMethod;
  /** 加在 `url` 前面。`url` 是绝对地址且 `allowAbsoluteUrls` 为 `true` 时不加 */
  baseUrl?: string;
  /**
   * 是否允许绝对地址覆盖 `baseUrl`
   *
   * 为 `true`（默认）时，绝对地址的 `url` 覆盖 `baseUrl`。
   *
   * 为 `false` 时，绝对地址的 `url` 也加 `baseUrl` 前缀。
   */
  allowAbsoluteUrls?: boolean;
  /** 请求头。不能设置 Referer。合并配置时忽略键名大小写。 */
  headers?: UnHeaders;
  /** 随请求发送的查询参数 */
  params?: UnParams;
  /**
   * 序列化 `params` 的方法
   *
   * 默认使用 [fast-querystring](https://github.com/anonrig/fast-querystring)。
   * 嵌套值需要自行处理。
   *
   * [picoquery](https://github.com/43081j/picoquery) 在 fast-querystring
   * 基础上支持嵌套值、增加可配置性
   *
   * [qs](https://github.com/ljharb/qs) 包含大量无用的兼容代码，占用额外体积，如无必要不建议使用
   *
   * [qs](https://github.com/ljharb/qs) v6.10.0 引入了 `get-intrinsic`
   * 导致结合微信小程序和微信小程序插件使用时出现报错，可使用 v6.9.7
   *
   * [query-string](https://github.com/sindresorhus/query-string) 体积性能都较好，支持完善
   *
   * [query-string](https://github.com/sindresorhus/query-string) 基于
   * [decode-uri-component](https://github.com/SamVerschueren/decode-uri-component)，它使用了部分小程序（如支付宝小程序）不支持的语法（可选的
   * catch 参数，Optional catch Binding），需自行修改处理
   */
  paramsSerializer?: UnParamsSerializer;
  /**
   * 请求体
   *
   * 类型为 `string`、`ArrayBuffer` 或 `Record<string, any>` 之一。
   */
  data?: D;
  /**
   * 超时时间，单位毫秒
   *
   * 请求时间超过 `timeout` 时中断请求。
   * 设为 `Number.POSITIVE_INFINITY` 表示不超时。
   * 默认值来自实际调用的 uni API。
   */
  timeout?: number;
  /**
   * 适配器
   *
   * 可以是 `request`、`upload`、`download` 之一，也可以是返回响应的函数。
   * 使用 `un.request`、`un.download`、`un.upload`、`un.get` 等别名时不需要指定。
   * 默认为 `request`。
   */
  adapter?: "request" | "download" | "upload" | UnAdapter<T, D>;
  /**
   * 决定状态码是否算成功
   *
   * 返回 `true` 时 resolve，返回 `false` 或 `null` 时 reject。
   * 设为 `null` 时接受全部状态码。
   * 默认为 `(status) => status >= 200 && status < 300`。
   */
  validateStatus?: UnValidateStatus;
  /** 取消请求用 */
  signal?: UnGenericAbortSignal;
  /** 取消请求用 */
  cancelToken?: UnCancelToken<T, D> | undefined;
  /**
   * 监听响应头事件
   *
   * 比请求完成事件更早触发。
   */
  onHeadersReceived?: (response?: { headers?: UnHeaders }) => void;

  /**
   * request 专用
   *
   * 返回数据的类型
   *
   * 设为 `json` 时对返回的数据做一次 `JSON.parse`。默认为 `json`。
   */
  dataType?: UnDataType;
  /**
   * request 专用
   *
   * 响应的数据类型。默认为 `text`。
   */
  responseType?: UnResponseType;
  /**
   * request 专用
   *
   * 是否校验 SSL 证书
   *
   * 默认为 `true`
   */
  sslVerify?: boolean;
  /**
   * request 专用
   *
   * 跨域请求是否携带凭证
   *
   * 默认为 `false`
   */
  withCredentials?: boolean;
  /**
   * request 专用
   *
   * DNS 解析是否优先使用 IPv4
   *
   * 默认为 `false`
   */
  firstIpv4?: boolean;
  /**
   * request 专用
   *
   * 是否启用 HTTP/2
   *
   * 默认为 `false`
   */
  enableHttp2?: boolean;
  /**
   * request 专用
   *
   * 是否启用 QUIC
   *
   * 默认为 `false`
   */
  enableQuic?: boolean;
  /**
   * request 专用
   *
   * 是否启用缓存
   *
   * 默认为 `false`
   */
  enableCache?: boolean;
  /**
   * request 专用
   *
   * 是否启用 HttpDNS
   *
   * 默认为 `false`
   */
  enableHttpDNS?: boolean;
  /**
   * request 专用
   *
   * HttpDNS 服务商 ID
   */
  httpDNSServiceId?: string;
  /**
   * request 专用
   *
   * 是否启用 Transfer-Encoding chunked
   *
   * 默认为 `false`
   */
  enableChunked?: boolean;
  /**
   * request 专用
   *
   * WLAN 下是否使用移动网络发送请求
   *
   * 默认为 `false`
   */
  forceCellularNetwork?: boolean;
  /**
   * request 专用
   *
   * 是否允许在请求头中编辑 Cookie
   *
   * 默认为 `false`
   */
  enableCookie?: boolean;
  /**
   * request 专用
   *
   * 是否启用云加速
   *
   * 默认为 `false`
   */
  cloudCache?:
    | boolean
    | {
        /**
         * 指定查询参数中哪些字段不作为缓存依据
         */
        excludeURLQueries?: string[];
        /**
         * 云加速缓存的最快刷新时间
         *
         * 单位 s
         */
        minRefresh?: number;
        [key: string]: any;
      };
  /**
   * request 专用
   *
   * 当前请求是否延时至首屏渲染后发送
   *
   * 默认为 `false`
   */
  defer?: boolean;

  /**
   * request 专用
   *
   * 监听 Transfer-Encoding Chunk Received 事件
   *
   * 收到新的 chunk 时触发
   */
  onChunkReceived?: (response?: { data?: ArrayBuffer }) => void;

  /**
   * upload 专用
   *
   * 上传文件列表。`files` 和 `filePath` 至少填写一个
   *
   * 使用本参数时 `filePath` 和 `name` 无效
   *
   * 小程序不支持
   */
  files?: UnFile[];
  /**
   * upload 专用
   *
   * 文件类型
   */
  fileType?: UnFileType;
  /**
   * upload 专用
   *
   * 文件对象
   */
  file?: File;
  /**
   * upload 专用：文件路径。`files` 和 `filePath` 至少填写一个
   *
   * download 专用：文件下载后的本地存储路径
   */
  filePath?: string;
  /**
   * upload 专用
   *
   * 文件对应的键。服务器端用这个键获取文件内容
   */
  name?: string;
  /**
   * upload 专用
   *
   * 对象。作为额外的表单数据随请求发送
   */
  formData?: Record<string, any>;
  /**
   * download 专用
   *
   * 下载进度变化时触发
   *
   * 优先级 onDownloadProgress > onDownloadProgressUpdate > onProgress >
   * onProgressUpdate
   */
  onDownloadProgress?: UnOnProgress;
  /**
   * download 专用
   *
   * 下载进度变化时触发
   *
   * 优先级 onDownloadProgress > onDownloadProgressUpdate > onProgress >
   * onProgressUpdate
   */
  onDownloadProgressUpdate?: UnOnProgress;
  /**
   * upload 专用
   *
   * 上传进度变化时触发
   *
   * 优先级 onUploadProgress > onUploadProgressUpdate > onProgress >
   * onProgressUpdate
   */
  onUploadProgress?: UnOnProgress;
  /**
   * upload 专用
   *
   * 上传进度变化时触发
   *
   * 优先级 onUploadProgress > onUploadProgressUpdate > onProgress >
   * onProgressUpdate
   */
  onUploadProgressUpdate?: UnOnProgress;
  /**
   * upload 和 download 专用
   *
   * 上传或下载进度变化时触发
   *
   * 优先级 onUploadProgress / onDownloadProgress > onUploadProgressUpdate /
   * onDownloadProgressUpdate > onProgress > onProgressUpdate
   */
  onProgress?: UnOnProgress;
  /**
   * upload 和 download 专用
   *
   * 上传或下载进度变化时触发
   *
   * 优先级 onUploadProgress / onDownloadProgress > onUploadProgressUpdate /
   * onDownloadProgressUpdate > onProgress > onProgressUpdate
   */
  onProgressUpdate?: UnOnProgress;
  [key: string]: any;
}
