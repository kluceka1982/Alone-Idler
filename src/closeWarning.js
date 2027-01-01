import { english, locale } from './language.js'
import { hasWarningChoice } from './game/state.js'

const minute = 60_000

function warningLevel(state) {
  return hasWarningChoice(state) ? state.closeWarning : '15'
}

function exportAge(state, now) {
  const at = state.lastExportAt
  return Number.isSafeInteger(at) && at >= 0 && at <= now ? Math.floor((now - at) / minute) : null
}

export function warningDue(state, now) {
  const level = warningLevel(state)
  if (level === 'off') return false
  const age = exportAge(state, now)
  return age === null || age >= (level === 'always' ? 5 : Number(level))
}

const hours = new Intl.NumberFormat(locale, { style:'unit', unit:'hour', unitDisplay:'long' })
const minutes = new Intl.NumberFormat(locale, { style:'unit', unit:'minute', unitDisplay:'long' })
const list = new Intl.ListFormat(locale)

export function exportStatus(state, now = Date.now()) {
  const age = exportAge(state, now)
  if (age === null) return 'Diese Wache wurde noch nicht exportiert.'
  const parts = []
  if (age >= 60) parts.push(hours.format(Math.floor(age / 60)))
  if (age % 60) parts.push(minutes.format(age % 60))
  const elapsed = list.format(parts)
  const when = !age ? 'gerade eben' : english ? elapsed + ' ago' : 'vor ' + elapsed
  return 'Letzter Export gestartet' + ' · ' + when
}

export function setupCloseWarning(state, save, suspendScene) {
  const choice = document.getElementById('close-warning')
  const reminder = document.getElementById('export-reminder')
  let pending, resumeScene
  function restoreScene() {
    resumeScene?.()
    resumeScene = undefined
  }
  function cancelReminder() {
    clearTimeout(pending)
    document.removeEventListener('visibilitychange', showReminder)
  }
  function showReminder() {
    if (document.hidden) {
      document.addEventListener('visibilitychange', showReminder, { once:true })
      return
    }
    restoreScene()
    if (!warningDue(state, Date.now())) return
    document.getElementById('reminder-age').textContent = exportStatus(state)
    if (!reminder.open) reminder.showModal()
  }
  function warn(event) {
    if (!warningDue(state, Date.now()) || navigator.userActivation?.hasBeenActive === false) return
    event.preventDefault()
    event.returnValue = true
    resumeScene ??= suspendScene()
    // There is no "stayed on page" event. Let the native prompt finish first.
    // A real departure cancels the pending reminder, including on bfcache restores.
    cancelReminder()
    pending = setTimeout(showReminder, 250)
  }
  function listen() {
    window.removeEventListener('beforeunload', warn)
    if (choice.value !== 'off') window.addEventListener('beforeunload', warn)
  }
  choice.value = warningLevel(state)
  choice.onchange = () => {
    state.closeWarning = choice.value
    listen()
    save()
  }
  listen()
  window.addEventListener('pagehide', cancelReminder)
  window.addEventListener('pageshow', restoreScene)
  window.addEventListener('pageshow', listen)

  // Only called after a successful save for a deliberate in-game navigation.
  return function navigate(url) {
    cancelReminder()
    window.removeEventListener('beforeunload', warn)
    if (url) location.replace(url)
    else location.reload()
  }
}
