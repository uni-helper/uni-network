import type { UnConfig, UnData } from "../types";
import { buildAdapterUrl, pickDefined } from "./buildAdapterConfig";

/**
 * 把 UnConfig 转成 uni.request 需要的参数。
 *
 * 值为 null 或 undefined 的字段会被剔除，不传给 uni.request。
 */
export const buildRequestConfig = <T = UnData, D = UnData>(
  config: UnConfig<T, D>,
): Parameters<Uni["request"]>[0] =>
  pickDefined({
    url: buildAdapterUrl(config),
    data: config.data,
    header: config.headers,
    method: config.method?.toUpperCase() ?? "GET",
    timeout: config.timeout,
    dataType: config.dataType,
    responseType: config.responseType,
    sslVerify: config.sslVerify,
    withCredentials: config.withCredentials,
    firstIpv4: config.firstIpv4,
    enableHttp2: config.enableHttp2,
    enableQuic: config.enableQuic,
    enableCache: config.enableCache,
    enableHttpDNS: config.enableHttpDNS,
    httpDNSServiceId: config.httpDNSServiceId,
    enableChunked: config.enableChunked,
    forceCellularNetwork: config.forceCellularNetwork,
    enableCookie: config.enableCookie,
    cloudCache: config.cloudCache,
    defer: config.defer,
  }) as unknown as Parameters<Uni["request"]>[0];
