# 开发规范与协作流程

> 适用于本项目的源码改动、关卡新增与文档维护。目标是让规则、演出、测试与文档始终同步。

## 1　环境与运行

- 运行时：Node.js v18+（验证版本 v24.13.0），浏览器需支持 `roundRect` / `showModal` / 容器查询单位 `cqw`。
- 试玩无需第三方包。改动源码后执行第 6 节的构建步骤。浏览器测试依赖 Playwright 和 Chromium。
- 本地服务仅绑定 `127.0.0.1`：三消端口 `4189`（`tide-server.mjs`），原版端口 `4188`（`server.mjs`）。

## 2　代码风格

| 约定 | 要求 |
|---|---|
| 语言与风格 | 原生 ES 模块/脚本，全项目统一紧凑写法与短标识符，不引入框架 |
| 注释 | 中文；新增公共函数上方补 JSDoc（说明参数、返回值与副作用），复杂逻辑补行内注释；历史文件按迭代逐步补齐 |
| 错误处理 | 文件 I/O、存储访问、音频与网络相关代码必须 try-catch；禁止空 catch 静默吞异常，记录错误并向用户给出友好提示 |
| 常量 | 端口、存档键、星级阈值、超时与动画时长系数提取为模块顶部 `UPPER_SNAKE_CASE` 常量；Canvas 绘制坐标属领域数据，可保留字面量 |
| 文件规模 | 单文件 ≤ 1000 行；超出按职责拆分（`_rules` / `_levels` / `_render` / `_config`） |
| 日志 | 新增日志使用分级输出并带毫秒时间戳；禁止用调试性 `print`/裸 `console.log` 输出业务状态 |
| 签名变更 | 修改函数参数或返回值前，全项目搜索调用方并同步更新测试与文档 |

## 3　新增关卡流程

关卡定义在 `tide-levels.js` 的 `TideLevels` 数组中，字段顺序为：

```text
[id, chapter, tier, name, board, balls, goal, par, tip, clue, pearls?, targets?, start?, challenge?]
```

- `id` 固定且不可重复，章节连续排列，`tier` 从入门、普通、进阶、挑战中选取。篮数从 targets 推导。当前只支持单篮或双篮。扩章前看[关卡生产方案](docs/关卡生产方案.md)。
- `board`：5 × 6 共 30 个字符；`.` 空位，`A–D` 四色，`a–d` 对应薄冰块，`1–4` 对应四色浮标，`E–H` 对应四色海星。
- `balls`：5 位数字字符串，每列金球数；`pearls`：可选，从 0 起的列号数组，每列第一颗改为 2 点（比金球多 1 点）。
- `goal`：入篮达标点数；`par`：最短解步数；`moves` 由 `par + 1` 自动生成；`hammer` 从索引 4（第 5 关）起自动开启。挑战类型 `noHammer` 禁用锤子，`clearStars` 要求所有海星被引爆。

**必须逐项验收（缺一不可）**：

1. 棋盘长度 30、无初始自消（`T.matches(board).hit.length === 0`）、初始入篮为 0。
2. `按 T.routes 返回的每个方向分别调用 T.solve，取最短解` 存在解，且解长度等于 `par`（既三星可达，也无法更少步）。
3. 每一步核对守恒不变量：`hit.length - cracked.length + drops.length === before.replaceAll('.', '').length`，且列内无悬空块。
4. 在 `tide.test.js` 的逐关循环中自动纳入，并补写该关机关的专项用例（如薄冰/珍珠/浮标组合）。
5. 若改动章节节奏，同步更新相应章节 的三星路线表与 `docs/TEST_CASES.json` / `docs/TEST_CASES.md`。

## 4　改动规则与演出

- 规则唯一来源是 `tide-rules.js`（或原版 `rules.js`），`move()` 返回逐轮 `rounds`，动画、提示与测试必须消费同一份结果，禁止在 `tide.js` 里再算一遍规则。
- 调整消除/下落/机关优先级时，先补失败用例再改实现；核对 `tide.test.js` 中的四连中心、十字交点、冰罩首次命中与浮标重复命中去重。
- 交互改动需同时检查鼠标、触摸（拖动与两次点按）、键盘焦点（`aria-label` / `aria-live`）与动画锁（`anim` 期间禁止输入）。

## 5　提交前检查清单

1. 执行 `.\run-tests.ps1`，确认语法、79 项单元与集成测试与离线包校验全绿并留存分层日志。
2. 如修改源码，重新生成 `冰湾三消-v0.8-离线试玩.zip` 并确认与工作区文件一致（见 `docs/RELEASE.md`）。
3. 更新受影响文档：`README.md`、`CHANGELOG.md`、对应策划文档、`docs/REQUIREMENTS_TRACEABILITY.md`、`docs/TEST_REPORT.md` 与 `.codebuddy/memory/YYYY-MM-DD.md`。
4. 脱敏自检：提交信息、文档与日志中禁止出现本机绝对路径、本机用户名与主机名、SSH 公钥/私钥内容与密钥指纹；远程与认证一律用占位符描述。
5. 提交信息用中文简述改动范围与验证结果，不夹带调试输出。

## 6　发布构建

编辑 demo-app.js、tide-app.js、bay-view.js、tide-state.js 等源文件，勿直接改生成的 demo.js 与 tide.js。更新规则或关卡后先运行 node build-hints.cjs，主线修改后用 UTF-8 保存 node audit-levels.cjs 的输出到 docs/主线难度审计.md，再执行 node bundle.cjs。完整流程见 [发布清单](docs/RELEASE.md)。
