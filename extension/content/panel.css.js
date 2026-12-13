/* Feiyu Assistant - Shadow DOM styles (string, injected by panel.js) */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})
  NS.css = `
:host { all: initial; }
* { box-sizing: border-box; }
.fy-root { position: fixed; inset: auto 0 0 auto; z-index: 2147483000; font-family: -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; color: var(--fy-text, #eef1ff); }
.fy-panel { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; flex-direction: column; overflow: hidden; width: min(1080px, 70vw); height: min(720px, 68vh); min-width: 380px; min-height: 360px; border: 1px solid var(--fy-border, rgba(148,162,255,.28)); border-radius: var(--fy-radius, 20px); background: var(--fy-bg, #101636); box-shadow: 0 26px 72px rgba(3,6,22,.62); font-size: 13px; line-height: 1.5; }
.fy-panel[hidden] { display: none; }
.fy-head { display: flex; align-items: center; gap: 10px; flex: none; padding: 12px 14px; border-bottom: 1px solid var(--fy-border, rgba(148,162,255,.25)); }
.fy-avatar { width: 40px; height: 40px; border-radius: 50%; flex: none; object-fit: cover; box-shadow: 0 0 0 2px var(--fy-accent, #8ea6ff), 0 0 16px var(--fy-glow, rgba(140,160,255,.3)); }
.fy-titles { flex: 1; min-width: 0; }
.fy-title { font-size: 15px; font-weight: 700; }
.fy-sub { font-size: 11.5px; color: var(--fy-dim, #9aa6cf); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.fy-tabs { display: flex; gap: 4px; }
.fy-tab { border: 1px solid transparent; border-radius: 9px; background: transparent; color: var(--fy-dim, #9aa6cf); font-size: 12px; padding: 4px 9px; cursor: pointer; }
.fy-tab:hover { background: var(--fy-hover, rgba(140,160,255,.14)); }
.fy-tab[aria-selected="true"] { background: var(--fy-chip-bg, rgba(140,160,255,.18)); border-color: var(--fy-gold, #e8cfa0); color: var(--fy-text, #eef1ff); }
.fy-icon { width: 28px; height: 28px; border: 0; border-radius: 9px; background: transparent; color: var(--fy-dim, #9aa6cf); font-size: 15px; cursor: pointer; }
.fy-icon:hover { background: var(--fy-hover, rgba(140,160,255,.14)); color: var(--fy-text, #eef1ff); }
.fy-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.fy-chat, .fy-history, .fy-skins, .fy-settings { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.fy-chat[hidden], .fy-history[hidden], .fy-skins[hidden], .fy-settings[hidden] { display: none; }
.fy-thread { flex: 1; min-height: 0; overflow: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 14px; }
.fy-empty { margin: auto; color: var(--fy-dim, #9aa6cf); text-align: center; line-height: 1.9; white-space: pre-line; }
.fy-turn { display: flex; flex-direction: column; gap: 8px; }
.fy-user { align-self: flex-end; max-width: 88%; display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.fy-quote { max-width: 100%; font-size: 11.5px; color: var(--fy-dim, #9aa6cf); background: var(--fy-chip-bg, rgba(140,160,255,.18)); border-left: 2px solid var(--fy-gold, #e8cfa0); border-radius: 6px; padding: 4px 8px; white-space: pre-wrap; word-break: break-word; max-height: 96px; overflow: auto; }
.fy-bubble-user { background: var(--fy-user-bg, #8ea6ff); color: var(--fy-user-text, #0e1338); border-radius: 14px 14px 4px 14px; padding: 9px 13px; font-size: 13px; white-space: pre-wrap; word-break: break-word; }
.fy-ai { display: flex; gap: 8px; align-items: flex-start; }
.fy-ai-avatar { width: 22px; height: 22px; border-radius: 50%; flex: none; }
.fy-bubble-ai { min-width: 0; max-width: calc(100% - 30px); background: var(--fy-ai-bg, rgba(16,23,52,.92)); border: 1px solid var(--fy-ai-border, rgba(148,162,255,.25)); border-radius: 4px 14px 14px 14px; padding: 10px 13px; font-size: 13px; line-height: 1.72; word-break: break-word; overflow-wrap: anywhere; }
.fy-meta { font-size: 10.5px; color: var(--fy-dim, #9aa6cf); }
.fy-tools { display: flex; gap: 4px; opacity: 0; transition: opacity .15s; }
.fy-ai:hover .fy-tools { opacity: 1; }
.fy-tool { border: 0; border-radius: 7px; background: transparent; color: var(--fy-dim, #9aa6cf); font-size: 11px; padding: 2px 6px; cursor: pointer; }
.fy-tool:hover { background: var(--fy-hover, rgba(140,160,255,.14)); color: var(--fy-text, #eef1ff); }
.fy-composer { flex: none; border-top: 1px solid var(--fy-border, rgba(148,162,255,.2)); padding: 8px 12px 10px; display: flex; flex-direction: column; gap: 6px; background: rgba(0,0,0,.12); }
.fy-quote-card { border: 1px solid var(--fy-gold, #e8cfa0); border-radius: 10px; padding: 6px 8px; display: flex; flex-direction: column; gap: 4px; }
.fy-quote-head { display: flex; align-items: center; gap: 8px; font-size: 11.5px; color: var(--fy-gold, #e8cfa0); }
.fy-quote-preview { flex: 1; min-width: 0; color: var(--fy-dim, #9aa6cf); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
.fy-input { width: 100%; border: 1px solid var(--fy-input-border, rgba(132,148,210,.28)); border-radius: 11px; background: var(--fy-input-bg, rgba(19,26,60,.94)); color: var(--fy-text, #eef1ff); padding: 8px 10px; font: inherit; font-size: 13px; line-height: 1.6; resize: none; }
.fy-input:focus { outline: none; border-color: var(--fy-accent, #8ea6ff); }
.fy-input::placeholder { color: var(--fy-dim, #9aa6cf); }
.fy-question { min-height: 44px; max-height: 140px; overflow-y: auto; }
.fy-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.fy-modes { display: flex; gap: 4px; }
.fy-mode { border: 1px solid var(--fy-border, rgba(148,162,255,.28)); border-radius: 8px; background: transparent; color: var(--fy-dim, #9aa6cf); font-size: 11.5px; padding: 3px 8px; cursor: pointer; }
.fy-mode.is-active { background: var(--fy-chip-bg, rgba(140,160,255,.18)); border-color: var(--fy-gold, #e8cfa0); color: var(--fy-text, #eef1ff); }
.fy-btn { margin-left: auto; border: 1px solid var(--fy-border, rgba(148,162,255,.28)); border-radius: 10px; background: transparent; color: var(--fy-text, #eef1ff); font-size: 12px; font-weight: 600; padding: 6px 14px; cursor: pointer; }
.fy-btn:hover { background: var(--fy-hover, rgba(140,160,255,.14)); }
.fy-primary { border: 0; background: var(--fy-primary, #8ea6ff); color: var(--fy-primary-text, #0e1338); box-shadow: 0 8px 20px var(--fy-glow, rgba(140,160,255,.3)); }
.fy-mini { border: 0; border-radius: 8px; background: transparent; color: var(--fy-dim, #9aa6cf); font-size: 11.5px; padding: 3px 7px; cursor: pointer; }
.fy-mini:hover { background: var(--fy-hover, rgba(140,160,255,.14)); color: var(--fy-text, #eef1ff); }
.fy-history, .fy-skins, .fy-settings { padding: 12px 14px; overflow: auto; gap: 10px; }
.fy-hist-item { border: 1px solid var(--fy-border, rgba(148,162,255,.2)); border-radius: 10px; padding: 8px 10px; display: flex; flex-direction: column; gap: 4px; }
.fy-hist-q { font-size: 12.5px; }
.fy-hist-a { font-size: 12px; color: var(--fy-dim, #9aa6cf); max-height: 120px; overflow: auto; }
.fy-skin-grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 8px; }
.fy-skin-card { border: 1px solid var(--fy-border, rgba(148,162,255,.2)); border-radius: 10px; padding: 6px; display: flex; flex-direction: column; gap: 6px; cursor: pointer; background: transparent; color: var(--fy-text, #eef1ff); text-align: left; }
.fy-skin-card.is-active { border-color: var(--fy-gold, #e8cfa0); }
.fy-skin-preview { height: 44px; border-radius: 7px; border: 1px solid var(--fy-border, rgba(148,162,255,.2)); }
.fy-skin-name { font-size: 12px; }
.fy-label { font-size: 11.5px; color: var(--fy-dim, #9aa6cf); }
.fy-fab { position: fixed; right: 18px; bottom: 96px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--fy-border, rgba(148,162,255,.3)); background: var(--fy-bg, #101636); box-shadow: 0 10px 26px rgba(4,8,26,.45); cursor: pointer; display: grid; place-items: center; padding: 0; z-index: 2147482999; }
.fy-fab img { width: 36px; height: 36px; border-radius: 50%; }
.fy-fab:hover { transform: translateY(-2px); }
.fy-bubble { position: fixed; z-index: 2147483001; display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--fy-border, rgba(148,162,255,.32)); border-radius: 999px; background: var(--fy-ai-bg, #101636); color: var(--fy-text, #eef1ff); font-size: 12px; padding: 4px 10px 4px 6px; cursor: pointer; box-shadow: 0 10px 26px rgba(4,8,26,.45); }
.fy-bubble img { width: 16px; height: 16px; border-radius: 50%; }
.fy-toast { position: fixed; left: 50%; bottom: 120px; transform: translateX(-50%); z-index: 2147483002; background: var(--fy-ai-bg, #101636); border: 1px solid var(--fy-border, rgba(148,162,255,.3)); color: var(--fy-text, #eef1ff); border-radius: 10px; padding: 7px 12px; font-size: 12px; }
.fy-toast[hidden] { display: none; }
.fy-md > :first-child { margin-top: 0; }
.fy-md-p { margin: 0 0 8px; }
.fy-md-p:last-child { margin-bottom: 0; }
.fy-md-h { margin: 10px 0 6px; font-weight: 700; font-size: 14px; }
.fy-md-h1 { font-size: 16px; }
.fy-md-h2 { font-size: 15px; }
.fy-ul, .fy-ol { margin: 4px 0 8px; padding-left: 20px; }
.fy-code-inline { font-family: ui-monospace, Consolas, monospace; font-size: 12px; background: var(--fy-chip-bg, rgba(140,160,255,.18)); border-radius: 5px; padding: 1px 5px; }
.fy-pre { margin: 6px 0 8px; padding: 10px 12px; border-radius: 10px; background: var(--fy-code-bg, rgba(8,12,32,.85)); overflow: auto; max-height: 320px; }
.fy-pre code { font-family: ui-monospace, Consolas, monospace; font-size: 12px; white-space: pre; }
.fy-md-quote { margin: 6px 0; padding: 6px 10px; border-left: 3px solid var(--fy-gold, #e8cfa0); }
.fy-hr { border: 0; height: 1px; background: var(--fy-border, rgba(148,162,255,.2)); margin: 10px 0; }
.fy-link { color: var(--fy-accent, #8ea6ff); }
.fy-tex { font-family: "Cambria Math", "Latin Modern Math", Cambria, serif; font-style: italic; white-space: nowrap; }
.fy-tex-block { margin: 6px 0; text-align: center; overflow: auto; }
.fy-script { font-size: .78em; }
.fy-tex-fn { font-style: normal; margin-right: 2px; }
.fy-tex-text { font-style: normal; }
.fy-frac { display: inline-flex; flex-direction: column; vertical-align: middle; text-align: center; margin: 0 2px; line-height: 1.15; font-size: .94em; }
.fy-frac-n { border-bottom: 1px solid currentColor; padding: 0 3px 1px; }
.fy-frac-d { padding: 1px 3px 0; }
.fy-sqrt-body { border-top: 1px solid currentColor; padding: 0 2px; }
.fy-sqrt-root { font-size: .62em; font-style: normal; }
.fy-diag { font-family: ui-monospace, Consolas, monospace; font-size: 11px; white-space: pre-wrap; background: var(--fy-code-bg, rgba(8,12,32,.85)); border-radius: 8px; padding: 8px; max-height: 240px; overflow: auto; }
.fy-thread::-webkit-scrollbar, .fy-history::-webkit-scrollbar, .fy-skins::-webkit-scrollbar, .fy-settings::-webkit-scrollbar { width: 8px; }
.fy-thread::-webkit-scrollbar-thumb, .fy-history::-webkit-scrollbar-thumb, .fy-skins::-webkit-scrollbar-thumb, .fy-settings::-webkit-scrollbar-thumb { background: var(--fy-border, rgba(148,162,255,.3)); border-radius: 4px; }
`
})()
