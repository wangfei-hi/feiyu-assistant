/* Feiyu Assistant - adapter registry */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  function list() {
    const adapters = NS.adapters || {}
    return ['deepseek', 'doubao', 'qwen'].map(id => adapters[id]).filter(Boolean)
  }

  function detect() {
    for (const adapter of list()) {
      try {
        if (adapter.matches()) return adapter
      } catch (error) {
        // keep looking
      }
    }
    return null
  }

  NS.registry = { list, detect }
})()
