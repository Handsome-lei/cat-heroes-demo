# 模块清单（进行中）

最终提交前，需要把每个模块标成：**AI 生成 / AI 生成后手改 / 完全自写**，并说明人实际改了什么、为什么。当前已记录一处用户手改（2026-12-17 12:52）：用户把 `src/game/cards.ts` 中风刃的 `draw` 从 1 改为 2，并把描述改为“造成 8 伤害，抽 2 张牌”；其余内容仍待用户确认。

| 模块 | 位置 | 当前状态 | AI 参与 | 人工确认 / 手改 |
|---|---|---|---|---|
| 工程脚手架与依赖 | `package.json`、`vite.config.ts`、`tsconfig*.json`、`index.html` | 已完成 | 使用 Vite 官方脚手架，AI 调整配置 | 待确认 |
| 规则口径 v0.9 | `docs/rule-decisions.md` | 已实现（蓄力反震 14 + 重击后虚弱 -25% + 风刃抽 2 + 治疗选猫修复 + 护盾跨回合保留） | AI 起草 | 待确认 |
| 固定种子 RNG 与洗牌 | `src/game/rng.ts` | 已完成，有测试 | AI 生成 | 待确认 |
| 数据模型、卡牌与规则 | `src/game/types.ts`、`src/game/cards.ts`、`src/game/rules.ts` | 已完成，有测试；风刃抽 2、治愈呼噜选猫描述已更新 | AI 生成 | **`cards.ts` 已手改**：风刃 `draw` 1→2、描述同步（用户）；v0.8 治愈呼噜描述由 AI 更新 |
| 战斗引擎 | `src/game/engine.ts` | 已完成，有测试（含重击虚弱、反震只在蓄力触发、风刃抽 2、治疗优先非满血、护盾跨回合保留） | AI 生成 | 待确认 |
| 规则/引擎测试 | `tests/rng.test.ts`、`tests/rules.test.ts`、`tests/engine.test.ts` | 通过 | AI 生成 | 待确认 |
| 可玩战斗界面 | `src/ui/*.tsx`、`src/styles/battle.css` | 已完成，待后续打磨 | AI 生成 | 待确认 |
| 界面与冒烟测试 | `tests/battle-ui.test.tsx`、`tests/result-dialog.test.tsx`、`tests/app-smoke.test.tsx` | 通过 | AI 生成 | 待确认 |
| 离线模拟器与 Bot | `src/game/simulate.ts` | 支持 20/1000 局汇总；含 balanced/aggressive/defensive 与纯攻击基准 | AI 生成 | 待确认 |
| 模拟命令行 | `scripts/simulate.ts`、`package.json` 的 `simulate` 脚本 | 已运行并生成 v0.9 的 20 局明细、1000 局汇总与六策略（含 `shield-saver`）对比 | AI 生成 | 待确认 |
| 模拟器测试 | `tests/simulation.test.ts` | 通过；包含纯攻击 Bot 不出防御/治疗牌的回归断言 | AI 生成 | 待确认 |
| 界面截图 | `docs/screenshots/*.png` | 已生成，用于说明当前画面 | 无头 Chrome 自动拍摄 | 待确认 |
| README 与证据文档 | `README.md`、`docs/ai-workflow.md`、`docs/assets.md`、`docs/evidence/*` | 持续更新 | AI 起草 | 待确认 |
| 20 局模拟与平衡复核 | `docs/simulation-report.md`、`docs/simulation-results.json` | 已写入 v0.9 护盾跨回合保留与 `shield-saver` 后的 20 局记录、1000 局验证与六策略对比；v0.8/v0.7/v0.6/v0.5/v0.4/v0.3/v0.2 均归档 | AI 生成 | 待确认 |
| 公网部署与线上验收 | 线上地址、README 部署章节 | 未开始 | 待记录 | 待记录 |
| 演示视频、一页复盘 | 交付链接/附件 | 未开始 | 待记录 | 待记录 |

> 正式提交时，请删除“待确认/待记录”，并在 README 和 AI 模块清单中写清每一处的真实归属。若有任何手改或完全自写部分，也要单独标注并说明改动原因。
