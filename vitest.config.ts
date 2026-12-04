import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // @vueuse/core 会带入自己的 vue，测试里必须共用一个实例
    dedupe: ["vue"],
  },
  test: {
    clearMocks: true,
    server: {
      // 内联后走上面的 dedupe，否则 Node 会加载 @vueuse 自带的 vue
      deps: { inline: ["@vueuse/core", "@vueuse/shared"] },
    },
  },
});
