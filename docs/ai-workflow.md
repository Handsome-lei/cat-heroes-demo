# AI 工作流说明

本文件记录 AI 在本 Demo 中实际承担的工作，以及证据所在位置。原则是：AI 负责加速，人负责判断；只记录真实发生的过程。

## 当前状态

- 已完成：工程与证据骨架、固定种子 RNG、规则引擎、可玩的 H5 战斗界面、自动化测试和浏览器布局检查；v0.2 数值改动、v0.4 蓄力反震机制、v0.6 重击附带虚弱机制、v0.7 风刃抽 2、v0.8 治疗选猫修复、v0.9 护盾跨回合保留与 `shield-saver` Bot、模拟器与 20/1000 局报告已落库。
- **平衡状态**：v0.2 复核未通过；v0.3 用机制修正；v0.4 反震移到蓄力阶段；v0.5 加入虚弱；v0.6 虚弱改重击；v0.7 风刃抽 2；v0.8 治疗选猫修复；v0.9 护盾跨回合保留并新增会留盾的 `shield-saver`。v0.9 `balanced` 仍为 20 局 65.0%（13/20）、1000 局 54.4%——原五个 Bot 的胜率完全不变；`shield-saver` 20 局 60.0%、1000 局 48.8%（1000 局中 28 次超时）。`aggressive` 77.3%、`defensive` 43.2% 仍偏离目标，**六策略未全部达标**。
- 当前关键提示词：5 条（在 [evidence/prompts.md](evidence/prompts.md) 中记录），达到 3–5 条的要求。
- 当前已记录真实失败案例：2 个（见 [evidence/failure-case.md](evidence/failure-case.md)）。
- 已完成交付：公网 HTTPS 在线地址（BrewPage，匿名 30 天）、README、3:48 演示视频、一页复盘、素材清单与 AI 工作流证据包。尚未完成：真实手机 4G/Safari 真机手工验收、长期托管续期。已知偏差：v0.9 平均回合 8.80/8.78，`aggressive`/`defensive` 仍偏离目标。
- 已有一处用户手改记录：用户在 2026-12-17 12:52 把 `src/game/cards.ts` 的风刃 `draw` 从 1 改为 2，并更新卡面描述；AI 随后同步引擎测试、模拟数据、规则文档与报告，并在 v0.8 更新了治愈呼噜的描述。其余代码与文档仍由 AI 编码代理生成，最终提交前需用户复核、补充并确认模块清单。

## 使用的 AI 工具

| 工具 | 用途 | 开始使用 |
|---|---|---|
| DeepSeek Harness（AI 编码代理） | 需求拆解、实现路线、工程脚手架、规则口径、规则引擎、界面、测试与文档 | 2026-12-17 |

## 验证工具

| 工具 | 用途 |
|---|---|
| Vitest | 规则、RNG、引擎和界面交互自动化测试 |
| Testing Library + jsdom | 无真实浏览器的点击/选目标/结算/重开测试 |
| Vite + TypeScript | 类型检查、构建、开发与预览 |
| Oxlint | 静态检查 |
| tsx | 运行 `npm run simulate` 平衡模拟命令行 |
| Playwright（Chrome headless） | 临时视觉 QA：在 1280×720、390×844 下截图、点击流程、检查横向溢出与控制台错误 |

## 证据索引

| 证据 | 文件 | 当前状态 |
|---|---|---|
| 关键提示词原文 | [evidence/prompts.md](evidence/prompts.md) | 5 条 |
| 模块清单（AI / 手改 / 自写） | [evidence/module-map.md](evidence/module-map.md) | 已更新到当前实现；待用户确认 |
| 真实失败案例 | [evidence/failure-case.md](evidence/failure-case.md) | 已记录 2 个 |
| 总耗时与环节 | [evidence/time-log.md](evidence/time-log.md) | 持续记录中 |
| 离线模拟器与 Bot | `src/game/simulate.ts`、`tests/simulation.test.ts`、`scripts/simulate.ts` | 已建立并通过测试；`npm run simulate` 可重跑 |
| 公网在线地址 | <https://9b1csgj2zs.brewpage.app/> | 2026-12-17 用 `dist/` 发布；HTTPS、无密码、匿名 30 天；公网桌面整局试玩与手机视口检查通过 |
| 源码仓库 | <https://github.com/Handsome-lei/cat-heroes-demo> | 2026-12-18 创建公开仓库；首 commit d0710bc 推送 72 个源码/文档文件 |
| 20 局模拟与调参报告（v0.9） | [simulation-report.md](simulation-report.md) | 已写入护盾跨回合保留、`shield-saver`、v0.9 20 局逐局记录与六策略对比 |
| 模拟原始数据（v0.9） | [simulation-results.json](simulation-results.json) | 已生成 v0.9 balanced Bot 的 20 局明细与 1000 局汇总 |
| v0.8 归档 | [simulation-report-v0.8.md](simulation-report-v0.8.md)、[simulation-results-v0.8.json](simulation-results-v0.8.json) | 记录“护盾每回合清除、治疗选猫修复”的上一版本 |
| v0.7 归档 | [simulation-report-v0.7.md](simulation-report-v0.7.md)、[simulation-results-v0.7.json](simulation-results-v0.7.json) | 记录“风刃抽 2、旧治疗选猫”的上一版本 |
| v0.6 归档 | [simulation-report-v0.6.md](simulation-report-v0.6.md)、[simulation-results-v0.6.json](simulation-results-v0.6.json) | 记录“重击附带虚弱、风刃抽 1”的上一版本 |
| v0.5 归档 | [simulation-report-v0.5.md](simulation-report-v0.5.md)、[simulation-results-v0.5.json](simulation-results-v0.5.json) | 记录“虚弱由普攻触发”的上一版本 |
| v0.4 归档 | [simulation-report-v0.4.md](simulation-report-v0.4.md)、[simulation-results-v0.4.json](simulation-results-v0.4.json) | 记录加入虚弱前“蓄力回合单猫反震 14”的历史版本 |
| v0.3 复核归档 | [simulation-report-v0.3.md](simulation-report-v0.3.md)、[simulation-results-v0.3.json](simulation-results-v0.3.json) | 记录“每次伤害牌后反震 7”的中间版本 |
| v0.2 复核归档 | [simulation-report-v0.2.md](simulation-report-v0.2.md)、[simulation-results-v0.2.json](simulation-results-v0.2.json) | 记录纯攻击 98.9%–99.9% 的平衡失败 |
| 素材授权 | [assets.md](assets.md) | 已补充当前 SVG 素材 |
| 界面截图 | `docs/screenshots/` | 当前实现的无头浏览器截图 |
| 一页复盘 | `docs/retrospective.md`、`交付/CAT-DEMO_Lei_20261217/一页复盘.md` | 已完成 |

## 工作方式

1. **先定口径再写代码**：文档没写死的地方先用可验证的规则定稿（见 [rule-decisions.md](rule-decisions.md)），再实现。
2. **任务拆成可验证的小步**：工程 → 数据 → 引擎 → 测试 → 界面 → 自动化与浏览器验证 → 数值模拟 → 文档证据。
3. **每次产出都要运行验证**：至少运行相关测试、构建或 lint；规则逻辑用自动化测试固定，界面用 jsdom 交互测试和无头浏览器布局检查。
4. **记录 AI 的失误**：发现错误时保留“提示词 → 错误输出 → 如何发现 → 如何修复”的链路，不写“全程完美”。
5. **明确人的责任**：最终提交前必须有人能解释每一段代码和一个数值；模块清单需要标注 AI 生成、AI 生成后手改或完全自写。

## 当前阶段已完成的工作

- 需求解析、规则冲突识别和实现路线规划。
- Vite + React + TypeScript 工程与依赖配置。
- 固定种子 mulberry32 RNG、Fisher-Yates 洗牌、抽牌/弃牌堆/手牌上限。
- 能量、出牌校验、元素倍率、伤害公式、连击、黑猫/白猫/橘猫被动。
- 单猫护盾、治疗、Boss 燃烧与刷新、Boss 三回合意图、目标选择。
- 胜负、超时、结算统计和固定种子重开。
- 响应式战斗界面、选牌、护盾目标选择、日志、结算弹窗与重开。
- 71 项自动化测试；lint、build 通过；无头 Chrome 桌面/手机布局与交互检查。
- 平衡模拟与落地：1000 局基线、卡组/Boss 参数敏感性测试；发现 v0.1 对启发式 Bot 胜率约 99%、只削卡会转为超时失败；随后应用 v0.2（卡牌数值、水幕 0 费与 Boss 32/72），生成 20 局与 1000 局报告。
- 平衡复核：加入纯攻击 Bot（完全不出防御/治疗牌）后，1000 局胜率 98.9%（会等燃烧）/99.9%（不等燃烧），种子 1–20 为 20/20；确认 v0.2 未达到攻守取舍，报告与 README 已标注复核未通过。
- v0.3 机制修正：按“改机制、不推数值”的方向加入 Boss 反震 7（每次伤害牌后反击最低血猫 7）；纯攻击降到 13.5%，`balanced` 55.1%、`aggressive` 59.1%，并同步规则、UI 提示、测试、归档报告与模拟数据。
- v0.4 调整：用户要求把反震改到 Boss 蓄力阶段；比较“只挪时点会失效”等方案后，采用蓄力回合触发、单猫反震 14。纯攻击 24.5%、`balanced` 53.8%、`aggressive` 67.1%；20 局 `balanced` 60.0%（12/20）。重新生成 v0.4 数据并归档 v0.3 报告。
- v0.5：用户要求“只在蓄力阶段显示蓄力反震，Boss 普攻时给猫方加一回合虚弱，伤害牌最终伤害 -25%”。已在引擎实现虚弱、UI 条件显示反震提示与虚弱标识；65 项测试通过。加入虚弱后 `balanced` 1000 局 25.0%、20 局 35.0%，所有策略低于 50%。
- v0.6：按用户要求把虚弱从 Boss 普攻改到重击上；测试与 UI 同步。`balanced` 1000 局回到 31.4%、`aggressive` 48.7%，20 局 `balanced` 40.0%；仍全部低于 50%，重新生成 v0.6 数据并归档 v0.5 报告。
- v0.7：用户把 `src/game/cards.ts` 的风刃抽牌从 1 改为 2（手动代码改动）；AI 更新抽 2 测试、重跑 20/1000 局及五策略、生成 v0.7 报告并归档 v0.6。v0.7 `balanced` 1000 局 60.3% 回到 50%–70%，但正式 20 局 80.0% 高于 70%；`aggressive` 78.4%、`defensive` 49.2%，仍需复核。
- v0.8：修复治愈呼噜选猫——只选存活且非满血的猫中当前生命最低者，满血时不可打出；新增 3 个引擎测试（具体案例、低于受伤猫的满血猫排除、全满不可打），修正原有“治疗不触发反震”测试使治疗真的打出。`balanced` 20 局 65.0%、1000 局 54.4%，主口径回到 50%–70%；`aggressive` 77.3%、`defensive` 43.2%，五策略未全部达标。
- v0.9：护盾不再每回合清除（单猫仍上限30）；原有五个 Bot 的 20/1000 局结果与 v0.8 完全相同。新增会留盾的 `shield-saver`（shield 权重 1，对承受当前 Boss 意图后留下的护盾计分）：20 局 60.0%、1000 局 48.8%，716/1000 个种子出现过带盾进入新回合，28 次 1000 局超时；shield 权重 0.1–2.0 扫描最高约 51.5%。新增 1 个引擎测试和 1 个模拟器测试，共 71 项通过。
- 规则口径 v0.9、README、素材清单、提示词、失败案例、模块清单、模拟报告与耗时记录。

> 说明：v0.9 不改数值，只改护盾生命周期并新增 `shield-saver`。主口径 `balanced` 仍在 50%–70%，但 v0.9 的护盾保留没有提高原五个 Bot 的胜率，留盾策略反而更低。仍需处理 `aggressive` 77.3% 偏高、`defensive` 43.2% 偏低、`shield-saver` 48.8% 与平均回合 8.8 高于 6–8 的偏差。
