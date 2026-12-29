# 发布与交付文档

## v0.8 发布入口

在项目根目录用 PowerShell 执行 ./release.ps1。它运行 node build-hints.cjs、node bundle.cjs 和 node --test，按 offline-files.json 生成临时包，逐个比对 SHA-256 后更新本版压缩包。不要直接编辑生成文件 tide.js、demo.js、tide-hints.js。

执行 ./run-tests.ps1 可验证语法、单元和集成用例、提示表、打包结果与归档内容。额外加 -Browser 会启动独立浏览器上下文，需可解析的 playwright 包和配套 Chromium。无需浏览器依赖即可玩。日志位于 logs。

分发 [v0.8 离线包](../冰湾三消-v0.8-离线试玩.zip)。解压后打开 tide.html，index.html 为原版对照。服务模式需先运行 node tide-server.mjs，再进入 http://127.0.0.1:4189/tide.html?v=08#rank 。已启动的旧服务仍可读取更新的八个文件，新增响应头仅在新服务进程中生效。

解压验收时检查标题出现「同机星星榜 v0.8」，从港口点星星榜，新建赤狐再切回蓝鲸，核对原档。再从港口进入风暴杯并检查首场夺金与退赛，再打开第四章两种挑战，确认第 24 关配重已满而仍有海星时不结算。使用同一浏览器与本机地址可延续旧档，file:// 与 HTTP、不同端口的存档相互独立。避免旧标签页和新版同时写入同一个存档。

修改主线后执行 `node audit-levels.cjs`，以 UTF-8 保存输出到主线难度审计.md。使用 `node browser-check.cjs --rank-only` 单独检查分档。线上和离线均不配置支付或好友服务。回退 v0.7 时仅能看到蓝鲸档，请保留其他档存储键并避免多标签同时写入。

---

## v0.3 历史记录

> 版本：v0.3　｜　更新日期：2026-12-29　｜　适用：本地试玩交付、离线包分发与静态托管

## 1　交付物清单

| 交付物 | 用途 | 必须同步 |
|---|---|---|
| 源码与入口（`*.html`、`*.js`、`*.mjs`、`*.css`、`*.cmd`） | 本地运行与静态托管 | 是 |
| `冰湾三消-v0.3-离线试玩.zip` | 解压即玩的离线分发包（含 8 个文件） | **每次发版必须重生成并逐字节校验** |
| 策划与评审文档（3 份策划 + `项目评审报告.md`） | 设计依据与质量结论 | 规则变化时同步 |
| 项目管理文档（`README.md`、`CHANGELOG.md`、`CONTRIBUTING.md`、`docs/`、`run-tests.ps1`） | 维护与审计 | 版本/流程变化时同步 |
| `*.png` 截图 | 文档视觉佐证 | 玩法变化时补新图 |

离线包内含 8 个文件：`tide.html`、`tide.css`、`tide.js`、`tide-rules.js`、`tide-levels.js`、`demo.js`、`index.html`、`rules.js`。不含服务端脚本、测试与截图。

## 2　发布前检查清单

1. `.\run-tests.ps1` 全绿（9 项语法 + 32 项单测 + 8 个离线包文件一致），留存 `logs/test_*.log`。
2. 逐关最短解与 `par` 未变化；若新增关卡，已按 `CONTRIBUTING.md` 第 3 节补全测试与用例库 ID。
3. 重新生成离线包并核对 8/8 一致（见第 3 节）。
4. 文档同步：`README.md` 版本、`CHANGELOG.md` 新增条目、`极光航线.md` 三星路线、`docs/TEST_REPORT.md` 日志路径与结果、`docs/ROADMAP.md` 问题状态、`.codebuddy/memory/YYYY-MM-DD.md`。
5. 脱敏自检：所有新文档、日志与提交信息不得包含本机绝对路径、本机用户名与主机名、SSH 公钥/私钥内容与密钥指纹；外部链接使用 `<owner>/<repo>` 等占位符。
6. 评审 P1 问题（F-01~F-03）在对外正式发布前应有明确处理或书面豁免。

## 3　离线包生成与校验

在项目根目录执行（PowerShell 5.1+）：

```powershell
$files = @('tide.html','tide.css','tide.js','tide-rules.js','tide-levels.js','demo.js','index.html','rules.js')
$zip = '冰湾三消-v0.3-离线试玩.zip'
if (Test-Path $zip) { Remove-Item -LiteralPath $zip -Confirm:$false }
Compress-Archive -Path $files -DestinationPath $zip -CompressionLevel Optimal
```

生成后运行 `.\run-tests.ps1`，其第 3 阶段会逐字节比对 zip 内 8 个文件与工作区同名文件，输出 `PASS 离线包 :: 一致 <文件名>`。若出现 `FAIL`，说明源码已更新而包未重建，禁止发布。

> 注意 `Compress-Archive` 在部分 Windows 区域设置下对中文文件名的编码可能与旧版解压工具不兼容；当前包仅含 ASCII 文件名，可安全跨平台解压。

## 4　运行与部署方式

| 场景 | 方式 | 说明 |
|---|---|---|
| 玩家离线试玩 | 解压 zip，双击 `tide.html` | 无需 Node、无需联网；浏览器 `localStorage` 与网址版隔离 |
| 开发本地试玩 | `启动三消版.cmd` 或 `node tide-server.mjs` | `http://127.0.0.1:4189/`；`#9` 可直达第 9 关 |
| 原版对照 | `启动试玩.cmd` 或 `node server.mjs` | `http://127.0.0.1:4188/` |
| 静态托管 | 上传源码目录至任意静态托管 | 无服务端逻辑；建议 HTTPS 以保证音频与存储行为一致；两个 `.mjs` 服务仅用于本地 |

两个 `.mjs` 服务只监听 `127.0.0.1`，白名单路由且拒绝非 GET/HEAD；如需公网部署，使用外部静态服务器而非直接暴露这两个脚本。

## 5　验收门槛

| 类别 | 门槛 | 当前状态 |
|---|---|---|
| 自动化 | `run-tests.ps1` 全绿，32/32 单测 + 8/8 离线包一致 | 已达成 |
| 规则 | 16 关最短解与 `par` 一致，机关不变量成立 | 已达成 |
| 交互 | Chromium 390×844 与 320×568 主路径通过 | 人工已达成，待自动化 |
| 真机 | iOS Safari / 安卓 Chrome / 微信内浏览器 | **未测**（GAP-08 / F-06） |
| 性能 | 提示 `solve < 50ms`、无掉帧 | **未达标**（F-01，实测 139.2 / 317.7ms） |
| 用户 | 10 名新玩家首轮观察（见 `策划书.md` 第 07 节） | **未执行** |

## 6　版本追溯与回滚

- 每次发布在 `CHANGELOG.md` 记录版本、日期、变更与验证结论；`git log` 保留提交历史。
- 回滚时切回上一已验证提交，并同步恢复对应版本的离线 zip；若仅离线包损坏，用第 3 节命令从当前源码重建即可。
- 用户存档键 `seal.tide.v1` 保持向后兼容；任何存档结构变更必须先写迁移逻辑并补 `GAP-01` / `GAP-02` 用例，禁止直接丢弃旧星级。
