import { yearEnd, yearOf } from './calendar.js'
import { HOUR, MAX_STORE } from './supplies.js'

export const recipes = {
  bench: { name: 'Werkbank', price: { wood: 32000, coins: 48000 } },
  curtains: { name: 'Leinenvorhänge', price: { fish: 8000, coins: 24000 } },
  rug: { name: 'Blauer Webteppich', price: { fish: 16000, coins: 36000 } },
  ship: { name: 'Modellschoner', price: { wood: 28000, coins: 42000 } },
  flowers: { name: 'Blumenkasten', price: { wood: 12000, coins: 18000 } },
  gramophone: { name: 'Grammophon', price: { wood: 9000, coins: 24000 } },
  easel: { name: 'Staffelei', price: { wood: 6000, coins: 8000 } },
  feeder: { name: 'Vogelhäuschen', price: { wood: 2400, coins: 3600 } },
  hammock: { name: 'Hängematte', price: { fish: 6000, coins: 8000 } },
  runner: { name: 'Sternenteppich', price: { fish: 4500, coins: 7200 } },
  drapes: { name: 'Nachtvorhang', price: { fish: 3000, coins: 5400 } },
  lamp: { name: 'Messinglampe', price: { wood: 1200, coins: 6400 } },
  picture: { name: 'Küstenbild', price: { wood: 1600, coins: 3200 } },
  nightstand: { name: 'Nachttisch', price: { wood: 5200, coins: 4500 } },
  rocker: { name: 'Schaukelstuhl', price: { wood: 8500, coins: 9600 } },
  basket: { name: 'Katzenkorb', price: { wood: 2200, fish: 1500, coins: 3200 } },
  binding: { name: 'Jahrgang binden', price: { wood: 4000, fish: 2000, coins: 12000 } },
}
export const furniture = ['curtains','rug','ship','flowers','gramophone','easel','feeder']
export const outdoor = ['hammock']
export const bedroomPieces = ['runner','drapes','lamp','picture','nightstand','rocker','basket']
const pieces = [...furniture,...outdoor,...bedroomPieces]
export const placed = (state,key) => !!state.workshop?.pieces[key]?.shown
export const goals = {
  wood: { label: 'Holz sammeln', unit: 'Holz', min: 10000 },
  fish: { label: 'Fischen', unit: 'Fisch', min: 5000 },
  lit: { label: 'Leuchtfeuer hüten', unit: 'Stunden Licht', min: 8, scale: HOUR },
  ships: { label: 'Schiffe empfangen', unit: 'Ankünfte', min: 20 },
}

// Earlier watches have dated notes, but no production records. Keep those
// years available without inventing totals for the time before the bench.
export function volumeYears(state) {
  const current = yearOf(state.elapsed)
  const w = state.workshop
  const years = new Set([1,yearOf(w.built)])
  for (const [key,at] of Object.entries(state.journal ?? {})) {
    if (typeof at === 'number' && !key.endsWith('Trace')) years.add(yearOf(at))
  }
  for (const at of Object.values(state.built)) years.add(yearOf(at))
  for (const year of Object.keys(w.years)) years.add(Number(year))
  for (const piece of Object.values(w.pieces)) years.add(yearOf(piece.at))
  for (const plan of w.plans) if (plan.finished !== null) years.add(yearOf(plan.finished))
  for (const sheet of state.surveys) years.add(yearOf(sheet.at))
  return [...years].filter(year => year < current).sort((a,b) => b-a)
}

export function canCraft(state, key, year) {
  const w = state.workshop
  if (key === 'bench') {
    if (w || state.plot < 2) return false
  } else if (!w) return false
  else if (key === 'binding') {
    if (w.bound.includes(year) || !volumeYears(state).includes(year)) return false
  } else if (!pieces.includes(key) || Object.hasOwn(w.pieces,key)) return false
  return Object.entries(recipes[key].price).every(([k,n]) => state[k] >= n)
}

export function craft(state, key, year) {
  if (!canCraft(state,key,year)) return false
  for (const [k,n] of Object.entries(recipes[key].price)) state[k] -= n
  if (key === 'bench') {
    state.workshop = { built: state.elapsed, pieces: {}, years: {}, bound: [], plans: [], active: null }
  } else if (key === 'binding') state.workshop.bound.push(year)
  else state.workshop.pieces[key] = { at: state.elapsed, shown: !bedroomPieces.includes(key) }
  return true
}

export function furnish(state,key) {
  const pieces = state.workshop?.pieces
  if (!pieces || !Object.hasOwn(pieces,key)) return false
  pieces[key].shown = !pieces[key].shown
  return true
}

function validGoal(state, kind, amount, title) {
  if (typeof kind !== 'string' || !Object.hasOwn(goals,kind)) return false
  const {min} = goals[kind]
  return (kind !== 'ships' || state.store === MAX_STORE) &&
    Number.isSafeInteger(amount) && amount >= min && amount <= min * 1000 &&
    typeof title === 'string' && title.length <= 48 && title.trim().length > 0
}

export function startPlan(state, kind, amount, title) {
  const w = state.workshop
  if (!w?.bound.length || !validGoal(state,kind,amount,title) ||
      w.plans.some(p => p.kind === kind && p.finished === null)) return false
  w.active = w.plans.length
  w.plans.push({ kind, amount, title: title.trim(), progress: 0, started: state.elapsed, finished: null })
  return true
}

export function selectPlan(state,index) {
  const w = state.workshop
  if (!Number.isInteger(index) || w?.plans[index]?.finished !== null) return false
  w.active = w.active === index ? null : index
  return true
}

export const target = plan => plan.amount * (goals[plan.kind].scale ?? 1)

// Work rounds in a batch can straddle New Year. Date each group by the
// round's end, even if the last round only fitted partly in the store.
export function tally(state, report, kind, amount, first, interval = 1, perRound = 1) {
  const w = state.workshop
  if (!w || !amount) return
  const plan = w.plans[w.active]
  if (plan?.kind === kind) {
    const needed = target(plan) - plan.progress
    plan.progress += Math.min(amount,needed)
    if (amount >= needed) {
      plan.finished = first + Math.floor((needed-1) / perRound) * interval
      w.active = null
      report.plan = kind
    }
  }
  // Light is continuous. Its last millisecond belongs to the preceding year.
  let at = kind === 'lit' ? first - 1 : first
  while (amount > 0) {
    const year = yearOf(at)
    const totals = w.years[year] ??= { wood: 0, fish: 0, lit: 0, ships: 0 }
    const rounds = Math.ceil((yearEnd(year) - at) / interval)
    const part = Math.min(amount,rounds * perRound)
    totals[kind] += part
    amount -= part
    at += rounds * interval
  }
}

export function validWorkshop(state) {
  const w = state.workshop
  if (w === null) return true
  const object = v => v && typeof v === 'object' && !Array.isArray(v)
  const count = v => Number.isSafeInteger(v) && v >= 0
  const date = v => count(v) && v >= w.built && v <= state.elapsed
  if (!object(w) || state.plot !== 2 || !date(w.built) || state.journal?.greenhouse > w.built ||
      !object(w.pieces) || !object(w.years) || !Array.isArray(w.bound) || !Array.isArray(w.plans)) return false
  if (!Object.entries(w.pieces).every(([k,v]) => pieces.includes(k) && object(v) &&
      date(v.at) && typeof v.shown === 'boolean')) return false
  const earned = { wood:0, fish:0, lit:0, ships:0 }
  for (const [key,totals] of Object.entries(w.years)) {
    const year = Number(key)
    if (!count(year) || String(year) !== key || year < yearOf(w.built) || year > yearOf(state.elapsed) ||
        !object(totals) || !Object.keys(goals).every(k => count(totals[k])) ||
        totals.lit > Math.min(state.elapsed,yearEnd(year)) - Math.max(w.built,yearEnd(year-1))) return false
    for (const kind of Object.keys(earned)) earned[kind] += totals[kind]
  }
  if (earned.ships > state.cutters + state.rafts) return false
  if (!w.bound.every(count) || (!w.bound.length && w.plans.length)) return false
  const open = new Set()
  for (const p of w.plans) {
    if (!object(p) || !validGoal(state,p.kind,p.amount,p.title) || !date(p.started) ||
        p.started < yearEnd(w.bound[0]) || !count(p.progress) || open.has(p.kind)) return false
    if (p.finished === null) {
      if (p.progress >= target(p)) return false
      open.add(p.kind)
    } else if (!date(p.finished) || p.finished <= p.started || p.progress !== target(p)) return false
    if (p.kind === 'lit' && p.progress > (p.finished ?? state.elapsed) - p.started) return false
    earned[p.kind] -= p.progress
    if (earned[p.kind] < 0) return false
  }
  const years = new Set(volumeYears(state))
  return w.bound.every(year => years.delete(year)) &&
    (w.active === null || (count(w.active) && w.plans[w.active]?.finished === null))
}
