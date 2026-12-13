# Feiyu Assistant

> A study-focused AI side panel: select a passage in a paper or page, click the fish, and ask follow-up questions with a dedicated chat window, local history and skins.
> Currently a DeepSeek Harness (DSH) plugin; cross-platform support is planned.

## What this is

Feiyu Assistant started as a DeepSeek Harness web plugin. It adds a small fish button next to the DSH composer: select text in a PDF/document preview, click the fish, and it sends "quoted passage + your question + answer requirements" to the current conversation. Everything else — the chat window, history, window settings and skins — is owned by the plugin.

This repository contains:

1. **The DSH plugin** — implemented and usable today.
2. **A cross-platform plan** — Doubao and Qwen need a browser-extension form factor; see [docs/PLATFORM_ADAPTERS.md](docs/PLATFORM_ADAPTERS.md).

## Supported platforms

| Platform | Form | Status |
|---|---|---|
| DeepSeek (DeepSeek Harness Web) | DSH client plugin | ✅ Implemented |
| Doubao (doubao.com) | Browser extension | 🚧 Not implemented |
| Qwen (chat.qwen.ai) | Browser extension | 🚧 Not implemented |

> A DSH plugin runs inside the DSH page and cannot read or drive other origins. Doubao/Qwen require a Manifest V3 extension with per-site adapters. They are **not** supported yet and are not claimed to be.

## Features

- Selection-to-question flow with a collapsible quote card (never carried over to the next question).
- Standalone chat window: continuous follow-ups, auto-scroll with a "jump to latest" button, long-answer folding, code-block copy.
- Global history: IndexedDB storage, search, filter by conversation/platform, sort, detail view, delete, clear with confirmation.
- Three answer modes (brief/standard/detailed) injected into every request; difficulty-adaptive length.
- Answer strategy prompt: identify the real question, match the question type, only trust the quoted passage, self-check before answering.
- Five official skins (Classic, Cloud Sweetheart, Azure Sanctum, Neon Matrix, Golden Codex) plus custom skins, clone, import/export.
- Window: drag, eight-way resize, maximize, persisted default size/position, temporary resize never overwrites defaults.
- Backup/restore: export or import records, window settings, mode and skins as local JSON.

## Install (DSH plugin)

```bash
dsh plugin --profile desktop add link:/absolute/path/to/feiyu-assistant
# or install a packed tarball
dsh plugin --profile desktop add ./feiyu-assistant-1.0.0.tgz
```

Refresh the DSH page afterwards. See [docs/INSTALL.md](docs/INSTALL.md).

## Usage

1. Open a paper in the right-hand document preview and select a passage.
2. Click "Ask this" or the fish button.
3. Type the question, choose Brief/Standard/Detailed, press Enter.
4. The answer streams in; copy, regenerate or stop it, then continue asking.
5. History and Skins live in the other two tabs.

## Privacy

All data stays local (IndexedDB, falling back to localStorage). The plugin does not collect personal data, upload chats, read unrelated page content, or log credentials. Imported JSON is data only; Markdown rendering does not execute inline scripts.

## License

Code is MIT. The mascot artwork is not covered by the MIT grant; see [LICENSE](LICENSE).
