# 测试用例库（可读版）

> 唯一数据源：[docs/TEST_CASES.json](TEST_CASES.json)　｜　共 **88** 项：已自动化 **87** 项（PASS），待补自动化 **1** 项（NOT_AUTOMATED）　｜　更新：2026-12-30
> 场景 ID 由 JSON 维护，`*.test.js`、本文档与 [docs/TEST_REPORT.md](TEST_REPORT.md) 中一一对应。

## 1　原版拆扣单元用例（ORG-01 ~ ORG-06，6 项）

对应实现：`rules.js`；执行文件：`关卡验证.test.js`。

| ID | 标题 | 输入 | 预期结果 | 技术 |
|---|---|---|---|---|
| ORG-01 | 浮冰初遇可通关且不能少走一步 | `BAACCB.A.CBAA.CB.A.CB.ACC`；balls `[2,2,2,2,2]`；goal 10；moves 3 | 初始 0；2 步得分 `<10`；3 步得 10 | 穷举 + 边界值 |
| ORG-02 | 暗礁湾可通关且不能少走一步 | `CCAAACCAABBBAA.B.CB.B.BC`；balls `[3,3,2,1,1]`；goal 8；moves 3 | 初始 0；2 步 `<8`；3 步得 8 | 穷举 + 边界值 |
| ORG-03 | 闪电海峡可通关且不能少走一步 | `rules.js` 第 3 关 25 格；balls `[2,3,2,3,2]`；goal 10；moves 4 | 初始 0；3 步 `<10`；4 步得 10 | 穷举 + 边界值 |
| ORG-04 | 隔角不连、空位无效 | `B.....B.................B`；索引 0、1 | `removeGroup(0)=[0]`；`play(1)` 不变 | 边界值 + 错误推测 |
| ORG-05 | 暗礁湾只下落、两列才算六颗 | 动作序列 `[0, 10]` | 第 1 手后 0 颗；第 2 手后 6 颗 | 状态转换 |
| ORG-06 | 闪电开局切断蓝扣 | 动作顺序 `[12, 0]` 与 `[0, 12]` | 初始蓝组 9、横扫后蓝组 4；先闪电剩 5、先蓝剩 10 | 错误推测 |

## 2　三消逐关稳定与最短解用例（TIDE-L01 ~ TIDE-L16，16 项，第三章见第 4 节，第四章见第 6 节）

对应实现：`tide-levels.js`、`tide-rules.js`；执行文件：`tide.test.js` 逐关循环。所有关卡共享同一套断言与预期：

1. 棋盘匹配 `/^[A-Ha-d1-4.]{30}$/`、无初始自消（`matches().hit.length===0`）、初始入篮 0。
2. `T.solve(level, board, hammer, moves)` 的解长度 **等于 `par`**（三星可达且不能少走一步）。
3. 每步 `T.move` 非空；交换对称 `move(b,[i,j]) ≡ move(b,[j,i])`（普通交换）。
4. 逐轮守恒：`hit.length - cracked.length + drops.length === before.replaceAll('.','').length`；列内匹配 `/^\.*[A-Ha-d1-4]*$/`（无悬空块）；`count(after) >= count(before)`。
5. 结算后棋盘仍稳定，最终 `T.count >= goal`。

| ID | 关卡 | goal | par / moves | 锤 | 珍珠列 | 预期步数 | 预期入篮 |
|---|---|---:|---:|:---:|---|---:|---:|
| TIDE-L01 | 01 初见冰湾 | 4 | 2 / 3 | — | — | 2 | ≥4 |
| TIDE-L02 | 02 回声礁 | 4 | 2 / 3 | — | — | 2 | ≥4 |
| TIDE-L03 | 03 深蓝裂隙 | 4 | 2 / 3 | — | — | 2 | ≥4 |
| TIDE-L04 | 04 十字航标 | 5 | 3 / 4 | — | — | 3 | ≥5 |
| TIDE-L05 | 05 最后一锤 | 5 | 3 / 4 | 有 | — | 3 | ≥5 |
| TIDE-L06 | 06 潮声洞 | 5 | 3 / 4 | 有 | — | 3 | ≥5 |
| TIDE-L07 | 07 双流峡 | 6 | 4 / 5 | 有 | — | 4 | ≥6 |
| TIDE-L08 | 08 极光港 | 6 | 4 / 5 | 有 | — | 4 | ≥6 |
| TIDE-L09 | 09 薄冰湾 | 5 | 3 / 4 | 有 | — | 3 | ≥5 |
| TIDE-L10 | 10 双雪峰 | 5 | 3 / 4 | 有 | — | 3 | ≥5 |
| TIDE-L11 | 11 冰隙桥 | 6 | 4 / 5 | 有 | — | 4 | ≥6 |
| TIDE-L12 | 12 霜花峡 | 6 | 4 / 5 | 有 | — | 4 | ≥6 |
| TIDE-L13 | 13 珍珠岛 | 5 | 3 / 4 | 有 | `[1,3]` | 3 | ≥5 点 |
| TIDE-L14 | 14 贝壳滩 | 6 | 3 / 4 | 有 | `[1,3]` | 3 | ≥6 点 |
| TIDE-L15 | 15 潮汐门 | 6 | 3 / 4 | 有 | `[0,4]` | 3 | ≥6 点 |
| TIDE-L16 | 16 长夜灯塔 | 8 | 4 / 5 | 有 | `[0,2,4]` | 4 | ≥8 点 |

## 3　三消机关与非法输入专项（TIDE-01 ~ TIDE-10，10 项）

| ID | 输入 | 预期输出 / 断言 | 技术 |
|---|---|---|---|
| TIDE-01 | 首关 `T.options(board,false)` | 2 种合法起手；每种落子后 `count=2` 且剩 1 步可三星 | 等价类 |
| TIDE-02 | `[[0,1],[16,22],[19,20],[15,16],[15,20],[30,29],[21]]`（无锤） | 全部返回 `null` | 边界值 + 错误推测 |
| TIDE-03 | 四连 `[22,27]`（第 3 关）；交叉 `[22,23]`（第 4 关）；五连 `'A'*5` + `[28,23]` | `beams=[{i:22,cross:false}]` 且第 2 列清空；交叉 `cross:true`；五连 `[{i:28,cross:true}]` | 等价类 |
| TIDE-04 | 第 6 关 `[22]` 锤 → `[15]` 锤 → `[24,29]` 交换 | 锤后 `hammer=false`；二次锤 `null`；交换产生 4 轮连消 | 状态转换 |
| TIDE-05 | `'.'*29+'A'`，goal 5 | 无锤 2 步 `null`；有锤 1 步 `[[29]]` | 错误推测 |
| TIDE-06 | 第 9 关 `[16,15]`（有锤）与直接锤 `[16]` | 交换首轮 `cracked=[15]`、`board[25]='C'`、`count=1`、`hammer=true`；直接锤 `cracked=[]` | 状态转换 |
| TIDE-07 | `'.'*25+'BAaBC'` 同色交换；`'.'*20+'BCaBCaaCBB'` 交换 `[22,27]` | 同色 `null`；后者首轮 `cracked=[25,26,27]`、次轮 `hit` 含 25 | 组合测试 |
| TIDE-08 | 第 14 关 `weight(1)`、`weight(2)`；`'.'*25+'A.AAA'` 与 `'A.A.A'` | `3`、`1`；`count` 分别 `3`、`6` | 等价类 |
| TIDE-09 | `'.'*25+'B1a3C'` 锤 `[26]` | `waves=[5]`、`hit.length=5`、`cracked=[27]`、终盘 `'.'*27+'A..'` | 组合测试 |
| TIDE-10 | 第 15 关 `[10,15]`；第 16 关 4 步路线 | 第 15 关 `rounds[1].waves=[5]`；第 16 关末步 `beams=[{i:26,cross:false}]`、`waves=[2]`、`count=10` | 组合测试 |

## 4　双舟港和评审回归

下面按场景 ID 统计。一个场景可对应多个 Node 断言或浏览器路径。

| ID | 场景 | 自动化 | 状态 |
|---|---|---|---|
| GAP-01 | localStorage 损坏 JSON、禁用与非法规值回退默认存档 | node --test integration.test.js + node browser-check.cjs | PASS |
| GAP-02 | 旧版 8 关存档迁移到第 9 关且星级保留 | node --test integration.test.js | PASS |
| GAP-03 | 撤回恢复棋盘、球篮、锤子与步数，且不恢复用过提示记录 | node browser-check.cjs | PASS |
| GAP-04 | 本地服务 HTTP 白名单、方法限制与路径穿越防护 | node --test integration.test.js | PASS |
| GAP-05 | 拖动与点按交互、无效回弹、动画锁期间禁止连点 | node browser-check.cjs | PASS |
| GAP-06 | 星级结算、提示降星、静音、选关与刷新持久化 | node browser-check.cjs | PASS |
| GAP-07 | 提示查表性能 | node --test integration.test.js | PASS |
| GAP-08 | 真机与跨浏览器兼容矩阵 | 待补（对应评审 F-06） | NOT_AUTOMATED |
| TIDE-L17 | 双舟初遇 · 分流各方向搜索三星步数 | node --test tide.test.js | PASS |
| TIDE-L18 | 岔流口 · 分流各方向搜索三星步数 | node --test tide.test.js | PASS |
| TIDE-L19 | 雪贝浅滩 · 分流各方向搜索三星步数 | node --test tide.test.js | PASS |
| TIDE-L20 | 日出归航 · 分流各方向搜索三星步数 | node --test tide.test.js | PASS |
| PORT-01 | 单侧达标不可通关 | node --test integration.test.js | PASS |
| PORT-02 | 中列入篮前可换向，入篮锁定 | node --test integration.test.js | PASS |
| PORT-03 | 逐条重放可解提示 | node --test integration.test.js | PASS |
| PORT-04 | 换向提示与步数不足 | node --test integration.test.js | PASS |

## 5　港口与每日题

| ID | 场景 | 自动化 | 状态 |
|---|---|---|---|
| BAY-01 | 老档补领与三星升级去重 | node --test port.test.js | PASS |
| BAY-02 | 建造和烟花费用 | node --test port.test.js | PASS |
| BAY-03 | 每日挑战连续奖励和断签 | node --test port.test.js | PASS |
| BAY-04 | 坏档支出不能超过收入 | node --test port.test.js | PASS |
| BAY-05 | 首通、建造、动物互动、每日挑战往返和刷新 | node browser-check.cjs --port-only | PASS |
| DAILY-01 | 迎潮 提示与最短解 | node --test port.test.js | PASS |
| DAILY-02 | 海风 提示与最短解 | node --test port.test.js | PASS |
| DAILY-03 | 蓝礁 提示与最短解 | node --test port.test.js | PASS |
| DAILY-04 | 锤音 提示与最短解 | node --test port.test.js | PASS |
| DAILY-05 | 融雪 提示与最短解 | node --test port.test.js | PASS |
| DAILY-06 | 逐浪 提示与最短解 | node --test port.test.js | PASS |
| DAILY-07 | 启航 提示与最短解 | node --test port.test.js | PASS |

## 6　珊瑚海与挑战关

| ID | 场景 | 预期 | 执行 | 状态 |
|---|---|---|---|---|
| TIDE-L21 | 海星浅滩稳定性和三星最短解 | 最短 2 步获救 | node --test tide.test.js | PASS |
| TIDE-L22 | 逐浪礁稳定性和三星最短解 | 最短 3 步获救 | node --test tide.test.js | PASS |
| TIDE-L23 | 双星回流稳定性和三星最短解 | 最短 3 步获救 | node --test tide.test.js | PASS |
| TIDE-L24 | 星潮终章稳定性和三星最短解 | 最短 4 步获救 | node --test tide.test.js | PASS |
| REEF-01 | 海星底色、换入位置和边界裁切 | 爆心在 22，角落最多命中四格 | node --test tide.test.js | PASS |
| REEF-02 | 海星与浮标双向连锁 | 两颗海星和一行横扫，同格只碎冰一次 | node --test tide.test.js | PASS |
| REEF-03 | 无锤限制 | 拒绝锤击，三次交换可引爆双星并获救 | node --test tide.test.js | PASS |
| REEF-04 | 配重和清星双条件 | 第三步未通过，第四步获救 | node --test tide.test.js | PASS |
| REEF-05 | 旧档保留与珊瑚解锁 | 港口收支和昼夜不变，四龟齐聚才解锁珊瑚，伙伴达 28 | node --test port.test.js | PASS |
| REEF-06 | 航海图和终关中途往返 | 四章关数为 8、8、4、4，海星和步数可恢复，海龟互动与关号对应 | node browser-check.cjs --reef-only | PASS |

## 7　方块说明

| ID | 场景 | 预期 | 执行 | 状态 |
|---|---|---|---|---|
| TIP-01 | 悬停、键盘、触屏与移动后的特殊块 | 说明不挡邻格，不扣步星。拖动、锤击保持原行为 | node browser-check.cjs --tips-only | PASS |

## 8　航海图自适应

MAP-01 已通过。执行 `node browser-check.cjs --chart-only`，依次切换四章、调整 11 种视口及模拟安全区，确认弹窗不越出游戏画面、无需滚动、按钮可点击。

## 9　风暴杯

| ID | 场景 | 预期 | 执行 | 状态 |
|---|---|---|---|---|
| CUP-01 | 星浪初鸣 | 15 块，最短 2 步 | node --test port.test.js | PASS |
| CUP-02 | 双星漩涡 | 11 块，最短 2 步 | node --test port.test.js | PASS |
| CUP-03 | 交叉航标 | 13 块，最短 2 步 | node --test port.test.js | PASS |
| CUP-04 | 逆流相遇 | 13 块，最短 3 步 | node --test port.test.js | PASS |
| CUP-05 | 暗礁蓄势 | 16 块，最短 3 步 | node --test port.test.js | PASS |
| CUP-06 | 风暴之眼 | 14 块，最短 4 步 | node --test port.test.js | PASS |
| CUP-07 | 三种合击、边界和薄冰 | 合击限杯赛，重叠冰块仅碎冰一次 | node --test port.test.js | PASS |
| CUP-08 | 练习与金牌存档 | 练习不授金，重玩不降纪录，建材不变 | node --test port.test.js | PASS |
| CUP-09 | 风暴杯全程与主线恢复 | 6 金持久化，恢复第 2 关并继续获救 | node browser-check.cjs --storm-only | PASS |

## v0.8 星榜、适配接口与目录

| ID | 标题 | 预期 | 执行 | 状态 |
|---|---|---|---|---|
| RANK-01 | 同星并列与通关计数 | 名次 1、1、3、未上榜，通关数分别为 2、1、2、0 | node --test progression.test.js | PASS |
| RANK-02 | 档位隔离 | 蓝鲸沿用原键，四个档键独立，拒绝越界写入 | node --test progression.test.js | PASS |
| RANK-03 | 同机轮玩与补星 | 仅保留最高星，同星并列，四档换人正常 | node browser-check.cjs --rank-only | PASS |
| CHANNEL-01 | 社交授权和数据范围 | 未同意不提交，只传成绩，名单不返回主域 | node --test progression.test.js | PASS |
| CHANNEL-02 | 扩展包权益和未决交易 | 免费可用，取消不下单，支付返回不能自行开通 | node --test progression.test.js | PASS |
| SCALE-01 | 100 至 2000 条目录样本 | 每页至多 8 关，2000 条共 300 页，满星 6000 | node --test progression.test.js | PASS |
| SCALE-02 | 实际关卡元数据 | 四章顺序保持，拒绝重号和无效槽位 | node --test progression.test.js | PASS |
