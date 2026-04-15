# Playwright 元素定位经验

**创建日期**: 2026-04-15  
**适用范围**: 所有测试场景

---

## 核心原则

**ref 不可靠，优先使用 role + name**

| 定位方式 | 可靠性 | 说明 |
|----------|--------|------|
| ref (e18, e22...) | ❌ 不可靠 | 页面状态变化即失效 |
| role + name | ✅ 推荐 | 基于 ARIA role 和可访问性名称 |
| CSS selector | ✅ 推荐 | 如 `input[type="text"]` |
| 原生 ID | ✅ 稳定 | 如 `#pv_id_8` (PrimeVue 生成) |

---

## PrimeVue 组件 role 映射

| 组件 | role | 定位示例 |
|------|------|----------|
| InputNumber | `spinbutton` | `getByRole('spinbutton', { name: '分数占比' })` |
| Select | `combobox` | `getByRole('combobox', { name: '请选择课程' })` |
| Checkbox | `checkbox` | `getByRole('checkbox', { name: '允许跳过' })` |
| Dialog | `dialog` | `getByRole('dialog', { name: '添加步骤' })` |
| Button | `button` | `getByRole('button', { name: '保存' })` |
| Textbox | `textbox` | `getByRole('textbox', { name: '请输入名称' })` |

---

## 常见陷阱

### 陷阱 1: ref 失效
```bash
# ❌ 错误：第二次调用时 ref 已失效
playwright-cli fill e18 "admin"  # 第一次成功
playwright-cli fill e18 "test"   # Error: Ref e18 not found

# ✅ 正确：使用稳定定位
playwright-cli fill "input[type='text']" "admin"
```

### 陷阱 2: 相邻按钮误点
```bash
# ❌ 错误：nth() 索引不稳定
playwright-cli click "button:nth(4)"  # 可能点到删除而非编辑

# ✅ 正确：使用 label 文本
playwright-cli click "button[name='编辑']"
```

---

## 截图命令

```bash
# 全页截图
playwright-cli screenshot --filename=full-page.png

# 元素截图（需要 ref）
playwright-cli snapshot           # 先获取最新 ref
playwright-cli screenshot e123 --filename=element.png
```
