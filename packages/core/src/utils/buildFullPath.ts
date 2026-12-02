import { UnError } from "../core/UnError";
import type { UnConfig, UnData } from "../types";
import { combineUrls } from "./combineUrls";
import { isAbsoluteUrl } from "./isAbsoluteUrl";

// 协议后缺少 //，例如 "http:foo"，视为非法 URL
const malformedHttpProtocol = /^https?:(?!\/\/)/i;
// 制表符和换行会让协议检查失效，检查前先去除
const httpProtocolControlCharacters = /[\t\n\r]/g;

/** 去除开头的控制字符和空格（ASCII <= 0x20） */
function stripLeadingC0ControlOrSpace(url: string) {
  let i = 0;
  while (i < url.length && url.charCodeAt(i) <= 0x20) {
    i++;
  }
  return url.slice(i);
}

/** 返回用于协议检查的规整 URL */
function normalizeURLForProtocolCheck(url: string) {
  return stripLeadingC0ControlOrSpace(url).replace(
    httpProtocolControlCharacters,
    "",
  );
}

/** 检查 URL 是否缺少 "//"，缺少时抛 ERR_INVALID_URL */
function assertValidHttpProtocolURL<T = UnData, D = UnData>(
  url: string,
  config: UnConfig<T, D>,
) {
  if (
    typeof url === "string" &&
    malformedHttpProtocol.test(normalizeURLForProtocolCheck(url))
  ) {
    throw new UnError(
      'Invalid URL: missing "//" after protocol',
      UnError.ERR_INVALID_URL,
      config,
    );
  }
}

/**
 * 拼出完整请求地址：baseUrl + requestedUrl。
 *
 * requestedUrl 是绝对地址时，只有 allowAbsoluteUrls 为 true 才直接使用。
 * 否则仍加 baseUrl 前缀。
 */
export const buildFullPath = <T = UnData, D = UnData>(
  baseUrl: string,
  requestedUrl: string,
  allowAbsoluteUrls: boolean,
  config: UnConfig<T, D>,
) => {
  assertValidHttpProtocolURL(requestedUrl, config);
  const isRelativeUrl = !isAbsoluteUrl(requestedUrl);
  if (baseUrl && (isRelativeUrl || !allowAbsoluteUrls)) {
    assertValidHttpProtocolURL(baseUrl, config);
    return combineUrls(baseUrl, requestedUrl);
  }
  return requestedUrl;
};
