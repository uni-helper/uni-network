/**
 * 判断 url 是否为绝对地址（以 "协议://" 开头，例如 https://example.com）。
 *
 * 协议名的规则来自 RFC 3986：以字母开头，后面可跟字母、数字、加号、点或连字符。
 */
export const isAbsoluteUrl = (url: string) => {
  if (typeof url !== "string") {
    return false;
  }

  return /^([a-z][\d+.a-z-]*:)\/\//i.test(url);
};
