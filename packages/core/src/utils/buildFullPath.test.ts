import { describe, expect, it } from "vitest";
import { UnError } from "../core/UnError";
import { buildFullPath } from "./buildFullPath";

describe("utils::buildFullPath", () => {
  it("should combine URLs when the requestedURL is relative", () => {
    expect(buildFullPath("https://api.github.com", "/users", true, {})).toBe(
      "https://api.github.com/users",
    );
  });

  it("should not combine the URLs when the requestedURL is absolute", () => {
    expect(
      buildFullPath(
        "https://api.github.com",
        "https://api.example.com/users",
        true,
        {},
      ),
    ).toBe("https://api.example.com/users");
  });

  it("should combine the URLs when the requestedURL is absolute and allowAbsoluteUrls is false", () => {
    expect(
      buildFullPath(
        "https://api.github.com",
        "https://api.example.com/users",
        false,
        {},
      ),
    ).toBe("https://api.github.com/https://api.example.com/users");
  });

  it("should not combine the URLs when the requestedURL is absolute, allowAbsoluteUrls is false, and the baseURL is not configured", () => {
    expect(buildFullPath("", "https://api.example.com/users", false, {})).toBe(
      "https://api.example.com/users",
    );
  });

  it("should not combine URLs when the baseURL is not configured", () => {
    expect(buildFullPath("", "/users", true, {})).toBe("/users");
  });

  it("should combine URLs when the baseURL and requestedURL are relative", () => {
    expect(buildFullPath("/api", "/users", true, {})).toBe("/api/users");
  });

  it("should reject a protocol without // and redact sensitive URL parts", () => {
    expect(() => buildFullPath("", "http:foo", true, {})).toThrowError(UnError);
    try {
      buildFullPath(
        "https://api.github.com",
        "https:user:pass@foo/bar?token=secret&flag#access_token=abc",
        true,
        {},
      );
    } catch (error) {
      const unError = error as UnError;
      expect(unError.code).toBe(UnError.ERR_INVALID_URL);
      expect(unError.message).toContain("[REDACTED ****]");
      expect(unError.message).not.toContain("pass");
      expect(unError.message).not.toContain("secret");
      expect(unError.message).not.toContain("abc");
      expect(unError.message).toContain("token=");
      expect(unError.message).toContain("access_token=");
    }
  });

  it("should reject when control characters hide the missing //", () => {
    expect(() => buildFullPath("", "http\t:foo", true, {})).toThrowError(
      UnError,
    );
    // 开头空白和换行去掉后只剩一个斜杠，仍然非法
    expect(() =>
      buildFullPath("", "  http:\n/example.com", true, {}),
    ).toThrowError(UnError);
    expect(() => buildFullPath("", "http\r\n:foo", true, {})).toThrowError(
      UnError,
    );
  });

  it("should reject a malformed baseUrl when it is used", () => {
    expect(() => buildFullPath("http:foo", "/users", true, {})).toThrowError(
      UnError,
    );
  });

  it("should not check a baseUrl that is not used", () => {
    expect(
      buildFullPath("http:foo", "https://api.github.com/users", true, {}),
    ).toBe("https://api.github.com/users");
  });
});
