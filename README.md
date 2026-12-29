# 拉我一把！ · 冰湾三消

竖屏单指解谜样片。玩家操作冰湾绞盘，消除挡板或滑动方块，让金球落入配重篮，救出海豹、企鹅和海龟。

**当前版本：v0.6.2（四章 24 关滑动三消主线 + 7 张每日棋盘 + 救援港 + 3 关原版拆扣对照）　｜　最后更新：2026-12-29**

[试玩第四章](tide.html#21) · [珊瑚海玩法与路线](珊瑚海.md) · [我的救援港](tide.html#port) · [玩法和奖励表](我的救援港.md) · [双舟港试玩](tide.html#17) · [下载离线版](冰湾三消-v0.6.2-离线试玩.zip) · [本版测试记录](docs/TEST_REPORT.md)

## 按角色阅读

| 角色 | 建议入口 |
|---|---|
| 想直接试玩 | [快速开始](#快速开始) · [策划书.md](策划书.md) |
| 策划 / 关卡设计 | [冰湾三消策划.md](冰湾三消策划.md)（第一章） · [极光航线.md](极光航线.md)（第二章） · [双舟港.md](双舟港.md)（第三章） · [珊瑚海](珊瑚海.md)（第四章） · [docs/REQUIREMENTS_TRACEABILITY.md](docs/REQUIREMENTS_TRACEABILITY.md) |
| 开发 / 维护 | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [项目评审报告.md](项目评审报告.md) |
| 测试 / QA | [docs/TEST_PLAN.md](docs/TEST_PLAN.md) · [docs/TEST_CASES.md](docs/TEST_CASES.md) · [docs/TEST_REPORT.md](docs/TEST_REPORT.md) |
| 发布 / 交付 | [docs/RELEASE.md](docs/RELEASE.md) · [CHANGELOG.md](CHANGELOG.md) · [docs/ROADMAP.md](docs/ROADMAP.md) |

## 快速开始

离线包解压后用现代浏览器直接打开。本地服务和源码测试需要 Node.js，验证版本为 v24.13.0。

| 方式 | 操作 | 入口 |
|---|---|---|
| 离线直接玩（推荐） | 解压后双击 `tide.html` | 本地文件，无需服务 |
| 三消本地服务 | 双击 `启动三消版.cmd`，或执行 `node tide-server.mjs` | `http://127.0.0.1:4189/`（可访问 `http://127.0.0.1:4189/tide.html#21` 直达第 21 关） |
| 原版拆扣服务 | 双击 `启动试玩.cmd`，或执行 `node server.mjs` | `http://127.0.0.1:4188/` |
| 运行单元测试 | `node --test` | 65 项规则与集成测试 |
| 运行全套检查 | `.\run-tests.ps1` | 语法 + 单测 + 离线包校验 + 分层日志 |

> 两个本地服务只监听回环地址 `127.0.0.1`，不对外网开放。

## 玩法速览

- **特殊方块说明**　[第 15 关试浮标](tide.html#15)。鼠标悬停、键盘聚焦或用手机轻点浮标、薄冰、海星都能查看效果。轻点同时选中，再点原块取消，点相邻块尝试交换。直接滑动保持原操作。破冰锤开启时轻点会直接敲击。查看规则不扣步、不影响三星。[桌面示例](tile-mouse.png) · [手机示例](tile-touch.png)

- **第四章「珊瑚海」**　点顶部关名打开航海图，选第 21 关。向下滑动绿海星，触发九格爆破。第 23 关无锤，第 24 关需同时满足配重和清星。救回四只小海龟，港口会长出珊瑚礁。
- **我的救援港**　左上房子或过关页进入。首通获得伙伴和建材，修建四项设施。旧档补领。三星解锁装饰，每日独立题目按周轮换。

- **主线三消（01–24 关）**：5 列 × 6 行，滑动或先后点按相邻方块，横竖三连消除、四连穿列、五连与交叉十字清场；结算后按列下落压紧，不随机补块。清空整列让金球入篮，第 05 关起每局一把破冰锤（无锤挑战除外），第 09 关起加入薄冰，第 13 关起粉色珍珠计 2 点，第 15 关起浮标横扫整行。第 17–20 关海豹、企鹅分别计重，第 18–20 关可以在放球前切换中列去向。一星通关，不看提示二星，达到 `par` 步三星。
- **原版拆扣（3 关对照）**：5 × 5 彩扣，点按拆掉相连同色组或横扫闪电，金球沿本列下落入篮。

## 目录结构

```text
拉我一把/
├─ README.md                  项目入口与文档导航
├─ CHANGELOG.md               版本变更记录
├─ CONTRIBUTING.md            开发规范与提交前检查
├─ 项目评审报告.md            全面评审与问题清单 F-01~F-09
├─ run-tests.ps1              统一测试入口（生成分层日志）
├─ 策划书.md                  v0.1 原版拆扣策划与验证
├─ 冰湾三消策划.md            第一章策划、关卡节奏与历史基线
├─ 极光航线.md                第二章机关、三星路线与验证
├─ 启动试玩.cmd / 启动三消版.cmd
├─ 冰湾三消-v0.6.2-离线试玩.zip 离线分发包
├─ 珊瑚海.md                  第四章玩法、挑战与验收路线
├─ docs/
│  ├─ ARCHITECTURE.md         架构与数据流
│  ├─ TEST_PLAN.md            测试计划与标准映射
│  ├─ TEST_CASES.json         数据驱动用例库（ID 唯一来源）
│  ├─ TEST_CASES.md           可读用例文档
│  ├─ TEST_REPORT.md          测试执行报告与缺陷记录
│  ├─ RELEASE.md              发布与交付流程
│  ├─ ROADMAP.md              里程碑与问题跟踪
│  └─ REQUIREMENTS_TRACEABILITY.md  需求→实现→测试追踪矩阵
├─ *.png                      策划与验收截图
├─ 我的救援港.md              v0.6 设施、装饰与每日挑战
└─ 源码
   ├─ index.html / demo.js / rules.js / server.mjs       原版
   ├─ tide.html / tide.css / tide.js / tide-rules.js /
   │  tide-levels.js / tide-server.mjs                    三消主线
   ├─ chart.js / reef-view.js                     航海图与海龟动画
   ├─ port-state.js / port-view.js                   港口规则和场景
   └─ 关卡验证.test.js / tide.test.js / port.test.js                     自动化测试
```

源码入口是 demo-app.js 与 tide-app.js，共享 bay-view.js。修改后按 [发布流程](docs/RELEASE.md) 生成提示表、前端包与离线包。已经打包的版本可以直接打开。

## 质量状态

| 指标 | 当前值 |
|---|---|
| 自动化测试 | 65 / 65 通过（`node --test`） |
| 语法检查 | 24 / 24 通过（`node --check`） |
| 离线包一致性 | 8 / 8 文件与源码逐字节一致 |
| 综合评审 | v0.3 历史评分 7.6 / 10，详见 [项目评审报告.md](项目评审报告.md) |
| 待补项 | 真机兼容、真人观察与移动端帧耗时，详见 [docs/ROADMAP.md](docs/ROADMAP.md) |

## 数据与隐私

成绩、当前关号、静音设置、港口工程和每日奖励仅保存在浏览器 `localStorage`（键 `seal.tide.v1`）。无账号、无广告、无体力、无服务端存档、无数据上传。离线文件与本地网址的浏览器存储互相隔离。

## 许可与归属

项目内原画、代码与策划为本样片独立设计；外部实拍短片仅用于设计参考，其素材未用于本样片。对外分发前由项目所有者确认许可条款。
