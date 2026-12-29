# 需求追踪矩阵（策划 → 实现 → 测试）

> 版本：v0.8　｜　更新日期：2026-12-30　｜　用例 ID 唯一来源：[docs/TEST_CASES.json](TEST_CASES.json)
> 作用：让每条已实现策划条款都能定位到代码与用例；新增需求时先在此登记再开发。

## 1　原版拆扣（v0.1，`策划书.md` 第 03–04 节）

| 需求 ID | 策划条款 | 实现位置 | 测试用例 ID | 状态 |
|---|---|---|---|---|
| REQ-O01 | 5×5 蓝/红/绿扣，四向相连同色一次拆除，斜角与空位不连，不补新扣 | `rules.js:removeGroup,play` · `demo-app.js:act` | ORG-04、ORG-05 | 已实现 / 单元通过 |
| REQ-O02 | 紫色闪电横扫所在行现存扣，可切断其它组连接 | `rules.js:removeGroup` · `demo-app.js:act` | ORG-06 | 已实现 / 单元通过 |
| REQ-O03 | 金球沿本列下落，整列空才入篮，每颗计 1，不重复计分 | `rules.js:topRow,score` | ORG-01~03、ORG-05 | 已实现 / 单元通过 |
| REQ-O04 | 三关最少步数分别为 3、3、4，失败线索与撤回 | `rules.js:levels,solve` · `demo-app.js:settle,back,hint` | ORG-01~03、GAP-05、GAP-06 | 规则通过 / UI 人工通过 |
| REQ-O05 | 静音、重玩、结算弹窗下移保留海豹画面 | `bay-view.js:tone 与 demo-app.js:start,settle` · `index.html` | GAP-06 | 人工通过 |

## 2　三消主线（v0.2–v0.3，`冰湾三消策划.md`、`极光航线.md`）

| 需求 ID | 策划条款 | 实现位置 | 测试用例 ID | 状态 |
|---|---|---|---|---|
| REQ-T01 | 5×6 棋盘，滑动或先后点按相邻方块；过空格、出界、同色、无三连不扣步 | `tide-app.js:choose,perform,pointerMove` · `tide-rules.js:near,move` | TIDE-02、GAP-05 | 规则通过 / UI 人工通过 |
| REQ-T02 | 同色横竖 ≥3 消除；四连清换入格所在列；五连或交叉以交点/换入点十字清行列；光束扫中不额外生特效 | `tide-rules.js:matches,beam,collapse` | TIDE-03、TIDE-L04、TIDE-L16 | 已实现 / 通过 |
| REQ-T03 | 按列压紧不补块，自动连消只用一步；清空整列金球入篮 | `tide-rules.js:collapse,count` · `tide-app.js:scene` | TIDE-L01~20、TIDE-07 | 已实现 / 通过 |
| REQ-T04 | 拖动跟手预览首轮消除金框、无效红框回弹；动画锁禁止连点 | `tide-app.js:pointerMove,drawBoard,perform` | GAP-05 | 人工通过 |
| REQ-T05 | 第 05 关起每局一把破冰锤，消耗一步敲掉任一块（含冰罩），可继续开路 | `tide-levels.js` · `tide-rules.js:move` · `tide-app.js:tool` | TIDE-04、TIDE-05、TIDE-L05~16 | 已实现 / 通过 |
| REQ-T06 | 第 09 关起薄冰：首次命中只碎冰，冰罩随方块移动，锤击可连冰带块敲掉 | `tide-rules.js:ice,collapse` · `tide-app.js:piece` | TIDE-06、TIDE-07、TIDE-L09~12 | 已实现 / 通过 |
| REQ-T07 | 第 13 关起粉色珍珠值 2 点、金球 1 点，按总配重点数判胜，超额照实显示 | `tide-levels.js` `pearls` · `tide-rules.js:weight,count` · `tide-app.js:pearl,cargo` | TIDE-08、TIDE-L13~16 | 已实现 / 通过 |
| REQ-T08 | 第 15 关起浮标：消除、光束、锤击引发所在行横扫，同轮重复命中只算一次 | `tide-rules.js:buoy,collapse` · `tide-app.js:piece,drawBoard` | TIDE-09、TIDE-10、TIDE-L15~16 | 已实现 / 通过 |
| REQ-T09 | 步数上限 `par + 1`；全部 20 关可用 `par` 步三星通关 | `tide-levels.js` · `tide-rules.js:solve` | TIDE-L01~20、GAP-06 | 已实现 / 通过 |
| REQ-T10 | 通关一星、无有效提示二星、再用 `par` 步以内三星；撤回不消提示记录 | `tide-app.js:settleTide,advise,rewind` | GAP-03、GAP-06 | 人工通过 |
| REQ-T11 | 失败优先判获救，再判无合法操作或步数耗尽；提示先查剩余步数内是否有解 | `tide-app.js:settleTide,advise` · `tide-rules.js:options 与 tide-state.js:hint` | TIDE-05、GAP-06 | 规则通过 / UI 人工通过 |
| REQ-T12 | 撤回恢复棋盘、球篮顺序、步数和锤子；刷新从该关开头开始 | `tide-app.js:rewind,load` | GAP-03 | 人工通过 |
| REQ-T13 | 本机存档 `seal.tide.v1`：最高星级、当前/下个关、静音；旧 8 / 16 关通关存档进下一章 | `tide-state.js:restore 与 tide-app.js:save,load` | GAP-01、GAP-02、GAP-06 | 自动化通过 |
| REQ-T14 | 选关页三章标签、星级与 `par` 步标注、原版入口链接；`#9` 关号直达并清除哈希 | `tide-app.js:map,followLink` · `tide.css` | GAP-06 | 人工通过 |
| REQ-T15 | 首关默认教学箭头不算提示；第 9 关教学箭头与章节开场提示 | `tide-app.js:load(0),load(8)` · `demo-app.js:announce` | GAP-06 | 人工通过 |

## 3　工程与交付需求

| 需求 ID | 条款 | 实现位置 | 测试用例 ID | 状态 |
|---|---|---|---|---|
| REQ-E01 | 两个本地服务仅监听 `127.0.0.1`、白名单路由、GET/HEAD 限制、`--open` 启动浏览器 | `server.mjs`、`tide-server.mjs` | GAP-04 | 自动化通过 |
| REQ-E02 | 离线试玩包解压即玩，与当前源码逐字节一致 | `冰湾三消-v0.5-离线试玩.zip` | `run-tests.ps1` 阶段 3（8 文件） | 已通过 |
| REQ-E03 | 无账号、无广告、无体力、无服务端存档、无数据上传 | 全项目 | 人工审查 | 已确认 |
| REQ-E04 | 已打包的运行时免安装，Node v18+ 与现代浏览器可运行 | `package.json` 不存在（刻意保持） | `node --check` 22/22 | 已通过 |

## 双舟港验收

| 需求 | 实现 | 测试 |
|---|---|---|
| REQ-H01 独立双目标与四关最短步数 | tide-levels.js / tide-rules.js | TIDE-L17–20、PORT-01 |
| REQ-H02 分流、锁定、撤回、方向预览 | tide-app.js / tide-rules.js | PORT-02、GAP-03、GAP-05 |
| REQ-H03 限步提示与方向推荐 | tide-state.js / build-hints.cjs | PORT-03、PORT-04、GAP-07 |

## 救援港验收

| 需求 | 实现 | 测试 |
|---|---|---|
| REQ-B01 旧存档首通补领及常驻伙伴 | port-state.js / tide-state.js | BAY-01、BAY-05 |
| REQ-B02 四项工程、烟花与支出上限 | port-state.js / port-view.js | BAY-02、BAY-04、BAY-05 |
| REQ-B03 连续日奖励与去重 | port-state.js | BAY-03、BAY-05 |
| REQ-B04 独立每日题及提示预计算 | build-hints.cjs / tide-app.js | DAILY-01–07、PORT-03 |
| REQ-B05 临时离开主线、回港、恢复与互动 | tide-app.js / port-view.js | BAY-05 |

## 珊瑚海验收

| 需求 | 实现 | 测试 |
|---|---|---|
| REQ-R01 四张新棋盘与三星最短解 | tide-levels.js / build-hints.cjs | TIDE-L21–24、PORT-03 |
| REQ-R02 海星色彩、范围与双向连锁 | tide-rules.js / tide-app.js | REEF-01、REEF-02 |
| REQ-R03 无锤与双重终局条件 | tide-levels.js / tide-rules.js | REEF-03、REEF-04、REEF-06 |
| REQ-R04 20 关旧档、海龟与珊瑚解锁 | tide-state.js / port-state.js / reef-view.js / port-view.js | REEF-05、REEF-06 |
| REQ-R05 四章选关、进度显示与名册直达 | chart.js / tide.css / tide-app.js | REEF-06、GAP-06 |
| REQ-R06 特殊块说明，主线及每日题的键盘、鼠标和触屏操作 | tide-app.js / tide.css / tide.html | TIP-01 |

## 航海图兼容性

REQ-R07 由 tide.html 和 tide.css 实现。航海图按竖屏游戏区缩放，旋转后关卡和底部按钮保持可见，使用 MAP-01 回归。

## 风暴杯验收

| 需求 | 实现 | 测试 |
|---|---|---|
| REQ-C01 六场可达金牌及限步提示 | port-state.js / build-hints.cjs | CUP-01–06、PORT-03 |
| REQ-C02 三类合击、范围预览与连消计数 | tide-rules.js / storm-view.js / tide-app.js | CUP-01–07、CUP-09 |
| REQ-C03 练习与金牌分开保存、港口奖励 | tide-state.js / port-state.js / port-view.js | CUP-08、CUP-09 |
| REQ-C04 主线暂存、退赛恢复与地图入口 | chart.js / tide-app.js | CUP-09、MAP-01 |

## v0.8 星星榜与扩展边界

R08-1 位于 progression.js、tide-app.js 和 port-view.js，R08-3 位于 progression.js、tide-levels.js 和 chart.js。R08-2、R08-4 对应 channels.js 的本地接口测试。真实渠道、收费与 25 关以后内容按[扩展规划](../扩展规划.md)另行验收。

| 编号 | 需求与验收 | 用例 |
|---|---|---|
| R08-1 | 同机按每关最高星求和，同星并列，通关数按不同关计，档案隔离且保留旧档 | RANK-01、RANK-02、RANK-03 |
| R08-2 | 好友榜只交给授权的渠道展示，无渠道或拒绝时无数据流出 | CHANNEL-01 |
| R08-3 | 关卡标识、扩容分页、难度分层和接球槽位校验；容量样本与正式内容分别统计 | SCALE-01、SCALE-02 |
| R08-4 | 付费内容需独立权益，离线默认不购买、不解锁收费包 | CHANNEL-02 |

## 4　未实现 / 规划中需求（不纳入当前验收）

| 规划 | 来源 | 前置门槛 |
|---|---|---|
| 无剧透战绩分享 | `策划书.md` 第 06 节、`冰湾三消策划.md` 扩展规划 | 自愿重玩验证通过 |
| 微信小游戏适配、跨端存档、平台合规 | `策划书.md` 第 07 节 | 出现真实跨端需求后 |
