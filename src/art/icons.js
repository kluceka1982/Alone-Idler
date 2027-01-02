import { surface, weatherSurface } from './pixels.js'
import { menuIcons } from './menuIcons.js'
import { destinationIcons } from './destinations.js'
import { activityIcons } from './activityIcons.js'
import { buildingIcons } from './buildingIcons.js'
import { controlIcons } from './controlIcons.js'
import { pieceIcons } from './pieceIcons.js'

const painters={...menuIcons,...destinationIcons,...activityIcons,...buildingIcons,...controlIcons}
const original={}, detailed={}

function source(name,piece=false) {
  const fine=document.documentElement.classList.contains('art4')
  const icons=fine?detailed:original
  const key=piece?'piece-'+name:name
  if(!icons[key]) {
    // Workshop cards reserve two extra pixels on either side of the same grid.
    const p=(fine?weatherSurface:surface)(piece?36:32,32)
    if(piece) p.ctx.translate(2,0)
    const paint=piece?pieceIcons[name]:painters[name]
    paint(p)
    icons[key]=p.canvas.toDataURL()
  }
  return icons[key]
}

export function furnishingIcon(key) {
  return `<img class="piece" data-piece-icon="${key}" alt="" src="${source(key,true)}">`
}

export function icon(name, size = '') {
  return `<img class="icon ${size}" alt="" data-icon="${name}" src="${source(name)}">`
}

// A title can change while its dialog stays open. Keep the image decorative
// and insert the translated label as text, even when it contains markup.
export function setMenuTitle(title, symbol, label = title.textContent) {
  if (title.firstElementChild?.dataset.icon === symbol && title.textContent === label) return
  title.textContent = label
  title.insertAdjacentHTML('afterbegin', icon(symbol))
}

// Keep focus, scroll position and live progress on the existing elements.
export function stylePreview(scale) {
  document.documentElement.classList.toggle('art4',scale==='4')
  for(const image of document.querySelectorAll('img[data-icon]')) image.src=source(image.dataset.icon)
  for(const image of document.querySelectorAll('img[data-piece-icon]')) image.src=source(image.dataset.pieceIcon,true)
}

export function glyph(name) {
  return icon('menu-'+name,'glyph')
}
