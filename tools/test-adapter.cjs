#!/usr/bin/env node
/**
 * Feiyu Assistant - DeepSeek adapter smoke test.
 * Runs the adapter against a minimal simulated DOM (no browser, no network).
 * It validates the adapter logic, not the live site's selectors.
 *
 * Run: node tools/test-adapter.cjs
 */
const fs = require('fs')
const path = require('path')

function makeEl(tag, options) {
  const node = {
    tagName: String(tag).toUpperCase(),
    className: '',
    innerText: '',
    textContent: '',
    value: '',
    events: [],
    parentElement: null,
    children: [],
    getBoundingClientRect: () => ({ width: 100, height: 20, left: 0, top: 0, right: 100, bottom: 20 }),
    closest: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    dispatchEvent(event) {
      this.events.push(event)
      return true
    },
    focus() {},
    click() {
      this.clicked = true
    },
  }
  return Object.assign(node, options || {})
}

const textarea = makeEl('textarea')
const sendButton = makeEl('button')
sendButton.setAttribute = () => {}
const answerOne = makeEl('div', { className: 'ds-markdown', innerText: 'first answer' })
const answerTwo = makeEl('div', { className: 'ds-markdown', innerText: 'second answer' })

const SELECTORS = {
  'textarea': [textarea],
  '.ds-markdown': [answerOne, answerTwo],
  'button[type="submit"]': [sendButton],
}

global.document = {
  querySelector: selector => (SELECTORS[selector] || [])[0] || null,
  querySelectorAll: selector => SELECTORS[selector] || [],
  createElement: tag => makeEl(tag),
}
global.location = {
  hostname: 'chat.deepseek.com',
  pathname: '/a/chat/s/test-session',
  href: 'https://chat.deepseek.com/a/chat/s/test-session',
  search: '',
}
global.window = { __FEIYU__: {}, getSelection: () => null }
global.HTMLTextAreaElement = function () {}
global.Event = function (type, init) {
  return Object.assign({ type }, init || {})
}
global.InputEvent = global.Event
global.KeyboardEvent = function (type, init) {
  return Object.assign({ type }, init || {})
}

const code = fs.readFileSync(path.join(__dirname, '..', 'extension/adapters/deepseek.js'), 'utf8')
new Function(code)()

const adapter = global.window.__FEIYU__.adapters.deepseek
let failures = 0

function check(name, condition, detail) {
  if (condition) console.log('  ok  ' + name)
  else {
    failures += 1
    console.log('  FAIL ' + name + (detail ? ' → ' + detail : ''))
  }
}

check('matches deepseek host', adapter.matches() === true)
check('implemented flag', adapter.implemented === true)
check('conversation id from path', adapter.getConversationId() === 'test-session')
check('finds textarea', adapter.findInput() === textarea)
check('finds send button', adapter.findSendButton() === sendButton)

check('writes text', adapter.setText('hello fish') === true)
check('textarea value set', textarea.value === 'hello fish')
check('input event dispatched', textarea.events.length > 0 && textarea.events[0].type === 'input')

check('answers counted', adapter.answerCount() === 2)
check('latest answer', adapter.getLatestAnswer() === 'second answer')
check('sends via button', adapter.send() === true && sendButton.clicked === true)
check('not generating without stop button', adapter.isGenerating() === false)
check('stop returns false without button', adapter.stop() === false)

const diag = adapter.diagnostics()
check('diagnostics input found', diag.input.found === true)
check('diagnostics answer count', diag.answerArea.count === 2)
check('diagnostics has no secrets', !JSON.stringify(diag).match(/cookie|token|authorization/i))

console.log('')
if (failures) {
  console.log(failures + ' check(s) failed')
  process.exit(1)
}
console.log('all adapter checks passed')
