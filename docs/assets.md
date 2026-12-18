# 素材来源与授权

本文件将持续维护。新增任何图片、字体、音频、图标或外部代码素材时，先登记再使用。

## 游戏内视觉素材

| 名称 | 用途 | 来源 / 工具 | 授权 | 链接 |
|---|---|---|---|---|
| 三只猫英雄头像 | 橘猫战士、黑猫刺客、白猫祭司的界面头像 | 本项目自制内联 SVG；由 AI 编码代理生成初稿（2026-12-17） | 项目自制，无第三方素材授权 | [src/ui/Portraits.tsx](../src/ui/Portraits.tsx) |
| 机械鼠王头像 | Boss 界面头像 | 本项目自制内联 SVG；由 AI 编码代理生成初稿（2026-12-17） | 项目自制，无第三方素材授权 | [src/ui/Portraits.tsx](../src/ui/Portraits.tsx) |
| 品牌爪印图标 | 页面左上角标记 | 本项目自制内联 SVG；由 AI 编码代理生成初稿 | 项目自制，无第三方素材授权 | [src/ui/GameHeader.tsx](../src/ui/GameHeader.tsx) |
| favicon.svg | 浏览器标签图标 | 本项目自制 SVG；由 AI 编码代理生成初稿 | 项目自制，无第三方素材授权 | [public/favicon.svg](../public/favicon.svg) |
| 页面背景、渐变、色块、卡片、状态条 | 战斗界面视觉 | CSS 自绘 | 项目自制 | [src/index.css](../src/index.css)、[src/styles/battle.css](../src/styles/battle.css) |
| 界面字体 | 中文与数字显示 | 系统字体栈（PingFang SC、Hiragino Sans GB、Microsoft YaHei、Noto Sans CJK SC、system-ui） | 平台/系统自带，不随项目分发字体文件 | — |

以上 AI 辅助生成的视觉内容均来自本项目的内联 SVG 创作，没有模仿在世艺术家、既有游戏角色或受版权保护的作品。对应提示词见 [docs/evidence/prompts.md](evidence/prompts.md) 第 3 条。

## 说明文档截图

`docs/screenshots/` 中的 PNG 是本项目实际界面在无头 Chrome 中拍摄的截图，仅用于 README 和当前进度说明，不是游戏运行时加载的美术素材。

## 尚未使用

- 没有使用第三方图片、图标库、音频、视频或字体文件。
- 没有使用需求方内部素材、Logo、封面、角色原画或 UI 资产。
- 没有从网络加载 CDN 资源；线上运行时不需要访问外部字体或图片服务。

## 开发依赖（不是演示素材）

React、Vite、TypeScript、Vitest、Testing Library、jsdom、Oxlint、tsx 等通过 npm 安装，版本锁定在 `package-lock.json`，各自遵循其开源许可证。它们仅用于构建、测试和本地开发，不是游戏内的美术、字体或音频素材。

## 后续登记要求

1. 自绘/CSS/SVG：注明用途、作者和“项目自制”。
2. AI 生成素材：登记工具名、关键提示词、生成日期，并确认不模仿在世艺术家、不生成受版权保护的角色/IP。
3. 开源素材：登记来源链接、作者、许可证（CC0、CC-BY 等），并保留许可证文本或链接。
4. 字体：只使用系统字体或有明确商用许可的开源字体；不打包来路不明字体。
5. 不使用带水印、未授权或属于内部项目的素材。
