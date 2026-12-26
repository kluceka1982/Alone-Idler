import { capacity, HOUR, limits, services, smokeBatch } from './supplies.js'
import { checkTide, record, islandNotes } from './watch.js'
import { DAY, recordCatches, untilHour } from './calendar.js'
import { buildQuote, startBuild, finishBuilds, slotFree, barrelFull, wateringCan } from './construction.js'
export { cost, MAX_LEVEL, upgrades } from './construction.js'
import { tally } from './workshop.js'
import { dryTime } from './weather.js'
import { advanceHorizon } from './lantern.js'
import { calmAt, depotLimits, fishingCheckInterval } from './bay.js'
import { validCliffNote } from './cliffs.js'
import { accountTime, restStep, syncRest, wake } from './rest.js'
export { clock } from './calendar.js'

export const tasks = {
  wood: { name: 'Holz sammeln', icon: 'axe', seconds: 5, unit: 'Holz' },
  fish: { name: 'Fischen', icon: 'catch', seconds: 8, unit: 'Fisch' },
  light: { name: 'Lampe warten', icon: 'lantern', seconds: 6, unit: '% Leuchtkraft' },
}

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

export function lightRemaining(s) {
  return s.light ? (s.light+100*s.oil)*10000-s.cycle : 0
}

export function reward(state, key) {
  if (key === 'wood') return 3 + 2 * state.levels.axe
  if (key === 'fish') return 2 + 2 * state.levels.pier
  return 20
}

export function income(state) {
  return 2 + 2 * state.levels.lens
}

export function canBuy(state,key) {
  return buildQuote(state,key).available
}

export const buy = startBuild

export function selectTask(state, key, boat=false) {
  const stopping=state.task===key && state.boatFishing===boat
  if (!stopping && (isFull(state,key) || (boat && (key!=='fish' || state.built.rowboat===undefined || !calmAt(state.elapsed))))) return false
  wake(state)
  state.task = stopping ? null : key
  state.boatFishing=!!state.task && boat
  state.progress = 0
  return true
}

export function unloadDepot(state) {
  if (state.built.depot===undefined) return false
  let total=0
  for(const key of Object.keys(depotLimits)) {
    const added=collect(state,key,state.depot[key])
    state.depot[key]-=added
    total+=added
    if (state.task===key && isFull(state,key)) stopTask(state,key,{})
  }
  return total>0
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
  state.boatFishing=false
  state.task = null
  state.progress = 0
  if (key === 'light') return
  report.filled = key
  const other=key==='wood'?'fish':'wood'
  if (state.alternateWork && !isFull(state,other)) {
    state.task=other
    report.switched=other
  }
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
    const note=key==='buoys'?'fogCutter':'fogRaft'
    // Both vessels can arrive in one tick. Signal each arrival, but keep
    // the original journal entry and its first sighting date.
    if(validCliffNote(state,note,state.elapsed+lit)) {
      report[note]=true
      if(state.journal?.[note]===undefined) {
        record(state,note,state.elapsed+lit)
        report.cliffNote=note
      }
    }
    const added=collect(state, cargo, load)
    gains[cargo] += added
    if (added<load && state.built.depot!==undefined) {
      const stored=Math.min(load-added,depotLimits[cargo]-state.depot[cargo])
      state.depot[cargo]+=stored
      report.stored[cargo]+=stored
    }
    if (state.task === cargo && isFull(state, cargo)) stopTask(state, cargo, report)
  }
}

function work(state, ms, gains, report) {
  const key = state.task
  if (!key) return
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
    if (key==='wood' && state.built.shelter!==undefined) record(state,'glove',first)
    if (key !== 'light') tally(state,report,key,added,first,duration,perRound)
    if (key === 'fish') {
      const discovery = recordCatches(state, first, completed, duration)
      report.discovery ??= discovery
    }
  }
  if (isFull(state, key)) {
    stopTask(state, key, report)
  } else state.progress = total % duration
}

export function advance(state, now, report = {}) {
  const away = Math.max(0, now - state.savedAt)
  let remaining = Math.min(OFFLINE_LIMIT, away)
  state.savedAt = Math.max(now, state.savedAt)
  const gains = { wood: 0, fish: 0, light: 0, coins: 0 }
  Object.assign(report, {
    completed: [], finished: undefined, started: undefined, netFish:0, smoked:0, stored:{wood:0,fish:0}, moored:false, cliffNote:undefined,
    fogCutter:false, fogRaft:false,
    duration: remaining, capped: away > remaining, idle: 0, slept: 0, alarm: false, dark: 0,
    used: 0, lostCoins: 0, filled: null, switched:null, discovery: undefined, cutters: 0, rafts: 0, plan: undefined,
  })

  syncRest(state, report)
  // End the batch exactly when the last round fills the store. Only the
  // remaining time can be spent resting, including on an offline return.
  while (remaining) {
    const key = state.task
    let step = key ? remaining : restStep(state, remaining)
    if (key) {
      const rounds = key === 'light' ? 1 : Math.max(1, Math.ceil((capacity(state,key)-state[key])/reward(state,key)))
      step = Math.min(step, rounds * tasks[key].seconds * 1000 - state.progress)
    }
    if (state.light) {
      for (const [key] of routes) if (state[key]) step = Math.min(step, untilArrival(state[key]))
    }
    // Sample the sea on a fixed island clock, including on offline returns.
    if (state.boatFishing) step=Math.min(step,fishingCheckInterval-state.elapsed%fishingCheckInterval)
    for (const end of Object.values(state.jobs)) step = Math.min(step,end-state.elapsed)
    // Both events require a finished site before the clock reaches the hour.
    const haul = state.built.nets===undefined ? Infinity : untilHour(state.elapsed,22)
    const water = state.built.herbs===undefined ? Infinity : untilHour(state.elapsed,7)
    step = Math.min(step,haul,water)
    if (state.smokeUntil) step = Math.min(step,state.smokeUntil-state.elapsed)
    // A reserved project may become affordable on any payout or work round.
    if (state.queued && slotFree(state,state.queued)) {
      if (state.light) step = Math.min(step,10000-state.cycle)
      if (key) step = Math.min(step,tasks[key].seconds*1000-state.progress)
    }
    if (state.campfire) {
      const dry = ms => dryTime(state.elapsed,state.elapsed+ms)
      // The fire keeps an idle keeper up. Find the last ember even if
      // showers interrupted the burn several times during this step.
      if (!key && dry(step) >= state.campfire) {
        let low = state.campfire
        while (low < step) {
          const mid = Math.floor((low + step) / 2)
          if (dry(mid) >= state.campfire) step = mid
          else low = mid + 1
        }
      }
      state.campfire = Math.max(0,state.campfire-dry(step))
    }
    if (state.built.barrel !== undefined && state.rainWater < barrelFull) {
      state.rainWater = Math.min(barrelFull,state.rainWater + step - dryTime(state.elapsed,state.elapsed+step))
    }
    accountTime(state, step, report)
    const lit = burn(state, step, gains, report)
    tally(state,report,'lit',lit,state.elapsed + 1)
    work(state, step, gains, report)
    if (lit) sail(state, lit, gains, report)
    remaining -= step
    state.elapsed += step
    if (state.boatFishing && state.elapsed%fishingCheckInterval===0 && !calmAt(state.elapsed)) {
      state.boatFishing=false
      report.moored=true
    }
    if (step===water && state.rainWater>=wateringCan) {
      state.rainWater-=wateringCan
      state.watered=state.elapsed
    }
    if (step===haul) {
      const caught = collect(state,'fish',30)
      gains.fish += caught
      report.netFish += caught
      if (state.task==='fish' && isFull(state,'fish')) stopTask(state,'fish',report)
    }
    if (state.smokeUntil===state.elapsed) {
      state.smokeUntil=0
      state.smoked+=smokeBatch.yield
      report.smoked=smokeBatch.yield
    }
    finishBuilds(state,report)
    syncRest(state, report)
  }
  report.tide = checkTide(state)
  advanceHorizon(state,state.elapsed-report.duration)
  islandNotes(state)
  return gains
}
