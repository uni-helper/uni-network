# 起步

`@uni-helper/uni-network` 需要 `node>=18`。建议使用 Node.js 的 LTS 版本。

::: code-group

```shell [npm]
npm install @uni-helper/uni-network
```

```shell [yarn]
yarn add @uni-helper/uni-network
```

```shell [pnpm]
pnpm add @uni-helper/uni-network
```

:::

::: tip yarn v2 或更高版本

使用 yarn v2 或更高版本时，请按[文档](https://yarnpkg.com/configuration/yarnrc/#nodeLinker)把 `nodeLinker` 设为 `node_modules`。

:::

::: tip pnpm

使用 pnpm 时，请按[文档](https://pnpm.io/npmrc#shamefully-hoist)把 `shamefully-hoist` 设为 `true`。

:::

::: tip 关于 uni-app-x

本库支持 uni-app-x 的蒸汽模式，不支持 VDOM 模式。任务方法的差异和错误码对照见 [uni-app-x 适配](../advanced/uni-app-x.md)。

:::

::: tip 关于 `uni_modules`

目前不支持 `uni_modules`，也没有人力维护 `uni_modules` 版本。欢迎 PR 贡献。🫡

:::
