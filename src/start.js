import './start.css'
import { setupLanguage } from './language.js'
import { glyph, setMenuTitle } from './art/icons.js'
import { startCoast } from './art/startCoast.js'
import { clock, seasons } from './game/calendar.js'
import { hasWarningChoice, newGame, readSlot, replacement, save } from './game/state.js'
import { confirmReplacement, setupPreferences } from './menu.js'
import { createSceneFrame } from './sceneFrame.js'
import { playStudio, playPrologue } from './prologue.js'
import { fadeToBlack } from './loading.js'
import { releases } from './releases.js'

const $ = selector => document.querySelector(selector)

function coastPreview() {
  const canvas = $('#start-coast'), preview = $('#art-preview'), motion = $('#motion')
  // Begin with the beam pointing out to sea. Keep its bearing on resize.
  const scene = createSceneFrame(12)
  let state, draw, request, last, covered = false
  function tick(now) {
    if (now-last >= 1000/24) {
      draw(Math.min(100,now-last))
      last = now
    }
    request = requestAnimationFrame(tick)
  }
  function play() {
    cancelAnimationFrame(request)
    if (draw && !covered && motion.checked && !document.hidden) {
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
    cover(value) {
      covered = value
      play()
    },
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

function askStorageQuestion() {
  const question = $('#storage-question')
  question.returnValue = ''
  return new Promise(resolve => {
    question.onclose = () => {
      const answer = question.returnValue
      resolve(!answer ? null : answer === 'no' ? 'off' : '15')
    }
    question.showModal()
  })
}

export async function resumeSavedWatch(trial = false) {
  const { state } = readSlot(trial)
  if (!state || hasWarningChoice(state)) return state
  const level = await askStorageQuestion()
  if (!level) return null
  // Keep progress and any explicit choice made in another tab during the prompt.
  const latest = readSlot(trial).state
  if (latest && !hasWarningChoice(latest)) latest.closeWarning = level
  return latest
}

export async function startScreen(audio) {
  // Returning from a watch or changing language reopens the menu directly.
  const studio = history.state?.startPreferences ? null : await playStudio(audio, readSlot().state)
  const start = $('#new-game'), resume = $('#continue-game'), options = $('#start-options')
  const story = $('#prologue-play')
  const guide = $('#guide'), tabs = $('#guide [role=tablist]')
  const summary = $('#watch-summary')
  const initial = readSlot()
  const settings = initial.state ?? newGame(Date.now())
  // Like the prologue, a first visit has sound unless the player muted it.
  // A menu preview alone must not change the new watch's audio preference.
  settings.sound = studio?.soundChoice ?? initial.state?.sound ?? true
  settings.motion ??= !matchMedia('(prefers-reduced-motion: reduce)').matches
  const changes = history.state?.startPreferences ?? {}
  if (history.state?.startPreferences) history.replaceState(null, '')
  Object.assign(settings, changes)
  const menu = $('#start-screen')
  if (studio?.finished && settings.motion) menu.classList.add('arriving')
  menu.hidden = false
  const speaker = $('#start-sound')
  let lastSound = settings.sound
  function showSound() {
    const playing = settings.sound && audio.playing
    speaker.innerHTML = glyph(playing ? 'sound' : 'mute')
    speaker.dataset.tooltip = playing ? 'Ton ausschalten' : 'Ton einschalten'
    speaker.setAttribute('aria-label',speaker.dataset.tooltip)
  }
  function startSound() {
    // A browser can leave resume() pending until the first gesture. Never
    // hold up the menu, and leave the speaker available for a direct retry.
    if (settings.sound && !audio.playing) audio.enable(true, settings.volumes).then(showSound, showSound)
  }
  speaker.onclick = () => {
    if (settings.sound && !audio.playing) startSound()
    else $('#audio').click()
  }
  menu.addEventListener('click', event => {
    if (!speaker.contains(event.target)) startSound()
  }, {capture:true})
  setupLanguage(() => ({ startPreferences:changes }))
  // Only carry settings across. Re-read progress at the time of the click
  // in case another tab has saved a more recent watch.
  setupPreferences(settings, {
    audio,
    save() {
      const { sound, motion, parallax, lightning, volumes, artScale } = settings
      if (sound !== lastSound) changes.sound = lastSound = sound
      Object.assign(changes, { motion, parallax, lightning, volumes, artScale })
      showSound()
    },
  }, message => { $('#muted-hint').textContent = message })

  tabs.hidden = true
  setMenuTitle($('#dialog-title'), 'menu-gear', 'Optionen')
  const version = $('#start-version')
  version.innerHTML = glyph('book') + 'v' + releases[0].version
  version.setAttribute('aria-label', version.textContent + ' – ' + version.dataset.tooltip)
  $('#start-about').insertAdjacentHTML('afterbegin', glyph('info'))
  $('#entries').innerHTML = releases.map(entry =>
    `<article data-version="${entry.version}">
      <h3>${entry.title} <span>v${entry.version}</span></h3>
      <p>${entry.story}</p>
    </article>`).join('')
  for (const [button, dialog] of [[version, $('#logbook')], [$('#start-about'), $('#project')], [options, guide]]) {
    button.onclick = () => {
      dialog.showModal()
      dialog.scrollTop = 0
    }
  }
  start.insertAdjacentHTML('afterbegin', glyph('sun'))
  story.insertAdjacentHTML('afterbegin', glyph('book'))
  resume.insertAdjacentHTML('afterbegin', glyph('play'))
  options.insertAdjacentHTML('afterbegin', glyph('settings'))
  start.disabled = story.disabled = options.disabled = false
  const coast = coastPreview()
  // The first screening has its own soundtrack. Never turn on island audio
  // or override a saved mute setting just because the film was played.
  async function screenStory(watch) {
    const focus = document.activeElement
    for (const animation of menu.getAnimations({subtree:true})) {
      if (animation.animationName === 'start-fade') animation.pause()
    }
    const fade = fadeToBlack(menu, settings.motion, audio)
    // Keep the waves moving until the coast has disappeared.
    const black = fade.finished.then(() => {
      coast.cover(true)
      menu.classList.remove('arriving')
    })
    try {
      const intro = await playPrologue(audio, {
        sound:changes.sound ?? studio?.soundChoice ?? watch?.sound ?? true,
        volumes:changes.volumes ?? watch?.volumes,
        motion:settings.motion,
      }, black)
      if (intro.finished) menu.classList.add('arriving')
      return intro
    } finally {
      fade.cancel()
      menu.inert = false
      coast.cover(false)
      if (menu.contains(focus)) focus.focus({preventScroll:true})
    }
  }
  story.onclick = async () => {
    await screenStory(readSlot().state)
    startSound()
  }
  function showSlot({ state, occupied }) {
    resume.hidden = resume.disabled = !state
    if (state && !hasWarningChoice(state)) resume.setAttribute('aria-haspopup','dialog')
    else resume.removeAttribute('aria-haspopup')
    start.classList.toggle('primary', !state)
    resume.classList.toggle('primary', !!state)
    summary.classList.toggle('paused', !!state?.paused)
    if (state) {
      const { day, season, time } = clock(state)
      const date = document.createElement('span')
      date.className = 'date'
      date.innerHTML = glyph(['sprout','sun','leaf','snowflake'][season])
      date.append(seasons[season] + ' · Tag ' + day)
      const separator = document.createElement('span')
      separator.className = 'separator'
      separator.textContent = ' · '
      const status = document.createElement('span')
      status.textContent = time + (state.paused ? ' · Pausiert' : '')
      summary.replaceChildren(date, separator, status)
    } else {
      summary.textContent = occupied ? 'Spielstand nicht lesbar' : ''
    }
    const watch=state ?? newGame(Date.now())
    audio.syncMusic(watch)
    coast.show(watch)
  }
  audio.setMenu(true)
  showSlot(initial)
  showSound()
  startSound()
  function visibility() {
    if (!menu.inert) audio.hold(document.hidden)
  }
  document.addEventListener('visibilitychange',visibility)
  visibility()
  const refresh = () => showSlot(readSlot())
  window.addEventListener('storage', refresh)

  return new Promise(resolve => {
    function enter(state, intro) {
      window.removeEventListener('storage', refresh)
      document.removeEventListener('visibilitychange',visibility)
      if (!state.sound) audio.enable(false)
      audio.setMenu(false, intro?.finished ? 3.2 : .8)
      coast.stop()
      tabs.hidden = false
      setMenuTitle($('#dialog-title'), 'menu-gear', 'Spielmenü')
      $('#replace-save').onclick = null
      resolve({ state, fresh:!!intro, intro })
    }
    resume.onclick = async () => {
      const state = await resumeSavedWatch()
      if (!state) return refresh()
      enter(Object.assign(state, changes))
    }
    start.onclick = async () => {
      const { state, occupied } = readSlot()
      if (!occupied) {
        const closeWarning = await askStorageQuestion()
        if (!closeWarning || readSlot().occupied) return refresh()
        const intro = await screenStory()
        if (readSlot().occupied) return refresh()
        return enter({ ...newGame(Date.now()), ...changes, closeWarning }, intro)
      }
      confirmReplacement(false, () => {
        const next = replacement({ sound:false, ...state, ...changes }, Date.now(), false)
        if (!save(next)) return false
        $('#confirm-save').close()
        screenStory(next).then(intro => {
          // Another tab may have continued the watch during the film.
          const current = readSlot().state
          if (current?.savedAt !== next.savedAt || current.elapsed) return refresh()
          next.savedAt = Date.now()
          enter(next, intro)
        })
        return true
      })
    }
  })
}
