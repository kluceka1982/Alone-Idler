import './prologue.css'
import { glyph } from './art/icons.js'
import { filmPicture, filmSound, loadingScreen } from './loading.js'
import { cuts, illustrations, prologuePainter, studioImages, studioCard, creditCue, studioDuration, smooth } from './art/prologue.js'
import horn from './art/prologue/horn.mp3'
import music from './art/prologue/ashore.mp3'
import planks from './art/prologue/planks.mp3'

const lines = [
  'Von See aus sah der Turm ganz klein aus.',
  'Mit jeder Kiste wurde die Treppe länger.',
  'Die kleinste wollte ich eigentlich noch auspacken.',
  'Zum ersten Mal strich mein Licht über die See.',
]

export function playStudio(audio, watch) {
  return loadingScreen([...studioImages, ...illustrations], [horn, music, planks], watch?.motion, fade => {
    audio.unlock().catch(() => {}) // A silent browser can still show the film.
    return playFilm(audio, watch ?? { sound:true }, true, fade)
  })
}

export function playPrologue(audio, watch, fade) {
  return playFilm(audio, watch, false, fade)
}

// Each film loads only its own artwork and tracks. Neither depends on
// autoplay permission or the island clock.
async function playFilm(audio, { motion, sound, volumes = {} }, opening, fade) {
  motion ??= !matchMedia('(prefers-reduced-motion: reduce)').matches
  const duration = opening ? studioDuration : cuts.at(-1)
  const dialog = document.querySelector('#prologue')
  const canvas = dialog.querySelector('canvas')
  const caption = dialog.querySelector('p')
  const credit = dialog.querySelector('.prologue-credit')
  const controls = dialog.querySelector('.prologue-controls')
  const pause = dialog.querySelector('#prologue-pause')
  const mute = dialog.querySelector('#prologue-sound')
  const skip = dialog.querySelector('#prologue-skip')
  const tracks = []
  function addTrack(url, channel, end = duration) {
    const level = volumes[channel] ?? 1
    if (volumes[channel+'Muted'] || !level) return
    const clip = filmSound(url)
    clip.volume = level**2
    tracks.push({ clip, end, volume:clip.volume })
  }
  // The horn track includes the quiet lead-in so a blocked browser can
  // offer the sound button before the light finishes its sweep.
  if (opening) addTrack(horn, 'environment')
  else {
    addTrack(music, 'music')
    addTrack(planks, 'environment', cuts[1])
  }
  let muted = !sound || !tracks.length
  if (fade) {
    // Prime each element on the gesture, keeping the incoming soundtrack
    // silent until the first frame. Only the horn has its own quiet lead-in.
    let waiting = true
    if (!muted) for (const {clip} of tracks) {
      clip.muted = !opening
      clip.play().then(() => {
        if (waiting || document.hidden) clip.pause()
      }).catch(() => {}) // Normal playback below can retry and show the mute button.
    }
    await fade
    waiting = false
  }
  let soundChoice
  mute.disabled = !tracks.length
  const events = new AbortController()
  const { signal } = events
  const pictures = (opening ? studioImages : illustrations).map(filmPicture)
  let paint, request, hide, started, previous = -1, time = 0, paused = false
  const timeout = setTimeout(() => dialog.close(), 15000)

  function reveal() {
    clearTimeout(hide)
    controls.classList.remove('quiet')
    if (!paused && (opening || !muted)) {
      hide = setTimeout(() => controls.classList.add('quiet'), muted ? 3500 : 2000)
    }
  }

  function buttons() {
    controls.classList.toggle('paused',paused)
    pause.textContent = paused ? 'Fortsetzen' : 'Pausieren'
    mute.innerHTML = glyph(muted ? 'mute' : 'sound')
    mute.dataset.tooltip = muted ? 'Ton einschalten' : 'Ton ausschalten'
    mute.setAttribute('aria-label', mute.dataset.tooltip)
    reveal()
  }

  let lastFrame = -1
  function frame(now) {
    time = Math.max(0, (now-started)/1000)
    if (time >= duration) return dialog.close()
    request = requestAnimationFrame(frame)
    const current = Math.floor(time*24)
    if (lastFrame === current) return
    lastFrame = current
    if (opening) {
      canvas.style.opacity = smooth((creditCue-time)/.65)
      if (time < creditCue) paint(time)
      else {
        credit.hidden = false
        credit.style.opacity = smooth((time-creditCue)/.55)*smooth((duration-time)/.6)
      }
      return
    }
    const index = cuts.findLastIndex(cut => time >= cut)
    if (index !== previous) {
      previous = index
      caption.textContent = lines[index] ?? ''
    }
    caption.style.opacity = paint(time,index)
    // Follow the film clock so a pause also holds the fade. Leave the last
    // fifth of a second black before handing over to the menu or the island.
    const remaining = duration-time
    if (remaining < 3) {
      const gain = smooth((remaining-.2)/2.8)
      for (const {clip,volume,end} of tracks) {
        if (time < end) clip.volume = volume*gain
      }
      dialog.style.setProperty('--blackout', 1-smooth((remaining-.2)/1.9))
    }
  }

  function pauseAudio() {
    for (const {clip} of tracks) clip.pause()
  }

  function playAudio() {
    if (muted || paused || !paint) return
    // Resuming on land must not restart the crossing. An unavailable
    // sound effect should not silence the music, or vice versa.
    const active = tracks.filter(({ clip, end }) => time < end && !clip.ended)
    if (!active.length) return
    Promise.any(active.map(async ({clip}) => {
      clip.currentTime = time
      clip.muted = false
      await clip.play()
    })).catch(() => {
      if (signal.aborted || paused || muted) return
      muted = true
      buttons()
    })
  }

  function run() {
    if (!paint || paused || document.hidden) return
    started = performance.now() - time*1000
    playAudio()
    frame(performance.now())
  }

  function toggle() {
    paused = !paused
    if (paused) {
      cancelAnimationFrame(request)
      pauseAudio()
    } else run()
    buttons()
  }

  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      events.abort()
      clearTimeout(timeout)
      clearTimeout(hide)
      cancelAnimationFrame(request)
      pauseAudio()
      for (const {clip} of tracks) {
        clip.removeAttribute('src')
        clip.load()
      }
      canvas.width = 1600
      canvas.style.opacity = ''
      dialog.style.removeProperty('--blackout')
      caption.textContent = ''
      credit.hidden = true
      audio.hold(false)
      resolve({ finished:time >= duration, soundChoice })
    }, { once:true })
    skip.addEventListener('click', () => dialog.close(), { signal })
    pause.addEventListener('click', toggle, { signal })
    canvas.addEventListener('click', toggle, { signal })
    mute.addEventListener('click', () => {
      muted = !muted
      soundChoice = !muted
      if (muted) pauseAudio()
      else playAudio()
      buttons()
    }, { signal })
    dialog.addEventListener('pointermove', reveal, { signal })
    dialog.addEventListener('keydown', event => {
      if (event.key.toLowerCase() === 'p' && !event.repeat) toggle()
    }, { signal })
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(request)
        pauseAudio()
        if (!opening && !paused) {
          paused = true
          buttons()
        }
      } else run()
    }, { signal })
    audio.hold(true)
    buttons()
    dialog.classList.toggle('opening', opening)
    dialog.setAttribute('aria-label', opening ? 'GlowishCoding' : 'Vorgeschichte')
    dialog.showModal()
    // Keep the first button from holding keyboard focus over the credit.
    if (opening) dialog.focus()
    function start() {
      clearTimeout(timeout)
      if (!dialog.open || signal.aborted) return
      if (opening) {
        const ctx = canvas.getContext('2d', {alpha:false})
        paint = time => studioCard(ctx,pictures,time,motion)
      } else paint = prologuePainter(canvas,pictures,motion)
      run()
    }
    if (pictures.every(image => image.complete && image.naturalWidth)) start()
    else Promise.all(pictures.map(image => image.decode())).then(start).catch(() => {
      if (!signal.aborted) dialog.close()
    })
  })
}
