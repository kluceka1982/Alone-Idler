import { buildQuote, HOUR, MAX_STORE, startBuild } from './construction.js'
export { HOUR, MAX_STORE, plots, supplies } from './construction.js'
export const limits = { wood: 500, fish: 250, coins: 1000, light: 100 }
export const SERVICE_SHIFT = 8 * HOUR
export const services = {
  buoys: { name: 'Leuchttonnen', icon: 'buoy', price: { wood: 40000, coins: 17280 },
    cargo: 'fish', load: 150, counter: 'cutters' },
  provisions: { name: 'Flößerproviant', icon: 'raft', price: { fish: 20000, coins: 17280 },
    cargo: 'wood', load: 300, counter: 'rafts' },
}
export const oilSlots = [3, 12, 29]
export const oilCapacity = (s,plot=s.plot) => oilSlots[plot] + (s.built.hut !== undefined ? 3 : 0)

export function capacity(state, key) {
  if (key === 'light') return limits.light
  const bonus = (key === 'wood' && state.built.shelter !== undefined) ||
    (key === 'fish' && state.built.rack !== undefined)
  return Math.round(limits[key] * 3 ** state.store * (bonus ? 115 : 100) / 100)
}

// Both the card and the purchase use the same quote, including partial oil batches.
export function quote(state, key) {
  let price, blocked, amount = 1
  if (Object.hasOwn(services, key)) {
    price = services[key].price
    if (state.store < MAX_STORE) blocked = 'Ab Lagerstufe ' + MAX_STORE
    else if (state[key] > SERVICE_SHIFT) blocked = 'Noch über 8 h übrig'
  } else if (key === 'oil') {
    const room = oilCapacity(state) - state.oil
    amount = Math.max(1, Math.min(room, Math.floor(state.wood / 10), Math.floor(state.fish / 5)))
    if (!room) blocked = 'Ölvorrat voll'
    price = { wood: 10 * amount, fish: 5 * amount }
  } else return buildQuote(state,key)
  const costs = Object.entries(price)
  return { amount, costs, blocked, available: !blocked && costs.every(([k,n]) => state[k] >= n) }
}

export function provision(state, key) {
  if (key !== 'oil' && !Object.hasOwn(services,key)) return startBuild(state,key)
  const { available, costs, amount } = quote(state, key)
  if (!available) return false
  for (const [k,n] of costs) state[k] -= n
  if (Object.hasOwn(services, key)) state[key] += SERVICE_SHIFT
  else state.oil += amount
  return true
}
