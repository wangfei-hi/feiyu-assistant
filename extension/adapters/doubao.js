/* Feiyu Assistant - Doubao adapter (NOT implemented yet)
 * Kept as an explicit stub so the UI can show an honest status instead of
 * pretending the platform works. Fill in the same surface as deepseek.js. */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})
  NS.adapters = NS.adapters || {}
  NS.adapters.doubao = {
    id: 'doubao',
    name: '豆包',
    implemented: false,
    matches: () => /(^|\.)doubao\.com$/.test(location.hostname),
    unsupportedReason: '尚未适配：需要在实际页面上确认输入框、发送按钮与回答区域的选择器。',
    getConversationId: () => location.pathname,
    getConversationTitle: () => document.title,
    findInput: () => null,
    findSendButton: () => null,
    setText: () => false,
    send: () => false,
    getLatestAnswer: () => '',
    answerCount: () => 0,
    isGenerating: () => false,
    stop: () => false,
    diagnostics: () => ({
      platform: 'doubao',
      url: location.href,
      matched: /(^|\.)doubao\.com$/.test(location.hostname),
      implemented: false,
      reason: '尚未适配',
    }),
  }
})()
