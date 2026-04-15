# 实验管理测试流程

**创建日期**: 2026-04-15  
**适用范围**: 实验管理相关测试

---

## 数据创建固定顺序

创建测试数据必须按以下顺序：

```
1. 创建课程 → /signlab/teacher/courses/create
2. 创建实验 → /signlab/teacher/experiments/create
3. 编辑实验 → /signlab/teacher/experiments/[id]/edit
```

---

## 创建课程流程

```bash
# 1. 导航到创建页面
playwright-cli goto http://localhost:5174/signlab/teacher/courses/create

# 2. 填写课程名称
playwright-cli fill "input[name='courseName']" "测试课程"

# 3. 点击创建
playwright-cli click "button[name='创建']"

# 4. 验证：表格中出现新课程
playwright-cli snapshot
```

---

## 创建实验流程

```bash
# 1. 导航到创建页面
playwright-cli goto http://localhost:5174/signlab/teacher/experiments/create

# 2. 选择课程（必须先有课程）
playwright-cli click "combobox[name='请选择课程']"
playwright-cli snapshot
playwright-cli click "option[name='测试课程']"

# 3. 填写实验名称
playwright-cli fill "textbox[name='请输入实验名称']" "测试实验"

# 4. 选择截止时间
playwright-cli click "combobox[name='请选择截止时间']"
playwright-cli click "gridcell[name='29']"  # 选择日期

# 5. 保存
playwright-cli click "button[name='保存']"
```

---

## 编辑实验添加步骤流程

```bash
# 1. 导航到编辑页
playwright-cli goto http://localhost:5174/signlab/teacher/experiments/1/edit

# 2. 点击添加步骤
playwright-cli click "button[name='添加步骤']"

# 3. 选择步骤类型
playwright-cli snapshot
playwright-cli click "数据收集"  # 或 观看视频/题库答题

# 4. 填写步骤表单
playwright-cli fill "textbox[name='请输入步骤描述']" "收集实验数据"
playwright-cli fill "spinbutton[name='分数占比']" "10"
playwright-cli click "combobox[name='选择数据类型']"
playwright-cli click "option[name='关键数据']"

# 5. 设置误差范围（如需要）
playwright-cli fill "spinbutton[name='误差范围']" "10"  # ±10%

# 6. 保存
playwright-cli click "button[name='添加']"
```

---

## 注意事项

1. **课程必须先于实验创建** - 实验表单的课程下拉需要可选数据
2. **截止时间必须选择** - 否则保存按钮禁用
3. **步骤类型选择后 ref 会变** - 每次选择后重新 snapshot
