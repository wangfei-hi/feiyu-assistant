/* Feiyu Assistant - in-page panel (Shadow DOM, vanilla JS) */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})
  const { el, clear, clamp, formatTime } = NS.util
  const store = NS.store
  const prompt = NS.prompt
  const md = NS.markdown
  const skins = NS.skins

  const state = {
    open: false,
    tab: 'chat',
    records: [],
    quote: '',
    question: '',
    quoteOpen: false,
    mode: 'brief',
    skinId: 'classic',
    skinsConfig: { active: 'classic', customs: [] },
    windowCfg: { width: null, height: null, position: 'center', x: null, y: null },
    sessionId: '',
    sessionTitle: '',
    filter: 'all',
    diag: '',
    busy: false,
  }

  let host = null
  let shadow = null
  let adapter = null
  let refs = {}
  let pollTimer = 0
  let sessionTimer = 0
  let activeRecordId = ''
  let toastTimer = 0

  function defaults() {
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    return {
      w: clamp(Math.min(1080, Math.round(vw * 0.7)), 380, Math.max(380, vw - 32)),
      h: clamp(Math.min(720, Math.round(vh * 0.68)), 360, Math.max(360, vh - 64)),
    }
  }

  function layout() {
    const cfg = state.windowCfg || {}
    const base = defaults()
    const vw = window.innerWidth || 1280
    const vh = window.innerHeight || 800
    const width = clamp(Number(cfg.width) || base.w, 380, Math.max(380, vw - 32))
    const height = clamp(Number(cfg.height) || base.h, 360, Math.max(360, vh - 64))
    let x = Math.round((vw - width) / 2)
    let y = Math.round((vh - height) / 2)
    if (cfg.position === 'left') x = 12
    else if (cfg.position === 'right') x = Math.max(8, vw - width - 12)
    else if (cfg.position === 'custom' && Number.isFinite(Number(cfg.x)) && Number.isFinite(Number(cfg.y))) {
      x = Number(cfg.x)
      y = Number(cfg.y)
    }
    x = clamp(x, 8, Math.max(8, vw - width - 8))
    y = clamp(y, 8, Math.max(8, vh - height - 8))
    return { w: width, h: height, x, y }
  }

  function applyLook() {
    const skin = skins.resolve(state.skinId, state.skinsConfig)
    if (refs.panel) skins.apply(refs.panel, skin)
    if (refs.fab) skins.apply(refs.fab, skin)
    if (refs.bubble) skins.apply(refs.bubble, skin)
    if (refs.toast) skins.apply(refs.toast, skin)
    const box = layout()
    if (refs.panel) {
      refs.panel.style.width = box.w + 'px'
      refs.panel.style.height = box.h + 'px'
      refs.panel.style.left = box.x + 'px'
      refs.panel.style.top = box.y + 'px'
      refs.panel.style.transform = 'none'
    }
  }

  function toast(text) {
    if (!refs.toast) return
    refs.toast.textContent = text
    refs.toast.hidden = false
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      refs.toast.hidden = true
    }, 2400)
  }

  function sessionInfo() {
    try {
      state.sessionId = adapter.getConversationId()
      state.sessionTitle = adapter.getConversationTitle()
    } catch (error) {
      state.sessionId = ''
      state.sessionTitle = ''
    }
  }

  function recordsForChat() {
    return state.records.filter(record => record.platform === adapter.id && record.sessionId === state.sessionId)
  }

  // ---------------------------------------------------------------- rendering

  function renderThread() {
    const thread = refs.thread
    if (!thread) return
    const nearBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 120
    clear(thread)
    const list = recordsForChat().slice(-60)
    if (!list.length) {
      thread.appendChild(el('div', { className: 'fy-empty' }, '还没有问答\n选中卷子里的片段，或直接在下面提问'))
      return
    }
    for (const record of list) {
      thread.appendChild(renderTurn(record))
    }
    if (nearBottom || state.scrollToBottom) {
      thread.scrollTop = thread.scrollHeight
      state.scrollToBottom = false
    }
  }

  function renderTurn(record) {
    const turn = el('div', { className: 'fy-turn' })
    const user = el('div', { className: 'fy-user' })
    if (record.quote) user.appendChild(el('div', { className: 'fy-quote' }, record.quote))
    if (record.question) user.appendChild(el('div', { className: 'fy-bubble-user' }, record.question))
    user.appendChild(el('div', { className: 'fy-meta' }, formatTime(record.createdAt)))
    turn.appendChild(user)

    const ai = el('div', { className: 'fy-ai' })
    const avatar = el('img', { className: 'fy-ai-avatar', src: chrome.runtime.getURL('icons/128.png'), alt: '' })
    const bubble = el('div', { className: 'fy-bubble-ai' })
    if (record.answer) {
      bubble.appendChild(md.render(record.answer))
    } else if (record.pending) {
      bubble.appendChild(el('span', { className: 'fy-meta' }, '肥鱼正在写…'))
    } else if (record.status === 'error') {
      bubble.appendChild(el('span', { className: 'fy-meta' }, '这条没发出去；可运行诊断查看适配状态'))
    }
    const tools = el('div', { className: 'fy-tools' })
    if (record.answer) {
      tools.appendChild(el('button', {
        className: 'fy-tool',
        type: 'button',
        onclick: () => {
          try {
            navigator.clipboard.writeText(record.answer)
            toast('已复制')
          } catch (error) {
            toast('复制失败')
          }
        },
      }, '复制'))
    }
    tools.appendChild(el('button', {
      className: 'fy-tool',
      type: 'button',
      onclick: () => resend(record),
    }, '重新生成'))
    tools.appendChild(el('button', {
      className: 'fy-tool',
      type: 'button',
      onclick: () => removeRecord(record.id),
    }, '删除'))
    const main = el('div', { className: 'fy-ai-main', style: { 'min-width': '0', flex: '1' } }, bubble, tools)
    ai.appendChild(avatar)
    ai.appendChild(main)
    turn.appendChild(ai)
    return turn
  }

  function renderHistory() {
    const box = refs.history
    if (!box) return
    clear(box)
    const filters = el('div', { className: 'fy-row' })
    for (const id of ['all', 'deepseek', 'doubao', 'qwen']) {
      const label = id === 'all' ? '全部平台' : id === 'deepseek' ? 'DeepSeek' : id === 'doubao' ? '豆包' : '通义千问'
      filters.appendChild(el('button', {
        className: 'fy-mode' + (state.filter === id ? ' is-active' : ''),
        type: 'button',
        onclick: () => {
          state.filter = id
          renderHistory()
        },
      }, label))
    }
    filters.appendChild(el('button', {
      className: 'fy-mini',
      type: 'button',
      onclick: exportBackup,
    }, '导出备份'))
    filters.appendChild(el('button', {
      className: 'fy-mini',
      type: 'button',
      onclick: () => refs.importInput.click(),
    }, '导入备份'))
    box.appendChild(filters)

    const list = state.records
      .filter(record => state.filter === 'all' || record.platform === state.filter)
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 100)

    if (!list.length) {
      box.appendChild(el('div', { className: 'fy-empty' }, '还没有历史记录'))
      return
    }
    for (const record of list) {
      const item = el('div', { className: 'fy-hist-item' })
      item.appendChild(el('div', { className: 'fy-row' },
        el('div', { className: 'fy-hist-q' }, record.question || record.quote),
        el('button', { className: 'fy-mini', type: 'button', onclick: () => removeRecord(record.id) }, '删除'),
      ))
      item.appendChild(el('div', { className: 'fy-label' },
        (record.platform === 'deepseek' ? 'DeepSeek' : record.platform) + ' · ' + formatTime(record.createdAt) +
        (record.sessionLabel ? ' · ' + record.sessionLabel : '')))
      if (record.quote) item.appendChild(el('div', { className: 'fy-quote' }, record.quote))
      const answer = el('div', { className: 'fy-hist-a' })
      if (record.answer) answer.appendChild(md.render(record.answer))
      else answer.textContent = record.pending ? '（未回答）' : '（无内容）'
      item.appendChild(answer)
      box.appendChild(item)
    }
  }

  function renderSkins() {
    const box = refs.skins
    if (!box) return
    clear(box)
    const grid = el('div', { className: 'fy-skin-grid' })
    for (const skin of skins.SKINS) {
      const card = el('button', {
        className: 'fy-skin-card' + (state.skinId === skin.id ? ' is-active' : ''),
        type: 'button',
        onclick: () => {
          state.skinId = skin.id
          state.skinsConfig = Object.assign({}, state.skinsConfig, { active: skin.id })
          store.set(store.KEYS.skins, state.skinsConfig)
          applyLook()
          renderSkins()
          toast('已切换：' + skin.name)
        },
      })
      const preview = el('div', { className: 'fy-skin-preview' })
      skins.apply(preview, skins.resolve(skin.id, state.skinsConfig))
      card.appendChild(preview)
      card.appendChild(el('div', { className: 'fy-skin-name' }, skin.name))
      card.appendChild(el('div', { className: 'fy-label' }, skin.desc))
      grid.appendChild(card)
    }
    box.appendChild(grid)
    box.appendChild(el('div', { className: 'fy-row' },
      el('button', {
        className: 'fy-mini',
        type: 'button',
        onclick: () => {
          state.skinId = 'classic'
          state.skinsConfig = Object.assign({}, state.skinsConfig, { active: 'classic' })
          store.set(store.KEYS.skins, state.skinsConfig)
          applyLook()
          renderSkins()
          toast('已恢复：00 · 肥鱼经典')
        },
      }, '恢复默认皮肤'),
      el('span', { className: 'fy-label' }, '自定义皮肤请在弹窗（popup）中导入 JSON'),
    ))
  }

  function renderSettings() {
    const box = refs.settings
    if (!box) return
    clear(box)
    const cfg = state.windowCfg || {}
    const row = (label, input) => el('div', { className: 'fy-row' }, el('span', { className: 'fy-label' }, label), input)
    const widthInput = el('input', { className: 'fy-input', type: 'number', min: '380', step: '10', value: cfg.width || '' , style: { width: '110px' } })
    const heightInput = el('input', { className: 'fy-input', type: 'number', min: '360', step: '10', value: cfg.height || '', style: { width: '110px' } })
    const position = el('select', { className: 'fy-input', style: { width: '130px' } })
    for (const [value, text] of [['center', '屏幕居中'], ['left', '靠左'], ['right', '靠右'], ['custom', '自定义']]) {
      const option = el('option', { value }, text)
      if ((cfg.position || 'center') === value) option.selected = true
      position.appendChild(option)
    }
    box.appendChild(row('默认宽度', widthInput))
    box.appendChild(row('默认高度', heightInput))
    box.appendChild(row('默认位置', position))
    box.appendChild(el('div', { className: 'fy-row' },
      el('button', {
        className: 'fy-btn fy-primary',
        type: 'button',
        style: { 'margin-left': '0' },
        onclick: async () => {
          const next = Object.assign({}, cfg, {
            width: Number(widthInput.value) || null,
            height: Number(heightInput.value) || null,
            position: position.value,
          })
          state.windowCfg = next
          await store.set(store.KEYS.window, next)
          applyLook()
          toast('窗口默认设置已保存')
        },
      }, '保存窗口设置'),
      el('button', {
        className: 'fy-mini',
        type: 'button',
        onclick: () => {
          const box2 = layout()
          const next = Object.assign({}, cfg, { width: box2.w, height: box2.h, position: 'custom', x: box2.x, y: box2.y })
          state.windowCfg = next
          store.set(store.KEYS.window, next)
          toast('已把当前尺寸设为默认')
        },
      }, '用当前尺寸作为默认'),
    ))
    box.appendChild(el('div', { className: 'fy-row' },
      el('button', {
        className: 'fy-mini',
        type: 'button',
        onclick: () => {
          state.diag = JSON.stringify(adapter.diagnostics(), null, 2)
          renderSettings()
        },
      }, '运行诊断'),
      el('button', {
        className: 'fy-mini',
        type: 'button',
        onclick: () => {
          state.records = []
          store.saveRecords([])
          renderThread()
          renderHistory()
          toast('历史已清空')
        },
      }, '清空历史'),
    ))
    if (state.diag) box.appendChild(el('pre', { className: 'fy-diag' }, state.diag))
  }

  // ------------------------------------------------------------------ actions

  function renderAll() {
    renderThread()
    renderHistory()
    renderSkins()
    renderSettings()
    if (refs.sub) {
      refs.sub.textContent = (adapter ? adapter.name : '') + ' · ' + (state.sessionTitle || state.sessionId || '对话')
    }
  }

  function setTab(tab) {
    state.tab = tab
    for (const button of refs.tabButtons) {
      button.setAttribute('aria-selected', button.dataset.tab === tab ? 'true' : 'false')
    }
    if (refs.chat) refs.chat.hidden = tab !== 'chat'
    if (refs.history) refs.history.hidden = tab !== 'history'
    if (refs.skins) refs.skins.hidden = tab !== 'skins'
    if (refs.settings) refs.settings.hidden = tab !== 'settings'
  }

  function openPanel() {
    sessionInfo()
    state.open = true
    refs.panel.hidden = false
    refs.fab.hidden = true
    applyLook()
    renderAll()
    setTab('chat')
    setTimeout(() => {
      refs.thread.scrollTop = refs.thread.scrollHeight
      refs.question.focus()
    }, 30)
  }

  function closePanel() {
    state.open = false
    refs.panel.hidden = true
    refs.fab.hidden = false
  }

  function togglePanel() {
    if (state.open) closePanel()
    else openPanel()
  }

  async function persist() {
    await store.saveRecords(state.records)
  }

  function removeRecord(id) {
    state.records = state.records.filter(record => record.id !== id)
    persist()
    renderThread()
    renderHistory()
  }

  async function sendQuestion() {
    if (state.busy) return
    const question = state.question.trim()
    const quote = state.quote.trim()
    if (!question && !quote) {
      toast('先写点问题或选中一段原文')
      return
    }
    if (!adapter.implemented) {
      toast(adapter.unsupportedReason || '当前平台尚未适配')
      return
    }
    const input = adapter.findInput()
    if (!input) {
      toast('没有找到输入框，请运行诊断')
      return
    }
    const text = prompt.buildPrompt(quote, question, state.mode)
    if (!adapter.setText(text)) {
      toast('写入输入框失败')
      return
    }
    const before = adapter.answerCount()
    const record = {
      id: store.newId(),
      platform: adapter.id,
      sessionId: adapter.getConversationId(),
      sessionLabel: adapter.getConversationTitle(),
      quote,
      question,
      answer: '',
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      mode: state.mode,
      pending: true,
    }
    state.records.push(record)
    state.question = ''
    state.quote = ''
    state.quoteOpen = false
    activeRecordId = record.id
    state.scrollToBottom = true
    refs.question.value = ''
    refs.quoteCard.hidden = true
    persist()
    renderThread()
    if (!adapter.send()) {
      record.pending = false
      record.status = 'error'
      toast('发送失败，请运行诊断')
      persist()
      renderThread()
      return
    }
    watchAnswer(record.id, before)
  }

  function watchAnswer(recordId, before) {
    clearInterval(pollTimer)
    const started = Date.now()
    let stable = 0
    let last = ''
    state.busy = true
    pollTimer = setInterval(() => {
      const record = state.records.filter(item => item.id === recordId)[0]
      if (!record) {
        clearInterval(pollTimer)
        state.busy = false
        return
      }
      let text = ''
      try {
        if (adapter.answerCount() > before) text = adapter.getLatestAnswer()
        else if (adapter.getLatestAnswer() && Date.now() - started > 2500) text = adapter.getLatestAnswer()
      } catch (error) {
        text = ''
      }
      if (text && text.indexOf('【回答要求') >= 0) text = ''
      const generating = adapter.isGenerating()
      if (text && text !== last) {
        last = text
        stable = 0
        record.answer = text
        record.updatedAt = Date.now()
        renderThread()
      } else {
        stable += 1
      }
      const elapsed = Date.now() - started
      if (!generating && text && stable >= 2) {
        finishAnswer(recordId)
      } else if (!generating && !text && elapsed > 15000) {
        record.pending = false
        record.status = 'error'
        clearInterval(pollTimer)
        state.busy = false
        persist()
        renderThread()
        toast('没有读到回答，请运行诊断查看选择器')
      } else if (elapsed > 180000) {
        finishAnswer(recordId)
      }
    }, 700)
  }

  function finishAnswer(recordId) {
    clearInterval(pollTimer)
    const record = state.records.filter(item => item.id === recordId)[0]
    if (record) {
      record.pending = false
      record.status = record.answer ? 'done' : 'error'
      record.updatedAt = Date.now()
    }
    state.busy = false
    persist()
    renderThread()
  }

  function resend(record) {
    if (!adapter.implemented) return toast('当前平台尚未适配')
    const text = prompt.buildPrompt(record.quote, record.question, record.mode || state.mode)
    if (!adapter.setText(text) || !adapter.send()) return toast('重新发送失败')
    record.answer = ''
    record.pending = true
    record.status = 'pending'
    record.updatedAt = Date.now()
    activeRecordId = record.id
    persist()
    renderThread()
    watchAnswer(record.id, adapter.answerCount())
  }

  function exportBackup() {
    try {
      const payload = {
        app: 'feiyu-assistant',
        version: 1,
        exportedAt: new Date().toISOString(),
        records: state.records,
        settings: {
          window: state.windowCfg,
          mode: state.mode,
          skins: state.skinsConfig,
        },
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'feiyu-assistant-backup-' + new Date().toISOString().slice(0, 10) + '.json'
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast('已导出备份')
    } catch (error) {
      toast('导出失败')
    }
  }

  async function importBackup(file) {
    try {
      const text = await file.text()
      const data = JSON.parse(text)
      if (!data || typeof data !== 'object') throw new Error('invalid')
      const incoming = Array.isArray(data.records) ? data.records : []
      const map = new Map(state.records.map(record => [record.id, record]))
      for (const item of incoming) {
        if (!item || !item.id) continue
        map.set(item.id, store.normalize(item))
      }
      state.records = Array.from(map.values()).sort((a, b) => a.createdAt - b.createdAt)
      await persist()
      const settings = data.settings || {}
      if (settings.window) {
        state.windowCfg = Object.assign({}, state.windowCfg, settings.window)
        await store.set(store.KEYS.window, state.windowCfg)
        applyLook()
      }
      if (settings.mode && prompt.RULES[settings.mode]) {
        state.mode = settings.mode
        await store.set(store.KEYS.mode, state.mode)
      }
      if (settings.skins) {
        state.skinsConfig = settings.skins
        state.skinId = settings.skins.active || 'classic'
        await store.set(store.KEYS.skins, state.skinsConfig)
        applyLook()
      }
      renderAll()
      toast('已导入并合并')
    } catch (error) {
      toast('导入失败：文件格式不正确')
    }
  }

  // --------------------------------------------------------------- selection

  function readSelection() {
    try {
      const selection = window.getSelection()
      if (!selection || selection.isCollapsed) return null
      const text = String(selection.toString() || '').trim()
      if (!text) return null
      const range = selection.getRangeAt(0)
      if (!range) return null
      if (host && range.intersectsNode && range.intersectsNode(host)) return null
      const rect = range.getBoundingClientRect()
      if (!rect || (!rect.width && !rect.height)) return null
      return { text: text.slice(0, 6000), x: rect.right + 8, y: rect.bottom + 8 }
    } catch (error) {
      return null
    }
  }

  function updateBubble() {
    const found = readSelection()
    if (!found || state.open) {
      refs.bubble.hidden = true
      return
    }
    refs.bubble.style.left = Math.min(found.x, window.innerWidth - 120) + 'px'
    refs.bubble.style.top = Math.min(found.y, window.innerHeight - 44) + 'px'
    refs.bubble.hidden = false
    refs.bubble.dataset.text = found.text
  }

  // -------------------------------------------------------------------- build

  function build() {
    host = document.createElement('div')
    host.id = 'fy-root'
    shadow = host.attachShadow({ mode: 'open' })
    const style = document.createElement('style')
    style.textContent = NS.css || ''
    shadow.appendChild(style)

    const avatar = chrome.runtime.getURL('icons/128.png')

    refs.panel = el('div', { className: 'fy-panel', role: 'dialog', 'aria-label': '肥鱼问答', hidden: 'hidden' })
    const head = el('div', { className: 'fy-head' })
    head.appendChild(el('img', { className: 'fy-avatar', src: avatar, alt: '' }))
    const titles = el('div', { className: 'fy-titles' })
    titles.appendChild(el('div', { className: 'fy-title' }, '肥鱼问答'))
    refs.sub = el('div', { className: 'fy-sub' }, '')
    titles.appendChild(refs.sub)
    head.appendChild(titles)

    const tabs = el('div', { className: 'fy-tabs' })
    refs.tabButtons = []
    for (const [id, text] of [['chat', '对话'], ['history', '历史'], ['skins', '皮肤'], ['settings', '设置']]) {
      const button = el('button', { className: 'fy-tab', type: 'button', dataset: { tab: id } }, text)
      button.setAttribute('aria-selected', 'false')
      button.addEventListener('click', () => setTab(id))
      refs.tabButtons.push(button)
      tabs.appendChild(button)
    }
    head.appendChild(tabs)
    head.appendChild(el('button', { className: 'fy-icon', type: 'button', title: '关闭', onclick: closePanel }, '×'))
    refs.panel.appendChild(head)

    const body = el('div', { className: 'fy-body' })

    // chat
    refs.chat = el('section', { className: 'fy-chat' })
    refs.thread = el('div', { className: 'fy-thread' })
    refs.chat.appendChild(refs.thread)
    const composer = el('div', { className: 'fy-composer' })
    refs.quoteCard = el('div', { className: 'fy-quote-card', hidden: 'hidden' })
    const quoteHead = el('div', { className: 'fy-quote-head' })
    quoteHead.appendChild(el('span', {}, '引用原文'))
    refs.quotePreview = el('span', { className: 'fy-quote-preview' }, '')
    refs.quotePreview.addEventListener('click', () => {
      state.quoteOpen = !state.quoteOpen
      refs.quoteArea.hidden = !state.quoteOpen
    })
    quoteHead.appendChild(refs.quotePreview)
    quoteHead.appendChild(el('button', {
      className: 'fy-mini',
      type: 'button',
      onclick: () => {
        state.quote = ''
        refs.quoteCard.hidden = true
      },
    }, '清空'))
    refs.quoteCard.appendChild(quoteHead)
    refs.quoteArea = el('textarea', { className: 'fy-input', rows: '2', placeholder: '选中的原文…', hidden: 'hidden' })
    refs.quoteArea.addEventListener('input', () => {
      state.quote = refs.quoteArea.value
      refs.quotePreview.textContent = state.quote
    })
    refs.quoteCard.appendChild(refs.quoteArea)
    composer.appendChild(refs.quoteCard)

    refs.question = el('textarea', { className: 'fy-input fy-question', rows: '1', placeholder: '想问什么？Enter 发送，Shift+Enter 换行' })
    refs.question.addEventListener('input', () => {
      state.question = refs.question.value
      refs.question.style.height = 'auto'
      refs.question.style.height = Math.min(refs.question.scrollHeight, 140) + 'px'
    })
    refs.question.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault()
        sendQuestion()
      }
    })
    composer.appendChild(refs.question)

    const controls = el('div', { className: 'fy-row' })
    refs.modeButtons = []
    for (const [id, text] of [['brief', '简洁'], ['standard', '标准'], ['detailed', '详细']]) {
      const button = el('button', { className: 'fy-mode', type: 'button' }, text)
      button.addEventListener('click', async () => {
        state.mode = id
        await store.set(store.KEYS.mode, id)
        paintModes()
      })
      refs.modeButtons.push({ id, button })
      controls.appendChild(button)
    }
    controls.appendChild(el('button', {
      className: 'fy-btn fy-primary',
      type: 'button',
      onclick: sendQuestion,
    }, '发送'))
    composer.appendChild(controls)
    refs.chat.appendChild(composer)

    // history
    refs.history = el('section', { className: 'fy-history', hidden: 'hidden' })
    refs.importInput = el('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' } })
    refs.importInput.addEventListener('change', () => {
      const file = refs.importInput.files && refs.importInput.files[0]
      if (file) importBackup(file)
      refs.importInput.value = ''
    })
    refs.history.appendChild(refs.importInput)

    // skins
    refs.skins = el('section', { className: 'fy-skins', hidden: 'hidden' })

    // settings
    refs.settings = el('section', { className: 'fy-settings', hidden: 'hidden' })

    body.appendChild(refs.chat)
    body.appendChild(refs.history)
    body.appendChild(refs.skins)
    body.appendChild(refs.settings)
    refs.panel.appendChild(body)

    refs.fab = el('button', { className: 'fy-fab', type: 'button', title: '肥鱼问答', onclick: openPanel })
    refs.fab.appendChild(el('img', { src: avatar, alt: '' }))

    refs.bubble = el('button', { className: 'fy-bubble', type: 'button', hidden: 'hidden' }, '问这段')
    refs.bubble.addEventListener('mousedown', event => event.preventDefault())
    refs.bubble.addEventListener('click', () => {
      const text = refs.bubble.dataset.text || ''
      state.quote = text
      state.quoteOpen = true
      state.scrollToBottom = true
      openPanel()
      refs.quoteCard.hidden = false
      refs.quotePreview.textContent = text
      refs.quoteArea.value = text
      refs.quoteArea.hidden = false
      refs.bubble.hidden = true
    })

    refs.toast = el('div', { className: 'fy-toast', hidden: 'hidden' })

    const root = el('div', { className: 'fy-root' }, refs.panel, refs.fab, refs.bubble, refs.toast)
    shadow.appendChild(root)
    document.documentElement.appendChild(host)

    document.addEventListener('mouseup', () => setTimeout(updateBubble, 60))
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && state.open) closePanel()
    })
    window.addEventListener('resize', applyLook)
  }

  function paintModes() {
    for (const item of refs.modeButtons) {
      item.button.className = 'fy-mode' + (state.mode === item.id ? ' is-active' : '')
    }
  }

  async function syncFromStorage(changes) {
    if (changes[store.KEYS.window]) {
      state.windowCfg = changes[store.KEYS.window].newValue || state.windowCfg
      applyLook()
    }
    if (changes[store.KEYS.skins]) {
      state.skinsConfig = changes[store.KEYS.skins].newValue || state.skinsConfig
      state.skinId = state.skinsConfig.active || 'classic'
      applyLook()
      renderSkins()
    }
    if (changes[store.KEYS.mode]) {
      state.mode = changes[store.KEYS.mode].newValue || 'brief'
      paintModes()
    }
    if (changes[store.KEYS.records]) {
      const list = changes[store.KEYS.records].newValue
      if (Array.isArray(list)) {
        state.records = list.map(store.normalize)
        renderThread()
        renderHistory()
      }
    }
  }

  async function boot() {
    adapter = NS.registry.detect()
    if (!adapter || !adapter.implemented) return
    state.records = await store.loadRecords()
    state.mode = (await store.get(store.KEYS.mode, 'brief')) || 'brief'
    state.skinsConfig = (await store.get(store.KEYS.skins, { active: 'classic', customs: [] })) || { active: 'classic', customs: [] }
    state.skinId = state.skinsConfig.active || 'classic'
    state.windowCfg = (await store.get(store.KEYS.window, { width: null, height: null, position: 'center', x: null, y: null }))
    sessionInfo()
    build()
    applyLook()
    paintModes()
    setTab('chat')
    renderAll()

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local') syncFromStorage(changes)
    })

    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (!message) return false
      if (message.type === 'feiyu:toggle-panel') {
        togglePanel()
        sendResponse({ ok: true })
        return false
      }
      if (message.type === 'feiyu:diagnostics') {
        try {
          sendResponse({ ok: true, data: adapter.diagnostics() })
        } catch (error) {
          sendResponse({ ok: false, reason: String(error) })
        }
        return false
      }
      return false
    })

    sessionTimer = setInterval(() => {
      const before = state.sessionId
      sessionInfo()
      if (before && state.sessionId && before !== state.sessionId) {
        if (state.open) closePanel()
        renderAll()
      }
    }, 1500)
  }

  NS.panel = { boot, state }
})()
