import { glyph } from './art/icons.js'

// Reuse decoded pictures and complete audio files. A mobile browser may
// ignore an audio element's preload hint until the player taps Start.
const pictures = new Map()
const sounds = new Map()

export function filmPicture(url) {
  if (pictures.has(url)) return pictures.get(url)
  const image = new Image()
  image.src = url
  return image
}

export function filmSound(url) {
  return new Audio(sounds.get(url) ?? url)
}

export function releasePreloads() {
  pictures.clear()
  for (const url of sounds.values()) URL.revokeObjectURL(url)
  sounds.clear()
}

// Leave a short beat of complete black before the next scene. Start at the
// current opacity in case the player chooses a film during the menu fade-in.
export function fadeToBlack(screen, motion, audio) {
  screen.inert = true
  const reduced = motion === false || matchMedia('(prefers-reduced-motion: reduce)').matches
  const duration = reduced ? 250 : 2200
  const black = .9
  const fade = screen.animate([
    { opacity:getComputedStyle(screen).opacity, easing:'ease-in-out' },
    { opacity:0, offset:black },
    { opacity:0 },
  ], { duration, fill:'forwards' })
  audio?.fadeOutMenu(duration*black/1000)
  return fade
}

export async function loadingScreen(images, tracks, motion, begin) {
  const screen = document.querySelector('#loading-screen')
  const progress = screen.querySelector('progress')
  const start = screen.querySelector('#loading-start')
  screen.classList.toggle('still', motion === false)
  start.insertAdjacentHTML('afterbegin', glyph('play'))
  const controller = new AbortController()
  const { signal } = controller
  const jobs = [
    screen.querySelector('img').decode(),
    document.fonts.load('400 40px "Jersey 10"'),
    document.fonts.load('700 16px "Nunito Variable"'),
    ...images.map(async url => {
      const image = filmPicture(url)
      await image.decode()
      if (!signal.aborted) pictures.set(url,image)
    }),
    ...tracks.map(async url => {
      const response = await fetch(url,{signal})
      if (!response.ok) throw new Error(response.statusText)
      const blob = await response.blob()
      if (!signal.aborted) sounds.set(url,URL.createObjectURL(blob))
    }),
  ]
  progress.max = jobs.length
  progress.value = 0
  // A missing illustration or a stalled request must not lock a saved watch.
  let timeout
  const deadline = new Promise(resolve => {
    timeout = setTimeout(() => { controller.abort(); resolve(false) }, 30000)
  })
  const completed = Promise.allSettled(jobs.map(job => job.finally(() => progress.value++)))
    .then(results => results.every(result => result.status === 'fulfilled'))
  const ready = await Promise.race([completed, deadline])
  clearTimeout(timeout)
  if (!ready) {
    screen.querySelector('#loading-error').hidden = false
    screen.querySelector('#loading-retry').onclick = () => location.reload()
  }
  screen.querySelector('#loading-status').hidden = true
  start.hidden = start.disabled = false
  start.focus({ preventScroll:true })
  return new Promise(resolve => {
    start.addEventListener('click', () => {
      start.disabled = true
      const fade = fadeToBlack(screen, motion)
      const finish = () => screen.remove()
      // Begin synchronously so the button can unlock both audio systems.
      resolve(begin(fade.finished.then(finish, finish)))
    }, {once:true})
  })
}
