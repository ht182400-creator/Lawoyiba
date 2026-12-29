# 需求追踪矩阵（策划 → 实现 → 测试）

> 版本：v0.3　｜　更新日期：2026-12-29　｜　用例 ID 唯一来源：[docs/TEST_CASES.json](TEST_CASES.json)
> 作用：让每条已实现策划条款都能定位到代码与用例；新增需求时先在此登记再开发。

## 1　原版拆扣（v0.1，`策划书.md` 第 03–04 节）

| 需求 ID | 策划条款 | 实现位置 | 测试用例 ID | 状态 |
|---|---|---|---|---|
| REQ-O01 | 5×5 蓝/红/绿扣，四向相连同色一次拆除，斜角与空位不连，不补新扣 | `rules.js:removeGroup,play` · `demo.js:act` | ORG-04、ORG-05 | 已实现 / 单元通过 |
| REQ-O02 | 紫色闪电横扫所在行现存扣，可切断其它组连接 | `rules.js:removeGroup` · `demo.js:act` | ORG-06 | 已实现 / 单元通过 |
| REQ-O03 | 金球沿本列下落，整列空才入篮，每颗计 1，不重复计分 | `rules.js:topRow,score` | ORG-01~03、ORG-05 | 已实现 / 单元通过 |
| REQ-O04 | 三关最少步数分别为 3、3、4，失败线索与撤回 | `rules.js:levels,solve` · `demo.js:settle,back,hint` | ORG-01~03、GAP-05、GAP-06 | 规则通过 / UI 人工通过 |
| REQ-O05 | 静音、重玩、结算弹窗下移保留海豹画面 | `demo.js:tone,start,settle` · `index.html` | GAP-06 | 人工通过 |

## 2　三消主线（v0.2–v0.3，`冰湾三消策划.md`、`极光航线.md`）

| 需求 ID | 策划条款 | 实现位置 | 测试用例 ID | 状态 |
|---|---|---|---|---|
| REQ-T01 | 5×6 棋盘，滑动或先后点按相邻方块；过空格、出界、同色、无三连不扣步 | `tide.js:choose,perform,pointerMove` · `tide-rules.js:near,move` | TIDE-02、GAP-05 | 规则通过 / UI 人工通过 |
| REQ-T02 | 同色横竖 ≥3 消除；四连清换入格所在列；五连或交叉以交点/换入点十字清行列；光束扫中不额外生特效 | `tide-rules.js:matches,beam,collapse` | TIDE-03、TIDE-L04、TIDE-L16 | 已实现 / 通过 |
| REQ-T03 | 按列压紧不补块，自动连消只用一步；清空整列金球入篮 | `tide-rules.js:collapse,count` · `tide.js:scene` | TIDE-L01~16、TIDE-07 | 已实现 / 通过 |
| REQ-T04 | 拖动跟手预览首轮消除金框、无效红框回弹；动画锁禁止连点 | `tide.js:pointerMove,drawBoard,perform` | GAP-05 | 人工通过 |
| REQ-T05 | 第 05 关起每局一把破冰锤，消耗一步敲掉任一块（含冰罩），可继续开路 | `tide-levels.js:19` · `tide-rules.js:move` · `tide.js:tool` | TIDE-04、TIDE-05、TIDE-L05~16 | 已实现 / 通过 |
| REQ-T06 | 第 09 关起薄冰：首次命中只碎冰，冰罩随方块移动，锤击可连冰带块敲掉 | `tide-rules.js:ice,collapse` · `tide.js:piece` | TIDE-06、TIDE-07、TIDE-L09~12 | 已实现 / 通过 |
| REQ-T07 | 第 13 关起粉色珍珠值 2 点、金球 1 点，按总配重点数判胜，超额照实显示 | `tide-levels.js` `pearls` · `tide-rules.js:weight,count` · `tide.js:pearl,cargo` | TIDE-08、TIDE-L13~16 | 已实现 / 通过 |
| REQ-T08 | 第 15 关起浮标：消除、光束、锤击引发所在行横扫，同轮重复命中只算一次 | `tide-rules.js:buoy,collapse` · `tide.js:piece,drawBoard` | TIDE-09、TIDE-10、TIDE-L15~16 | 已实现 / 通过 |
| REQ-T09 | 步数上限 `par + 1`；全部 16 关有且仅能以 `par` 步三星通关 | `tide-levels.js:19` · `tide-rules.js:solve` | TIDE-L01~16、GAP-06 | 已实现 / 通过 |
| REQ-T10 | 通关一星、无有效提示二星、再用 `par` 步以内三星；撤回不消提示记录 | `tide.js:settleTide,advise,rewind` | GAP-03、GAP-06 | 人工通过 |
| REQ-T11 | 失败优先判获救，再判无合法操作或步数耗尽；提示先查剩余步数内是否有解 | `tide.js:settleTide,advise` · `tide-rules.js:options,solve` | TIDE-05、GAP-06 | 规则通过 / UI 人工通过 |
| REQ-T12 | 撤回恢复棋盘、球篮顺序、步数和锤子；刷新从该关开头开始 | `tide.js:rewind,load` | GAP-03 | 人工通过 |
| REQ-T13 | 本机存档 `seal.tide.v1`：最高星级、当前/下个关、静音；旧 8 关存档迁移到第 9 关 | `tide.js:6-18,save,load` | GAP-01、GAP-02、GAP-06 | 人工通过 / 待自动化 |
| REQ-T14 | 选关页两章标签、星级与 `par` 步标注、原版入口链接；`#9` 关号直达并清除哈希 | `tide.js:map,followLink` · `tide.css` | GAP-06 | 人工通过 |
| REQ-T15 | 首关默认教学箭头不算提示；第 9 关教学箭头与章节开场提示 | `tide.js:load(0),load(8)` · `demo.js:announce` | GAP-06 | 人工通过 |

## 3　工程与交付需求

| 需求 ID | 条款 | 实现位置 | 测试用例 ID | 状态 |
|---|---|---|---|---|
| REQ-E01 | 两个本地服务仅监听 `127.0.0.1`、白名单路由、GET/HEAD 限制、`--open` 启动浏览器 | `server.mjs`、`tide-server.mjs` | GAP-04 | 人工实测通过 / 待自动化 |
| REQ-E02 | 离线试玩包解压即玩，与当前源码逐字节一致 | `冰湾三消-v0.3-离线试玩.zip` | `run-tests.ps1` 阶段 3（8 文件） | 已通过 |
| REQ-E03 | 无账号、无广告、无体力、无服务端存档、无数据上传 | 全项目 | 人工审查 | 已确认 |
| REQ-E04 | 零依赖、零构建，Node v18+ 与现代浏览器可运行 | `package.json` 不存在（刻意保持） | `node --check` 9/9 | 已通过 |

## 4　未实现 / 规划中需求（不纳入当前验收）

| 规划 | 来源 | 前置门槛 |
|---|---|---|
| 17–20 关「双舟港」双配重篮与分流板 | `冰湾三消策划.md` 扩展规划、`极光航线.md` 下一阶段 | `docs/ROADMAP.md` M3 |
| 港口常驻动物、灯塔玻璃、每日挑战与无剧透分享 | `策划书.md` 第 06 节、`冰湾三消策划.md` 扩展规划 | 自愿重玩验证通过 |
| 微信小游戏适配、跨端存档、平台合规 | `策划书.md` 第 07 节 | 出现真实跨端需求后 |
