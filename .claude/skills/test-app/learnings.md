# 测试经验积累

**本文件是经验索引** - 详细经验按主题分文件存储于 `experiences/` 目录

---

## 经验文件列表

| 文件 | 主题概要 | 创建日期 |
|------|----------|----------|
| [data-collection-tolerance.md](experiences/data-collection-tolerance.md) | 数据收集步骤误差范围配置、判分公式、UI 特征 | 2026-04-15 |
| [playwright-locator-patterns.md](experiences/playwright-locator-patterns.md) | Playwright 元素定位模式、PrimeVue role 映射、常见陷阱 | 2026-04-15 |
| [experiment-management-flow.md](experiences/experiment-management-flow.md) | 实验管理测试流程：创建课程→实验→编辑步骤 | 2026-04-15 |
| [class-experiment-binding.md](experiences/class-experiment-binding.md) | ClassExperiment 绑定必填字段、学生端数据链路、API 踩坑 | 2026-04-16 |
| [remark-refactor-e2e-test.md](experiences/remark-refactor-e2e-test.md) | remark Map→List 重构端到端验证清单与代码改动 | 2026-04-16 |

---

## 查询指引

遇到问题时，根据主题查看对应文件。新发现的经验按上表格式注册新行。

---

## 历史记录

### 环境与端口
- **测试端口**: `5174`
- **验证方式**: `curl` 检查端口 + `document.title` 验证项目

### 登录
- **登录页**: `/signlab/login`
- **Auth 保存**: `playwright-cli state-save newlab-auth.json`

### 导航
- **侧边栏**: 可折叠结构，建议直接用 URL 跳转
