import { describe, expect, it } from "vitest";
import { combineUrls } from "./combineUrls";

describe("utils::combineUrls", () => {
  it("should combine URLs", () => {
    expect(combineUrls("https://api.github.com", "/users")).toBe(
      "https://api.github.com/users",
    );
  });

  it("should remove duplicate slashes", () => {
    expect(combineUrls("https://api.github.com/", "/users")).toBe(
      "https://api.github.com/users",
    );
  });

  it("should insert missing slash", () => {
    expect(combineUrls("https://api.github.com", "users")).toBe(
      "https://api.github.com/users",
    );
  });

  it("should not insert slash when relative url missing/empty", () => {
    expect(combineUrls("https://api.github.com/users", "")).toBe(
      "https://api.github.com/users",
    );
  });

  it("should allow a single slash for relative url", () => {
    expect(combineUrls("https://api.github.com/users", "/")).toBe(
      "https://api.github.com/users/",
    );
  });

  // https://github.com/axios/axios/pull/11038
  it("should strip all trailing slashes from base url", () => {
    expect(combineUrls("https://api.github.com//", "/users")).toBe(
      "https://api.github.com/users",
    );
    expect(combineUrls("https://api.github.com///", "users")).toBe(
      "https://api.github.com/users",
    );
  });
});

describe("utils::combineUrls slash-only base", () => {
  const origin = "https://origin.example/app/page";
  const hostOf = (url: string) => new URL(url, origin).host;

  it("should keep the result on the current origin", () => {
    const bases = ["/", "//", "///"];
    const relatives = [
      "users",
      "/users",
      "//other.example/users",
      "\\\\other.example/users",
      "/\\other.example/users",
      "\\/other.example/users",
      "\t/other.example/users",
      "/\t/other.example/users",
      "\n//other.example/users",
      "\r\n/other.example/users",
    ];

    for (const base of bases) {
      for (const relative of relatives) {
        const combined = combineUrls(base, relative);
        expect(hostOf(combined)).toBe("origin.example");
        expect(combined.charAt(0)).toBe("/");
        expect(combined.charAt(1)).not.toBe("/");
      }
    }
  });

  it("should combine a slash-only base with a root path", () => {
    expect(combineUrls("/", "users")).toBe("/users");
    expect(combineUrls("/", "/users")).toBe("/users");
    expect(combineUrls("//", "//users")).toBe("/users");
    expect(combineUrls("/", "\\\\other.example/users")).toBe(
      "/other.example/users",
    );
    expect(combineUrls("/", "\t/other.example/users")).toBe(
      "/other.example/users",
    );
  });

  it("should leave relative urls untouched for a base with a path", () => {
    expect(combineUrls("/api", "\\users")).toBe("/api/\\users");
    expect(combineUrls("https://api.github.com/", "\t/users")).toBe(
      "https://api.github.com/\t/users",
    );
  });
});
