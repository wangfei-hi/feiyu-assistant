# 架构说明

## 1. 运行环境（必须先理解）

当前版本是一个 **DeepSeek Harness（DSH）客户端插件**：

- 由 DSH 的 `dsh.client` 机制加载 `client.js`，运行在 DSH 的 Web 页面里；
- 通过 DSH 的 Slot 系统渲染 UI（`conversation.input.right`、`shell.overlay`）；
- 通过 `InputActions` 把文本写进输入框并发起提交，通过 `useChat` 读取回答；
- 受浏览器同源策略限制，**不能**访问 doubao.com、qwen.ai 等其他站点的 DOM 或接口。

因此「跨平台」不是在同一份代码里加几个判断，而是需要另一条产品线：浏览器扩展（Manifest V3）+ 内容脚本 + 每站点适配器。两条产品线共享的是**核心逻辑与数据模型**，不是运行环境。

## 2. 分层

```
┌─────────────────────────────────────────────┐
│ UI Shell（窗口 / 聊天流 / 历史 / 皮肤 / 设置） │
└───────────────┬─────────────────────────────┘
                │ 只依赖接口
┌───────────────▼─────────────────────────────┐
│ Core                                        │
│  records · storage · prompt · markdown/tex  │
│  window layout · skin engine · backup       │
└───────────────┬─────────────────────────────┘
                │ PlatformAdapter
┌───────────────▼─────────────────────────────┐
│ Adapters                                    │
│  deepseek-dsh（当前，内置）                  │
│  deepseek-web / doubao / qwen（扩展形态）     │
└─────────────────────────────────────────────┘
```

当前实现把 DeepSeek 适配逻辑内联在 `client.js` 中，但边界已经按接口切开：

| 能力 | 当前实现 |
|---|---|
| 平台识别 | `PLATFORM_ID = 'deepseek'` |
| 当前对话 ID / 标题 | `props.sessionId` / 会话标题（或 `#短ID`） |
| 对话切换检测 | slot 的 `sessionId` 变化 + 组件卸载 |
| 输入框写入 | `InputActions.insertText` / `setDraft` |
| 发送 | `InputActions.submit()` |
| 回答获取 | `useChat` 选最后一条 `assistant-step` 的文本块 |
| 流式状态 | `assistant-step.data.status`（running / settled） |
| 停止生成 | `ctx.remote.session.cancel`，不可用时模拟 Esc Esc |

## 3. 数据流

```
选中文本 ──► quote（引用卡片）
   │
   ├─► buildPrompt(quote, question, mode) ──► adapter.send(text)
   │                                             │
   │                                        DSH 对话
   │                                             │
   └─► record{pending} ◄── useChat 轮询/订阅 ◄── assistant-step
            │
            └─► 匹配 pendingTurn → 写入 answer → 持久化
```

匹配规则：记录创建时保存 `pendingTurn`（当时的轮次）与 `baseText`；当最新回答的
`turn` 大于 `pendingTurn`（或同一轮但文本变化）时，归属给最早的一条 `pending` 记录。
因此多条记录不会串答案，切换会话也不会互相污染。

## 4. 数据模型

```ts
interface FeiyuRecord {
  id: string            // 唯一记录 ID
  platform: string      // 'deepseek' | 'doubao' | 'qwen' | ...
  sessionId: string     // 来源对话 ID
  sessionLabel: string  // 来源对话标题（可能为空）
  quote: string         // 引用原文
  question: string
  answer: string
  status: 'pending' | 'done' | 'stopped' | 'error'
  createdAt: number
  updatedAt: number
  pendingTurn: number   // 内部匹配用
  baseText: string      // 内部匹配用
  mode: string          // 'brief' | 'standard' | 'detailed'
}
```

存储：

| 键 | 内容 |
|---|---|
| IndexedDB `dsh-fish-ask` / `records` | 全部问答记录 |
| `localStorage['dsh-fish-ask:records']` | IDB 不可用时的降级副本 |
| `localStorage['dsh-fish-ask:window']` | 默认窗口宽高与位置 |
| `localStorage['dsh-fish-ask:skin']` | 当前皮肤与自定义皮肤 |
| `localStorage['dsh-fish-ask:mode']` | 回答长度偏好 |

导出格式（`导出备份`）：

```json
{
  "app": "feiyu-assistant",
  "version": 1,
  "exportedAt": "2026-12-13T06:00:00.000Z",
  "records": [ ... ],
  "settings": { "window": {...}, "mode": "brief", "skins": {...} }
}
```

## 5. 皮肤引擎

- 根节点按当前皮肤追加 `fa-themed fa-skin-<base>`（自定义再加 `fa-skin-custom`）。
- 每套皮肤只是一组 CSS 变量（`--fa-bg`、`--fa-border`、`--fa-ai-bg`、`--fa-primary` …）。
- 自定义皮肤在根节点内联这些变量，覆盖对应基础皮肤的值。
- 因此换肤不触碰任何业务状态，聊天、历史、快捷键完全不受影响。

## 6. 跨平台形态（计划）

浏览器扩展（MV3）建议结构：

```
extension/
├── manifest.json
├── core/            # 记录、存储、Prompt、Markdown、皮肤、窗口
├── ui/              # 侧窗（Shadow DOM 隔离样式）
├── adapters/
│   ├── deepseek-web.js
│   ├── doubao.js
│   └── qwen.js
└── background/      # 可选：跨标签页存储与消息转发
```

隔离要点：UI 渲染到 Shadow DOM；适配器只读写站点自身的可见 DOM；权限最小化（仅目标域名 + storage）。
