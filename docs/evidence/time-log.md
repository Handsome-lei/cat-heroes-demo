# 总耗时与环节记录

- 计时精度：分钟级，允许合理误差；不要伪造精确到秒的记录。
- 开始日期：2026-12-17
- 记录方式：每完成一个阶段追加一行，保留已经记录的时间，不事后重写。

| 环节 | 开始时间 | 结束时间 | 净耗时（约） | 工具/方式 | 产出与备注 |
|---|---|---|---:|---|---|
| 需求解析与实现路线规划 | 2026-12-17 09:50 | 2026-12-17 09:59 | 9 分钟（0.15h） | DeepSeek Harness AI 编码代理；人工读取/判断 | 实现路线图、规则冲突与取舍；在仓库外 |
| 步骤 0：口径、工程、证据骨架 | 2026-12-17 09:59 | 2026-12-17 10:07 | 8 分钟（0.13h） | DeepSeek Harness；PowerShell；npm；Vite 官方脚手架；Git | Vite + React + TS 工程、依赖、规则口径 v0.1、README、证据目录、占位页与冒烟测试；lint、build、test 通过；Git 已初始化、未提交 |
| 步骤 1–6：规则引擎、可玩 H5 界面、测试与浏览器检查 | 2026-12-17 10:12 | 2026-12-17 10:31 | 19 分钟（0.32h） | DeepSeek Harness；Vite；Vitest；Testing Library/jsdom；Playwright（Chrome headless）；PowerShell | 固定种子 RNG、洗牌/抽牌、手牌上限、能量、伤害/元素、护盾、治疗、燃烧、Boss 三回合意图、胜负、结算与重开；可玩响应式界面和 53 项自动化测试；lint/build 通过；1280×720 与 390×844 浏览器布局检查 |
| 文档、证据与最终验证 | 2026-12-17 10:31 | 2026-12-17 10:34 | 3 分钟（0.05h） | DeepSeek Harness；PowerShell | README、规则状态、素材清单、3 条提示词、1 个真实失败案例、模块清单、界面截图、耗时记录；最终 build/test/lint |
| 卡牌平衡：基线、Bot 与候选方案 | 2026-12-17 10:44 | 2026-12-17 10:58 | 14 分钟（0.23h） | DeepSeek Harness；Vitest；临时模拟脚本；PowerShell | 建立离线模拟器与测试；跑基线（当前卡组 + Boss 20/45 约 99% 胜率、7.5 回合）及多组卡牌/Boss 参数；识别“只削卡会转为 10 回合超时”的结构性问题；给出推荐卡表与 Boss 32/72 配套方向；正式卡表未改，待确认 |
| 应用平衡 v0.2、模拟落库与验证 | 2026-12-17 11:05 | 2026-12-17 11:23 | 18 分钟（0.30h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 修改 8 张卡牌数值/效果与 Boss 32/72；同步规则测试与界面测试；增加 `npm run simulate` 与原始 JSON；写入正式 20 局（14/20、8.65 回合）与 1000 局（61.8%、8.81 回合）报告；README、规则 v0.2、证据文档更新；重拍 3 张截图并检查 1280×720 / 390×844 无横向溢出、无控制台错误；56 项测试、lint、build 通过 |
| 平衡复核：纯攻击 Bot 与多策略基准 | 2026-12-17 11:43 | 2026-12-17 11:52 | 9 分钟（0.15h） | DeepSeek Harness；Vitest；PowerShell | 复核用户实测：1000 局下 attack-only 98.9%、attack-anytime 99.9%，种子 1–20 为 20/20；增加 `ATTACK_ONLY_BOT` / `ATTACK_ANYTIME_BOT` 与回归测试，`npm run simulate` 打印五策略对比；确认不是样本量而是数值与 Bot 基准问题，README/模拟报告/规则状态/AI 工作流标为 v0.2 未通过，并记入真实失败案例 2；57 项测试、lint、build 通过；v0.3 候选未应用 |
| v0.3 机制修正与复核 | 2026-12-17 11:51 | 2026-12-17 12:01 | 10 分钟（0.17h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 按“改机制、不推数值”加入 Boss 反震 7；数值保持 v0.2；新引擎/界面测试；1000 局 balanced 55.1%、aggressive 59.1%、defensive 42.4%、attack-only 13.5%、attack-anytime 6.8%；20 局 balanced 55.0%（11/20）；规则 v0.3、新报告、归档 v0.2 报告、README/证据文档更新；重拍 3 张截图并检查 1280×720 / 390×844 无横向溢出和控制台错误；62 项测试、lint、build 通过 |
| v0.4 蓄力反震调整与复核 | 2026-12-17 12:13 | 2026-12-17 12:22 | 9 分钟（0.15h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 比较“只挪时点失效、全队反震、单猫反震14”等蓄力阶段方案，按用户选择采用仅蓄力回合单猫反震14（其他数值不变）；更新规则 v0.4、引擎/UI/测试、官方报告、归档 v0.3；1000 局 balanced 53.8%、aggressive 67.1%、defensive 49.8%、attack-only 24.5%、attack-anytime 25.5%；20 局 balanced 60.0%（12/20）；重拍截图并检查 1280×720/390×844；62 项测试、lint、build 通过 |
| v0.5 普攻虚弱与提示调整 | 2026-12-17 12:30 | 2026-12-17 12:39 | 9 分钟（0.15h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 只在蓄力阶段显示「蓄力反震 14」；Boss 普攻后猫方全体虚弱一回合，伤害牌最终伤害 ×0.75 向下取整（不影响燃烧/盾奶/反震）；新增虚弱状态与测试；v0.5 1000 局 balanced 25.0%、aggressive 38.1%、defensive 21.9%、attack-only 20.5%（低于 50-70 目标，已标注）；20 局 balanced 35.0%；重拍 3 张截图并检查 1280×720/390×844；65 项测试、lint、build 通过 |
| v0.6 虚弱改到重击 | 2026-12-17 12:41 | 2026-12-17 12:47 | 6 分钟（0.10h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 按“虚弱加到重击上呢”把虚弱触发从普攻改到重击（普攻/蓄力不施加）；同步规则、引擎、测试与 UI；v0.6 1000 局 balanced 31.4%、aggressive 48.7%、defensive 28.3%、attack-only 22.6%（仍全部低于 50%，已标注）；20 局 balanced 40.0%（8/20）；重新生成 v0.6 数据并归档 v0.5；重拍截图并检查 1280×720/390×844；65 项测试、lint、build 通过 |
| v0.7 风刃抽牌 1→2 | 2026-12-17 12:52 | 2026-12-17 12:56 | 4 分钟（0.07h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 用户手改 `src/game/cards.ts` 风刃 `draw` 1→2、描述同步；AI 更新抽 2 测试/规则/报告/模块清单并重跑模拟；v0.7 1000 局 balanced 60.3%（回到50-70）、aggressive 78.4%、defensive 49.2%、attack-only 31.3%、attack-anytime 35.0%；20 局 balanced 80.0%（16/20，高于70上限）；重拍/更新截图并核对 1280×720/390×844；66 项测试、lint、build 通过 |
| v0.8 治疗优先非满血 | 2026-12-17 13:02 | 2026-12-17 13:06 | 4 分钟（0.07h） | DeepSeek Harness；Vitest；tsx；Playwright（Chrome headless）；PowerShell | 按用户“优先治疗非满血且血最低的猫”修复治愈呼噜选猫：仅在存活且非满血的猫中选当前生命最低者，全体满血时牌不可用；新增具体案例测试并重跑模拟；v0.8 20 局 balanced 65.0%（13/20）、1000 局 54.4%，主口径回到 50-70%；aggressive 77.3%、defensive 43.2% 仍未达标；归档 v0.7；69 项测试、lint、build 与 4 张截图更新通过 |
| 交付整理、公网部署、录屏与验收 | 2026-12-17 13:09 | 2026-12-17 13:53 | 44 分钟（0.73h） | DeepSeek Harness；Playwright（Chrome headless）；ffmpeg；PowerShell；BrewPage 静态托管 | 读取需求交付清单；更新 README 在线地址/部署/素材/AI 摘要；新增一页复盘；以 `dist/` 发布 BrewPage 公网 HTTPS 站点（TTL 30 天）；公网 URL 桌面/手机视口验收并试玩；录制并转码 3:48 MP4（1280×840，中文字幕，无配音）；生成命名交付文件夹、源码 zip、交付清单与 SHA-256 |

| v0.9 护盾跨回合保留与会留盾 Bot | 2026-12-18 12:37 | 2026-12-18 12:55 | 18 分钟（0.30h） | DeepSeek Harness；Vitest；tsx；Playwright；PowerShell；BrewPage 更新 | 移除每回合开始清空护盾；新增 `shield-saver` Bot（shield 权重 1，给承受当前 Boss 意图后的剩余护盾计分）及模拟器测试；原五个 Bot 胜率与 v0.8 完全相同；`shield-saver` 20 局 60.0%、1000 局 48.8%，716/1000 个种子出现过带盾进入新回合，28 次超时；权重 0.1–2.0 扫描最高约 51.5%；71 项测试通过；更新规则、报告、README、截图、视频并重新发布 v0.9 到原公网地址 |

| GitHub 公开源码仓库发布 | 2026-12-18 13:04 | 2026-12-18 13:14 | 10 分钟（0.17h） | GitHub OAuth Device Flow；Git；PowerShell | 在 Edge 已登录的 Handsome-lei 账号内授权 GitHub CLI，创建公开仓库 cat-heroes-demo；提交 72 个源码/文档文件并推送 main；验证公网可访问与远端 SHA；未提交 node_modules、dist、交付 ZIP、需求原件或 token |

**当前累计**：约 194 分钟（3.23h），已包含规则迭代、测试、模拟、交付整理、公网部署、录屏、验收与 GitHub 发布。真实手机 4G/Safari 真机手工复测的时间未计入；提交前请由候选人补充。

## 说明

- 这里的“步骤 0”只统计从开始执行该步骤到本轮工作完成的时间，不含中间休息或等待。
- 最终提交前把本表整理成清晰的“总耗时”，并填入演示视频录制、README 完善和线上验证的时间。
