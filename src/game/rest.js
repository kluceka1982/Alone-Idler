import { isNight, nextDawn, nextNight } from './calendar.js'

// One energy unit per millisecond of work or ordinary rest. Sleep is a
// specialised idle activity, so it never owns a production round.
export const MAX_ENERGY = 960000
const wakeLight = 10
export const restDefaults = {
  energy: MAX_ENERGY * 0.6, sleepSince: null, slept: 0, autoSleep: true, awakeUntil: 0,
}
export const activity = state => state.task ?? (state.sleepSince != null ? 'sleep' : null)
export const indoorLights = state => state.sleepSince == null ? state.roomLights : state.sleepLights
export const energyPercent = state => Math.floor(state.energy * 100 / MAX_ENERGY)
export const needsLight = state => !state.light || (!state.oil && state.light <= wakeLight)

export function validRest(s) {
  const count = n => Number.isSafeInteger(n) && n >= 0
  return count(s.energy) && s.energy <= MAX_ENERGY && count(s.slept) && s.slept <= s.elapsed &&
    typeof s.autoSleep === 'boolean' && count(s.awakeUntil) && s.awakeUntil <= nextDawn(s.elapsed) &&
    (s.sleepSince === null || (s.task === null && count(s.sleepSince) && s.sleepSince <= s.elapsed &&
      s.elapsed - s.sleepSince <= s.slept && s.elapsed < nextDawn(s.sleepSince)))
}

export function wake(state) {
  if (state.sleepSince === null) return
  state.sleepSince = null
  if (isNight(state.elapsed)) state.awakeUntil = nextDawn(state.elapsed)
}

export function toggleSleep(state) {
  if (state.sleepSince !== null) wake(state)
  else {
    if (needsLight(state)) return false
    state.boatFishing=false
    state.task = null
    state.progress = 0
    state.awakeUntil = 0
    state.sleepSince = state.elapsed
  }
  return true
}

export function wouldSleep(state) {
  return !state.campfire && state.autoSleep && state.elapsed >= state.awakeUntil &&
    isNight(state.elapsed) && !needsLight(state)
}

export function syncRest(state, report) {
  if (state.sleepSince !== null) {
    if (needsLight(state) || state.elapsed >= nextDawn(state.sleepSince)) {
      state.sleepSince = null
      if (needsLight(state)) report.alarm = true
    }
  } else if (!state.task && wouldSleep(state)) state.sleepSince = state.elapsed
}

export function restStep(state, ms) {
  if (state.sleepSince !== null) {
    const fuel = (state.light + 100 * state.oil - wakeLight) * 10000 - state.cycle
    return Math.min(ms, nextDawn(state.elapsed) - state.elapsed, fuel)
  }
  if (state.autoSleep && !needsLight(state)) {
    const start = state.awakeUntil > state.elapsed ? state.awakeUntil : nextNight(state.elapsed)
    return Math.min(ms, start - state.elapsed)
  }
  return ms
}

export function accountTime(state, ms, report) {
  if (state.task) {
    state.energy = Math.max(0, state.energy - ms)
    return
  }
  const sleeping = state.sleepSince !== null
  report.idle += ms
  if (sleeping) {
    report.slept += ms
    state.slept += ms
  }
  state.energy = Math.min(MAX_ENERGY, state.energy + ms * (sleeping ? 4 : 1))
}
