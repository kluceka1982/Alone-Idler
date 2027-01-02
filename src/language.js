const preferenceKey = 'alone:language'

export function resolveLanguage(choice, browserLanguage) {
  if (choice === 'de' || choice === 'en') return choice
  return /^de(?:-|$)/i.test(browserLanguage) ? 'de' : 'en'
}

function preference() {
  if (typeof window === 'undefined') return 'auto'
  try {
    const saved = localStorage.getItem(preferenceKey)
    if (saved === 'en' || saved === 'de') return saved
  } catch { /* Storage is optional for browser detection. */ }
  return 'auto'
}

const browserLanguage = typeof window === 'undefined' ? 'de' : navigator.language
export const language = resolveLanguage(preference(), browserLanguage)
export const english = language === 'en'
export const locale = english ? 'en-US' : 'de-DE'

// Keep the names of pieces, plants and discoveries intact in action labels.
export function actionLabel(item, action) {
  return english ? action + ' · ' + item : item + ' ' + action
}

export function translatePage(messages) {
  document.documentElement.lang = language
  if (!english) return
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.parentElement.closest('script, style, [translate=no]')) continue
      const key = node.data.trim()
      if (Object.hasOwn(messages, key)) node.data = node.data.replace(key, () => messages[key])
    } else {
      if (node.closest('[translate=no]')) continue
      for (const attr of node.attributes) {
        if (['aria-label','aria-description','title','data-tooltip','placeholder','alt','aria-valuetext'].includes(attr.name) ||
            (attr.name === 'content' && node.name === 'description')) {
          const key = attr.value.trim()
          if (Object.hasOwn(messages, key)) attr.value = messages[key]
        }
      }
    }
  }
}

function storePreference(choice) {
  if (choice === 'auto') localStorage.removeItem(preferenceKey)
  else localStorage.setItem(preferenceKey, choice)
}

// The language is shared by the start screen and both watches.
export function saveWithLanguage(choice, saveWatch) {
  const previous = preference()
  if (!choice || choice === previous) return saveWatch()
  try {
    storePreference(choice)
    if (saveWatch()) return true
    storePreference(previous)
  } catch { /* The confirmation dialog reports storage failures. */ }
  return false
}

export function setupLanguage(beforeReload, navigate = () => location.reload()) {
  const select = document.getElementById('language')
  const error = document.getElementById('language-error')
  select.value = preference()
  select.options[0].textContent = (english ? 'Automatic' : 'Automatisch') + ' · ' +
    (resolveLanguage('auto', browserLanguage) === 'de' ? 'Deutsch' : 'English')
  select.onchange = () => {
    error.hidden = true
    try {
      const reload = resolveLanguage(select.value, browserLanguage) !== language
      const resume = reload && beforeReload()
      if (reload && !resume) throw new Error('Save failed')
      storePreference(select.value)
      if (reload) {
        history.replaceState(resume, '')
        navigate()
      }
    } catch {
      select.value = preference()
      error.hidden = false
    }
  }
}
