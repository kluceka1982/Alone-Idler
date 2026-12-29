import './start.css'
import { setupLanguage } from './language.js'
import { glyph } from './art/icons.js'
import { startCoast } from './art/startCoast.js'
import { clock, seasons } from './game/calendar.js'
import { newGame, readSlot, replacement, save } from './game/state.js'
import { confirmReplacement, setupPreferences } from './menu.js'
import { createSceneFrame } from './sceneFrame.js'

const $ = selector => document.querySelector(selector)

function coastPreview() {
  const canvas = $('#start-coast'), preview = $('#art-preview'), motion = $('#motion')
  // Begin with the beam pointing out to sea. Keep its bearing on resize.
  const scene = createSceneFrame(12)
  let state, draw, request, last
  function tick(now) {
    if (now-last >= 1000/24) {
      draw(Math.min(100,now-last))
      last = now
    }
    request = requestAnimationFrame(tick)
  }
  function play() {
    cancelAnimationFrame(request)
    if (draw && motion.checked && !document.hidden) {
      last = performance.now()
      request = requestAnimationFrame(tick)
    }
  }
  function repaint() {
    draw = startCoast(canvas,Number(preview.value),state,scene)
    draw?.(0)
    play()
  }
  const resize = new ResizeObserver(repaint)
  resize.observe(canvas)
  preview.addEventListener('change',repaint)
  motion.addEventListener('change',play)
  document.addEventListener('visibilitychange',play)
  return {
    show(watch) {
      state = watch
      // The first ResizeObserver notification supplies the initial dimensions.
      if (draw) repaint()
    },
    stop() {
      cancelAnimationFrame(request)
      draw = null
      resize.disconnect()
      preview.removeEventListener('change',repaint)
      motion.removeEventListener('change',play)
      document.removeEventListener('visibilitychange',play)
    },
  }
}

export function startScreen(audio) {
  const start = $('#new-game'), resume = $('#continue-game'), options = $('#start-options')
  const guide = $('#guide'), tabs = $('#guide [role=tablist]')
  const summary = $('#watch-summary')
  const initial = readSlot()
  const settings = initial.state ?? newGame(Date.now())
  settings.motion ??= !matchMedia('(prefers-reduced-motion: reduce)').matches
  const changes = history.state?.startPreferences ?? {}
  if (history.state?.startPreferences) history.replaceState(null, '')
  Object.assign(settings, changes)
  setupLanguage(() => ({ startPreferences:changes }))
  // Only carry settings across. Re-read progress at the time of the click
  // in case another tab has saved a more recent watch.
  const restoreAudio = setupPreferences(settings, {
    audio,
    save() {
      const { sound, motion, parallax, lightning, volumes, artScale } = settings
      Object.assign(changes, { sound, motion, parallax, lightning, volumes, artScale })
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
  const coast = coastPreview()
  function showSlot({ state, occupied }) {
    resume.hidden = resume.disabled = !state
    start.classList.toggle('primary', !state)
    resume.classList.toggle('primary', !!state)
    if (state) {
      const { day, season, time } = clock(state)
      summary.innerHTML = glyph(['sprout','sun','leaf','snowflake'][season])
      summary.append(seasons[season] + ' · Tag ' + day + ' · ' + time + (state.paused ? ' · Pausiert' : ''))
    } else {
      summary.textContent = occupied ? 'Spielstand nicht lesbar' : ''
    }
    const watch=state ?? newGame(Date.now())
    audio.syncMusic(watch)
    coast.show(watch)
  }
  showSlot(initial)
  const refresh = () => showSlot(readSlot())
  window.addEventListener('storage', refresh)

  return new Promise(resolve => {
    function enter(state, fresh = false) {
      window.removeEventListener('storage', refresh)
      coast.stop()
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
