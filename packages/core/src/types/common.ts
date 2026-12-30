type StringLiteralsOrString<Literals extends string> = Literals | (string & {});

export type UnData = string | Record<string, any> | ArrayBuffer;

export type UnMethod =
  | "get"
  | "GET"
  | "delete"
  | "DELETE"
  | "head"
  | "HEAD"
  | "options"
  | "OPTIONS"
  | "post"
  | "POST"
  | "put"
  | "PUT"
  | "patch"
  | "PATCH"
  | "trace"
  | "TRACE"
  | "connect"
  | "CONNECT";

export type UnHeaders = Record<string, any>;

export type UnParams = Record<string, any>;

export type UnParamsSerializer = (params?: UnParams) => string;

export type UnValidateStatus = ((status: number) => boolean | null) | null;

export interface UnGenericAbortSignal {
  readonly aborted: boolean;
  onabort?: ((...args: any) => any) | null;
  addEventListener?: (...args: any) => any;
  removeEventListener?: (...args: any) => any;
}

export type UnDataType = StringLiteralsOrString<"json">;

export type UnResponseType = "text" | "arraybuffer";

export interface UnFile {
  name?: string;
  file?: File;
  uri?: string;
}

export type UnOnProgress = (response?: {
  /** 上传或下载的百分比 */
  progress?: number;
  /** 已上传的字节数 */
  totalBytesSent?: number;
  /** 需要上传的总字节数 */
  totalBytesExpectedToSend?: number;
  /** 已下载的字节数 */
  totalBytesWritten?: number;
  /** 需要下载的总字节数 */
  totalBytesExpectedToWrite?: number;
}) => void;

export type UnFileType = "image" | "video" | "audio";

export interface UnProfile {
  /**
   * 首次 HTTP 重定向开始的时间
   *
   * 只有同域名的重定向才计数，否则为 0
   */
  redirectStart?: number;
  /**
   * 最后一次 HTTP 重定向完成的时间
   *
   * 只有同域名的重定向才计数，否则为 0
   */
  redirectEnd?: number;
  /** 准备抓取资源的开始时间，在检查本地缓存之前 */
  fetchStart?: number;
  /**
   * DNS 查询开始的时间
   *
   * 使用本地缓存或持久连接时，等于 fetchStart
   */
  domainLookupStart?: number;
  /**
   * DNS 查询完成的时间
   *
   * 使用本地缓存或持久连接时，等于 fetchStart
   */
  domainLookupEnd?: number;
  /**
   * 开始建立连接的时间
   *
   * 持久连接时等于 fetchStart。传输层出错后重建连接时，这里是新连接的开始时间
   */
  connectStart?: number;
  /**
   * 完成建立连接（握手）的时间
   *
   * 持久连接时等于 fetchStart。传输层出错后重建连接时，这里是新连接的完成时间。
   * 握手完成包括安全连接建立完成和 SOCKS 授权通过。
   */
  connectEnd?: number;
  /**
   * SSL 连接开始的时间
   *
   * 非安全连接为 0
   */
  SSLconnectionStart?: number;
  /**
   * SSL 连接完成的时间
   *
   * 非安全连接为 0
   */
  SSLconnectionEnd?: number;
  /**
   * 开始读取请求文档的时间，包括读取本地缓存
   *
   * 连接出错后重连时，这里是新连接的开始时间
   */
  requestStart?: number;
  /** 读取请求文档结束的时间 */
  requestEnd?: number;
  /** 开始接收响应的时间（第一个字节），包括读取本地缓存 */
  responseStart?: number;
  /** 接收完响应的时间（最后一个字节），包括读取本地缓存 */
  responseEnd?: number;
  /** 本次请求的实时 RTT */
  rtt?: number;
  /** 评估的网络类型 */
  estimate_nettype?: string | number;
  /** 协议层评估的 RTT，仅供参考 */
  httpRttEstimate?: number;
  /** 传输层评估的 RTT，仅供参考 */
  transportRttEstimate?: number;
  /** 评估的下载速度，单位 kbps */
  downstreamThroughputKbpsEstimate?: number;
  /** 实际下载速度，单位 kbps */
  throughputKbps?: number;
  /** 请求的 IP */
  peerIP?: string;
  /** 请求的端口 */
  port?: number;
  /** 是否复用连接 */
  socketReused?: boolean;
  /** 发送的字节数 */
  sendBytesCount?: number;
  /** 接收的字节数 */
  receivedBytedCount?: number;
  /** 协议类型 */
  protocol?: StringLiteralsOrString<"http1.1" | "h2" | "quic" | "unknown">;
}
