# Contributing

Thanks for helping Feiyu Assistant! This document explains how to run, change and test the project.

## Ground rules

- Keep the DSH plugin working at all times. Do not break the existing DeepSeek experience for cross-platform work.
- Do not add a build step to the plugin: the client half is loaded as a single plain-JS module.
- Never commit credentials, tokens, cookies, personal paths, or captured user chats.
- Do not claim support for a platform you have not actually tested.

## Development setup

1. Install DeepSeek Harness and open it once.
2. Install this repository as a local bundle:

   ```bash
   dsh plugin --profile desktop add link:/absolute/path/to/feiyu-assistant
   ```

3. Refresh the DSH page. Use the browser devtools console to watch for `[fish-ask]` logs.
4. Edit `client.js` and refresh to reload. The plugin registers:
   - `conversation.input.right` — the fish button
   - `shell.overlay` — the floating window

## Coding guidelines

- Plain ES2020 JavaScript, no JSX, no TypeScript, no bundler.
- React comes from the host module table: `factory(require)` then `require('react')`.
- Use theme CSS variables and the existing `dshfish-` class prefix for new styles.
- Keep business logic in the shared part of `client.js`; platform-specific code belongs to an adapter (see `docs/PLATFORM_ADAPTERS.md`).
- Every new button needs a real action. No decorative controls.
- Handle failures (storage quota, clipboard denied, import parse errors) with a visible message, never a silent catch.

## Pull requests

- One concern per PR; describe what changed and how you tested it.
- For platform adapters include: the exact URL, the selectors you used, a screenshot/GIF of a successful round trip, and the untested edge cases.
- Update `CHANGELOG.md` under `Unreleased`.
- Run the built-in checks before pushing: `node --check client.js`、`node tools/test-core.cjs`（提示词/皮肤/Markdown 冒烟测试）与 `node tools/test-adapter.cjs`（DeepSeek 适配器模拟 DOM 测试）；也可直接 `npm test`，并本地安装插件确认能加载。

## Commit messages

Use short imperative subjects, e.g. `add doubao adapter skeleton`, `fix jump-to-latest after streaming`.

## Reporting bugs

Include: DSH version, OS, plugin version, steps, expected vs actual, and console errors. Never include private chat content or credentials.
