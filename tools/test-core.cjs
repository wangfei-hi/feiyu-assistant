#!/usr/bin/env node
/**
 * Feiyu Assistant - core smoke tests (no browser needed).
 * Loads the shared core files under a tiny DOM stub and checks the pure parts:
 * prompt building, skin palettes, Markdown/TeX rendering.
 *
 * Run: node tools/test-core.js
 */
const fs = require('fs')
const path = require('path')

function makeNode(tag) {
  return {
    tagName: tag,
    className: '',
    textContent: '',
    childNodes: [],
    style: { setProperty() {} },
    appendChild(child) {
      this.childNodes.push(child)
      return child
    },
    setAttribute() {},
    addEventListener() {},
  }
}

global.document = {
  createElement: tag => makeNode(tag),
  createTextNode: text => ({ textContent: String(text), childNodes: [] }),
  createDocumentFragment: () => makeNode('#fragment'),
}
global.window = {}

const root = path.join(__dirname, '..')
for (const file of ['extension/core/util.js', 'extension/core/prompt.js', 'extension/core/markdown.js', 'extension/core/skins.js']) {
  const code = fs.readFileSync(path.join(root, file), 'utf8')
  // eslint-disable-next-line no-new-func
  new Function(code)()
}

const NS = global.window.__FEIYU__
let failures = 0

function check(name, condition, detail) {
  if (condition) {
    console.log('  ok  ' + name)
  } else {
    failures += 1
    console.log('  FAIL ' + name + (detail ? ' → ' + detail : ''))
  }
}

function textOf(node) {
  if (!node) return ''
  if (node.childNodes && node.childNodes.length) return node.childNodes.map(textOf).join('')
  return node.textContent || ''
}

console.log('prompt')
const brief = NS.prompt.buildPrompt('sin x = x - x^3/6', '为什么能这样展开？', 'brief')
check('starts with brief rule', brief.indexOf('【回答要求·简洁】') === 0)
check('keeps quote', brief.indexOf('sin x = x - x^3/6') > 0)
check('keeps question', brief.indexOf('为什么能这样展开？') > 0)
check('question after quote', brief.indexOf('【本题引用的原文】') < brief.indexOf('【我的问题】'))
const detailed = NS.prompt.buildPrompt('', '讲讲', 'detailed')
check('detailed rule differs', detailed.indexOf('【回答要求·详细】') === 0)

console.log('skins')
check('five official skins', NS.skins.SKINS.length === 5)
check('classic is first', NS.skins.SKINS[0].id === 'classic')
check('cloud palette', !!NS.skins.resolve('cloud').vars['--fy-bg'])
check('custom palette', !!NS.skins.resolve('custom', { active: 'classic', customs: [{ id: 'custom', name: 'x', bg: '#111', accent: '#f0f', text: '#fff' }] }).vars['--fy-bg'])
check('unknown falls back to classic', NS.skins.resolve('nope').id === 'classic')

console.log('markdown')
const cases = [
  ['## 标题', '标题'],
  ['**加粗**', '加粗'],
  ['$x^2 + \\frac{1}{2}$', 'x2'],
  ['- 甲\n- 乙', '甲乙'],
  ['```js\nconst a = 1\n```', 'const a = 1'],
  ['未闭合 $ 和 ** 和 `', '未闭合'],
]
for (const [input, expected] of cases) {
  let text = ''
  let error = ''
  try {
    text = textOf(NS.markdown.render(input))
  } catch (caught) {
    error = caught.message
  }
  check('render ' + JSON.stringify(input.slice(0, 12)), !error && text.indexOf(expected) >= 0, error || text.slice(0, 40))
}

console.log('')
if (failures) {
  console.log(failures + ' check(s) failed')
  process.exit(1)
}
console.log('all core checks passed')
