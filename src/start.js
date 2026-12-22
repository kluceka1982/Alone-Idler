import './start.css'
import { glyph } from './art/icons.js'
import { paintStartCoast } from './art/startCoast.js'
import { calendar, seasons } from './game/calendar.js'
import { newGame, readSlot, replacement, save } from './game/state.js'
import { confirmReplacement, setupPreferences } from './menu.js'

const $ = selector => document.querySelector(selector)

export function startScreen(audio) {
  const start = $('#new-game'), resume = $('#continue-game'), options = $('#start-options')
  const guide = $('#guide'), tabs = $('#guide [role=tablist]')
  const summary = $('#watch-summary')
  const initial = readSlot()
  const settings = initial.state ?? newGame(Date.now())
  settings.motion ??= !matchMedia('(prefers-reduced-motion: reduce)').matches
  const changes = {}
  // Only carry settings across. Re-read progress at the time of the click
  // in case another tab has saved a more recent watch.
  const restoreAudio = setupPreferences(settings, {
    audio,
    save() {
      const { sound, motion, lightning, volumes } = settings
      Object.assign(changes, { sound, motion, lightning, volumes })
    },
  }, message => { $('#muted-hint').textContent = message })

  tabs.hidden = true
  $('#dialog-title').textContent = 'Optionen'
  $('#close-guide').textContent = 'Zurück zum Start'
  $('#logbook .done').textContent = 'Zurück zum Start'
  $('#start-version').onclick = () => {
    const book = $('#logbook')
    book.showModal()
    book.scrollTop = 0
  }
  options.onclick = () => {
    if (settings.sound) restoreAudio()
    guide.showModal()
    guide.scrollTop = 0
  }
  start.insertAdjacentHTML('afterbegin', glyph('sun'))
  resume.insertAdjacentHTML('afterbegin', glyph('play'))
  options.insertAdjacentHTML('afterbegin', glyph('settings'))
  start.disabled = options.disabled = false
  function showSlot({ state, occupied }) {
    resume.disabled = !state
    start.classList.toggle('primary', !state)
    resume.classList.toggle('primary', !!state)
    if (state) {
      const { day, season } = calendar(state.elapsed)
      summary.textContent = 'Letzte Wache · Tag ' + day + ' · ' + seasons[season] + (state.paused ? ' · Pausiert' : '')
    } else {
      summary.textContent = occupied ? 'Spielstand nicht lesbar' : 'Noch kein Spielstand'
    }
  }
  showSlot(initial)
  const refresh = () => showSlot(readSlot())
  window.addEventListener('storage', refresh)
  const preview = $('#art-preview')
  const paint = () => paintStartCoast($('#start-coast'), Number(preview.value))
  const resize = new ResizeObserver(paint)
  resize.observe($('#start-screen'))
  preview.addEventListener('change', paint)

  return new Promise(resolve => {
    function enter(state, fresh = false) {
      window.removeEventListener('storage', refresh)
      resize.disconnect()
      preview.removeEventListener('change', paint)
      tabs.hidden = false
      $('#dialog-title').textContent = 'Spielmenü'
      $('#close-guide').textContent = 'Zurück zur Insel'
      $('#logbook .done').textContent = 'Zurück zur Insel'
      $('#replace-save').onclick = null
      resolve({ state, fresh })
    }
    resume.onclick = () => {
      const slot = readSlot()
      if (!slot.state) return showSlot(slot)
      enter(Object.assign(slot.state, changes))
    }
    start.onclick = () => {
      const { state, occupied } = readSlot()
      if (!occupied) return enter(Object.assign(newGame(Date.now()), changes), true)
      confirmReplacement(false, () => {
        const next = replacement({ sound:false, ...state, ...changes }, Date.now(), false)
        if (!save(next)) return false
        $('#confirm-save').close()
        enter(next, true)
        return true
      })
    }
  })
}
