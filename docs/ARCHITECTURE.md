# 架构说明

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
