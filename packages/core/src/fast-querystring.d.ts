// fast-querystring 只给整包提供类型，深层导出没有声明。
// 这里只声明用到的 stringify，避免为部分类型引入整包依赖。
declare module "fast-querystring/lib/stringify" {
  const stringify: (value: Record<string, any>) => string;
  export default stringify;
}
