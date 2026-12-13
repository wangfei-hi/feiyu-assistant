# 平台适配指南

本文件定义平台适配器契约、各平台状态与测试要求。**未实测的平台不得标记为支持。**

## 1. 适配器契约

每个平台适配器实现下列接口（概念接口，扩展形态用 JS 实现）：

```ts
interface PlatformAdapter {
  id: string                     // 'deepseek' | 'doubao' | 'qwen'
  name: string                   // 展示名
  matches(url: string): boolean  // 平台识别：这个页面是不是目标平台
  getConversation(): { id: string; title: string } | null
  getInput(): HTMLElement | null // 输入框定位
  setText(text: string): boolean // 写入输入框（优先受控方式，其次原生 setter + input 事件）
  send(): boolean                // 触发发送
  isGenerating(): boolean        // 是否正在生成
  stop(): boolean                // 停止生成；不支持时返回 false 并给出原因
  subscribe(onChange: (state: AdapterState) => void): () => void
  getLatestAnswer(): string      // 读取当前回答文本
}

interface AdapterState {
  conversationId: string
  generating: boolean
  answer: string        // 最新回答全文
}
```

约束：

- 适配器只允许读取/操作**页面本身可见的内容**，不得调用未公开接口、不得绕过登录/验证码/风控。
- 不得读取 Cookie、localStorage 中的凭证、密码框内容。
- 平台不支持的操作用 `false` + 明确提示，不能伪造成功。

## 2. 当前状态

| 平台 | 形态 | 适配器 | 状态 |
|---|---|---|---|
| DeepSeek（DSH 插件内） | DSH Slot + InputActions + useChat | 内联在 `client.js` | ✅ 已实现 |
| DeepSeek Web（chat.deepseek.com） | 浏览器扩展 | 未编写 | 🚧 计划 |
| 豆包（doubao.com） | 浏览器扩展 | 未编写 | 🚧 计划 |
| 通义千问（chat.qwen.ai） | 浏览器扩展 | 未编写 | 🚧 计划 |

> DSH 插件形态无法读取其他站点（同源策略），豆包/千问必须走扩展形态。

## 3. 新增一个平台（步骤）

1. 在扩展工程里新建 `adapters/<platform>.js`，实现上面的接口。
2. 在 `manifest.json` 的 `content_scripts.matches` 与 `host_permissions` 中加入该域名（最小权限，只加需要的域名）。
3. 确认「平台识别」：`location.host` + 必要的路径判断，避免在登录页/营销页误触发。
4. 实现「对话 ID」：优先读 URL 中的会话参数，其次读页面上的会话容器 `data-*` 属性；拿不到时用 `location.pathname + 时间戳` 兜底，并在 UI 标注。
5. 实现输入与发送：优先使用页面暴露的可编辑区域（`textarea` / `[contenteditable]`），写入后派发 `input` 事件；发送优先点击页面自带的发送按钮。
6. 实现回答读取：监听消息列表的 `MutationObserver`，把回答容器文本取出；避免把「思考过程」与「最终答案」混在一起（分得清就分别取，分不清就取最后一个回答块）。
7. 停止生成：只有在页面存在「停止」按钮时才实现；点击后校验状态确实变为空闲，再返回 `true`。
8. 手动测试（见下）并录屏/截图，更新 README 的支持表。

## 4. 测试清单（必须逐条做）

- [ ] 打开平台对话页，肥鱼按钮出现，且不在登录页/首页误触发
- [ ] 选中页面文字 → 引用被带进输入框
- [ ] 发送后，消息确实出现在平台对话里
- [ ] 回答能流式读取，结束后文本完整
- [ ] 同一平台切换对话 → 旧窗口关闭，新对话记录独立
- [ ] 停止生成可用（或明确提示不支持）
- [ ] 断开/刷新页面后，历史记录仍在
- [ ] 不影响平台自身的快捷键与输入行为

## 5. 合规

- 不禁用、不篡改平台的安全机制；不模拟登录、不绕过验证码。
- 不批量抓取、不采集非当前会话内容。
- 扩展权限保持最小：`host_permissions` 仅目标域名，`permissions` 仅 `storage`。
- 发现平台条款不允许注入脚本时，应停止该平台适配并在文档说明。
