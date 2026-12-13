# 安装说明

## 前置条件

- 已安装 DeepSeek Harness（桌面端或 Web 版），能正常打开聊天界面。
- 本地有本仓库目录。

## 安装为 DSH 插件

### 方式一：本地目录（开发/自用，推荐）

```bash
dsh plugin --profile desktop add link:/绝对路径/feiyu-assistant
```

> Windows 路径示例：`dsh plugin --profile desktop add link:C:/work/fish-ask`

### 方式二：打包后安装

```bash
pnpm pack                 # 生成 feiyu-assistant-x.y.z.tgz（包名以下 package.json 为准）
dsh plugin --profile desktop add ./dsh-fish-ask-1.0.0.tgz
```

### 方式三：让 DSH 自己装

在 DSH 会话里把仓库路径发给它，并说「把这个目录当作 bundle 安装到当前 profile」。

## 验证

1. 安装命令应返回 `application: applied`。
2. **刷新 DSH 页面**。
3. 输入框右侧出现肥鱼头像；点开能看到窗口。
4. 若没有出现：打开控制台看是否有 `[fish-ask]` 报错，或检查插件是否被禁用。

## 更新

修改 `client.js` 后刷新页面即可（本地 link 安装会直接读取工作目录）。
如果是打包安装，重新打包并重复安装命令。

## 卸载

```bash
dsh plugin --profile desktop remove dsh-fish-ask
```

卸载**不会**删除已保存的历史记录（数据在浏览器 IndexedDB / localStorage 中）。
如需清除数据：在历史页清空记录，或手动删除该站点的 IndexedDB 库 `dsh-fish-ask`。

## 浏览器扩展（Chrome / Edge）

```text
chrome://extensions → 开发者模式 → 加载已解压的扩展程序 → 选择 extension/ 目录
```

打开 https://chat.deepseek.com 的对话页，右下角出现肥鱼按钮即可使用。
详细说明与已知限制见 [extension/README.md](../extension/README.md)。

> 扩展版当前只适配 DeepSeek 网页版且**待实测**；豆包/千问的适配器仍是占位实现，界面会明确标注「未适配」。

## 常见问题

见 [FAQ.md](FAQ.md)。
