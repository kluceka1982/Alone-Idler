import { yearEnd, yearOf } from './calendar.js'
import { HOUR, MAX_STORE } from './supplies.js'
import { recipes, pieces, placePiece } from './recipes.js'
import { buildQuote, startBuild } from './construction.js'
export { recipes, furniture, outdoor, bedroomPieces } from './recipes.js'
export const placed = (state,key) => !!state.workshop?.pieces[key]?.shown
export const goals = {
  wood: { label: 'Holz sammeln', unit: 'Holz', min: 10000 },
  fish: { label: 'Fischen', unit: 'Fisch', min: 5000 },
  lit: { label: 'Leuchtfeuer hüten', unit: 'Stunden Licht', min: 8, scale: HOUR },
  ships: { label: 'Schiffe empfangen', unit: 'Ankünfte', min: 20 },
}

// Older saves only stored the displayed title. Match historical defaults
// by activity, keeping all other names exactly as the player wrote them.
const legacyGoalKinds = {
  'Holz sammeln':'wood', 'Gather wood':'wood',
  'Fischen':'fish', 'Fishing':'fish',
  'Leuchtfeuer hüten':'lit', 'Tend the beacon':'lit',
  'Schiffe empfangen':'ships', 'Welcome ships':'ships',
}

export function planTitle(plan) {
  const useDefault = plan.defaultTitle ?? (legacyGoalKinds[plan.title] === plan.kind)
  return useDefault ? goals[plan.kind].label : plan.title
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
  if (key !== 'binding') return (key==='bench' || pieces.includes(key)) && buildQuote(state,key).available
  if (!w || w.bound.includes(year) || !volumeYears(state).includes(year)) return false
  return Object.entries(recipes[key].price).every(([k,n]) => state[k] >= n)
}

export function craft(state, key, year) {
  if (!canCraft(state,key,year)) return false
  if (key!=='binding') return startBuild(state,key)
  for (const [k,n] of Object.entries(recipes[key].price)) state[k] -= n
  state.workshop.bound.push(year)
  return true
}

export function furnish(state,key) {
  const pieces = state.workshop?.pieces
  if (!pieces || !Object.hasOwn(pieces,key)) return false
  placePiece(pieces,key,!pieces[key].shown)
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
  const defaultTitle = title === undefined
  if (defaultTitle) title = goals[kind]?.label
  if (!w?.bound.length || !validGoal(state,kind,amount,title) ||
      w.plans.some(p => p.kind === kind && p.finished === null)) return false
  w.active = w.plans.length
  w.plans.push({ kind, amount, title: title.trim(), defaultTitle, progress: 0, started: state.elapsed, finished: null })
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
  if (!Object.entries(w.pieces).every(([k,v]) => {
    if(!pieces.includes(k) || !object(v) || !date(v.at) || typeof v.shown !== 'boolean') return false
    const support=recipes[k].support
    return !support || (w.pieces[support]?.at<=v.at && (!v.shown || w.pieces[support].shown))
  })) return false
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
        (p.defaultTitle !== undefined && typeof p.defaultTitle !== 'boolean') ||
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
