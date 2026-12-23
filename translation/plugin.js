import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { normalizePath } from 'vite'
import { htmlMessages, localize, strings } from './messages.js'

// Resolve both languages at build time. English prose can be edited in en.json.
// A new message doesn't need a catalogue entry to ship in both languages.
export function translationPlugin() {
  const catalogue = new Map(Object.entries(JSON.parse(readFileSync('translation/en.json', 'utf8'))))
  const source = normalizePath(resolve('src')) + '/'
  let engine
  async function complete(keys) {
    const missing = [...new Set(keys)].filter(key => !catalogue.has(key))
    if (!missing.length) return
    engine ??= import('./engine.js').then(module => module.createTranslator())
    const translate = await engine
    for (let i = 0; i < missing.length; i += 32) {
      const batch = missing.slice(i, i + 32)
      const results = translate(batch)
      batch.forEach((key, j) => catalogue.set(key, results[j] || key))
    }
  }

  return {
    name: 'alone-translation',
    enforce: 'pre',
    resolveId(id) {
      if (id === 'virtual:alone-html') return '\0' + id
    },
    async load(id) {
      if (id !== '\0virtual:alone-html') return
      this.addWatchFile(resolve('index.html'))
      const keys = htmlMessages(readFileSync('index.html', 'utf8'))
      await complete(keys)
      return 'export default ' + JSON.stringify(Object.fromEntries(keys.map(key => [key, catalogue.get(key)])))
    },
    async transform(code, id) {
      if (!id.startsWith(source) || !id.endsWith('.js') || id === source + 'language.js') return
      const keys = new Set()
      const nodes = strings(code)
      for (const { value } of nodes) localize(value, catalogue, key => { keys.add(key); return key })
      if (!keys.size) return
      await complete(keys)
      let result = "import { english as __english } from '/src/language.js'\n"
      let offset = 0
      for (const { type, start, end, value } of nodes) {
        const translated = localize(value, catalogue, key => catalogue.get(key).replaceAll('"','”').replaceAll('<','&lt;'))
        if (value === translated) continue
        const choice = '(__english?' + JSON.stringify(translated) + ':' + JSON.stringify(value) + ')'
        result += code.slice(offset, start) + (type === 'TemplateElement' ? '${' + choice + '}' : choice)
        offset = end
      }
      return result + code.slice(offset)
    },
  }
}
