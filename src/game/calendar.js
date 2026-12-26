// One game minute lasts one real second. The first watch starts at 19:30.
export const DAY = 1440000
const hour = 60000
const start = 19.5 * hour
const nightfall = 21 * hour, dawn = 5 * hour
const timeOfDay = elapsed => (elapsed + start) % DAY
export const untilHour = (elapsed,h) => (h*hour-timeOfDay(elapsed)+DAY)%DAY || DAY
export const isNight = elapsed => timeOfDay(elapsed) >= nightfall || timeOfDay(elapsed) < dawn
export const nextDawn = elapsed => elapsed + untilHour(elapsed,5)
export const nextNight = elapsed => elapsed + untilHour(elapsed,21)
export const DAYS_PER_SEASON = 5
export const DAYS_PER_YEAR = 4 * DAYS_PER_SEASON
export const yearOf = elapsed => Math.floor((elapsed + start) / (DAYS_PER_YEAR * DAY)) + 1
export const yearEnd = year => year * DAYS_PER_YEAR * DAY - start
const extensions = [0, 1.5, 0, -1.5]
export const seasons = ['Frühling', 'Sommer', 'Herbst', 'Winter']
export const moons = ['Abnehmender Mond', 'Neumond', 'Zunehmender Mond', 'Vollmond']
export const tides = ['Hochwasser', 'Ebbe', 'Niedrigwasser', 'Flut']
export const species = [
  ['Hering', 'Flunder'], ['Makrele', 'Hornhecht'],
  ['Dorsch', 'Scholle'], ['Wittling', 'Steinbutt'],
].flat()
export const fishKey = index => 'catch' + index

// The continuous tide drives the water sounds. The pixel art uses whole steps.
export const tideDrop = hours => 3 - 3 * Math.cos((hours - 22) * Math.PI / 12)

export function calendar(elapsed) {
  const date = elapsed + start
  const day = Math.floor(date / DAY)
  const hours = date % DAY / hour
  const tide = Math.floor((hours + 5) / 6) % 4
  const season = Math.floor(day / DAYS_PER_SEASON) % 4
  const phase = day % 4
  const night = isNight(elapsed)
  const fish = season * 2 + Number(tide === 1 || tide === 2)
  // The turning points are 10:00 and 22:00, including the first watch's high water.
  const drop = Math.round(tideDrop(hours))
  return { day: day + 1, hours, season, extension: extensions[season], phase, tide, night, fish, drop }
}

// The clock changes symbol when the visible disc changes during twilight.
export function daylightAt(hour, extension) {
  const daylight = Math.max(0, Math.min(1, (7+extension-Math.abs(12-hour))/1.6))
  return {
    daylight,
    moonAlpha: Math.max(0,1-daylight*2.5),
    sunAlpha: Math.max(0,(daylight-0.4)/0.6),
  }
}

export function clock({ elapsed }) {
  const { day, hours, extension, season } = calendar(elapsed)
  const sun = daylightAt(hours, extension).sunAlpha > 0
  const hh = Math.floor(hours)
  const pad = n => String(n).padStart(2, '0')
  return { day, season, hour: hh, sun, time: pad(hh) + ':' + pad(Math.floor((elapsed + start) / 1000) % 60) }
}

// Only these boundaries change a story condition, phase or species.
export function nextBoundary(at) {
  const midnight = Math.floor((at + start) / DAY) * DAY - start
  for (const h of [1, 5, 7, 13, 19, 21, 24]) {
    const next = midnight + h * hour
    if (next > at) return next
  }
}

export function nextWindow(at, matches) {
  const end = at + DAYS_PER_YEAR * DAY
  for (let t = at; t <= end; t = nextBoundary(t)) {
    if (matches(calendar(t))) return t
  }
}

// Jump to the first successful round at or after each boundary. Never count
// rounds after the basket filled, even across a long absence.
export function recordCatches(state, first, rounds, duration) {
  const end = first + (rounds - 1) * duration
  let discovery
  for (let at = first; at <= end;) {
    const { fish } = calendar(at)
    const key = fishKey(fish)
    if (state.journal[key] === undefined) {
      state.journal[key] = at
      discovery ??= species[fish]
    }
    at += Math.ceil((nextBoundary(at) - at) / duration) * duration
  }
  return discovery
}
