# 架构说明

## v0.8 星榜与扩容边界

| 模块 | 已实现 | 待改造 |
|---|---|---|
| progression.js | active、select 和 key 定位四个本机档。rank 只累加有效主线最高星，同星共享名次。catalog 建立 ID 索引和每页至多八关的目录 | 存档仍按位置，切换目录前先迁移 |
| tide-app.js、port-view.js | #rank 经港口打开原生对话框。每页启动时确定写入键，确认切换才重载。存储失效禁止切换 | 同档多页合并、换机和身份绑定 |
| tide-levels.js、chart.js | 显式关卡 ID、章节、档位，航海图读取章节起点。特殊限制优先显示 | 新章布局、按需载入、三篮和分区图鉴 |
| channels.js | 可注入 social 和 commerce。仅返回状态，缺少提供方时免费内容可用。当前游戏无外部提供方 | 开放数据域、服务端复演、订单、退款、恢复与合规验证 |
| audit-levels.cjs | 从正式规则逐关统计起手选择 | 真人操作与流失观察 |

[关卡生产与存档升级](关卡生产方案.md) · [渠道边界与服务端设计](平台与后端契约.md) · [需求追踪](REQUIREMENTS_TRACEABILITY.md)

## v0.7 风暴杯

- port-state.js 的 cup 配置独立于主线和每日题。主线、每日、风暴杯按此顺序拼接为 37 张棋盘。预计算提示表共 879 条，其中杯赛 91 条。使用提示只优化通关步数，夺金可行性由测试枚举所有限步路径另行验证。
- tide-rules.js 的 move 和 options 通过可选 storm 参数开启合击。两件道具直接交换时优先走 fusion，按交换后坐标计算十字、两格菱形或三排范围。collapse 统一执行连锁与去重。cleared 统计一次操作所有轮次的实际消除数。storm-view.js 消费规则命中集合与爆心，不参与判胜。
- tide-app.js 中 dailyDay 取 null、日序或 'cup' 分别代表主线、每日、杯赛。进入副玩法时保存一份页面内的主线快照，杯赛内切换场次或重开不覆盖快照。回港恢复。杯赛沿用撤回快照中的 combo 记录单步最高消除量，使用提示资格不回退。直达链接 #cup 和 #cup1 至 #cup6 不改变主线关号。
- seal.tide.v1 增加顶层 cup 数组，每场记录 best 和 gold。旧档缺失时补空成绩，按关卡上限验证。胜利才更新。港口特效由金牌总数派生，不扣建材，不增加主线星数或每日进度。杯赛没有云端排名。
- 后续新增场次需要同步调整直达路由、奖牌总数、选关页容量与奖励档位。目前这部分按固定六场实现。

## v0.6 珊瑚海

| 模块 | 职责与约束 |
|---|---|
| tide-levels.js | 21–24 使用海龟舞台。`challenge` 可取 `noHammer` 或 `clearStars`，前者将初始锤子设为 false，后者追加清场条件。有效步数仍为最短步数加一 |
| tide-rules.js | E–H 经 color 转成 A–D 匹配。collapse 在同一 Set 中追加浮标整行和海星九格，按棋盘裁边。每格仅处理一次，随后统一破冰、压列和连消。round.bursts 保存爆心索引。won 同时供求解、预计算、判胜调用 |
| reef-view.js / tide-app.js | 每帧按原棋盘与当轮结果画升降和爆破。终关配重满且仍有海星时升到 77%，最后一颗海星消失后补完升程。星数从棋盘重算，撤回和每日题返回无需额外计数器 |
| chart.js / tide.css | 关卡分组起点为 0、8、16、20。地图画布和 DOM 按钮共享坐标，切换章节不影响棋盘，点关卡才载入新局。绘制与港口模块统一编入 tide.js |
| tide-state.js / port-state.js / port-view.js | 存档键仍为 seal.tide.v1。长度 20 且第 20 关已过时进入第 21 关，其余保留有效关号。以 best 下标 0–19 对应海豹、16–19 另加企鹅、20–23 对应海龟。四只齐聚按已过关状态派生珊瑚礁，不增加付费或货币字段 |

本版提示表按主线 0–23、每日 24–30 编排。运行时用主线长度计算每日偏移。两个挑战的限制在求解时即生效。更换关卡或规则后执行 node build-hints.cjs，再执行 node bundle.cjs。后续扩关还需更新航海图分组、动物种类及港口位置，当前布局只覆盖四章。

以下按历史版本记录。

## v0.5 港口与每日挑战

port-state.js 定义建材、伙伴、三星装饰、每日记录与 7 张轮换棋盘。port-view.js 通过共享视图工厂绘制港口，它通过回调接收保存、回到主线、开始挑战及名册操作。bundle.cjs 将两者封装到 tide.js，不增加运行时请求。

主线与每日棋盘共用 Tide.move 和演出。提示表 0–19 对应主线，20–26 对应每日题。tide-state.js 还原基础数据，Port.restore 校验新增字段。主线关号不随每日题改变。临时快照只存在当前页面内存。点名册选关会结束当前局。

每日奖励按本地日历日计算。按开局日归属，同日只发一次，日期回退早于最后领取日时不补领。余额从主线通关数加每日累计再扣工程和烟花得出。未实现跨端同步或服务器校时。

## v0.4 架构基线

- 规则层 tide-rules.js 用 lane、loads、won 和 routes 计算分流、逐篮得分、胜负和可选方向。原版使用 rules.js。两者均可在 Node 环境独立验证。
- 第 17 关后增加 targets、start、switchable。第三列只能一次性出球，出球前可自由选择，出球后固定。当前棋盘与锁定方向能还原配重。历史快照保存 board、side、basket、hammer、combo。撤回不清空提示使用记录。
- build-hints.cjs 按关卡和分流方向遍历限步内可达状态。键由方向、锤子、棋盘组成，值记录最短剩余步数和下一手。tide-state.js 在运行时比较可选方向，若需先改道则给出说明。没有继续深搜的回退路径。
- 视图工厂 bay-view.js 接收静音读取函数，创建独立绘制和音频实例。demo-app.js 和 tide-app.js 的闭包各自保有游戏状态。bundle.cjs 生成 demo.js 和 tide.js，页面只加载对应玩法及其规则与关卡，保留离线直接打开能力。
- local-server.mjs 为两个入口建立服务，按资源清单响应本机请求。启动时匹配游戏名和版本。运行时无需第三方包，浏览器回归脚本需 Playwright。

---

## v0.3 历史记录

> 对应代码基线：v0.3（2026-12-29）　｜　评审中的架构问题编号见 `项目评审报告.md` 与 `docs/ROADMAP.md`

## 1　架构定位

本项目为零依赖、零构建的静态 Web 应用，包含两个可独立进入的游戏入口与一套共享的 Canvas 绘制/音效层。核心设计目标是**规则可穷举验证、演出与提示同源、离线可运行**。

## 2　模块职责

| 模块 | 层次 | 职责 | 外部依赖 |
|---|---|---|---|
| `rules.js` | 原版规则引擎 | 25 格连通组、闪电横扫、金球下落计分、`solve` 提示搜索 | 无 DOM |
| `tide-rules.js` | 三消规则引擎 | 30 格匹配/光束/冰罩/浮标/锤击、逐轮结算、`options`/`solve` | 无 DOM |
| `tide-levels.js` | 关卡配置 | 16 关棋盘、球数、目标、`par`、教学与线索、珍珠列；生成 `moves/hammer` | 无 |
| `demo.js` | 共享表现层 + 原版主控 | Canvas 矢量绘制、海豹/绞盘/波浪/方块、WebAudio、按钮工厂、全局状态与原版交互循环 | DOM、上述状态 |
| `tide.js` | 三消主控 | 拖动/点按、破冰锤、撤回、提示、星级与存档、选关面板、逐轮动画调度 | `Tide`、`TideLevels`、`demo.js` |
| `index.html` / `tide.html` | 入口装配 | 画布、无障碍状态区、弹窗与脚本加载顺序 | — |
| `tide.css` | 三消样式扩展 | 触控禁选、夜间主题、选关/手册面板布局 | `tide.html` 内联样式 |
| `server.mjs` / `tide-server.mjs` | 本地静态服务 | 回环监听、白名单路由、GET/HEAD 限制、`--open` 启动浏览器 | Node 内置模块 |
| `关卡验证.test.js` / `tide.test.js` | 自动化测试 | 规则不变量、最少步数、机关组合与非法输入 | `node:test` |

## 3　依赖关系与加载顺序

```text
原版：index.html → rules.js → demo.js（isTide=false，自行 start(0) + frame()）

三消：tide.html → tide-rules.js → tide-levels.js → demo.js（isTide=true，不自动启动）
                                                → tide.js（load() + tick()）
```

`demo.js` 在加载时读取 `document.body.hasAttribute('data-tide')` 决定是否为 `skins` 补上紫色菱形 `D`、是否绑定原版按钮与启动 `frame()`。`tide.js` 随后复用 `demo.js` 暴露的顶层变量与绘制函数，并接管游戏循环。

## 4　核心数据流（三消主线）

```text
用户滑动 / 点按 / 锤击
        │
        ▼
tide.js: perform(action)
        │  调用 Tide.move(board, action, hammer)
        ▼
tide-rules.js: move() ──► matches() → collapse() → 循环至稳定
        │  返回 { board, hammer, rounds:[{before, after, hit, beams, cracked, waves, drops, from, to}] }
        ├──► 动画：scene() 按 round.begin / duration 逐轮播放；hud() 按 points 驱动绞盘与海豹
        ├──► 结算：settleTide() 判定胜利 / 无路 / 步数耗尽，写 localStorage
        └──► 提示：advise() 调用 Tide.solve()，搜索 options() 返回最短路径
```

**关键不变量**：提示搜索、实际落子与单元测试共用 `Tide.move()`，因此不存在"提示与画面结果不一致"的分叉。每轮 `rounds` 满足 `hit.length - cracked.length + drops.length === before.replaceAll('.','').length`，列内始终为 `^\.*[A-Da-d1-4]*$`（无悬空块）。

## 5　状态与存档模型

- 运行时状态由 `demo.js` 顶层变量承载（`number/level/board/historySteps/anim/hinted/hover/message/muted/audioCtx/buttons/finished`），`tide.js` 额外维护 `hammer/armed/drag/selected/usedHint/combo/basket/saved`。
- 撤回栈 `historySteps` 保存 `{board, hammer, combo, basket}`，不恢复 `usedHint`（保证"用过提示不因撤回而消星"）。
- 持久化键 `seal.tide.v1`：`{ best: number[16], current: number, silent: boolean }`；读入时校验星级 ∈ {1,2,3}、`current` 合法，损坏数据回退默认值；旧版 `best.length === 8 && best[7]` 时把 `current` 迁移到 8（第 9 关）。
- 星级：`usedHint ? 1 : historySteps.length <= level.par ? 3 : 2`；刷新从当前关开头开始，不恢复中途棋盘。

## 6　服务层设计

两个服务共享同一模式：`createServer` + `Object.hasOwn(files, pathname)` 白名单 + 仅 `GET`/`HEAD`（其余 405）+ `statSync`/`createReadStream` + `Cache-Control: no-cache`。监听 `127.0.0.1`，`--open` 在 Windows 下调用 `rundll32.exe url.dll,FileProtocolHandler` 打开默认浏览器；`EADDRINUSE` 时先校验已有服务的页面标题再决定是否复用。

## 7　架构债与演进方向

| 编号 | 问题 | 演进方案 |
|---|---|---|
| F-02 | `demo.js` 与 `tide.js` 通过全局变量和 `data-tide` 分支隐式耦合 | 拆出 `_render.js`（纯绘制与音效）与 `_config.js`（常量），两个入口各自持有状态对象 |
| F-01 | `Tide.solve()` 在主线程同步深搜（实测最长 317.7ms） | 加搜索节点预算/超时，或预计算逐关解法表并缓存 |
| F-04 | 空 catch 静默吞异常、服务端错误统一 404 | 分级日志 + 区分 ENOENT 与其他错误 |
| — | 关卡数增长后提示搜索空间上升 | 离线构建期校验最短解，运行时只查表或限深搜索 |

演进须保证：规则与演出同源、两个入口可独立运行、不引入构建步骤（除非进入平台化阶段）。
