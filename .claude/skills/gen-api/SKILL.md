---
name: gen-api
description: >
  运行 API 类型生成（pnpm gen）并展示变更摘要。
  当用户说 "生成 API"、"更新 API"、"gen api"、"同步接口" 时触发。
  自动运行 @hey-api/openapi-ts 生成器，对比 git diff 展示新增/修改/删除的类型和函数。
disable-model-invocation: true
---

# API 类型生成

运行 OpenAPI 类型生成器并展示变更。

## 执行步骤

### 1. 运行生成器

```bash
pnpm gen
```

此命令执行 `tsx scripts/generate-api.ts`，从 OpenAPI 规范生成 TypeScript 类型和 Axios 客户端到 `src/core/api/generated/`。

### 2. 查看变更摘要

运行生成后，使用 `git diff --stat src/core/api/generated/` 展示变更文件列表。

然后对每个变更文件使用 `git diff src/core/api/generated/<file>` 展示具体差异。

### 3. 总结变更

输出变更总结，格式：

```
新增 API 函数：
- postApiTeacherXxxCreate
- getApiTeacherXxxQuery

修改 API 函数：
- postApiTeacherClassQuery（新增 pageable 参数）

新增类型：
- XxxResponse
- XxxRequest

删除 API 函数：
- getApiTeacherYyy（已移除）
```

### 4. 运行 typecheck

生成后运行 `pnpm typecheck` 确认类型安全。

如果出现类型错误，列出受影响的文件和错误信息，帮助用户快速定位需要更新的代码。

## 注意事项

- 生成器基于 OpenAPI 规范，确保后端 API 文档已更新
- 生成的文件在 `src/core/api/generated/` 目录下，不要手动修改
- 如果生成后 typecheck 失败，通常是 API 签名变更导致的，需要更新对应的 hook 和组件
