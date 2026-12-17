import { record } from './watch.js'

export const HOUR = 3600000
export const limits = { wood: 500, fish: 250, coins: 1000, light: 100 }
export const MAX_STORE = 5
export const SERVICE_SHIFT = 8 * HOUR
export const services = {
  buoys: { name: 'Leuchttonnen', icon: 'buoy', price: { wood: 40000, coins: 17280 },
    cargo: 'fish', load: 150, counter: 'cutters' },
  provisions: { name: 'Flößerproviant', icon: 'raft', price: { fish: 20000, coins: 17280 },
    cargo: 'wood', load: 300, counter: 'rafts' },
}
export const oilSlots = [3, 12, 29]
export const plots = ['garden', 'greenhouse']
export const supplies = {
  oil: { name: 'Lampenöl', icon: 'lantern' },
  store: { name: 'Vorratslager', icon: 'store' },
  garden: { name: 'Gartenbeet', icon: 'garden', stage: 1, store: 2, duration: 10 * HOUR, price: { wood: 2400, fish: 1200, coins: 3200 } },
  greenhouse: { name: 'Gewächshaus', icon: 'greenhouse', stage: 2, store: 4, duration: 40 * HOUR, price: { wood: 24000, fish: 12000, coins: 32000 } },
}

export function capacity(state, key) {
  return key === 'light' ? limits.light : limits[key] * 3 ** state.store
}

// Both the card and the purchase use the same quote, including partial oil batches.
export function quote(state, key) {
  let price, blocked, building = false, amount = 1
  if (Object.hasOwn(services, key)) {
    price = services[key].price
    if (state.store < MAX_STORE) blocked = 'Ab Lagerstufe ' + MAX_STORE
    else if (state[key] > SERVICE_SHIFT) blocked = 'Noch über 8 h übrig'
  } else if (key === 'oil') {
    const room = oilSlots[state.plot] - state.oil
    amount = Math.max(1, Math.min(room, Math.floor(state.wood / 10), Math.floor(state.fish / 5)))
    if (!room) blocked = 'Ölvorrat voll'
    price = { wood: 10 * amount, fish: 5 * amount }
  } else if (key === 'store') {
    const factor = 3 ** state.store
    price = { wood: 200 * factor, fish: 80 * factor, coins: 300 * factor }
    if (state.store === MAX_STORE) blocked = 'Maximale Stufe'
    else if (state.store >= 4 && state.plot < 2) blocked = 'Erst Gewächshaus bauen'
    else if (state.store >= 2 && state.plot < 1) blocked = 'Erst Gartenbeet anlegen'
  } else {
    const project = supplies[key]
    price = project.price
    if (state.plot >= project.stage) blocked = 'Fertig'
    else if (state.plot < project.stage - 1) blocked = 'Erst Gartenbeet anlegen'
    else if (state.readyAt !== null) building = true
    else if (state.store < project.store) blocked = 'Ab Lagerstufe ' + project.store
  }
  const costs = Object.entries(price)
  return { amount, costs, blocked, building, available: !building && !blocked && costs.every(([k,n]) => state[k] >= n) }
}

export function provision(state, key) {
  const { available, costs, amount } = quote(state, key)
  if (!available) return false
  for (const [k,n] of costs) state[k] -= n
  if (Object.hasOwn(services, key)) state[key] += SERVICE_SHIFT
  else if (key === 'store') state.store++
  else if (key === 'oil') state.oil += amount
  else state.readyAt = state.elapsed + supplies[key].duration
  return true
}

export function finishPlot(state) {
  if (state.readyAt === null || state.elapsed < state.readyAt) return
  const key = plots[state.plot]
  record(state, key, state.readyAt)
  state.plot++
  state.readyAt = null
  return key
}
