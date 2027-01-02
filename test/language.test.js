import test from 'node:test'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { normalizePath } from 'vite'
import { resolveLanguage } from '../src/language.js'
import { htmlMessages, strings } from '../translation/messages.js'
import { translationPlugin } from '../translation/plugin.js'

test('browser language and explicit choice are independent of the save slot', () => {
  for (const tag of ['de', 'de-DE', 'de-CH', 'DE-at']) assert.equal(resolveLanguage('auto', tag), 'de')
  for (const tag of ['en', 'en-AU', 'es', 'fr-DE']) assert.equal(resolveLanguage('auto', tag), 'en')
  assert.equal(resolveLanguage('de', 'en-GB'), 'de')
  assert.equal(resolveLanguage('en', 'de-AT'), 'en')
  assert.equal(resolveLanguage('invalid', 'de'), 'de')
})

test('static HTML includes accessible text but excludes code and language names', () => {
  assert.deepEqual(htmlMessages(`
    <button id="fish" title="Fischen" data-tooltip="Am Steg" aria-label="Fisch fangen">Los geht’s</button>
    <script>const text = "Kein Spieltext"</script>
    <option translate="no">Deutsch</option>`),
  ['Fischen', 'Am Steg', 'Fisch fangen', 'Los geht’s'])
})

test('font loading keeps CSS out of translation without excluding other load calls', () => {
  const code = `
    document.fonts.load('400 40px "Jersey 10"')
    document.fonts.check('700 16px "Nunito Variable"')
    journal.load('Die erste Wache')
  `
  assert.deepEqual(strings(code).map(node => node.value), ['Die erste Wache'])
})

test('new prose is translated offline, preserving template expressions, HTML and internal keys', async () => {
  const plugin = translationPlugin()
  const code = [
    "export const entry = { id:'futureStory', story:'Die Katze schläft im Garten.' }",
    'export const label = n => `<b title="Fischen">Tag ${n}</b> ${n ? "Holz" : "Fisch"}`',
    "export const selector = '[data-key=fish]'",
  ].join('\n')
  const result = await plugin.transform(code, normalizePath(resolve('src/future.js')))
  for (const english of [false,true]) {
    const source = result.replace(/^import .*$/m, 'const __english = ' + english)
    const { entry, label, selector } = await import('data:text/javascript,' + encodeURIComponent(source))
    assert.equal(entry.id, 'futureStory')
    assert.equal(selector, '[data-key=fish]')
    assert.match(entry.story, english ? /cat.*sleep.*garden/i : /Katze schläft im Garten/)
    assert.equal(label(7), english ? '<b title="Fishing">Day 7</b> Wood' : '<b title="Fischen">Tag 7</b> Holz')
  }
})
