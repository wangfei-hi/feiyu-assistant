# 肥鱼问答 · 浏览器扩展版（Chrome / Edge）

这是肥鱼问答的浏览器扩展形态，用于在 **AI 平台网页** 上使用同一套问答体验。
与 DSH 插件版共享数据模型、提示词、皮肤和窗口设置，但运行方式不同：

- **DSH 插件版**：运行在 DeepSeek Harness 页面内，通过宿主接口发送/取回答。
- **扩展版（本目录）**：作为 Manifest V3 扩展注入目标站点，通过 DOM 适配器发送/读取回答。

## 当前状态（0.1.0）

| 平台 | 状态 |
|---|---|
| DeepSeek 网页版（chat.deepseek.com） | 🚧 已实现，**待真实页面实测** |
| 豆包 | ⛔ 未适配（适配器为占位，UI 明确标注） |
| 通义千问 | ⛔ 未适配（适配器为占位，UI 明确标注） |

> 选择器是按 DeepSeek 网页常见的结构写的启发式规则（`.ds-markdown`、`textarea`、发送/停止按钮的 aria-label 等），
> 站点改版后可能需要调整。请用弹窗里的 **运行诊断** 查看实际匹配结果，再反馈给我。

## 安装（开发模式）

1. 打开 `chrome://extensions`（Edge 为 `edge://extensions`）。
2. 打开右上角「开发者模式」。
3. 点「加载已解压的扩展程序」，选择本 `extension/` 目录。
4. 打开 https://chat.deepseek.com 的任意对话页，页面右下角会出现肥鱼按钮。
5. 点浏览器工具栏的肥鱼图标 → 「打开肥鱼问答」或直接点页面里的悬浮按钮。

更新代码后，在扩展页点该扩展的「重新加载」，再刷新 DeepSeek 页面。

## 使用

1. 在页面上选中一段文字 → 出现「问这段」气泡；或直接点右下角肥鱼。
2. 窗口里引用原文默认折叠，点开可改；写问题，选「简洁/标准/详细」，Enter 发送。
3. 回答流式出现；可复制、重新生成、删除；继续追问会追加在后面。
4. 「历史」按平台筛选、导出/导入备份；「皮肤」切换五套主题；「设置」调默认窗口与运行诊断。

## 已知限制（重要）

- **提问会进入当前 DeepSeek 对话**：扩展没有平台的私有接口，只能把问题写进页面输入框并发送，
  所以该问题会出现在你的主对话里。本窗口另存一份独立记录，但不会阻止主对话出现这条消息。
  需要完全隔离时，请先在 DeepSeek 新建一个对话，肥鱼会跟随新对话 ID。
- **豆包 / 千问未适配**：没有实测其页面结构，不伪造成功状态；适配器文件里明确标记 `implemented: false`。
- **停止生成**：仅在页面存在停止按钮时可用；没有则返回失败，不假装成功。
- **回答识别**：以「消息区最后一个 Markdown 容器」为准；若站点把思考过程也渲染成 Markdown，可能把思考内容算进来，诊断里会显示命中的选择器。
- **自定义皮肤**：扩展版当前只内置五套官方皮肤；自定义皮肤编辑器仍在 DSH 插件里，扩展版预留导入接口（备份 JSON 中的 `settings.skins.customs`）。

## 目录

```
extension/
├── manifest.json        # MV3 清单
├── background.js        # Service Worker：初始化默认值、转发打开面板消息
├── popup.html/.css/.js  # 工具栏控制面板
├── icons/128.png        # 图标（与插件版同源）
├── core/                # 与平台无关的核心
│   ├── util.js          # DOM/格式化小工具
│   ├── store.js         # chrome.storage 记录与设置
│   ├── prompt.js        # 三档回答规则与提示词拼装
│   ├── markdown.js      # Markdown + 轻量 TeX 渲染
│   └── skins.js         # 五套皮肤调色板（CSS 变量）
├── adapters/
│   ├── index.js         # 注册与平台识别
│   ├── deepseek.js      # DeepSeek 网页适配（启发式选择器 + 诊断）
│   ├── doubao.js        # 占位（未实现）
│   └── qwen.js          # 占位（未实现）
└── content/
    ├── panel.css.js     # Shadow DOM 样式（字符串）
    ├── panel.js         # 页面内窗口：聊天/历史/皮肤/设置
    └── content.js       # 引导：识别平台、按开关注入
```

## 诊断

弹窗 →「诊断（开发）」→ 运行诊断，会显示：

```json
{
  "platform": "deepseek",
  "matched": true,
  "conversationId": "...",
  "input": { "found": true, "selector": "textarea", "tag": "TEXTAREA" },
  "sendButton": { "found": true, "selector": "button[type=\"submit\"]" },
  "answerArea": { "found": true, "selector": ".ds-markdown", "count": 4 },
  "generating": false,
  "stopButton": { "found": false, "selector": "" }
}
```

诊断**不会**输出 Cookie、登录态、API Key 或页面正文，只包含选择器是否命中与对话 ID。

## 测试

```bash
npm test        # 在仓库根目录执行
# 等价于：
node tools/test-core.cjs      # 提示词、皮肤、Markdown/TeX 渲染
node tools/test-adapter.cjs   # DeepSeek 适配器（模拟 DOM，不代表真实站点选择器）
```

> 这两个测试只覆盖纯逻辑与适配器代码路径；**真实页面测试仍需在浏览器里手动完成**。

## 安全与隐私

- 权限只有 `storage` + `activeTab` + 目标域名 `https://chat.deepseek.com/*`。
- 不读取与功能无关的页面内容；不调用平台的私有接口；不绕过登录、验证码或风控。
- 记录只写 `chrome.storage.local`，不上传；导入的 JSON 只解析为数据，不执行脚本。

## 下一步

1. 在真实 DeepSeek 页面完成一轮实测（打开、发送、流式、停止、历史），修正选择器。
2. 实测通过后再开发豆包、千问适配器，并在 README 更新支持表。
3. 补自定义皮肤编辑器与截图。
