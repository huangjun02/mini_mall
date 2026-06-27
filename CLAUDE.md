# CLAUDE.md

Mini Mall — 微型电商应用，基于 Next.js 16 (App Router) + TypeScript + Prisma 5 + SQLite + TailwindCSS 4。

## 沟通方式

- 默认中文回复；代码、命令、变量名、文件路径保持英文
- 结论先行，简洁直接
- 方案有问题直接指出，发现更好做法主动说明

## 技术栈

| 类别 | 选型 | 用途 |
|------|------|------|
| 框架 | Next.js 16 App Router | Server Components 为主，仅交互部分用 Client Components |
| ORM | Prisma 5 + SQLite | 数据库在 `prisma/dev.db`，客户端从 `src/generated/prisma` 导入 |
| 样式 | TailwindCSS 4 | `@import "tailwindcss"` CSS-first，`@theme` 自定义变量 |
| 认证 | bcryptjs + jose | JWT 存 httpOnly cookie，Edge 兼容 |
| 校验 | Zod | 所有 API 请求体校验 |
| 图标 | lucide-react | 轻量图标库 |

## 项目结构

```
src/
├── app/              # Next.js App Router 页面和 API 路由
│   ├── (shop)/       # 前台路由组（商品、购物车、结算、订单）
│   ├── admin/        # 后台管理路由组（商品CRUD、订单管理、分类管理）
│   ├── auth/         # 登录/注册/登出页面
│   └── api/          # REST API 路由
├── components/       # 按功能分组的组件
│   ├── ui/           # 通用 UI（Button, Input, Modal, Pagination, Toaster）
│   ├── layout/       # 布局（Header, Footer, Sidebar, AuthProvider, CartProvider）
│   ├── product/      # 商品相关（ProductCard, ProductGrid, ProductSearch）
│   ├── cart/         # 购物车相关（AddToCartButton, CartItemRow, CartSummary）
│   └── order/        # 订单相关（OrderCard, OrderStatusBadge）
├── hooks/            # 自定义 Hook（useAuth, useCart）
├── lib/              # 工具库
│   ├── prisma.ts     # Prisma 客户端单例
│   ├── auth.ts       # JWT 签发/验证 + bcrypt 密码哈希
│   ├── vip.ts        # VIP 等级配置常量 + getVipLevel()
│   ├── validations.ts# Zod 校验 schema
│   └── utils.ts      # formatCurrency, slugify, cn, parseJson
├── generated/prisma/ # Prisma 生成的客户端代码
└── middleware.ts      # Edge 中间件（JWT 验证 + 角色检查）
```

## 数据库

- SQLite 单文件 `prisma/dev.db`（git-ignored）
- Schema 在 `prisma/schema.prisma`
- 修改 schema 后运行 `npx prisma db push`
- 种子数据：`npx tsx prisma/seed.ts`

### 核心模型

- **User** — id, email(unique), passwordHash, name, role(USER|ADMIN), totalSpent, vipLevel
- **Category** — id, name(unique), slug(unique), description?, imageUrl?
- **Product** — id, name, slug(unique), description, price, stock, images(JSON 字符串), isActive, categoryId?
- **CartItem** — id, userId, productId, quantity, @@unique([userId, productId])
- **Order** — id, userId, status, totalAmount(折后), originalAmount(折前), discount, shippingAddress(JSON 字符串)
- **OrderItem** — id, orderId, productId, productName, productPrice, quantity（快照）

SQLite 无原生 JSON 列，images/shippingAddress 存为 TEXT，应用层用 `parseJson`/`JSON.stringify` 处理。

## VIP 会员

定义在 `src/lib/vip.ts`：

| 等级 | 累计消费 | 折扣 |
|------|---------|------|
| 普通会员 | 0 | 无 |
| VIP1 | ≥1000 | 9.5折 |
| VIP2 | ≥5000 | 9折 |

升级时机：支付成功后累加 totalSpent，重新计算 vipLevel。折扣在下单时计算并快照到 Order。

## 鉴权

三层防护：
1. **middleware.ts** — Edge 运行时验证 JWT，匹配 `/admin/*`、`/checkout`、`/orders/*`、`/api/cart/*`、`/api/orders/*`。admin 路由检查 role。将 userId/role 注入请求头 `x-user-id` / `x-user-role`
2. **admin/layout.tsx** — Server Component 二次校验 JWT + role，不通过 redirect
3. **API route handlers** — 写操作读取 `x-user-role` header，非 ADMIN 返回 403

## 数据获取策略

- **Server Component**（默认）：直接调用 `@/lib/prisma` 中的 Prisma 客户端，不走 API 层
- **Client Component**（`"use client"`）：通过 `fetch()` 调用 `/api/*` 路由
- Prisma 客户端单例见 `src/lib/prisma.ts`

## 编码规范

- **TypeScript 严格模式**：`strict: true`，禁止 `any`（用 `unknown` 替代），函数参数和返回值必须显式类型
- **UI 文案**：面向用户的所有界面文字、提示信息、错误消息使用中文
- **注释**：JSDoc 风格的注释使用中文，说明"做什么"而非"怎么做"。代码（变量名、函数名、类名）保持英文
- **文件命名**：kebab-case（`user-service.ts`）
- **变量/函数**：camelCase（`getUserById`）
- **类/组件**：PascalCase（`UserProfile`）
- **常量**：UPPER_SNAKE_CASE（`MAX_RETRY_COUNT`）

## 重要约定

- 路径别名 `@/*` 映射 `./src/*`
- 不自动 git commit/push，除非明确要求
- 密钥通过 `.env` 管理，`.env.example` 为模板
- 运行 `npm run dev` 启动开发服务器
- 删文件、改 `.env`、git push/rebase 等操作必须先确认

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
