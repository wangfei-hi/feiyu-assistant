/* Feiyu Assistant - DeepSeek web adapter (chat.deepseek.com)
 * Selectors are heuristic on purpose: the site ships hashed class names, so every
 * lookup tries several strategies and the diagnostics panel reports which one won. */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  const INPUT_SELECTORS = [
    'textarea#chat-input',
    'textarea[placeholder]',
    'textarea',
    '[contenteditable="true"][role="textbox"]',
    '[contenteditable="true"]',
  ]

  const SEND_SELECTORS = [
    'button[type="submit"]',
    '[aria-label*="发送"]',
    '[aria-label*="Send"]',
    'button[data-testid*="send"]',
  ]

  const STOP_SELECTORS = [
    '[aria-label*="停止"]',
    '[aria-label*="Stop"]',
    '[data-testid*="stop"]',
  ]

  const ANSWER_SELECTORS = [
    '.ds-markdown',
    '[class*="ds-markdown"]',
    '[class*="markdown"]',
  ]

  function visible(node) {
    if (!node) return false
    try {
      const rect = node.getBoundingClientRect()
      return rect.width > 0 && rect.height > 0
    } catch (error) {
      return false
    }
  }

  function firstVisible(selectors) {
    for (const selector of selectors) {
      let nodes = []
      try {
        nodes = Array.from(document.querySelectorAll(selector))
      } catch (error) {
        nodes = []
      }
      for (let i = nodes.length - 1; i >= 0; i--) {
        const node = nodes[i]
        if (node.closest && node.closest('#fy-root')) continue
        if (visible(node)) return { node, selector }
      }
    }
    return { node: null, selector: '' }
  }

  function findInput() {
    return firstVisible(INPUT_SELECTORS)
  }

  function findSendButton(input) {
    if (input) {
      let parent = input
      for (let depth = 0; depth < 6 && parent; depth++) {
        if (parent.querySelector) {
          for (const selector of SEND_SELECTORS) {
            const button = parent.querySelector(selector)
            if (button && visible(button)) return { node: button, selector }
          }
        }
        parent = parent.parentElement
      }
    }
    return firstVisible(SEND_SELECTORS)
  }

  function findStopButton() {
    return firstVisible(STOP_SELECTORS)
  }

  function answerNodes() {
    for (const selector of ANSWER_SELECTORS) {
      let nodes = []
      try {
        nodes = Array.from(document.querySelectorAll(selector))
      } catch (error) {
        nodes = []
      }
      const filtered = nodes.filter(node => visible(node) && !(node.closest && node.closest('#fy-root')))
      if (filtered.length) return { nodes: filtered, selector }
    }
    return { nodes: [], selector: '' }
  }

  function getConversationId() {
    try {
      const match = location.pathname.match(/\/a\/chat\/s\/([A-Za-z0-9_-]+)/)
      if (match) return match[1]
      const search = new URLSearchParams(location.search)
      const fromQuery = search.get('chat') || search.get('session')
      if (fromQuery) return fromQuery
      return location.pathname
    } catch (error) {
      return ''
    }
  }

  function getConversationTitle() {
    try {
      return String(document.title || '').replace(/\s*-\s*DeepSeek.*$/i, '').trim()
    } catch (error) {
      return ''
    }
  }

  function setText(text) {
    const { node: input } = findInput()
    if (!input) return false
    try {
      input.focus()
      if (input.tagName === 'TEXTAREA') {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')
        if (setter && setter.set) setter.set.call(input, text)
        else input.value = text
        input.dispatchEvent(new Event('input', { bubbles: true }))
        input.dispatchEvent(new Event('change', { bubbles: true }))
        return true
      }
      if (input.isContentEditable) {
        const selection = window.getSelection()
        const range = document.createRange()
        range.selectNodeContents(input)
        selection.removeAllRanges()
        selection.addRange(range)
        const inserted = document.execCommand('insertText', false, text)
        if (!inserted) input.textContent = text
        input.dispatchEvent(new InputEvent('input', { bubbles: true, data: text }))
        return true
      }
    } catch (error) {
      console.warn('[feiyu] setText failed', error)
    }
    return false
  }

  function send() {
    const { node: input } = findInput()
    const button = findSendButton(input)
    if (button.node) {
      try {
        button.node.click()
        return true
      } catch (error) {
        // fall through to keyboard
      }
    }
    if (!input) return false
    try {
      input.focus()
      const options = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }
      input.dispatchEvent(new KeyboardEvent('keydown', options))
      input.dispatchEvent(new KeyboardEvent('keypress', options))
      input.dispatchEvent(new KeyboardEvent('keyup', options))
      return true
    } catch (error) {
      return false
    }
  }

  function getLatestAnswer() {
    const { nodes } = answerNodes()
    if (!nodes.length) return ''
    const last = nodes[nodes.length - 1]
    return String(last.innerText || '').trim()
  }

  function answerCount() {
    return answerNodes().nodes.length
  }

  function isGenerating() {
    return !!findStopButton().node
  }

  function stop() {
    const { node } = findStopButton()
    if (!node) return false
    try {
      node.click()
      return true
    } catch (error) {
      return false
    }
  }

  function diagnostics() {
    const input = findInput()
    const sendButton = findSendButton(input.node)
    const answers = answerNodes()
    const stopButton = findStopButton()
    return {
      platform: 'deepseek',
      url: location.href,
      matched: true,
      conversationId: getConversationId(),
      conversationTitle: getConversationTitle(),
      input: { found: !!input.node, selector: input.selector, tag: input.node ? input.node.tagName : '' },
      sendButton: { found: !!sendButton.node, selector: sendButton.selector },
      answerArea: { found: answers.nodes.length > 0, selector: answers.selector, count: answers.nodes.length },
      generating: !!stopButton.node,
      stopButton: { found: !!stopButton.node, selector: stopButton.selector },
    }
  }

  NS.adapters = NS.adapters || {}
  NS.adapters.deepseek = {
    id: 'deepseek',
    name: 'DeepSeek',
    implemented: true,
    matches: () => location.hostname === 'chat.deepseek.com',
    getConversationId,
    getConversationTitle,
    findInput: () => findInput().node,
    findSendButton: () => findSendButton(findInput().node).node,
    setText,
    send,
    getLatestAnswer,
    answerCount,
    isGenerating,
    stop,
    diagnostics,
  }
})()
