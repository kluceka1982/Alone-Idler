import { MAX_STORE, oilSlots, plots, supplies } from './supplies.js'
import { restoreJournal, trialWatch } from './watch.js'
import { tasks, MAX_LEVEL, isFull, limits } from './rules.js'

const SAVE_KEY = 'licht-ueber-der-see:v1'

const base = { schema: 2, store: 0, oil: 0, plot: 0, readyAt: null }

// Original local saves and exported backups had no schema field.
export function migrate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  if (data.schema === undefined || data.schema === 1) data = { ...data, ...base }
  return data.schema === base.schema ? data : null
}

export function newGame(now) {
  return {
    ...base, savedAt: now, elapsed: 0, cycle: 0,
    wood: 12, fish: 5, coins: 24, light: 80,
    levels: { axe: 0, pier: 0, lens: 0 },
    task: null, progress: 0, sound: false,
  }
}

function valid(data) {
  const integer = n => Number.isSafeInteger(n) && n >= 0
  if (!data || !integer(data.plot) || data.plot > plots.length ||
      !integer(data.store) || data.store > MAX_STORE ||
      !integer(data.oil) || data.oil > oilSlots[data.plot]) return false
  if (data.store < 2 * data.plot || data.store > 2 * (data.plot + 1)) return false
  if (data.readyAt !== null) {
    const project = supplies[plots[data.plot]]
    if (!project || data.store < project.store || !integer(data.readyAt) ||
        data.readyAt <= data.elapsed || data.readyAt - data.elapsed > project.duration) return false
  }
  return ['savedAt', 'elapsed', 'cycle', 'wood', 'fish', 'coins', 'light', 'progress']
    .every(k => integer(data[k])) && data.light <= limits.light && data.cycle < 10000
    && ['axe', 'pier', 'lens'].every(k => integer(data.levels?.[k]) && data.levels[k] <= MAX_LEVEL)
    && typeof data.sound === 'boolean'
    && (data.task === null ? data.progress === 0 :
      typeof data.task === 'string' && Object.hasOwn(tasks, data.task) && data.progress < tasks[data.task].seconds * 1000)
}

export function exportProgress(state, trial) {
  const { sound, motion, volumes, ...progress } = state
  return JSON.stringify({ format: 'alone-v1', trial, progress })
}

export function importProgress(text, trial) {
  const file = JSON.parse(text)
  if (file?.format !== 'alone-v1' || file.trial !== trial) return null
  const data = migrate(file.progress)
  if (!valid({...data, sound:false})) return null
  const progress = newGame(data.savedAt)
  for (const key of Object.keys(progress)) {
    if (key !== 'sound' && key !== 'levels') progress[key] = data[key]
  }
  for (const key of Object.keys(progress.levels)) progress.levels[key] = data.levels[key]
  if (data.journal !== undefined) {
    if (!data.journal || typeof data.journal !== 'object' || Array.isArray(data.journal)) return null
    progress.journal = data.journal
    restoreJournal(progress)
    if (Object.keys(data.journal).some(key => progress.journal[key] !== data.journal[key])) return null
  }
  return stopFullTask(progress)
}

export function replacement(state, now, trial, imported) {
  const fresh = imported ?? (trial ? trialWatch(newGame(now)) : newGame(now))
  const { sound, motion, volumes } = state
  return { ...fresh, savedAt: now, sound, motion, volumes }
}

// Older saves can exceed capacity. Keep the surplus but end the task.
function stopFullTask(state) {
  if (state.task && isFull(state, state.task)) {
    state.task = null
    state.progress = 0
  }
  return state
}

export function load(now,trial=false,restart=false) {
  if(trial && restart) return trialWatch(newGame(now))
  try {
    const data = migrate(JSON.parse(localStorage.getItem(trial ? SAVE_KEY+':trial' : SAVE_KEY)))
    if (valid(data)) {
      restoreJournal(data)
      return stopFullTask(data)
    }
  } catch { /* Storage may be disabled or a previous save damaged. */ }
  return trial ? trialWatch(newGame(now)) : newGame(now)
}

export function save(state,trial=false) {
  try {
    localStorage.setItem(trial ? SAVE_KEY+':trial' : SAVE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
