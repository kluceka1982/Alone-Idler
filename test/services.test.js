import test from 'node:test'
import assert from 'node:assert/strict'
import { DAY } from '../src/game/calendar.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { capacity, provision, quote, services, SERVICE_SHIFT as shift } from '../src/game/supplies.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'

const backup = state => importProgress(exportProgress(state,false),false)
function harbour() {
  return { ...newGame(0), store:5, plot:2, light:100, oil:29,
    wood:100000, fish:50000, coins:100000, levels:{axe:5,lens:5,pier:5} }
}

test('services are optional, require the final store and charge the quoted price only once per shift', () => {
  assert.equal(shift,OFFLINE_LIMIT)
  assert.equal(shift,20*DAY)
  for (const [key, {price}] of Object.entries(services)) {
    const s=harbour()
    s.store=4
    assert.equal(provision(s,key),false)
    s.store=5
    s.wood=capacity(s,'wood')
    s.fish=capacity(s,'fish')
    for (const [resource,cost] of Object.entries(price)) {
      const short={...s,[resource]:cost-1}
      const before=structuredClone(short)
      assert.equal(quote(short,key).available,false)
      assert.equal(provision(short,key),false)
      assert.deepEqual(short,before)
    }
    const before=structuredClone(s)
    assert.deepEqual(quote(s,key).costs,Object.entries(price))
    assert.ok(provision(s,key))
    assert.ok(provision(s,key))
    assert.equal(s[key],2*shift)
    assert.equal(provision(s,key),false)
    for (const [resource,cost] of Object.entries(price)) assert.equal(s[resource],before[resource]-2*cost)
    advance(s,shift-1)
    assert.equal(provision(s,key),false)
    advance(s,shift)
    assert.ok(provision(s,key))
  }
})

test('one capped return pays twenty cargoes each, with no free catches or repeat rewards', () => {
  const s=harbour()
  provision(s,'buoys')
  provision(s,'provisions')
  const report={}
  const gains=advance(s,shift*2,report)
  assert.deepEqual(gains,{fish:3000,wood:6000,coins:34560,light:0})
  assert.equal(report.capped,true)
  assert.deepEqual([s.cutters,s.rafts,report.cutters,report.rafts],[20,20,20,20])
  assert.deepEqual([s.buoys,s.provisions,s.coins],[0,0,100000])
  assert.equal(s.journal,undefined)
  const restored=backup(s)
  advance(restored,shift*2,report)
  assert.deepEqual([report.cutters,report.rafts],[0,0])
  assert.deepEqual(restored,s)
  advance(restored,shift*3)
  assert.deepEqual([restored.cutters,restored.rafts],[20,20])
})

test('darkness freezes a voyage down to the last millisecond, including manual relighting', () => {
  const s=harbour()
  provision(s,'provisions')
  advance(s,DAY-1000)
  Object.assign(s,{light:1,cycle:9001,oil:0})
  advance(s,DAY+10000)
  assert.equal(s.rafts,0)
  assert.equal(s.provisions,shift-DAY+1)
  selectTask(s,'light')
  advance(s,DAY+16000)
  assert.equal(s.rafts,0)
  assert.equal(advance(s,DAY+16001).wood,300)
  assert.equal(s.rafts,1)
  assert.equal(s.provisions,shift-DAY)
})

test('staggered routes, refills, fishing and oil give identical results online and offline', () => {
  let s=harbour()
  provision(s,'buoys')
  advance(s,732109)
  provision(s,'buoys')
  provision(s,'provisions')
  selectTask(s,'fish')
  advance(s,742013)
  assert.deepEqual(backup(s),s)
  s=backup(s)
  const live=structuredClone(s), report={}
  const end=s.savedAt+shift
  const gains=advance(s,end,report)
  const totals={wood:0,fish:0,coins:0,light:0,idle:0,cutters:0,rafts:0}
  while (live.savedAt<end) {
    const part={}
    const got=advance(live,Math.min(end,live.savedAt+4317),part)
    for (const k in totals) totals[k]+=got[k]??part[k]
  }
  assert.deepEqual(live,s)
  for (const k in totals) assert.equal(totals[k],gains[k]??report[k])
  assert.equal(s.fish,capacity(s,'fish'))
  assert.equal(s.task,null)
  assert.equal(s.provisions,0)
  assert.equal(s.buoys,shift-742013)
  assert.deepEqual(backup(s),s)
})

test('personal catch precedes a simultaneous cargo and a delivery stops a full task', () => {
  const s=harbour()
  provision(s,'buoys')
  advance(s,DAY-8000)
  s.fish=capacity(s,'fish')-13
  selectTask(s,'fish')
  const report={}
  assert.equal(advance(s,DAY+5000,report).fish,13)
  assert.equal(s.journal.fish,DAY)
  assert.equal(s.cutters,1)
  assert.equal(s.task,null)
  assert.equal(report.filled,'fish')
  assert.equal(report.idle,5000)
  assert.equal(advance(s,DAY*2).fish,0)
  assert.equal(s.cutters,2)
})

test('old saves keep the full store and invalid or partial service ledgers are rejected', () => {
  const s=harbour()
  const {buoys, provisions, cutters, rafts, ...old}=s
  assert.deepEqual(backup(old),s)
  for (const invalid of [{...old,buoys:shift},{...s,store:4,buoys:shift},{...s,buoys:shift*3},
    {...s,provisions:-1},{...s,cutters:1,elapsed:DAY},{...s,rafts:20},{...s,buoys:3.5}]) {
    assert.equal(backup(invalid),null)
  }
})
