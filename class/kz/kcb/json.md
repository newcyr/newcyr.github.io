# 智能课件表插件 · 值日生名单 JSON 格式（json.md）

> 插件：`kcb.ckz`（https://newcyr.github.io/class/kz/kcb.ckz）
> 本文档：https://newcyr.github.io/class/kz/kcb/json.md

智能课件表会把**当日值日生**显示在壁纸课程表的最下方。值日生名单由一个 `duty.json` 文件决定，插件按「开始日期 + 每天人数」自动轮流，不需要每天手动改。

---

## 1. 文件放哪里

任选一种（推荐第 1 种）：

1. Dock →「课件表」面板 → **「导入值日生 JSON…」**，选择你电脑上的 json 文件；
   - 插件会把它复制为 `%APPDATA%\ClassManager\plugin-data\kcb-smart\duty.json`；
2. 直接编辑 `%APPDATA%\ClassManager\plugin-data\kcb-smart\duty.json`；
3. 把 `duty.json` 放在插件目录 `%APPDATA%\ClassManager\plugins\kcb-smart\duty.json`（作为默认值）。

> 面板里的「生成示例 duty.json」会创建一份模板并打开目录，改完点「立即更换壁纸」即可看到效果。

---

## 2. 字段说明

```json
{
  "schemaVersion": 1,
  "startDate": "2026-09-01",
  "perDay": 2,
  "students": ["张三", "李四", "王五", "赵六", "钱七", "孙八"]
}
```

| 字段 | 类型 | 必需 | 说明 |
| --- | --- | --- | --- |
| `schemaVersion` | number | 否 | 固定写 `1`，缺省按 1 处理 |
| `startDate` | string | 是 | 轮值起始日期，格式 `YYYY-MM-DD`。从这天开始按顺序轮流；若日期在未来或格式错误，则以「今天」为起点 |
| `perDay` | number | 否 | 每天值日生人数，默认 `2`；大于名单人数时按人数截断 |
| `students` | string[] | 是 | 全班名单，按轮值顺序排列（空字符串会被忽略） |

---

## 3. 轮值算法（与插件实现一致）

设：

- `N` = `students.length`
- `D` = 今天与 `startDate` 相差的天数（今天更早则取 0）
- `P` = `perDay`

则今天的值日生为：

```
起始下标 = (D × P) mod N
今日值日生 = students[起始下标], students[(起始下标+1) mod N], …（共 P 人，循环取）
```

示例（`N=6`，`P=2`，`startDate=2026-09-01`）：

| 日期 | 相差天数 | 起始下标 | 值日生 |
| --- | --- | --- | --- |
| 2026-09-01 | 0 | 0 | 张三、李四 |
| 2026-09-02 | 1 | 2 | 王五、赵六 |
| 2026-09-03 | 2 | 4 | 钱七、孙八 |
| 2026-09-04 | 3 | 0 | 张三、李四 |

名单轮完会自动回到开头，无需维护日期表。

---

## 4. 其他说明

- 没有 `duty.json` 时，壁纸底部显示「今日值日生：——（未配置值日生名单）」；
- 修改名单、`perDay`、`startDate` 后，点面板里的「立即更换壁纸」即可立即生效；
- 支持 JSON 注释与尾随逗号（与应用的 `config.json` 一致）；
- 文件名必须是 `duty.json`（导入时会被自动改名为该名称）。

---

## 5. 与课程表的关系

- 课程表来自**本应用**的 `config.json`（在设置里编辑，或导入 `wb.json`）；
- 壁纸显示范围：上午第 2 节 → 上午最后一节（书法课）→ 下午第 1/2/3 节 → 晚自习；
- 科目名为 **`不提醒`** 的课程：不响铃、不弹窗，壁纸中该节显示为「—」；
- 每次修改课程表、跨天、开机自启（本应用）都会自动重新渲染壁纸。
