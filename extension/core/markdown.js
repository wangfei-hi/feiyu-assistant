/* Feiyu Assistant - Markdown + lightweight TeX renderer (DOM, no dependencies) */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  const SYMBOLS = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ',
    pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ',
    Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Omega: 'Ω',
    infty: '∞', partial: '∂', nabla: '∇', forall: '∀', exists: '∃',
    to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', implies: '⇒', iff: '⇔',
    cdot: '·', times: '×', div: '÷', pm: '±', mp: '∓',
    le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', sim: '∼', propto: '∝',
    sum: '∑', prod: '∏', int: '∫', iint: '∬', oint: '∮',
    in: '∈', notin: '∉', subset: '⊂', subseteq: '⊆', cup: '∪', cap: '∩',
    cdots: '⋯', ldots: '…', dots: '…', angle: '∠', perp: '⊥',
    lvert: '|', rvert: '|', langle: '⟨', rangle: '⟩', lbrace: '{', rbrace: '}',
  }

  const FUNCS = {
    sin: 1, cos: 1, tan: 1, cot: 1, sec: 1, csc: 1, arcsin: 1, arccos: 1, arctan: 1,
    sinh: 1, cosh: 1, tanh: 1, log: 1, ln: 1, lg: 1, exp: 1, lim: 1, max: 1, min: 1, det: 1, gcd: 1,
  }

  function append(node, nodes) {
    for (const item of nodes || []) {
      if (item) node.appendChild(item)
    }
  }

  function texFragment(source) {
    const frag = document.createDocumentFragment()
    const src = String(source || '')
    let index = 0

    function skip() {
      while (index < src.length && /\s/.test(src[index])) index++
    }

    function group() {
      skip()
      if (src[index] === '{') {
        index++
        const nodes = seq('}')
        if (src[index] === '}') index++
        return nodes
      }
      if (src[index] === '\\') {
        const node = command()
        return node ? [node] : []
      }
      if (index < src.length) {
        const ch = src[index]
        index++
        return [document.createTextNode(ch)]
      }
      return []
    }

    function command() {
      index++
      let name = ''
      while (index < src.length && /[A-Za-z]/.test(src[index])) {
        name += src[index]
        index++
      }
      if (!name) {
        const ch = src[index] || ''
        index++
        return ch ? document.createTextNode(ch) : null
      }
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac') {
        const top = group()
        const bottom = group()
        const box = document.createElement('span')
        box.className = 'fy-frac'
        const num = document.createElement('span')
        num.className = 'fy-frac-n'
        append(num, top)
        const den = document.createElement('span')
        den.className = 'fy-frac-d'
        append(den, bottom)
        box.appendChild(num)
        box.appendChild(den)
        return box
      }
      if (name === 'sqrt') {
        let root = null
        skip()
        if (src[index] === '[') {
          const end = src.indexOf(']', index)
          if (end > index) {
            root = src.slice(index + 1, end)
            index = end + 1
          }
        }
        const body = group()
        const box = document.createElement('span')
        box.className = 'fy-sqrt'
        if (root) {
          const sup = document.createElement('sup')
          sup.className = 'fy-sqrt-root'
          sup.textContent = root
          box.appendChild(sup)
        }
        box.appendChild(document.createTextNode('√'))
        const inner = document.createElement('span')
        inner.className = 'fy-sqrt-body'
        append(inner, body)
        box.appendChild(inner)
        return box
      }
      if (name === 'text' || name === 'mathrm' || name === 'operatorname' || name === 'mathbf' || name === 'textit') {
        const body = group()
        const box = document.createElement('span')
        box.className = 'fy-tex-text'
        append(box, body)
        return box
      }
      if (name === 'left' || name === 'right' || name === 'big' || name === 'Big') {
        skip()
        if (src[index] === '\\') {
          index++
          let delimiter = ''
          while (index < src.length && /[A-Za-z]/.test(src[index])) {
            delimiter += src[index]
            index++
          }
          return document.createTextNode(SYMBOLS[delimiter] || '')
        }
        const ch = src[index] || ''
        index++
        return ch === '.' ? null : document.createTextNode(ch)
      }
      if (name === 'quad' || name === 'qquad' || name === 'space' || name === ',' || name === ';' || name === ':') {
        return document.createTextNode(' ')
      }
      if (name === '!' || name === 'displaystyle' || name === 'limits' || name === 'nolimits') return null
      if (FUNCS[name]) {
        const box = document.createElement('span')
        box.className = 'fy-tex-fn'
        box.textContent = name
        return box
      }
      if (SYMBOLS[name] != null) return document.createTextNode(SYMBOLS[name])
      return document.createTextNode(name)
    }

    function seq(end) {
      const nodes = []
      let buffer = ''
      const flush = () => {
        if (buffer) {
          nodes.push(document.createTextNode(buffer))
          buffer = ''
        }
      }
      while (index < src.length) {
        const ch = src[index]
        if (end && ch === end) break
        if (ch === '\\') {
          flush()
          const node = command()
          if (node) nodes.push(node)
          continue
        }
        if (ch === '^' || ch === '_') {
          flush()
          index++
          const body = group()
          const script = document.createElement(ch === '^' ? 'sup' : 'sub')
          script.className = 'fy-script'
          append(script, body)
          nodes.push(script)
          continue
        }
        if (ch === '{') {
          flush()
          index++
          const inner = seq('}')
          if (src[index] === '}') index++
          nodes.push(...inner)
          continue
        }
        if (ch === '}') {
          index++
          continue
        }
        buffer += ch
        index++
      }
      flush()
      return nodes
    }

    append(frag, seq(null))
    return frag
  }

  function findClosing(text, from, marker) {
    let index = from
    while (index < text.length) {
      if (text[index] === '\\') {
        index += 2
        continue
      }
      if (text.startsWith(marker, index)) return index
      index++
    }
    return -1
  }

  function inline(text) {
    const frag = document.createDocumentFragment()
    let buffer = ''
    let index = 0

    const flush = () => {
      if (buffer) {
        frag.appendChild(document.createTextNode(buffer))
        buffer = ''
      }
    }

    while (index < text.length) {
      const ch = text[index]
      if (ch === '\\' && text[index + 1] === '$') {
        buffer += '$'
        index += 2
        continue
      }
      if (ch === '`') {
        const end = text.indexOf('`', index + 1)
        if (end > index) {
          flush()
          const code = document.createElement('code')
          code.className = 'fy-code-inline'
          code.textContent = text.slice(index + 1, end)
          frag.appendChild(code)
          index = end + 1
          continue
        }
      }
      if (ch === '$' && text[index + 1] !== '$') {
        const end = findClosing(text, index + 1, '$')
        if (end > index) {
          flush()
          const box = document.createElement('span')
          box.className = 'fy-tex'
          box.appendChild(texFragment(text.slice(index + 1, end)))
          frag.appendChild(box)
          index = end + 1
          continue
        }
      }
      if (text.startsWith('**', index)) {
        const end = text.indexOf('**', index + 2)
        if (end > index) {
          flush()
          const strong = document.createElement('strong')
          strong.appendChild(inline(text.slice(index + 2, end)))
          frag.appendChild(strong)
          index = end + 2
          continue
        }
      }
      if (text.startsWith('~~', index)) {
        const end = text.indexOf('~~', index + 2)
        if (end > index) {
          flush()
          const del = document.createElement('del')
          del.appendChild(inline(text.slice(index + 2, end)))
          frag.appendChild(del)
          index = end + 2
          continue
        }
      }
      if (ch === '*' && text[index + 1] !== '*' && text[index + 1] !== ' ') {
        const end = text.indexOf('*', index + 1)
        if (end > index + 1) {
          flush()
          const em = document.createElement('em')
          em.appendChild(inline(text.slice(index + 1, end)))
          frag.appendChild(em)
          index = end + 1
          continue
        }
      }
      if (ch === '[') {
        const close = text.indexOf(']', index)
        const open = text.indexOf('(', close)
        if (close > index && open === close + 1) {
          const end = text.indexOf(')', open)
          if (end > open) {
            flush()
            const link = document.createElement('a')
            link.className = 'fy-link'
            link.href = text.slice(open + 1, end)
            link.target = '_blank'
            link.rel = 'noreferrer noopener'
            link.appendChild(inline(text.slice(index + 1, close)))
            frag.appendChild(link)
            index = end + 1
            continue
          }
        }
      }
      buffer += ch
      index++
    }
    flush()
    return frag
  }

  function render(text) {
    const src = String(text == null ? '' : text).replace(/\r\n?/g, '\n')
    const frag = document.createDocumentFragment()
    if (!src.trim()) return frag
    const lines = src.split('\n')
    let index = 0

    function add(tag, className, children) {
      const node = document.createElement(tag)
      if (className) node.className = className
      if (children) node.appendChild(children)
      frag.appendChild(node)
      return node
    }

    while (index < lines.length) {
      const line = lines[index]
      if (/^\s*$/.test(line)) {
        index++
        continue
      }
      if (/^\s*```/.test(line)) {
        const lang = line.trim().slice(3).trim()
        const buffer = []
        index++
        while (index < lines.length && !/^\s*```/.test(lines[index])) {
          buffer.push(lines[index])
          index++
        }
        index++
        const pre = add('pre', 'fy-pre')
        const code = document.createElement('code')
        if (lang) code.className = 'language-' + lang
        code.textContent = buffer.join('\n')
        pre.appendChild(code)
        continue
      }
      if (/^\s*\$\$\s*$/.test(line)) {
        const buffer = []
        index++
        while (index < lines.length && !/^\s*\$\$\s*$/.test(lines[index])) {
          buffer.push(lines[index])
          index++
        }
        index++
        const block = add('div', 'fy-tex-block')
        block.appendChild(texFragment(buffer.join(' ')))
        continue
      }
      const heading = /^(#{1,6})\s+(.*)$/.exec(line.trim())
      if (heading) {
        const level = heading[1].length
        const node = add('div', 'fy-md-h fy-md-h' + level)
        node.appendChild(inline(heading[2]))
        index++
        continue
      }
      if (/^\s*([-*+])\s+/.test(line)) {
        const list = add('ul', 'fy-ul')
        while (index < lines.length && /^\s*([-*+])\s+/.test(lines[index])) {
          const item = document.createElement('li')
          item.appendChild(inline(lines[index].replace(/^\s*([-*+])\s+/, '')))
          list.appendChild(item)
          index++
        }
        continue
      }
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const list = add('ol', 'fy-ol')
        while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
          const item = document.createElement('li')
          item.appendChild(inline(lines[index].replace(/^\s*\d+[.)]\s+/, '')))
          list.appendChild(item)
          index++
        }
        continue
      }
      if (/^\s*>\s?/.test(line)) {
        const buffer = []
        while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
          buffer.push(lines[index].replace(/^\s*>\s?/, ''))
          index++
        }
        const quote = add('blockquote', 'fy-md-quote')
        quote.appendChild(render(buffer.join('\n')))
        continue
      }
      if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
        add('hr', 'fy-hr')
        index++
        continue
      }
      const buffer = [line]
      index++
      while (index < lines.length
        && !/^\s*$/.test(lines[index])
        && !/^\s*```/.test(lines[index])
        && !/^(#{1,6})\s+/.test(lines[index].trim())
        && !/^\s*([-*+])\s+/.test(lines[index])
        && !/^\s*\d+[.)]\s+/.test(lines[index])
        && !/^\s*>\s?/.test(lines[index])
        && !/^\s*\$\$\s*$/.test(lines[index])) {
        buffer.push(lines[index])
        index++
      }
      const paragraph = add('p', 'fy-md-p')
      paragraph.appendChild(inline(buffer.join(' ')))
    }
    return frag
  }

  NS.markdown = { render, tex: texFragment, inline }
})()
