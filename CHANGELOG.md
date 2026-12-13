# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/), versioning: SemVer.

## [Unreleased]

### Added
- Browser extension (Manifest V3) scaffold: `extension/` with shared core, Shadow-DOM panel, popup control panel and platform adapters.
- DeepSeek web adapter (heuristic selectors + diagnostics) — implementation complete, pending real-page testing.
- Doubao / Qwen adapter stubs that report `implemented: false` instead of faking support.
- Popup: platform toggles, skin switching, default window size/position, history count, backup import/export, diagnostics, open-panel action.

### Planned
- Browser-extension track with per-site adapters (DeepSeek Web, Doubao, Qwen).
- Screenshots and skin previews for the store listing.

## [1.0.0] - 2026-12-13

### Added
- Five official skins: Classic (default), Cloud Sweetheart, Azure Sanctum, Neon Matrix, Golden Codex.
- Skin center: preview, save, restore default, clone official skins, custom palette editor, skin import/export.
- Window settings: persisted default width/height via sliders and numeric inputs, position presets, custom position with draggable preview, "use current size as default".
- Chat utilities: copy, regenerate, stop generation, delete Q&A, code-block copy, long-answer folding.
- Real generation states: thinking, generating, stopped, failed with retry.
- Backup/restore for records, window settings, answer mode and skins.
- Platform field on every record plus a platform filter in history (DeepSeek / Doubao / Qwen placeholders).
- Auto-scroll that follows streaming but never fights manual scrolling, plus a "jump to latest" button.
- Answer strategy prompt with self-check and source-grounding rules; three difficulty-adaptive modes.

### Changed
- Default window opens at 70% × 68% of the viewport (capped at 1080 × 720) instead of a fixed size.
- Quote areas collapse to a one-line summary by default.
- Message toolbars appear on hover; destructive actions moved into a "more" menu.

### Fixed
- Reopening the window no longer restores an old scroll position.
- Swiping up to read history is no longer interrupted by streaming updates.
- Temporarily resized windows no longer overwrite saved defaults.

## [0.1.0] - 2026-12-12

### Added
- Initial DSH client plugin: fish button, selection bubble, quote + question panel, answer display via `useChat`.
- Global history in IndexedDB, Markdown/TeX rendering, window drag and resize.
