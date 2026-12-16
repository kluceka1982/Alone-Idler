import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { advance, buy, isFull, selectTask, OFFLINE_LIMIT } from '../src/game/rules.js'
import { capacity, HOUR, provision } from '../src/game/supplies.js'

const checkpoints = [10, 100, 500, 2500]
const hours = ms => (ms / HOUR).toFixed(2)
assert.equal(OFFLINE_LIMIT, 8 * HOUR)

// No gifts or synthetic resources. The only decisions are made at visits.
// A checkpoint between visits reads the totals without a new action.
function simulate(interval, build) {
  const s = newGame(0)
  const totals = { wood: 0, fish: 0, coins: 0, idle: 0, dark: 0, used: 0, lostCoins: 0 }
  const milestones = []
  function runTo(end) {
    const report = {}
    const gains = advance(s, end, report)
    for (const k in totals) totals[k] += gains[k] ?? report[k]
    if (report.finished) milestones.push(report.finished + '@' + hours(s.journal[report.finished]))
    assert.equal(s.elapsed, end)
    for (const k of ['wood','fish','coins']) assert.ok(s[k] <= capacity(s,k))
  }
  let next = 0
  for (const h of checkpoints) {
    while (s.elapsed < h * HOUR) {
      if (s.elapsed === next) {
        next += interval
        if (!s.light) {
          selectTask(s,'light')
          runTo(s.savedAt + 36000)
        }
        if (build) {
          provision(s, 'oil')
          if (interval > HOUR && provision(s,'store')) milestones.push('L' + s.store + '@' + hours(s.elapsed))
          for (const key of ['lens','axe','pier']) while (buy(s,key)) {
            if (s.levels[key] === 5) milestones.push(key + '@' + hours(s.elapsed))
          }
          if (interval === HOUR && provision(s,'store')) milestones.push('L' + s.store + '@' + hours(s.elapsed))
          provision(s,'garden')
          provision(s,'greenhouse')
        }
        const key = s.wood < 2 * s.fish ? 'wood' : 'fish'
        if (!isFull(s,key) && s.task !== key) selectTask(s,key)
      }
      runTo(Math.min(next, h * HOUR))
    }
    const { wood, fish, coins, idle, dark, used, lostCoins } = totals
    console.log([h,wood,fish,coins,used,hours(idle),hours(dark),lostCoins,milestones.splice(0).join(' ') || '–'].join(' | '))
  }
  assert.equal(s.plot, build ? 2 : 0)
  assert.equal(s.store, build ? 5 : 0)
}

for (const [label, interval, build] of [['Ohne Ausbau',8*HOUR,false],['Stündlich',HOUR,true],['Alle acht Stunden',8*HOUR,true]]) {
  console.log('\n' + label)
  console.log('Stunden | Holz | Fisch | Münzen | Kannen | Leerlauf h | Dunkel h | Geldbeutel voll (entgangene Münzen) | Neue Ausbauten @ Stunde')
  simulate(interval, build)
}
