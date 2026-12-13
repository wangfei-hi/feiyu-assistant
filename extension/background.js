/* Feiyu Assistant - background service worker (MV3) */
const DEFAULTS = {
  'feiyu:platforms': { deepseek: true, doubao: false, qwen: false },
  'feiyu:window': { width: null, height: null, position: 'center', x: null, y: null },
  'feiyu:skins': { active: 'classic', customs: [] },
  'feiyu:mode': 'brief'
}

chrome.runtime.onInstalled.addListener(async () => {
  try {
    const stored = await chrome.storage.local.get(Object.keys(DEFAULTS))
    const patch = {}
    for (const key of Object.keys(DEFAULTS)) {
      if (stored[key] === undefined) patch[key] = DEFAULTS[key]
    }
    if (Object.keys(patch).length) await chrome.storage.local.set(patch)
  } catch (error) {
    console.warn('[feiyu] init failed', error)
  }
})

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return false
  if (message.type === 'feiyu:open-panel') {
    chrome.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      const tab = tabs && tabs[0]
      if (!tab || !tab.id) {
        sendResponse({ ok: false, reason: 'no-tab' })
        return
      }
      chrome.tabs.sendMessage(tab.id, { type: 'feiyu:toggle-panel' }).then(
        () => sendResponse({ ok: true }),
        error => sendResponse({ ok: false, reason: String(error) })
      )
    })
    return true
  }
  if (message.type === 'feiyu:get-active-tab') {
    chrome.tabs.query({ active: true, currentWindow: true }).then(tabs => {
      const tab = tabs && tabs[0]
      sendResponse({ ok: true, url: tab ? tab.url : '', id: tab ? tab.id : null })
    })
    return true
  }
  return false
})
