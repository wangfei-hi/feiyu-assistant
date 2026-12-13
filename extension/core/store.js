/* Feiyu Assistant - local storage (chrome.storage.local) with record helpers */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})
  const KEYS = {
    records: 'feiyu:records',
    window: 'feiyu:window',
    skins: 'feiyu:skins',
    mode: 'feiyu:mode',
    platforms: 'feiyu:platforms',
  }

  function get(key, fallback) {
    return new Promise(resolve => {
      try {
        chrome.storage.local.get([key], out => {
          if (chrome.runtime.lastError) resolve(fallback)
          else resolve(out && out[key] !== undefined ? out[key] : fallback)
        })
      } catch (error) {
        resolve(fallback)
      }
    })
  }

  function set(key, value) {
    return new Promise(resolve => {
      try {
        const patch = {}
        patch[key] = value
        chrome.storage.local.set(patch, () => resolve(!chrome.runtime.lastError))
      } catch (error) {
        resolve(false)
      }
    })
  }

  async function loadRecords() {
    const list = await get(KEYS.records, [])
    if (!Array.isArray(list)) return []
    return list.map(normalize).sort((a, b) => a.createdAt - b.createdAt)
  }

  function normalize(record) {
    const value = record || {}
    return {
      id: String(value.id || 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)),
      platform: value.platform || 'deepseek',
      sessionId: String(value.sessionId || ''),
      sessionLabel: String(value.sessionLabel || ''),
      quote: String(value.quote || ''),
      question: String(value.question || ''),
      answer: String(value.answer || ''),
      status: value.status || 'done',
      createdAt: Number(value.createdAt) || Date.now(),
      updatedAt: Number(value.updatedAt) || Number(value.createdAt) || Date.now(),
      mode: value.mode || 'brief',
      pending: !!value.pending,
    }
  }

  async function saveRecords(records) {
    await set(KEYS.records, records.slice(-400))
  }

  function newId() {
    return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  }

  NS.store = { KEYS, get, set, loadRecords, saveRecords, normalize, newId }
})()
