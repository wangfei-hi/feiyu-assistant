/* Feiyu Assistant - tiny DOM + text helpers (no dependencies) */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  function el(tag, props, children) {
    const node = document.createElement(tag)
    if (props) {
      for (const key of Object.keys(props)) {
        const value = props[key]
        if (value === undefined || value === null) continue
        if (key === 'className') node.className = value
        else if (key === 'text') node.textContent = value
        else if (key === 'html') node.innerHTML = value
        else if (key === 'style' && typeof value === 'object') {
          for (const name of Object.keys(value)) node.style.setProperty(name, value[name])
        } else if (key.slice(0, 2) === 'on' && typeof value === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), value)
        } else if (key === 'dataset' && typeof value === 'object') {
          for (const name of Object.keys(value)) node.dataset[name] = value[name]
        } else {
          node.setAttribute(key, value)
        }
      }
    }
    appendChildren(node, children)
    return node
  }

  function appendChildren(node, children) {
    if (children === undefined || children === null) return
    if (Array.isArray(children)) {
      for (const child of children) appendChildren(node, child)
      return
    }
    if (children instanceof Node) {
      node.appendChild(children)
      return
    }
    node.appendChild(document.createTextNode(String(children)))
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild)
  }

  function clamp(value, min, max) {
    if (max < min) return min
    return Math.min(Math.max(value, min), max)
  }

  function formatTime(ts) {
    try {
      const date = new Date(ts)
      if (Number.isNaN(date.getTime())) return ''
      const now = new Date()
      const hh = String(date.getHours()).padStart(2, '0')
      const mm = String(date.getMinutes()).padStart(2, '0')
      if (date.toDateString() === now.toDateString()) return hh + ':' + mm
      return date.getMonth() + 1 + '/' + date.getDate() + ' ' + hh + ':' + mm
    } catch (error) {
      return ''
    }
  }

  function escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }

  function debounce(fn, delay) {
    let timer = 0
    return function () {
      const args = arguments
      clearTimeout(timer)
      timer = setTimeout(() => fn.apply(null, args), delay)
    }
  }

  NS.util = { el, clear, clamp, formatTime, escapeHtml, debounce }
})()
