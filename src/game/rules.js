import { capacity, finishPlot, HOUR, limits, services } from './supplies.js'
import { checkTide, record } from './watch.js'
import { DAY, recordCatches } from './calendar.js'
import { tally } from './workshop.js'
import { dryTime } from './weather.js'
export { clock } from './calendar.js'

export const tasks = {
  wood: { name: 'Holz sammeln', icon: 'axe', seconds: 5, unit: 'Holz' },
  fish: { name: 'Fischen', icon: 'catch', seconds: 8, unit: 'Fisch' },
  light: { name: 'Lampe warten', icon: 'lantern', seconds: 6, unit: '% Leuchtkraft' },
}

export const upgrades = {
  axe: { name: 'Bessere Axt', icon: 'axe', benefit: '+2 Holz pro Runde', price: { wood: 12, coins: 20 } },
  pier: { name: 'Fischersteg', icon: 'pier', benefit: '+2 Fisch pro Runde', price: { wood: 20, fish: 8 } },
  lens: { name: 'Fresnel-Linse', icon: 'lens', benefit: '+2 Münzen alle 10 s', price: { fish: 10, coins: 35 } },
}

export const MAX_LEVEL = 5
export { limits }

export function isFull(state, key) {
  return state[key] >= capacity(state, key)
}

export function releaseFish(state) {
  if (state.fish !== capacity(state,'fish')) return false
  return takeFish(state)
}

export function takeFish(state, amount = 1) {
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > state.fish) return false
  state.fish -= amount
  return true
}

export const FIREWOOD_MS = 30000

export function addFirewood(state, amount) {
  if (!Number.isSafeInteger(amount) || amount < 1 || amount > state.wood) return false
  const fuel = state.campfire + amount * FIREWOOD_MS
  if (!Number.isSafeInteger(fuel)) return false
  state.wood -= amount
  state.campfire = fuel
  return true
}

function collect(state, key, amount) {
  if (isFull(state, key)) return 0
  const added = Math.min(amount, capacity(state, key) - state[key])
  state[key] += added
  return added
}
export const OFFLINE_LIMIT = 8 * HOUR

export function reward(state, key) {
  if (key === 'wood') return 3 + 2 * state.levels.axe
  if (key === 'fish') return 2 + 2 * state.levels.pier
  return 20
}

export function income(state) {
  return 2 + 2 * state.levels.lens
}

export function cost(state, key) {
  const scale = 2 ** state.levels[key]
  return Object.entries(upgrades[key].price).map(([item, base]) => [item, base * scale])
}

export function canBuy(state, key) {
  return state.levels[key] < MAX_LEVEL && cost(state, key).every(([k, n]) => state[k] >= n)
}

export function buy(state, key) {
  if (!canBuy(state, key)) return false
  for (const [k, n] of cost(state, key)) state[k] -= n
  state.levels[key]++
  record(state,key)
  return true
}

export function selectTask(state, key) {
  if (isFull(state, key)) return
  state.task = state.task === key ? null : key
  state.progress = 0
}

// A can is used at the instant a burning lamp would go out. A dark lamp
// still needs manual maintenance. A full purse never pauses consumption.
function burn(state, ms, gains, report) {
  const ticks = Math.floor((state.cycle + ms) / 10000)
  const fuel = state.light ? state.light + state.oil * 100 : 0
  const paid = Math.min(ticks, fuel)
  const lit = paid === fuel ? Math.max(0, paid * 10000 - state.cycle) : ms
  report.dark += ms - lit
  state.cycle = (state.cycle + ms) % 10000
  if (!paid) return lit
  const used = Math.min(state.oil, 1 + Math.floor((paid - state.light) / 100))
  state.oil -= used
  report.used += used
  state.light += used * 100 - paid
  const earnings = paid * income(state)
  const added = collect(state, 'coins', earnings)
  gains.coins += added
  report.lostCoins += earnings - added
  return lit
}

const routes = Object.entries(services)
export const untilArrival = reserve => reserve % DAY || DAY

function stopTask(state, key, report) {
  state.task = null
  state.progress = 0
  if (key !== 'light') report.filled = key
}

// One voyage per island day of burning light. A landing can fill the
// working store, so apply it after any round ending at the same instant.
function sail(state, lit, gains, report) {
  for (const [key, {cargo, load, counter}] of routes) {
    if (!state[key]) continue
    state[key] -= lit
    if (state[key] % DAY) continue
    state[counter]++
    report[counter]++
    tally(state,report,'ships',1,state.elapsed + lit)
    gains[cargo] += collect(state, cargo, load)
    if (state.task === cargo && isFull(state, cargo)) stopTask(state, cargo, report)
  }
}

function work(state, ms, gains, report) {
  const key = state.task
  if (!key) {
    report.idle += ms
    return
  }
  const duration = tasks[key].seconds * 1000
  const total = state.progress + ms
  const rounds = Math.floor(total / duration)
  const perRound = reward(state, key)
  const added = collect(state, key, rounds * perRound)
  gains[key] += added
  const first = state.elapsed + duration - state.progress
  const completed = Math.ceil(added / perRound)
  if (completed) {
    record(state, key, first)
    if (key !== 'light') tally(state,report,key,added,first,duration,perRound)
    if (key === 'fish') {
      const discovery = recordCatches(state, first, completed, duration)
      report.discovery ??= discovery
    }
  }
  if (isFull(state, key)) {
    report.idle += ms - Math.max(0, completed * duration - state.progress)
    stopTask(state, key, report)
  } else state.progress = total % duration
}

export function advance(state, now, report = {}) {
  const away = Math.max(0, now - state.savedAt)
  let remaining = Math.min(OFFLINE_LIMIT, away)
  state.savedAt = Math.max(now, state.savedAt)
  const gains = { wood: 0, fish: 0, light: 0, coins: 0 }
  Object.assign(report, {
    duration: remaining, capped: away > remaining, idle: 0, dark: 0,
    used: 0, lostCoins: 0, filled: null, discovery: undefined, cutters: 0, rafts: 0, plan: undefined,
  })

  if (state.campfire && remaining) {
    state.campfire = Math.max(0,state.campfire-dryTime(state.elapsed,state.elapsed+remaining))
  }
  // Split only at maintenance rounds and arrivals, even during long absences.
  while (remaining) {
    let step = remaining
    if (state.task === 'light') step = Math.min(step, tasks.light.seconds * 1000 - state.progress)
    if (state.light) {
      for (const [key] of routes) if (state[key]) step = Math.min(step, untilArrival(state[key]))
    }
    const lit = burn(state, step, gains, report)
    tally(state,report,'lit',lit,state.elapsed + 1)
    work(state, step, gains, report)
    if (lit) sail(state, lit, gains, report)
    remaining -= step
    state.elapsed += step
  }
  report.finished = finishPlot(state)
  report.tide = checkTide(state)
  return gains
}
