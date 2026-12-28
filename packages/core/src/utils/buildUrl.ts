import { stringify } from "fast-querystring";
import type { UnParams, UnParamsSerializer } from "../types";
import { assertParamsAcyclic } from "./assertParamsAcyclic";

/**
 * 把 params 序列化后拼到 url 上。
 *
 * 序列化顺序：自定义 paramsSerializer、URLSearchParams 的 toString、
 * fast-querystring。url 的 hash 部分被丢弃。url 已有查询串时用 `&` 追加。
 * 序列化前先检查循环引用，循环嵌套会让序列化器丢掉参数。
 */
export const buildUrl = (
  url: string,
  params?: UnParams,
  paramsSerializer?: UnParamsSerializer,
) => {
  if (!params) {
    return url;
  }

  assertParamsAcyclic(params);

  let newUrl = url;
  // hash 不发给服务器，先截掉
  const hashIndex = url.indexOf("#");
  if (hashIndex !== -1) {
    newUrl = newUrl.slice(0, hashIndex);
  }

  const serializerParams = paramsSerializer
    ? paramsSerializer(params)
    : Object.prototype.toString.call(params).includes("URLSearchParams")
      ? params.toString()
      : stringify(params as Record<string, any>);

  if (serializerParams) {
    newUrl += (newUrl.includes("?") ? "&" : "?") + serializerParams;
  }

  return newUrl;
};
