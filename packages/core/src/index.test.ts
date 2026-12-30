import { describe, expect, expectTypeOf, it } from "vitest";
import { version } from "../package.json";
import { create, un } from ".";
import {
  HttpStatusCode,
  isUnCancel,
  isUnError,
  Un,
  UnCanceledError,
  UnCancelToken,
  UnError,
  UnInterceptorManager,
} from "./core";
import { defaults } from "./defaults";
import { mergeConfig } from "./utils";

describe("index", () => {
  it("un should be defined", () => {
    expect(un).toBeDefined();
  });
  it("un should be a function", () => {
    expect(un).toSatisfy((fn) => typeof fn === "function");
  });
  it("un should have specific properties", () => {
    expect(un).toHaveProperty("defaults");
    expect(un).toHaveProperty("interceptors");
    expect(un).toHaveProperty("request");
    expect(un).toHaveProperty("download");
    expect(un).toHaveProperty("upload");
    expect(un).toHaveProperty("get");
    expect(un).toHaveProperty("delete");
    expect(un).toHaveProperty("head");
    expect(un).toHaveProperty("options");
    expect(un).toHaveProperty("trace");
    expect(un).toHaveProperty("connect");
    expect(un).toHaveProperty("post");
    expect(un).toHaveProperty("put");
    expect(un).toHaveProperty("patch");
    expect(un).toHaveProperty("getUri");
    expect(un).toHaveProperty("create");
    expect(un).toHaveProperty("Un");
    expect(un).toHaveProperty("CanceledError");
    expect(un).toHaveProperty("CancelToken");
    expect(un).toHaveProperty("isCancel");
    expect(un).toHaveProperty("VERSION");
    expect(un).toHaveProperty("UnError");
    expect(un).toHaveProperty("isUnError");
    expect(un).toHaveProperty("all");
    expect(un).toHaveProperty("mergeConfig");
    expect(un).toHaveProperty("HttpStatusCode");
  });
  it("un properties expectation", () => {
    expect(un.defaults).toBe(defaults);
    expect(un.interceptors.request).toBeInstanceOf(UnInterceptorManager);
    expect(un.interceptors.response).toBeInstanceOf(UnInterceptorManager);
    expect(un.request).toBeInstanceOf(Function);
    expect(un.download).toBeInstanceOf(Function);
    expect(un.upload).toBeInstanceOf(Function);
    expect(un.get).toBeInstanceOf(Function);
    expect(un.delete).toBeInstanceOf(Function);
    expect(un.head).toBeInstanceOf(Function);
    expect(un.options).toBeInstanceOf(Function);
    expect(un.trace).toBeInstanceOf(Function);
    expect(un.connect).toBeInstanceOf(Function);
    expect(un.post).toBeInstanceOf(Function);
    expect(un.put).toBeInstanceOf(Function);
    expect(un.patch).toBeInstanceOf(Function);
    expect(un.getUri).toBeInstanceOf(Function);
    expect(un.create).toBeInstanceOf(Function);
    expect(un.Un).toBe(Un);
    expect(un.CanceledError).toBe(UnCanceledError);
    expect(un.CancelToken).toBe(UnCancelToken);
    expect(un.isCancel).toBe(isUnCancel);
    expect(un.VERSION).toBe(version);
    expect(un.UnError).toBe(UnError);
    expect(un.isUnError).toBe(isUnError);
    expect(un.mergeConfig).toBe(mergeConfig);
    expect(un.HttpStatusCode).toBe(HttpStatusCode);
  });
  it("should expose create as a named export", () => {
    expect(create).toBeInstanceOf(Function);
    expect(create).toBe(un.create);
  });
  it("should expose Cloudflare 521-526 entries in HttpStatusCode", () => {
    expect(HttpStatusCode.WebServerIsDown).toBe(521);
    expect(HttpStatusCode[521]).toBe("WebServerIsDown");
    expect(HttpStatusCode.ConnectionTimedOut).toBe(522);
    expect(HttpStatusCode[522]).toBe("ConnectionTimedOut");
    expect(HttpStatusCode.OriginIsUnreachable).toBe(523);
    expect(HttpStatusCode[523]).toBe("OriginIsUnreachable");
    expect(HttpStatusCode.TimeoutOccurred).toBe(524);
    expect(HttpStatusCode[524]).toBe("TimeoutOccurred");
    expect(HttpStatusCode.SslHandshakeFailed).toBe(525);
    expect(HttpStatusCode[525]).toBe("SslHandshakeFailed");
    expect(HttpStatusCode.InvalidSslCertificate).toBe(526);
    expect(HttpStatusCode[526]).toBe("InvalidSslCertificate");
  });
  it("should type un.all generically and allow validateStatus: null", () => {
    const _all = () => un.all([un.get<{ id: number }>("/a")]);
    expectTypeOf(_all).returns.resolves.toMatchTypeOf<
      Array<{ data?: { id: number } }>
    >();
    const _nullValidate = () => un.get("/a", { validateStatus: null });
    expectTypeOf(_nullValidate).toBeFunction();
  });
});
