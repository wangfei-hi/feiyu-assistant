/* Feiyu Assistant - content bootstrap */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  async function start() {
    try {
      const platforms = await NS.store.get(NS.store.KEYS.platforms, { deepseek: true, doubao: false, qwen: false })
      const adapter = NS.registry.detect()
      if (!adapter || !adapter.implemented) return
      if (platforms && platforms[adapter.id] === false) return
      if (document.getElementById('fy-root')) return
      await NS.panel.boot()
    } catch (error) {
      console.warn('[feiyu] boot failed', error)
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true })
  } else {
    start()
  }
})()
