# 常用命令

```bash
pnpm install      # 安装依赖
pnpm build        # 构建生产版本
pnpm preview      # 预览生产构建
pnpm typecheck    # 类型检查
```

## 重要限制

⚠️ **禁止使用 `pnpm dev`**

- 开发服务器会后台运行，无法通过 CLI 管理
- 如需开发，请在终端直接运行 `pnpm dev`（不通过 Claude Code）
- 验证代码使用 `pnpm typecheck` 或 `pnpm build`

## 验证流程

修改项目后的验证流程：

1. **任务开始前**运行 `pnpm typecheck` 确立错误边界，只关注本次引入的类型错误
2. 评估可能影响的模块
3. 使用 Playwright MCP 验证功能是否正常
4. 出现 bug 时，使用 Playwright MCP 复现并调试
5. 找出病因修复，并再次验证
