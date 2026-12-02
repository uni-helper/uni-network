/**
 * 拼接 baseUrl 和相对地址，尾部和头部的多余斜杠都只保留一个。
 * baseUrl 为空时直接返回 relativeUrl。
 *
 * baseUrl 只有斜杠时（如 "/"），结果指向当前域名的根路径。此时相对地址开头的
 * 斜杠、反斜杠、制表符和换行也要去掉：URL 解析器会忽略制表符和换行，并把
 * 反斜杠当成斜杠，留下它们会拼出 "//example.com" 这种指向其它域名的地址。
 */
export const combineUrls = (baseUrl: string, relativeUrl: string) => {
  if (!relativeUrl) {
    return baseUrl;
  }
  let end = baseUrl.length;
  while (end > 0 && baseUrl.charCodeAt(end - 1) === 47) {
    end--;
  }
  if (end === 0) {
    return `/${relativeUrl.replace(/^[/\\\t\n\r]+/, "")}`;
  }
  return `${baseUrl.slice(0, end)}/${relativeUrl.replace(/^\/+/, "")}`;
};
