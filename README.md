# 指标语义开发平台

## 项目说明
指标语义开发平台是一个基于 Monorepo 的前端工程，面向指标语义化配置、展示与相关业务能力扩展。项目采用模块化分层设计，支持多包协同开发与统一构建发布。

## 当前技术栈
- **工程与构建**: `pnpm workspace`、`Turborepo`
- **前端基础**: `Vue 3`、`TypeScript`、`Vite`
- **UI 体系**: `antdv-next`（当前主应用）、`Tailwind CSS`
- **状态与路由**: `Pinia`、`Vue Router`
- **数据请求**: `Axios`、`@tanstack/vue-query`、`@vben/data-fetch`（统一 REST / GraphQL 请求能力）
- **国际化**: `vue-i18n`
- **测试体系**: `Vitest`（单元测试）、`Playwright`（E2E）
- **代码质量**: `ESLint`、`Stylelint`、`Prettier`、`Commitlint`、`Lefthook`
- **运行环境**: `Node.js >= 20.19.0`、`pnpm >= 10`

## 项目目录功能说明
- `apps/`: 业务应用入口目录。
  - `apps/develop-ms`: 当前主前端应用（可视化界面、菜单与业务页面）。
  - `apps/backend-mock`: 本地 Mock 服务应用（联调与开发阶段接口模拟）。
- `packages/`: 通用能力与业务基础包目录。
  - `packages/@core`: 核心基础能力（框架级公共逻辑）。
  - `packages/constants`: 常量定义（枚举、配置键、全局常量）。
  - `packages/effects`: 效果层能力聚合（UI 布局、权限、插件、请求等）。
  - `packages/icons`: 图标资源与图标注册能力。
  - `packages/locales`: 国际化语言资源与 i18n 配置。
  - `packages/preferences`: 系统偏好与配置项管理。
  - `packages/stores`: 全局状态管理封装（Pinia Store）。
  - `packages/styles`: 全局样式、主题与设计变量。
  - `packages/types`: 全局 TypeScript 类型声明与模型定义。
  - `packages/utils`: 工具函数与通用辅助能力。
- `packages/effects/`: 效果层子模块说明。
  - `packages/effects/access`: 权限控制与访问策略能力。
  - `packages/effects/common-ui`: 通用 UI 组件与界面能力封装。
  - `packages/effects/hooks`: 业务与框架通用 Hooks。
  - `packages/effects/layouts`: 布局系统能力（页面骨架、导航容器等）。
  - `packages/effects/plugins`: 应用插件注册与扩展机制。
  - `packages/effects/request`: 统一请求能力（REST / GraphQL 请求封装及相关能力）。
- `internal/`: 内部工程化配置包（ESLint、TSConfig、Vite/Tailwind 等共享配置）。
- `docs/`: 文档站点源码（VitePress）。
- `scripts/`: 工程脚本与自动化工具目录。
- `playground/`: 试验性功能、示例与独立验证场景。

## 脚本命令（package.json scripts）
以下命令均在仓库根目录执行。

| 脚本名 | 命令 | 中文说明 |
| --- | --- | --- |
| `build` | `cross-env NODE_OPTIONS=--max-old-space-size=8192 turbo build` | 全量构建工作区项目。 |
| `build:analyze` | `turbo build:analyze` | 构建并输出构建分析信息。 |
| `build:docker` | `./scripts/deploy/build-local-docker-image.sh` | 构建本地 Docker 镜像。 |
| `build:docs` | `pnpm run build --filter=@vben/docs` | 仅构建文档站。 |
| `build:play` | `pnpm run build --filter=@vben/playground` | 仅构建 playground。 |
| `changeset` | `pnpm exec changeset` | 执行 Changeset 版本变更流程。 |
| `check` | `pnpm run check:circular && pnpm run check:dep && pnpm run check:type && pnpm check:cspell` | 执行综合检查（循环依赖、依赖规范、类型、拼写）。 |
| `check:circular` | `vsh check-circular` | 检查循环依赖。 |
| `check:cspell` | `cspell lint **/*.ts **/README.md .changeset/*.md --no-progress` | 执行英文拼写检查。 |
| `check:dep` | `vsh check-dep` | 检查依赖声明与使用情况。 |
| `check:type` | `turbo run typecheck` | 执行全仓 TypeScript 类型检查。 |
| `clean` | `node ./scripts/clean.mjs` | 清理构建产物与缓存。 |
| `commit` | `czg` | 使用交互式工具生成规范化提交信息。 |
| `dev` | `pnpm -F @vben/develop-ms run dev` | 启动主应用（develop-ms）开发服务。 |
| `dev:develop-ms` | `pnpm -F @vben/develop-ms run dev` | 启动 develop-ms 开发服务。 |
| `dev:docs` | `pnpm -F @vben/docs run dev` | 启动文档站开发服务。 |
| `dev:play` | `pnpm -F @vben/playground run dev` | 启动 playground 开发服务。 |
| `format` | `vsh lint --format` | 自动修复并格式化代码样式。 |
| `lint` | `vsh lint` | 执行代码风格检查。 |
| `postinstall` | `pnpm -r run stub --if-present` | 依赖安装后执行各包 stub 脚本。 |
| `preinstall` | `npx only-allow pnpm` | 安装前校验仅允许使用 pnpm。 |
| `preview` | `turbo-run preview` | 运行预览流程。 |
| `publint` | `vsh publint` | 检查包发布质量。 |
| `reinstall` | `pnpm clean --del-lock && pnpm install` | 清理并重新安装依赖。 |
| `test:unit` | `vitest run --dom` | 运行单元测试（Vitest）。 |
| `test:e2e` | `turbo run test:e2e` | 运行端到端测试任务。 |
| `update:deps` | `npx taze -r -w` | 批量更新依赖版本。 |
| `version` | `pnpm exec changeset version && pnpm install --no-frozen-lockfile` | 基于 Changeset 生成版本并安装依赖。 |
| `catalog` | `pnpx codemod pnpm/catalog` | 执行 pnpm catalog 相关 codemod。 |
