/* Feiyu Assistant - skins: palettes as CSS variables, shared by panel and popup */
(function () {
  const NS = (window.__FEIYU__ = window.__FEIYU__ || {})

  const SKINS = [
    { id: 'classic', name: '00 · 肥鱼经典', desc: '深海蓝 + 蓝紫渐变 + 金边（默认）' },
    { id: 'cloud', name: '01 · 云朵甜心', desc: '天蓝 / 奶白 / 淡粉，浅色玻璃' },
    { id: 'gothic', name: '02 · 幽蓝圣堂', desc: '皇家蓝 + 香槟金，哥特内框' },
    { id: 'cyber', name: '03 · 霓虹矩阵', desc: '黑紫 + 玫红，网格霓虹' },
    { id: 'grimoire', name: '04 · 黄金秘典', desc: '羊皮纸 + 古金，古籍页面' },
  ]

  const PALETTES = {
    classic: {
      '--fy-bg': 'linear-gradient(158deg,#161e46 0%,#111838 46%,#0b1130 100%)',
      '--fy-text': '#eef1ff', '--fy-dim': '#9aa6cf', '--fy-border': 'rgba(148,162,255,.28)',
      '--fy-accent': '#8ea6ff', '--fy-gold': '#e8cfa0', '--fy-glow': 'rgba(140,160,255,.3)',
      '--fy-ai-bg': 'rgba(16,23,52,.92)', '--fy-ai-border': 'rgba(148,162,255,.25)',
      '--fy-user-bg': 'linear-gradient(135deg,#8ea6ff,#c9a6ff)', '--fy-user-text': '#0e1338',
      '--fy-input-bg': 'rgba(19,26,60,.94)', '--fy-input-border': 'rgba(132,148,210,.28)',
      '--fy-chip-bg': 'rgba(140,160,255,.18)', '--fy-hover': 'rgba(140,160,255,.14)',
      '--fy-radius': '20px', '--fy-primary': 'linear-gradient(135deg,#8ea6ff,#c9a6ff)',
      '--fy-primary-text': '#0e1338', '--fy-code-bg': 'rgba(8,12,32,.85)',
    },
    cloud: {
      '--fy-bg': 'linear-gradient(165deg,#fdfeff 0%,#eef6ff 42%,#f9edff 100%)',
      '--fy-text': '#2c3a63', '--fy-dim': '#7285ad', '--fy-border': 'rgba(168,198,255,.55)',
      '--fy-accent': '#7db2ff', '--fy-gold': '#eaa8c6', '--fy-glow': 'rgba(150,180,255,.35)',
      '--fy-ai-bg': 'rgba(255,255,255,.92)', '--fy-ai-border': 'rgba(178,205,255,.85)',
      '--fy-user-bg': 'linear-gradient(135deg,#b9d6ff,#dcc6ff)', '--fy-user-text': '#233158',
      '--fy-input-bg': 'rgba(255,255,255,.96)', '--fy-input-border': 'rgba(168,198,255,.8)',
      '--fy-chip-bg': 'rgba(200,222,255,.6)', '--fy-hover': 'rgba(160,195,255,.18)',
      '--fy-radius': '24px', '--fy-primary': 'linear-gradient(135deg,#a9c8ff,#d3b6ff)',
      '--fy-primary-text': '#22305a', '--fy-code-bg': 'rgba(230,240,255,.9)',
    },
    gothic: {
      '--fy-bg': 'linear-gradient(160deg,#0a1535 0%,#10265e 48%,#081026 100%)',
      '--fy-text': '#eef2ff', '--fy-dim': '#aab8dd', '--fy-border': 'rgba(214,186,122,.45)',
      '--fy-accent': '#7ea6ff', '--fy-gold': '#d8b978', '--fy-glow': 'rgba(214,186,122,.18)',
      '--fy-ai-bg': 'linear-gradient(180deg,rgba(16,34,82,.92),rgba(9,18,46,.95))',
      '--fy-ai-border': 'rgba(214,186,122,.3)',
      '--fy-user-bg': 'linear-gradient(135deg,#2d4fa4,#1b3274)', '--fy-user-text': '#eef2ff',
      '--fy-input-bg': 'rgba(10,20,52,.86)', '--fy-input-border': 'rgba(214,186,122,.3)',
      '--fy-chip-bg': 'rgba(120,150,255,.2)', '--fy-hover': 'rgba(120,150,255,.14)',
      '--fy-radius': '14px', '--fy-primary': 'linear-gradient(135deg,#3f63c8,#8a6fc8)',
      '--fy-primary-text': '#ffffff', '--fy-code-bg': 'rgba(4,10,28,.85)',
    },
    cyber: {
      '--fy-bg': 'linear-gradient(160deg,#08060f 0%,#120a24 55%,#0a0514 100%)',
      '--fy-text': '#efe6ff', '--fy-dim': '#a08fc4', '--fy-border': 'rgba(190,80,255,.45)',
      '--fy-accent': '#c04bff', '--fy-gold': '#ff3d8b', '--fy-glow': 'rgba(190,80,255,.3)',
      '--fy-ai-bg': 'rgba(18,10,34,.92)', '--fy-ai-border': 'rgba(190,80,255,.4)',
      '--fy-user-bg': 'linear-gradient(135deg,#7a2bff,#ff2f92)', '--fy-user-text': '#ffffff',
      '--fy-input-bg': 'rgba(14,8,28,.92)', '--fy-input-border': 'rgba(190,80,255,.4)',
      '--fy-chip-bg': 'rgba(190,80,255,.18)', '--fy-hover': 'rgba(190,80,255,.14)',
      '--fy-radius': '10px', '--fy-primary': 'linear-gradient(135deg,#8a2bff,#ff2f92)',
      '--fy-primary-text': '#ffffff', '--fy-code-bg': 'rgba(6,2,16,.9)',
    },
    grimoire: {
      '--fy-bg': 'linear-gradient(160deg,#f6ead0 0%,#ecdcb8 45%,#e0cda3 100%)',
      '--fy-text': '#3a2a18', '--fy-dim': '#6f5a3c', '--fy-border': '#9a7a45',
      '--fy-accent': '#8a5a2b', '--fy-gold': '#b08a4a', '--fy-glow': 'rgba(150,115,70,.25)',
      '--fy-ai-bg': 'rgba(252,246,231,.95)', '--fy-ai-border': 'rgba(150,115,70,.45)',
      '--fy-user-bg': 'linear-gradient(135deg,#d9bd8a,#c2a066)', '--fy-user-text': '#2f2214',
      '--fy-input-bg': 'rgba(252,246,232,.96)', '--fy-input-border': 'rgba(150,115,70,.5)',
      '--fy-chip-bg': 'rgba(176,138,74,.18)', '--fy-hover': 'rgba(150,115,70,.12)',
      '--fy-radius': '10px', '--fy-primary': 'linear-gradient(135deg,#b08a4a,#8a5a2b)',
      '--fy-primary-text': '#fff8e6', '--fy-code-bg': 'rgba(60,42,22,.9)',
    },
  }

  function contrast(hex) {
    try {
      const raw = String(hex || '').replace('#', '')
      const full = raw.length === 3 ? raw.split('').map(ch => ch + ch).join('') : raw
      const r = parseInt(full.slice(0, 2), 16) || 0
      const g = parseInt(full.slice(2, 4), 16) || 0
      const b = parseInt(full.slice(4, 6), 16) || 0
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62 ? '#101528' : '#ffffff'
    } catch (error) {
      return '#ffffff'
    }
  }

  function customVars(custom) {
    const accent = custom.accent || '#8ea6ff'
    return {
      '--fy-bg': custom.bg,
      '--fy-border': accent, '--fy-text': custom.text, '--fy-dim': custom.text,
      '--fy-accent': accent, '--fy-ai-bg': custom.bg, '--fy-ai-border': accent,
      '--fy-input-bg': custom.bg, '--fy-input-border': accent,
      '--fy-user-bg': accent, '--fy-user-text': contrast(accent),
      '--fy-chip-bg': 'rgba(255,255,255,.14)', '--fy-hover': 'rgba(255,255,255,.1)',
      '--fy-gold': accent, '--fy-primary': accent, '--fy-primary-text': contrast(accent),
      '--fy-glow': 'rgba(0,0,0,.25)',
    }
  }

  function resolve(id, config) {
    const source = config || { active: 'classic', customs: [] }
    for (const skin of SKINS) {
      if (skin.id === id) return { id: skin.id, name: skin.name, vars: PALETTES[skin.id], custom: false }
    }
    const custom = (source.customs || []).filter(item => item.id === id)[0]
    if (custom) return { id: custom.id, name: custom.name || '自定义皮肤', vars: customVars(custom), custom: true }
    return { id: 'classic', name: SKINS[0].name, vars: PALETTES.classic, custom: false }
  }

  function apply(node, skin) {
    if (!node || !skin || !skin.vars) return
    for (const name of Object.keys(skin.vars)) node.style.setProperty(name, skin.vars[name])
  }

  NS.skins = { SKINS, PALETTES, resolve, apply, customVars }
})()
