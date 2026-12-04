import { appendFileSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "tsdown";

export default defineConfig({
  dts: true,
  entry: ["./src/index.ts", "./src/composables.ts"],
  format: ["esm", "cjs"],
  target: "es2017",
  hooks: {
    "build:done": async (ctx) => {
      const file = resolve(ctx.options.outDir, "index.cjs");
      const line =
        "\nmodule.exports = Object.assign(exports.default || {}, exports);";
      // watch 模式下每次重建都会触发这里，重复构建不能重复追加
      if (!readFileSync(file, "utf8").includes(line)) {
        appendFileSync(file, line);
      }
    },
  },
});
