import { parseAst } from 'rollup/parseAst'
import { parse } from 'parse5'

const attributes = ['aria-label', 'aria-description', 'title', 'data-tooltip', 'placeholder', 'alt', 'aria-valuetext']
const selectorMethods = new Set(['querySelector', 'querySelectorAll', 'getElementById', 'closest', 'matches', 'matchMedia'])

export function htmlMessages(html) {
  const keys = new Set()
  function visit(node) {
    if (['script','style'].includes(node.tagName) || node.attrs?.some(a => a.name === 'translate' && a.value === 'no')) return
    if (node.nodeName === '#text') keys.add(node.value.trim())
    for (const { name, value } of node.attrs ?? []) {
      if (attributes.includes(name) || (name === 'content' && node.attrs.some(a => a.value === 'description'))) keys.add(value.trim())
    }
    node.childNodes?.forEach(visit)
  }
  visit(parse(html))
  return [...keys].filter(key => /[a-zäöüß]{2}/i.test(key))
}

export function strings(code) {
  const result = []
  function visit(node, parent) {
    if (!node || typeof node !== 'object') return
    if (node.type === 'TaggedTemplateExpression' || node.type === 'ImportExpression') return
    // A standalone matches(...) can be the journal's search predicate, not Element.matches().
    if (node.type === 'CallExpression' && (node.callee.name === '$' || node.callee.name === 'matchMedia' ||
        selectorMethods.has(node.callee.property?.name))) return
    // FontFaceSet takes CSS. Translating the quotes can invalidate a font family name.
    if (node.type === 'CallExpression' && node.callee.object?.property?.name === 'fonts' &&
        ['load', 'check'].includes(node.callee.property?.name)) return
    if (node.type === 'Literal' && typeof node.value === 'string') {
      if (parent.key !== node && parent.source !== node) result.push(node)
    } else if (node.type === 'TemplateElement') {
      result.push({ ...node, value: node.value.cooked })
    } else {
      for (const child of Object.values(node)) visit(child, node)
    }
  }
  visit(parseAst(code))
  return result.sort((a,b) => a.start - b.start)
}

// Game IDs use lowercase or camelCase. Keep keyboard keys, storage suffixes,
// CSS and SVG paths out of the model. A catalogue entry can opt in a single
// lowercase word (e.g. "fertig") that is otherwise indistinguishable from an ID.
const internal = new Set(['Trace','Muted','Escape','Enter','NFC','ARTICLE'])
function isMessage(key) {
  if (internal.has(key) || !/[a-zäöüß]{2}/i.test(key)) return false
  if (/^M\d|[=#{}\[\]]|^\.[a-z]|^\(|\)\s*\w+\(|^\w+\(|^https?:/.test(key)) return false
  if (!/\s/.test(key) && /[a-z][A-Z]/.test(key)) return false
  return /[A-ZÄÖÜäöüß]|\s/.test(key)
}

// UI markup can be split across multiple literals, even inside a tag.
// Keep tags, whitespace and paragraph breaks outside the translation.
const parts = new RegExp('((?:' + attributes.join('|') + ')=")([^"]*)|(^|>)([^<>"=]+)', 'g')
export function localize(value, catalogue, translate) {
  function lines(text) {
    return text.replace(/[^\n]+/g, line => {
      const key = line.trim()
      if (!catalogue.has(key) && !isMessage(key)) return line
      return line.replace(key, () => translate(key))
    })
  }
  if (!/[<>=]/.test(value)) return lines(value)
  return value.replace(parts, (_, attribute, label, prefix, text) =>
    attribute ? attribute + lines(label) : prefix + lines(text))
}
