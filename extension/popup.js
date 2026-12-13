/* Feiyu Assistant - popup control panel */
(async function () {
  const NS = window.__FEIYU__
  const store = NS.store
  const skins = NS.skins

  const $ = id => document.getElementById(id)
  const state = {
    platforms: { deepseek: true, doubao: false, qwen: false },
    window: { width: null, height: null, position: 'center', x: null, y: null },
    skins: { active: 'classic', customs: [] },
    records: [],
    confirmClear: false,
  }

  function renderSkins() {
    const grid = $('skins')
    grid.innerHTML = ''
    for (const skin of skins.SKINS) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'skin' + (state.skins.active === skin.id ? ' is-active' : '')
      const swatch = document.createElement('span')
      swatch.className = 'swatch'
      swatch.style.background = (skins.PALETTES[skin.id] || {})['--fy-bg'] || '#101636'
      button.appendChild(swatch)
      button.appendChild(document.createTextNode(skin.name.replace(/^\d+\s·\s/, '')))
      button.addEventListener('click', async () => {
        state.skins = Object.assign({}, state.skins, { active: skin.id })
        await store.set(store.KEYS.skins, state.skins)
        renderSkins()
      })
      grid.appendChild(button)
    }
  }

  function renderWindow() {
    $('win-width').value = state.window.width || ''
    $('win-height').value = state.window.height || ''
    $('win-position').value = state.window.position || 'center'
  }

  function renderHistory() {
    $('hist-count').textContent = '历史记录：' + state.records.length + ' 条'
  }

  async function refreshStatus() {
    const info = await new Promise(resolve => {
      chrome.runtime.sendMessage({ type: 'feiyu:get-active-tab' }, response => resolve(response || {}))
    })
    const url = String(info.url || '')
    if (url.indexOf('https://chat.deepseek.com/') === 0) {
      $('status').textContent = '当前页面：DeepSeek 网页版（已适配）'
      $('open-panel').disabled = false
      $('diagnose').disabled = false
    } else {
      $('status').textContent = '当前页面不是已适配的平台：' + (url ? url.replace(/^https?:\/\//, '').split('/')[0] : '未知')
      $('open-panel').disabled = true
      $('diagnose').disabled = true
    }
  }

  async function sendToTab(message) {
    const info = await new Promise(resolve => {
      chrome.runtime.sendMessage({ type: 'feiyu:get-active-tab' }, response => resolve(response || {}))
    })
    if (!info.id) return { ok: false, reason: 'no-tab' }
    try {
      const result = await chrome.tabs.sendMessage(info.id, message)
      return result || { ok: true }
    } catch (error) {
      return { ok: false, reason: String(error) }
    }
  }

  function download(filename, payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // ------------------------------------------------------------- initial load

  state.platforms = (await store.get(store.KEYS.platforms, state.platforms)) || state.platforms
  state.window = (await store.get(store.KEYS.window, state.window)) || state.window
  state.skins = (await store.get(store.KEYS.skins, state.skins)) || state.skins
  state.records = await store.loadRecords()

  $('version').textContent = 'v' + chrome.runtime.getManifest().version
  $('platform-deepseek').checked = state.platforms.deepseek !== false
  $('platform-deepseek').addEventListener('change', async event => {
    state.platforms = Object.assign({}, state.platforms, { deepseek: event.target.checked })
    await store.set(store.KEYS.platforms, state.platforms)
  })

  renderSkins()
  renderWindow()
  renderHistory()
  refreshStatus()

  $('restore-skin').addEventListener('click', async () => {
    state.skins = Object.assign({}, state.skins, { active: 'classic' })
    await store.set(store.KEYS.skins, state.skins)
    renderSkins()
  })

  $('save-window').addEventListener('click', async () => {
    state.window = Object.assign({}, state.window, {
      width: Number($('win-width').value) || null,
      height: Number($('win-height').value) || null,
      position: $('win-position').value,
    })
    await store.set(store.KEYS.window, state.window)
    $('save-window').textContent = '已保存'
    setTimeout(() => { $('save-window').textContent = '保存' }, 1200)
  })

  $('export').addEventListener('click', () => {
    download('feiyu-assistant-backup-' + new Date().toISOString().slice(0, 10) + '.json', {
      app: 'feiyu-assistant',
      version: 1,
      exportedAt: new Date().toISOString(),
      records: state.records,
      settings: { window: state.window, skins: state.skins },
    })
  })

  $('import').addEventListener('click', () => $('import-file').click())
  $('import-file').addEventListener('change', async event => {
    const file = event.target.files && event.target.files[0]
    if (!file) return
    try {
      const data = JSON.parse(await file.text())
      const map = new Map(state.records.map(record => [record.id, record]))
      for (const item of (data.records || [])) {
        if (item && item.id) map.set(item.id, store.normalize(item))
      }
      state.records = Array.from(map.values()).sort((a, b) => a.createdAt - b.createdAt)
      await store.saveRecords(state.records)
      const settings = data.settings || {}
      if (settings.window) {
        state.window = Object.assign({}, state.window, settings.window)
        await store.set(store.KEYS.window, state.window)
        renderWindow()
      }
      if (settings.skins) {
        state.skins = settings.skins
        await store.set(store.KEYS.skins, state.skins)
        renderSkins()
      }
      renderHistory()
      $('status').textContent = '已导入并合并'
    } catch (error) {
      $('status').textContent = '导入失败：文件格式不正确'
    }
    event.target.value = ''
  })

  $('clear').addEventListener('click', async () => {
    if (!state.confirmClear) {
      state.confirmClear = true
      $('clear').textContent = '再点一次确认清空'
      setTimeout(() => {
        state.confirmClear = false
        $('clear').textContent = '清空全部历史'
      }, 4000)
      return
    }
    state.records = []
    state.confirmClear = false
    $('clear').textContent = '清空全部历史'
    await store.saveRecords([])
    renderHistory()
  })

  $('open-panel').addEventListener('click', async () => {
    const result = await sendToTab({ type: 'feiyu:toggle-panel' })
    if (!result.ok) {
      $('status').textContent = '打开失败：请先刷新 DeepSeek 页面'
      return
    }
    window.close()
  })

  $('diagnose').addEventListener('click', async () => {
    const result = await sendToTab({ type: 'feiyu:diagnostics' })
    const diag = $('diag')
    diag.hidden = false
    diag.textContent = result && result.ok === false
      ? '诊断失败：' + (result.reason || '未知原因')
      : JSON.stringify(result && result.data ? result.data : result, null, 2)
  })
})()
