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
      Object.hasOwn(tasks, data.task) && data.progress < tasks[data.task].seconds * 1000)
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
