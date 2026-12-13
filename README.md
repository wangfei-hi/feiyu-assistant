# 肥鱼问答 · Feiyu Assistant

> 一个面向学习的 AI 问答侧窗：选中卷子/网页里的一段文字，点一下肥鱼，就能针对这段内容连续提问、回看历史、换肤。
> 先做 DeepSeek Harness（DSH）插件，目标是逐步扩展成跨平台的学习助手。

![status](https://img.shields.io/badge/status-beta-orange) ![license](https://img.shields.io/badge/license-MIT-blue)

---

## 这是什么

肥鱼问答最初是一个 DeepSeek Harness 的 Web 插件：在 DSH 输入框旁放一条小肥鱼，选中 PDF / 文档里的片段后点它，把「原文片段 + 你的问题 + 回答要求」交给当前对话，并在一个独立小窗口里连续追问、保存历史、切换皮肤。

现在这个仓库同时承担两件事：

1. **DSH 插件（已实现、可日常使用）** —— 本文档描述的功能都属于这一层。
2. **跨平台适配计划（进行中，未完成）** —— 目标是豆包、千问等平台，需要浏览器扩展形态，详见 [平台适配指南](docs/PLATFORM_ADAPTERS.md)。

## 支持平台

| 平台 | 形态 | 状态 |
|---|---|---|
| DeepSeek（DeepSeek Harness Web） | DSH 客户端插件 | ✅ 已实现并日常使用 |
| DeepSeek 网页版（chat.deepseek.com） | 浏览器扩展 | 🚧 已实现，待真实页面实测 |
| 豆包（doubao.com） | 浏览器扩展 | 🚧 未实现（见下方说明） |
| 通义千问（chat.qwen.ai） | 需要浏览器扩展 | 🚧 未实现（见下方说明） |

> **为什么豆包 / 千问还没有？**
> 当前代码运行在 DSH 页面内部，只能访问 DSH 自己的 DOM 与会话接口，浏览器同源策略不允许它读取或操作 doubao.com、qwen.ai。要在这些站点工作，必须改成「浏览器扩展 + 内容脚本」形态，并为每个站点单独写适配器（选择器、事件、发送与流式解析）。这部分尚未实现、也**没有测试**，所以不会标记为支持。适配器契约与开发步骤已写在 [docs/PLATFORM_ADAPTERS.md](docs/PLATFORM_ADAPTERS.md)，欢迎按契约补 PR。

## 功能特点

- **选中即问**：在右侧 PDF / 文档预览里选中一段，旁边冒出「问这段」，点开就把原文带进提问。
- **独立聊天窗口**：自己的消息区、连续追问、自动滚动、长回答折叠、代码块复制。
- **引用卡片**：默认折叠成一行摘要，可展开修改/清空；每条问题只带自己的引用，不会串题。
- **全局历史**：所有对话的问答统一存储，支持搜索、按对话/平台筛选、排序、查看详情、删除、二次确认清空。
- **三档回答模式**：简洁 / 标准 / 详细，规则真实写进每次请求的提示词，长度随题目难度伸缩。
- **回答质量策略**：先判断真实问题、按题型作答、只认本题引用、区分原文与补充、回答前自查计算与条件。
- **五套官方皮肤**：00 肥鱼经典（默认）、云朵甜心、幽蓝圣堂、霓虹矩阵、黄金秘典；支持自定义皮肤、克隆、导入导出。
- **窗口随心**：拖动、八边缩放、最大化、⚙ 设置默认宽高与位置（持久化），临时拉伸不影响默认值。
- **备份恢复**：一键导出/导入问答记录、窗口设置、皮肤配置（JSON，本地生成，不上传）。

## 安装（DSH 插件）

前置：已经安装并能打开 DeepSeek Harness 桌面端 / Web 界面。

```bash
# 方式一：本地目录安装（开发）
dsh plugin --profile desktop add link:/绝对路径/feiyu-assistant

# 方式二：安装打包产物
dsh plugin --profile desktop add ./feiyu-assistant-1.0.0.tgz
```

也可以直接让 DSH 自己安装：把本仓库路径发给它，说「安装这个插件」。

安装后**刷新页面**，输入框右侧会出现肥鱼头像。详细步骤见 [安装说明](docs/INSTALL.md)。

## 使用

1. 打开一个卷子（右侧文档预览），选中一段文字。
2. 点「问这段」或输入框旁的肥鱼头像，窗口打开。
3. 写问题 → 选回答长度（简洁/标准/详细）→ 发送（Enter），Shift+Enter 换行。
4. 回答流式出现；可复制、重新生成、停止；继续追问会自动追加到后面。
5. 「历史」里搜索、按对话/平台筛选、导出备份。
6. 「皮肤」里预览并保存你喜欢的外观。

## 运行截图

<p>
  <img src="docs/screenshots/01-welcome.png" alt="肥鱼问答欢迎页" width="49%">
  <img src="docs/screenshots/03-history.png" alt="肥鱼问答历史页" width="49%">
</p>

<p>
  <img src="docs/screenshots/04-skin-classic.png" alt="肥鱼经典皮肤" width="49%">
</p>

## 皮肤

| 皮肤 | 风格 |
|---|---|
| 00 · 肥鱼经典 | 深海蓝 + 蓝紫渐变 + 金色细边（默认，保持最初界面） |
| 01 · 云朵甜心 | 天蓝/奶白/淡粉/薰衣草紫，浅色玻璃、圆润气泡 |
| 02 · 幽蓝圣堂 | 皇家蓝 + 香槟金，哥特内框、渐变金字、宝石气泡 |
| 03 · 霓虹矩阵 | 黑曜黑 + 荧光紫/玫红，网格、霓虹描边、模块化 |
| 04 · 黄金秘典 | 羊皮纸 + 古金 + 深棕，纸纹、雕花内框、衬线标题 |

换肤只改视觉层（根节点的 `fa-skin-*` 类与 CSS 变量），不影响聊天与数据。

## 数据与隐私

- 所有记录默认保存在**本机浏览器**：IndexedDB（库 `dsh-fish-ask`，表 `records`），不可用时退回 `localStorage`。
- 设置同样本地保存：`dsh-fish-ask:window`、`dsh-fish-ask:skin`、`dsh-fish-ask:mode`。
- 插件**不收集**个人信息、**不上传**聊天记录、**不读取**与功能无关的页面内容、不写入 Cookie / 登录凭证 / API Key。
- 发送问题时消息会进入你当前使用的 AI 平台的对话，遵守该平台自己的隐私条款。
- 导入功能只解析 JSON 数据，不会执行文件里的脚本；Markdown 渲染不执行内联 HTML/脚本。

## 备份与恢复

历史页：`导出备份` / `导入备份`（记录 + 窗口设置 + 回答模式 + 皮肤）。
皮肤页：`导出皮肤` / `导入皮肤`（只含皮肤配置）。
导入按记录 ID 合并，不会覆盖你本地不存在冲突的数据。

## 目录结构

```
feiyu-assistant/
├── package.json          # DSH bundle 清单（dsh.bundle / dsh.client）
├── cordis.patch.yml      # 插件挂载声明
├── index.js              # Host 半边（空实现）
├── client.js             # 浏览器半边：核心 + DeepSeek 适配 + 窗口/皮肤/历史
├── icon.png              # 插件图标
├── locale/               # 插件列表文案
├── docs/                 # 架构、适配器、安装、FAQ
├── extension/            # 浏览器扩展（MV3，DeepSeek 网页版适配中）
├── README_EN.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── .gitignore
```

## 开发

- 技术栈：纯浏览器 JavaScript（无构建步骤），通过 DSH 的 `dsh.client` 模块加载；React 由宿主模块表提供。
- 入口：`client.js` 顶层 `window.__ModuleLoader__.load({ id, factory })`；插件 `apply(ctx)` 里注册两个 slot：
  - `conversation.input.right`：输入框右侧的肥鱼按钮；
  - `shell.overlay`：浮层窗口。
- 发送：调用 DSH 的 `InputActions`（`captureInsertion` / `insertText` / `submit`）。
- 回答：`useChat` 标准 prop 读取最后一条 `assistant-step` 的文本块，按轮次匹配到等待中的记录。
- 架构与边界见 [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)。
- 冒烟测试：`node tools/test-core.cjs`（提示词、皮肤、Markdown/TeX 渲染，无需浏览器）。

## 路线图

- [x] 阶段一：整理 DeepSeek 版本，核心与适配器分层，数据模型加入平台字段
- [x] 阶段一：备份/恢复、皮肤导入导出、按平台筛选历史
- [x] 阶段二：浏览器扩展骨架 + DeepSeek Web 适配（代码完成，待真实页面实测，见 `extension/`）
- [ ] 阶段三：豆包适配（需实测，选择器以实际 DOM 为准）
- [ ] 阶段四：千问适配（需实测）
- [ ] 阶段五：安装包、截图、商店物料

> 未经实测的平台不会出现在「支持平台」表里。

## 许可证与美术资源

代码采用 [MIT](LICENSE)。**美术资源不在 MIT 范围内**：`icon.png` 以及 `client.js` 中内联的肥鱼头像来自项目作者提供的角色图，商用/再分发前请确认你拥有相应权利，或替换为自己的原创素材。

## 致谢

感谢 DeepSeek Harness 提供的插件运行时与 UI 插槽机制。
