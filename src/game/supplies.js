import { buildQuote, HOUR, MAX_STORE, startBuild } from './construction.js'
import { DAY } from './calendar.js'
export { HOUR, MAX_STORE, plots, supplies } from './construction.js'
export const limits = { wood: 500, fish: 250, coins: 1000, light: 100 }
export const SERVICE_SHIFT = 8 * HOUR
export const services = {
  buoys: { name: 'Leuchttonnen', icon: 'buoy', price: { wood: 40000, coins: 17280 },
    cargo: 'fish', load: 150, counter: 'cutters' },
  provisions: { name: 'Flößerproviant', icon: 'raft', price: { fish: 20000, coins: 17280 },
    cargo: 'wood', load: 300, counter: 'rafts' },
}
export const oilSlots = [4, 12, 29]
const storeSlots = [4,7,10,18,25,29]
export const smokeBatch = { fish:1000, yield:2000, duration:DAY }
export const smokeLimit = services.provisions.price.fish

export function validSmoke(s) {
  const { smoked, smokeUntil, elapsed } = s
  if (!Number.isSafeInteger(smoked) || smoked<0 || smoked%smokeBatch.yield || smoked>smokeLimit ||
      !Number.isSafeInteger(smokeUntil)) return false
  if (!smoked && !smokeUntil) return true
  if (s.built.smokehouse===undefined) return false
  const earliest = s.built.smokehouse + smoked/smokeBatch.yield*smokeBatch.duration
  return smokeUntil ? smoked<smokeLimit && smokeUntil>elapsed &&
    smokeUntil-smokeBatch.duration>=earliest && smokeUntil-smokeBatch.duration<=elapsed : elapsed>=earliest
}
export const oilCapacity = (s,plot=s.plot,store=s.store) =>
  Math.max(oilSlots[plot],storeSlots[store]) + (s.built.hut !== undefined ? 3 : 0)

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
    if (key==='provisions' && state.smoked) price = {...price, fish:price.fish-state.smoked}
    if (state.store < MAX_STORE) blocked = 'Ab Lagerstufe ' + MAX_STORE
    else if (state[key] > SERVICE_SHIFT) blocked = 'Noch über 8 h übrig'
  } else if (key==='smoke') {
    price = {fish:smokeBatch.fish}
    if (state.built.smokehouse===undefined) blocked = 'Erst Räucherhütte bauen'
    else if (state.smokeUntil) blocked = 'Fisch im Rauch'
    else if (state.smoked>=smokeLimit) blocked = 'Proviant voll'
  } else if (key === 'oil') {
    const room = oilCapacity(state) - state.oil
    amount = Math.max(1, Math.min(room, Math.floor(state.wood / 10), Math.floor(state.fish / 5)))
    if (!room) blocked = 'Ölvorrat voll'
    price = { wood: 10 * amount, fish: 5 * amount }
  } else return buildQuote(state,key)
  const costs = Object.entries(price).filter(([,n])=>n>0)
  return { amount, costs, blocked, available: !blocked && costs.every(([k,n]) => state[k] >= n) }
}

export function provision(state, key) {
  if (key !== 'oil' && key!=='smoke' && !Object.hasOwn(services,key)) return startBuild(state,key)
  const { available, costs, amount } = quote(state, key)
  if (!available) return false
  for (const [k,n] of costs) state[k] -= n
  if (key==='smoke') state.smokeUntil = state.elapsed + smokeBatch.duration
  else if (Object.hasOwn(services, key)) {
    state[key] += SERVICE_SHIFT
    if (key==='provisions') state.smoked=0
  } else state.oil += amount
  return true
}
