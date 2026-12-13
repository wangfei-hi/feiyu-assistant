/* Feiyu Assistant - Qwen adapter (NOT implemented yet) */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})
  NS.adapters = NS.adapters || {}
  NS.adapters.qwen = {
    id: 'qwen',
    name: '通义千问',
    implemented: false,
    matches: () => /(^|\.)(qwen\.ai|qwen\.com|tongyi\.aliyun\.com)$/.test(location.hostname),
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
      platform: 'qwen',
      url: location.href,
      matched: /(^|\.)(qwen\.ai|qwen\.com|tongyi\.aliyun\.com)$/.test(location.hostname),
      implemented: false,
      reason: '尚未适配',
    }),
  }
})()
