# 数据收集步骤测试经验

**创建日期**: 2026-04-15  
**相关文件**: `src/features/teacher/experiment/procedure/components/procedure-forms/ProcedureDataCollectionFormDialog.vue`

---

## 误差范围输入框特征

| 属性 | 值 |
|------|-----|
| 位置 | 创建/编辑数据收集步骤对话框 → 附加选项 |
| 组件类型 | PrimeVue InputNumber |
| role | `spinbutton` |
| placeholder | "用于数值类答案的判分，允许的相对误差百分比" |
| 提示语 | "设置数值答案允许的相对误差百分比（如：10 表示±10% 的误差）" |

## 测试操作流程

```bash
# 1. 导航到实验编辑页
playwright-cli goto http://localhost:5174/signlab/teacher/experiments/[id]/edit

# 2. 点击添加步骤
playwright-cli click "添加步骤"

# 3. 选择数据收集类型
playwright-cli click "数据收集"

# 4. 定位误差范围输入框
playwright-cli snapshot
# 查找 role="spinbutton" 且 label 包含 "误差范围"

# 5. 填写误差值
playwright-cli fill <ref> "10"  # 10 表示±10%
```

## 判分逻辑

| 项目 | 说明 |
|------|------|
| 公式 | \|学生答案 - 正确答案\| / \|正确答案\| ≤ tolerance / 100 |
| 示例 | tolerance=10，正确答案=100 → 学生答案 90~110 都正确 |
| 特殊情况 | 正确答案为 0 时，要求精确匹配（避免除以 0） |

## 测试截图

- `tolerance-input.png` - 误差输入框特写
- `tolerance-section.png` - 误差范围区域
