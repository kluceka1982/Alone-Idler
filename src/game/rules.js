import { checkTide, record } from './watch.js'

export const tasks = {
  wood: { name: 'Holz sammeln', icon: 'axe', seconds: 5, unit: 'Holz' },
  fish: { name: 'Fischen', icon: 'catch', seconds: 8, unit: 'Fisch' },
  light: { name: 'Lampe warten', icon: 'lantern', seconds: 6, unit: '% Leuchtkraft' },
}

export const upgrades = {
  axe: { name: 'Bessere Axt', icon: 'axe', benefit: '+2 Holz je Runde', price: { wood: 12, coins: 20 } },
  pier: { name: 'Fischersteg', icon: 'pier', benefit: '+2 Fisch je Runde', price: { wood: 20, fish: 8 } },
  lens: { name: 'Fresnel-Linse', icon: 'lens', benefit: '+2 Münzen alle 10 s', price: { fish: 10, coins: 35 } },
}

export const MAX_LEVEL = 5
export const limits = { wood: 500, fish: 250, coins: 1000, light: 100 }

export function isFull(state, key) {
  return state[key] >= limits[key]
}

function collect(state, key, amount) {
  if (isFull(state, key)) return 0
  const added = Math.min(amount, limits[key] - state[key])
  state[key] += added
  return added
}
export const OFFLINE_LIMIT = 30 * 60 * 1000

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

// Spring directly between payouts and completions, including after a suspended tab.
// At a shared boundary the old light earns its payout before maintenance finishes.
export function advance(state, now) {
  let remaining = Math.min(OFFLINE_LIMIT, Math.max(0, now - state.savedAt))
  state.savedAt = now
  const gains = { wood: 0, fish: 0, light: 0, coins: 0 }
  while (remaining > 0) {
    const key = state.task
    const duration = key ? tasks[key].seconds * 1000 : Infinity
    const step = Math.min(remaining, duration - state.progress, 10000 - state.cycle)
    remaining -= step
    state.elapsed += step
    state.cycle += step
    if (key) state.progress += step
    if (state.cycle >= 10000) {
      state.cycle = 0
      if (state.light > 0) {
        state.light--
        gains.coins += collect(state, 'coins', income(state))
      }
    }
    if (state.progress >= duration) {
      state.progress = 0
      const amount = collect(state, key, reward(state, key))
      gains[key] += amount
      if(amount) record(state,key)
      if (isFull(state, key)) state.task = null
    }
  }
  checkTide(state)
  return gains
}

export function clock(state) {
  const minutes = 19 * 60 + 30 + Math.floor(state.elapsed / 1000)
  const hh = Math.floor(minutes / 60) % 24
  const pad = n => String(n).padStart(2, '0')
  return { day: 1 + Math.floor(minutes / 1440), hour: hh, time: pad(hh) + ':' + pad(minutes % 60) }
}
