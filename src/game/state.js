import { restoreJournal, trialWatch } from './watch.js'
import { tasks, MAX_LEVEL, isFull, limits } from './rules.js'

const SAVE_KEY = 'licht-ueber-der-see:v1'

export function newGame(now) {
  return {
    savedAt: now, elapsed: 0, cycle: 0,
    wood: 12, fish: 5, coins: 24, light: 80,
    levels: { axe: 0, pier: 0, lens: 0 },
    task: null, progress: 0, sound: false,
  }
}

function valid(data) {
  const integer = n => Number.isSafeInteger(n) && n >= 0
  return data && ['savedAt', 'elapsed', 'cycle', 'wood', 'fish', 'coins', 'light', 'progress']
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
  const data = file.progress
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
  return progress
}

export function replacement(state, now, trial, imported) {
  const fresh = imported ?? (trial ? trialWatch(newGame(now)) : newGame(now))
  const { sound, motion, volumes } = state
  return { ...fresh, savedAt: now, sound, motion, volumes }
}

export function load(now,trial=false,restart=false) {
  if(trial && restart) return trialWatch(newGame(now))
  try {
    const data = JSON.parse(localStorage.getItem(trial ? SAVE_KEY+':trial' : SAVE_KEY))
    if (valid(data)) {
      // Older saves can exceed capacity. Keep the surplus but end the task.
      if (data.task && isFull(data, data.task)) {
        data.task = null
        data.progress = 0
      }
      restoreJournal(data)
      return data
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
