# 猫咪英雄 · 三回合试炼

猫咪题材的回合制卡牌 H5 Demo：三只猫英雄对抗机械鼠王，Boss 意图按三回合循环，单局最多十回合。纯前端、静态构建、免登录。

> 非官方演示版本，仅用于玩法展示。

> **在线体验（HTTPS，免登录、免邀请码、免安装）**：<https://9b1csgj2zs.brewpage.app/>  
> **源码仓库（GitHub，公开）**：<https://github.com/Handsome-lei/cat-heroes-demo>

## 当前状态

已有一个可玩的 H5 垂直切片：固定种子、洗牌、抽牌、手牌上限、能量、伤害与元素倍率、护盾、治疗、燃烧、Boss 三回合意图、胜负、结算和重开都已接入界面并可通过 `npm run dev` 试玩。

> **当前版本 v0.9：护盾不再每回合清除，未消耗的护盾跨回合保留；每只猫上限仍 30。** 新增会留盾的模拟 Bot `shield-saver`：它在 `balanced` 的伤害/生命权重上，把承受当前 Boss 意图后仍留下的护盾计入评分（shield=1）。
>
> **胜率结论**：原有五个 Bot 的结果与 v0.8 **完全不变**（`balanced` 正式 20 局 **65.0%（13/20）**、1000 局 **54.4%**）——它们每回合都会把护盾用掉，从不带盾进入新回合。会留盾的 `shield-saver` 为 20 局 **60.0%**、1000 局 **48.8%**，1000 个种子中有 716 个留过盾，但出现 28 局超时。详细数据见 [v0.9 报告](docs/simulation-report.md)；上一版见 [v0.8 归档](docs/simulation-report-v0.8.md)。

v0.9 已应用到规则、引擎、测试和模拟数据；在线地址、源码、演示视频、一页复盘、素材清单与 AI 工作流证据均已更新到本次交付。

- 规则口径：[docs/rule-decisions.md](docs/rule-decisions.md)
- 平衡模拟报告：[docs/simulation-report.md](docs/simulation-report.md)
- 原始模拟数据：[docs/simulation-results.json](docs/simulation-results.json)
- 历史归档：[v0.8](docs/simulation-report-v0.8.md) · [v0.7](docs/simulation-report-v0.7.md) · [v0.6](docs/simulation-report-v0.6.md) · [v0.5](docs/simulation-report-v0.5.md) · [v0.4](docs/simulation-report-v0.4.md) · [v0.3](docs/simulation-report-v0.3.md) · [v0.2](docs/simulation-report-v0.2.md)
- AI 工作流与证据：[docs/ai-workflow.md](docs/ai-workflow.md)
- 素材清单：[docs/assets.md](docs/assets.md)
- 一页复盘：[docs/retrospective.md](docs/retrospective.md)
- 演示视频：[docs/demo-video.mp4](docs/demo-video.mp4)（3:48，1280×840，H.264 MP4，中文字幕，无配音；从输入公网 URL 开始录屏）
- 界面截图：`docs/screenshots/`

## 界面预览

![桌面端战斗界面（T2 蓄力回合与反震提示）](docs/screenshots/desktop-battle.png)

![重击后的虚弱状态（T4：火焰爪伤害 23 → 17）](docs/screenshots/desktop-weak.png)

![手机端战斗界面](docs/screenshots/mobile-battle.png)

## 1. 在线体验

- **线上地址**：<https://9b1csgj2zs.brewpage.app/>
- **手机扫码**：![手机扫码打开在线 Demo](docs/screenshots/online-qr.png)
- **访问要求**：公网 HTTPS、免登录、免邀请码、免安装、无端口；无后端，无运行时 LLM API，无环境变量。
- **托管方式**：BrewPage 静态站点托管（`dist/` 的 4 个静态文件，HTTPS）。匿名发布的有效期到 **2027-01-16 05:25 UTC**（自 2026-12-17 起约 30 天，满足至少稳定 7 天的要求）。
- **使用方式**：直接打开链接即可试玩；重开用界面内的“重开”，不需要登录或刷新页面。`README` 的本地地址只用于开发。
- 页面标题：猫咪英雄 · 三回合试炼。页面自带“非官方演示版本”的说明，不宣称官方版本。
- **公网验证**：用 Chrome headless 从该 URL 完成整局脚本试玩（24 步，8 回合胜利，Boss 260→0）并点击“再来一局”回到第 1 回合；在 390×844 手机视口加载并结束回合成功（本机环境约 5.3 秒，无横向溢出）。截图见 [public-desktop-check.png](docs/screenshots/public-desktop-check.png)、[public-mobile-check.png](docs/screenshots/public-mobile-check.png)。真实手机 4G/Safari 真机仍需提交前手工复测。

## 2. 本地运行

环境要求：Node.js >= 22.12.0（当前验证环境为 Node.js 24.16.0、npm 11.13.0）。

```bash
npm install
npm run dev
```

默认开发地址为 `http://localhost:5173`。

其他命令：

```bash
npm run build     # TypeScript 构建检查 + 生产构建，输出到 dist/
npm run preview   # 本地预览生产构建
npm test          # Vitest 规则、引擎、界面与模拟器测试
npm run simulate  # balanced 20 局 + 1000 局 + 五策略对比
npm run simulate -- --write  # 刷新 docs/simulation-results.json
npm run lint      # Oxlint 检查
```

技术栈：Vite、React、TypeScript、Vitest、Testing Library、jsdom。无后端、无运行时 LLM API、无环境变量、无第三方 CDN 依赖。当前 71 项自动化测试覆盖固定种子 RNG、洗牌抽牌、手牌上限、能量、伤害、护盾、护盾目标、护盾跨回合保留、治疗选猫与满血禁用、燃烧、Boss 意图、Boss 反震、猫方虚弱、风刃抽 2、胜负、重开、选牌与目标选择，以及模拟器与纯攻击/留盾策略。已在 1280×720 与 390×844 视口下做过无头浏览器布局检查，页面没有横向溢出。

## 3. 玩法规则

完整且唯一的口径见 [docs/rule-decisions.md](docs/rule-decisions.md)。核心规则摘要：

- 我方：橘猫战士 80 HP、黑猫刺客 60 HP、白猫祭司 60 HP；Boss 机械鼠王 260 HP，风属性。
- 每回合 3 能量；起手 5 张；第 1 回合不额外抽牌，之后每回合开始抽 2 张；手牌上限 8；牌库 12 张。
- 同一回合前两次伤害牌不获得连击；第 3 张及之后的每张伤害牌 +5。
- 火 → 风 → 水 → 火：正克 1.5×、逆克 0.75×；倍率只作用于伤害牌。
- Boss 意图：普攻 32（最高血）→ 蓄力 → 重击 72（最低血），循环。
- **蓄力反震 14**：仅在 Boss 蓄力回合（T2、T5、T8……），每张伤害牌的直接伤害结算后，若 Boss 仍存活，对当前生命最低的存活猫造成 14 点伤害；按橘猫首次受伤 -2 → 护盾吸收 → 生命扣除结算。非蓄力回合不触发；伤害牌击倒 Boss 时也不触发；可造成猫倒下或全队失败。面板提示只在蓄力阶段显示。
- **虚弱**：Boss 重击结算后（若战斗继续），猫方全体在下一个玩家回合结束前处于虚弱；该回合伤害牌最终伤害 ×0.75 向下取整。只影响伤害牌的直接伤害，不影响燃烧、护盾、治疗或 Boss 反震。面板在虚弱生效的回合显示「虚弱 1回合 · 攻击 -25%」。普攻和蓄力不施加虚弱。
- **治疗选猫**：治愈呼噜只在存活且非满血的猫中选当前生命最低者；满血猫不会被选中。若所有存活猫都满血则不可打出，不扣能量也不消耗牌。治疗量仍是 8 点（白猫存活 +2）。
- 护盾为单猫独立数值，上限 30；Boss 行动时先吸收伤害，**未消耗的护盾跨回合保留**（v0.9 起不再每回合开始清除），可继续叠加到上限。
- Boss 生命 ≤ 0 胜利；三猫全倒失败；第 10 回合结束流程走完、Boss 仍存活则超时失败。
- 默认固定随机种子 `20261215`；重开不刷新页面，并用同一种子重置全部状态。

## 4. 数值表（v0.9）

v0.9 **不改变任何卡牌或 Boss 数值**；只改护盾生命周期：移除“每个玩家回合开始清空护盾”，每只猫的上限 30 不变。v0.8 的治疗选猫、v0.7 的风刃抽 2、v0.6 的重击虚弱、v0.4 的蓄力反震 14 与 v0.2 的基础数值均保留。牌库仍为 12 张、8 种。完整规则以 [docs/rule-decisions.md](docs/rule-decisions.md) 为准。

| 单位 | 生命 | 被动 |
|---|---:|---|
| 橘猫战士 | 80 | 每回合首次受伤 -2 |
| 黑猫刺客 | 60 | Boss 低于 50% 时，伤害牌 +3 |
| 白猫祭司 | 60 | 存活时治疗 +2 |
| 机械鼠王 | 260 | 普攻 32 → 蓄力 → 重击 72；重击附带虚弱；蓄力反震 14 |

| 卡牌 | 数量 | 费用 | 元素 | 效果 |
|---|---:|---:|---|---|
| 爪击 | 2 | 1 | 物理 | 造成 10 伤害 |
| 铁尾防御 | 2 | 1 | 物理 | 为一只猫 +10 护盾（单猫上限 30） |
| 火焰爪 | 2 | 2 | 火 | 造成 15 伤害；施加燃烧 3×2 |
| 风刃 | 1 | 1 | 风 | 造成 8 伤害，抽 2 张牌 |
| 水幕 | 1 | 0 | 水 | 为一只猫 +6 护盾，清除其燃烧 |
| 治愈呼噜 | 2 | 1 | 自然 | 治疗非满血且当前生命最低的猫 8 点（祭司存活 +2） |
| 喵神降临 | 1 | 3 | 火 | 造成 24 伤害；目标已燃烧再 +10 |
| 水弹 | 1 | 0 | 水 | 造成 5 伤害 |

```text
伤害牌最终伤害 =
  max(0, round(基础 × 元素倍率 × 随机系数) + 连击 + 黑猫 + 喵神)
随机系数 ∈ [0.95, 1.05)
```

### 平衡模拟结果（v0.9：新增留盾 Bot）

v0.9 的 `balanced` Bot 正式 20 局（种子 1–20）：**65.0%（13/20）胜率**，平均 **8.80 回合**，平均剩余 **26.3/200 HP**；7 局失败全部为三猫全倒，0 局超时；最常用三张牌为 **火焰爪、爪击、铁尾防御**。1000 局扩展验证：**54.4% 胜率**、**8.78 回合**、**19.7 HP**。这与 v0.8 完全相同：`balanced` 从未把盾留过回合。

1000 局与 20 局策略对比（同一套 v0.9 规则）：

| 策略 | 20 局胜率 | 1000 局胜率 | 1000 局平均回合 | 1000 局防御/治疗牌出牌次数 |
|---|---:|---:|---:|---:|
| aggressive（会适度出防御） | 70.0% | **77.3%** | 8.39 | 4808 |
| balanced | 65.0% | **54.4%** | 8.78 | 6348 |
| defensive（过度偏防御） | 65.0% | 43.2% | 8.89 | 6691 |
| shield-saver（会留盾） | 60.0% | **48.8%** | 9.11 | 8077 |
| attack-only（纯攻击、会等燃烧） | 40.0% | 31.3% | 6.60 | 0 |
| attack-anytime（纯攻击、不等燃烧） | 40.0% | 35.0% | 6.65 | 0 |

**护盾保留后，原本五个 Bot 的胜率完全不变**（`balanced` 20 局 65.0%、1000 局 54.4%），因为它们每回合都把盾用完。`shield-saver` 用 shield 权重 1 来奖励“Boss 意图结算后仍留在这个猫身上的护盾”：它 1000 局中 484 次三猫全倒、28 次超时，胜率 48.8%，低于 `balanced`；但我验证了它确实留盾（716/1000 个种子出现过带盾进入新回合，累计 865 个回合一）。把 shield 权重从 0.1 扫到 2.0，最高也只有约 51.5%——在这套一步贪心 Bot 下，留盾不带来胜率收益。`aggressive` 77.3%、`defensive` 43.2% 的偏差仍在。逐局记录见 [docs/simulation-report.md](docs/simulation-report.md)，原始数据见 [docs/simulation-results.json](docs/simulation-results.json)。[v0.8](docs/simulation-report-v0.8.md)、[v0.7](docs/simulation-report-v0.7.md)、[v0.6](docs/simulation-report-v0.6.md)、[v0.5](docs/simulation-report-v0.5.md)、[v0.4](docs/simulation-report-v0.4.md)、[v0.3](docs/simulation-report-v0.3.md)、[v0.2](docs/simulation-report-v0.2.md) 已归档。

## 5. 部署说明

- **平台**：BrewPage 匿名静态站点托管，发布的是 `dist/` 的纯静态文件（`index.html`、`favicon.svg`、1 个 JS、1 个 CSS，合计约 277 KB）。
- **线上地址**：<https://9b1csgj2zs.brewpage.app/>（HTTPS；无登录、邀请码或访问密码）。
- **有效期**：2026-12-17 发布，响应头 `X-Expires-At` 为 2027-01-16 05:25 UTC（约 30 天）。
- **重新发布**：本地执行 `npm run build` → 将 `dist/` 的内容打成 ZIP（`index.html` 位于 ZIP 根目录）→ 上传到支持多文件静态站的 HTTPS 托管。匿名 Owner token 不写入仓库、README、前端或交付包。
- **环境变量**：无。项目没有后端、数据库、运行时 LLM API、密钥或 CDN 依赖；页面资源全部随构建产物提供。
- **本地验证**：`npm run preview` 可预览 `dist/`（仅开发/验收辅助，不是对外访问方式）。
- 外部托管商可能在页面注入其小徽章或托管脚本；游戏本体仍是本地构建的静态文件，不依赖它们运行。

## 6. AI 工作流（对应需求 6.2 的提交证据）

工具：**DeepSeek Harness（AI 编码代理）**；验证使用 Vitest、tsx 模拟脚本、Playwright（Chrome headless）、ffmpeg 与 PowerShell。AI 负责生成、运行、验证、修正；人负责方向选择、验收与最终提交。本节直接列出四项证据的摘要，完整记录见 [docs/ai-workflow.md](docs/ai-workflow.md) 与 [docs/evidence/](docs/evidence/)。

### 6.1 关键提示词（5 条）及当时想解决的问题

1. **把模糊需求拆成可执行步骤、识别规则冲突**  
   “解析《猫咪英雄·三回合试炼》H5 Demo 需求文档并给出我从零开始实现要用哪些步骤”
2. **先跑通完整核心循环，暂不追卡牌平衡**  
   “现在先不管卡牌的数量和效果，先使用H5跑通一个完整的战斗流程，实现固定种子 RNG、洗牌、抽牌、手牌上限、能量、伤害、护盾、治疗、燃烧、Boss 三回合意图、胜负、重开等效果”
3. **建立数值基线，判断初始卡组与 Boss 压力**  
   “现在开始跑卡牌平衡，你认为卡组的数值以及效果怎么给比较合适”
4. **核查“全攻击牌也能直接通关”是样本量还是数值问题**  
   “我发现如果我全使用攻击牌，放弃防御，可以直接通关啊，是因为我的实验次数少了还是因为数值有问题？”
5. **不再推数值，改用机制迭代并修复规则**  
   “改点机制把，不要推数值”；随后追加“反震改到BOSS的蓄力阶段呢”“只在蓄力阶段显示蓄力反震，BOSS普攻时对猫方加一个一回合的虚弱效果，造成的攻击效果降低25%”“虚弱加到重击上呢”“风刃改为抽2张牌”“现在治疗牌会治疗最低生命的猫，但是会出现这种情况，后两只猫满血，但橘猫72滴血，治疗牌会治疗到后两只猫，所以我需要你加一个限制，优先治疗非满血且血最低的猫”。

逐条的上下文、产出与验证见 [docs/evidence/prompts.md](docs/evidence/prompts.md)。

### 6.2 模块清单（AI 生成 / 手改 / 完全自写）

| 模块 | 文件 / 位置 | 归属 |
|---|---|---|
| 规则口径 | `docs/rule-decisions.md` | AI 起草；规则方向由用户选择 |
| 工程脚手架、配置 | `package.json`、`vite.config.ts`、`tsconfig*.json`、`index.html` | AI 在 Vite 官方脚手架上调整 |
| 数据模型、RNG、规则、引擎 | `src/game/types.ts`、`rng.ts`、`rules.ts`、`engine.ts` | AI 生成，有测试 |
| 卡牌数据与卡面文案 | `src/game/cards.ts` | AI 生成；**用户手改**风刃 `draw` 1→2 及描述（2026-12-17 12:52）；v0.8 治疗描述由 AI 更新 |
| 可玩界面 | `src/ui/*.tsx`、`src/styles/battle.css`、`src/index.css` | AI 生成 |
| 自动化测试 | `tests/*.test.ts(x)` | AI 生成；71 项通过 |
| 模拟器与模拟数据 | `src/game/simulate.ts`、`scripts/simulate.ts`、`docs/simulation-results*.json` | AI 生成，可重跑 |
| 规则、模拟、AI 证据与交付文档 | `README.md`、`docs/`、`交付/` | AI 起草并整理；待用户最终确认 |
| **完全自写** | — | **暂无**；唯一已记录的人工代码改动是上面的 `cards.ts` 风刃手改 |

更细的逐项确认表（含待确认项）见 [docs/evidence/module-map.md](docs/evidence/module-map.md)。

### 6.3 真实失败案例

**AI 曾用一个偏防御的 `balanced` Bot 的胜率报告“平衡达标”，但纯攻击策略 1000 局实际为 98.9%–99.9%，完全不防守也能通关。** 用户追问后，我补测 `attack-only` / `attack-anytime`，确认不是样本量问题，而是只选了会防守的 Bot，掩盖了数值过宽。随后加入纯攻击基准与回归测试、标记 v0.2 复核未通过，并在 v0.3–v0.8 继续用反震、虚弱、风刃、治疗选猫迭代。详见 [docs/evidence/failure-case.md](docs/evidence/failure-case.md)。

### 6.4 总耗时（工具 / 环节 / 约小时数）

| 环节 | 约耗时 | 主要工具 / 方式 |
|---|---:|---|
| 需求解析、规则、工程与 H5 核心循环 | 39 分钟（0.65h） | DeepSeek Harness、PowerShell、Vite、Vitest、Playwright |
| 平衡模拟与规则迭代（v0.2–v0.8） | 83 分钟（1.38h） | DeepSeek Harness、tsx、Vitest、Playwright |
| v0.9 护盾跨回合保留与留盾 Bot | 18 分钟（0.30h） | DeepSeek Harness、Vitest、tsx、Playwright、BrewPage |
| 交付整理、公网部署、录屏与验收 | 44 分钟（0.73h） | DeepSeek Harness、Playwright、ffmpeg、BrewPage |
| GitHub 源码仓库发布（授权、建仓、首 commit 推送） | 10 分钟（0.17h） | GitHub OAuth Device Flow、Git、PowerShell |
| **合计** | **194 分钟（3.23h）** | 分环节明细分见 [docs/evidence/time-log.md](docs/evidence/time-log.md) |

## 7. 素材来源与授权

| 素材 | 用途 | 来源 / 工具 | 授权 | 链接 |
|---|---|---|---|---|
| 三只猫英雄头像 | 橘猫战士、黑猫刺客、白猫祭司界面头像 | 本项目自制内联 SVG；DeepSeek Harness AI 编码代理生成初稿（2026-12-17） | 项目自制；无第三方素材 | [src/ui/Portraits.tsx](src/ui/Portraits.tsx) |
| 机械鼠王头像 | Boss 头像 | 本项目自制内联 SVG；AI 生成初稿（2026-12-17） | 项目自制；无第三方素材 | [src/ui/Portraits.tsx](src/ui/Portraits.tsx) |
| 品牌爪印 | 页面左上角标记 | 本项目自制内联 SVG；AI 生成初稿 | 项目自制 | [src/ui/GameHeader.tsx](src/ui/GameHeader.tsx) |
| favicon | 浏览器标签图标 | 本项目自制 SVG；AI 生成初稿 | 项目自制 | [public/favicon.svg](public/favicon.svg) |
| 背景、渐变、卡片、状态条 | 战斗界面视觉 | CSS 自绘，AI 生成初稿 | 项目自制 | [src/index.css](src/index.css)、[src/styles/battle.css](src/styles/battle.css) |
| 界面字体 | 中文与数字显示 | 系统字体栈（PingFang SC、Hiragino Sans GB、Microsoft YaHei、Noto Sans CJK SC、system-ui）；不随项目分发字体文件 | 系统平台自带 | — |

**没有使用**第三方图片、图标库、音频、视频、字体文件或需求方内部素材；没有从 CDN 加载资源。`docs/screenshots/` 的截图与 [docs/demo-video.mp4](docs/demo-video.mp4) 均为本项目实际界面录制/拍摄的交付说明材料，不是游戏运行时素材。完整登记与授权说明见 [docs/assets.md](docs/assets.md)。

## 8. 已知问题

- **v0.9 的 `balanced` 仍在 50%–70%**（20 局 65.0%、1000 局 54.4%）；`aggressive` 1000 局 77.3% 偏高，`defensive` 43.2%、`shield-saver` 48.8% 偏低，六种策略未全部达标；`shield-saver` 另有 28 次 1000 局超时。
- **护盾跨回合保留后，原本五个 Bot 的胜率完全不变**；会留盾的 `shield-saver` 虽有 716/1000 个种子带盾进入新回合，胜率却更低。这说明在这套一步贪心 Bot 下留盾没有收益，不代表真人一定无效。
- v0.9 的 `balanced` 平均回合数为 8.80（20 局）/8.78（1000 局），仍高于 6–8 的目标。
- 20 局所有胜局仍只剩 1 只猫存活；失败条件仍是三猫全倒。
- 以上是启发式 Bot 的结果，**不是真人通关率**；真人测试需要另定首局口径并招募 100–200 名新玩家。
- 当前公网托管为匿名静态站，`X-Expires-At` 到 **2027-01-16 05:25 UTC**；那之后需要续期/重新发布或认领长期账户。托管商可能注入一个小徽章或托管脚本。
- 已完成无头 Chrome 的桌面与手机视口检查（公网 URL）；尚未在真实手机 4G 网络和 Safari 真机上手工验收，提交前应补一次。
- 手机端为了保留固定手牌区和可点击的面积，战场区域需要上下滑动才能看到完整三猫与战斗日志；选择护盾目标时会自动滚动到三猫区域。
- 当前没有对我方猫施加燃烧的手段，`水幕` 的清除燃烧分支保留为后续扩展；v0.9 中它的主要价值是 0 费 6 护盾且可跨回合保留。
- 规则口径 v0.9 中，水弹仍为 0 费、风刃 1 费抽 2 张牌，水幕为 0 费 6 护盾；Boss 普攻/重击为 32/72，蓄力反震 14，Boss 重击后猫方虚弱一回合（伤害牌最终伤害 -25%），护盾跨回合保留、单猫上限 30。后续数值变更会同步更新规则文档、模拟报告和测试。
