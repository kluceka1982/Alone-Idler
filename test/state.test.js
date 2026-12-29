import test from 'node:test'
import assert from 'node:assert/strict'
import { load, save, newGame, replacement, exportProgress, importProgress } from '../src/game/state.js'
import { selectTask, advance, OFFLINE_LIMIT } from '../src/game/rules.js'
import { prepareTime } from '../src/game/time.js'
import { readingState } from '../src/game/reading.js'
import { indoorLights, toggleSleep } from '../src/game/rest.js'

test('older watches go dark at bedtime and remember both rooms separately after import',()=>{
  const old=newGame(0)
  delete old.roomLights
  delete old.sleepLights
  const state=importProgress(exportProgress(old,false),false)
  assert.deepEqual(indoorLights(state),{study:true,bedroom:true})
  indoorLights(state).study=false
  advance(state,90000)
  assert.equal(state.sleepSince,90000)
  assert.deepEqual(indoorLights(state),{study:false,bedroom:false})
  indoorLights(state).study=true
  const loaded=importProgress(exportProgress(state,false),false)
  assert.deepEqual(indoorLights(loaded),{study:true,bedroom:false})
  toggleSleep(loaded)
  assert.deepEqual(indoorLights(loaded),{study:false,bedroom:true})
  assert.equal(loaded.light,state.light)
  assert.deepEqual(newGame(0).roomLights,{study:true,bedroom:true})
})

test('reset and import retain preferences, but only reset starts a new clock', () => {
  const preferences = {sound:true, motion:false, parallax:false, lightning:false, nightMode:true, volumes:{music:0.25}}
  const state = {...newGame(0), ...preferences, elapsed:3000, journal:{map:10,inside:true}, wood:68}
  const backup = exportProgress(state,false)
  assert.ok(!('parallax' in JSON.parse(backup).progress))
  assert.ok(!('lightning' in JSON.parse(backup).progress))
  assert.ok(!('nightMode' in JSON.parse(backup).progress))
  assert.deepEqual(replacement(state,5000,false), {...newGame(5000), ...preferences})
  const imported = importProgress(backup,false)
  const current = {...state,sound:false,savedAt:8000}
  assert.deepEqual(replacement(current,9000,false,imported), {...state,sound:false})
  assert.equal(importProgress(backup,true),null)
  assert.equal(replacement(state,5000,true).journal.tide,150000)
})

test('import credits time since export once, including partial rounds and the offline cap', t => {
  storage(t)
  const state = newGame(1000)
  selectTask(state,'fish')
  advance(state,8900)
  const backup = exportProgress(state,false)
  for (const gap of [60000, 12 * 3600000]) {
    const now = state.savedAt + gap
    const imported = importProgress(backup,false)
    assert.ok(save(replacement({...newGame(now),sharedTime:true},now,false,imported)))
    const restored = load(now)
    prepareTime(restored,now,true)
    const report = {}
    advance(restored,now,report)
    assert.equal(report.duration,Math.min(gap,OFFLINE_LIMIT))
    assert.equal(report.capped,gap > OFFLINE_LIMIT)
    assert.equal(restored.elapsed,state.elapsed + report.duration)
    if (gap === 60000) {
      assert.equal(restored.fish,state.fish + 16)
      assert.equal(restored.progress,3900)
    }
    assert.ok(save(restored))
    const reloaded = load(now)
    advance(reloaded,now)
    assert.deepEqual(reloaded,restored)
  }
})

test('import excludes shared time, manual pauses and timestamps ahead of the device clock', () => {
  const now = 60000
  for (const options of [{sharedTime:true}, {paused:true}, {savedAt:now + 1000}]) {
    const state = {...newGame(0),...options}
    const imported = importProgress(exportProgress(state,false),false)
    const restored = replacement(newGame(now),now,false,imported)
    prepareTime(restored,now,true)
    assert.equal(restored.savedAt,now)
    assert.equal(restored.paused,state.paused)
    if (!restored.paused) advance(restored,now + 100)
    assert.equal(restored.elapsed,state.paused ? 0 : 100)
  }
})

test('broken timers, tasks and diary entries cannot replace progress', () => {
  for (const invalid of [{cycle:10000}, {task:['fish']}, {journal:{map:200}}]) {
    assert.equal(importProgress(exportProgress({...newGame(0), ...invalid},false),false),null)
  }
})

test('reading positions and shared read marks travel with the watch, but not a reset', t => {
  storage(t)
  const reading=readingState({
    page:'archive', read:['map'], bookmarks:['hint-map','map','map',null], season:2, slot:5,
    filters:{category:'Karten',query:'Seekarte',unreadOnly:true,bookmarkedOnly:true},
    positions:{archive:{top:350,open:['record-map'],anchor:'map',offset:-42}},
  })
  const state={...newGame(0),journal:{map:0,inside:true},reading}
  assert.deepEqual(reading.bookmarks,['hint-map','map'])
  assert.ok(save(state))
  assert.deepEqual(load(10).reading,reading)
  assert.deepEqual(importProgress(exportProgress(state,false),false).reading,reading)
  assert.equal(replacement(state,10,false).reading,undefined)
  assert.equal(replacement(state,10,true).reading,undefined)
})

test('invalid reading preferences leave the watch playable', t => {
  const reading={page:'unknown',read:1,season:-1,slot:9,positions:{archive:{top:'300'}},
    filters:{condition:[],query:42,unreadOnly:'false',bookmarkedOnly:1}}
  const state={...newGame(0),reading}
  storage(t,JSON.stringify(state))
  assert.deepEqual(load(0),{...state,reading:readingState()})
  assert.deepEqual(importProgress(exportProgress(state,false),false).reading,readingState())
})

// Use an isolated in-memory save slot so tests never touch browser data.
function storage(t, existing) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = {
    getItem: () => existing,
    setItem: (_, value) => { existing = value },
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: data })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  return data
}

test('reloading preserves the current round and counts elapsed time once', t => {
  storage(t)
  const state = newGame(1000)
  selectTask(state, 'fish')
  advance(state, 8000)
  assert.ok(save(state))
  const restored = load(9000)
  assert.deepEqual(restored, state)
  assert.equal(advance(restored, 9000).fish, 2)
  save(restored)
  assert.equal(advance(load(9000), 9000).fish, 0)
})

test('older saves keep surplus stock and stop work immediately', t => {
  storage(t, JSON.stringify({ ...newGame(0), wood: 2000, coins: 3000, task: 'wood', progress: 4500 }))
  const state = load(0)
  assert.equal(state.task, null)
  assert.equal(state.progress, 0)
  assert.equal(advance(state, 10000).coins, 0)
  assert.equal(state.wood, 2000)
  assert.equal(state.coins, 3000)
})

test('invalid saved timers start a fresh game', t => {
  storage(t,JSON.stringify({ ...newGame(0), cycle: 15000 }))
  assert.deepEqual(load(700),newGame(700))
})

test('unavailable browser storage leaves the game playable', t => {
  const slot = storage(t)
  slot.getItem = slot.setItem = () => { throw new Error('Storage disabled') }
  const state = load(0)
  assert.equal(save(state),false)
  assert.equal(advance(state,10000).coins,2)
})

test('unversioned local and exported saves migrate before validation without losing timers or preferences', t => {
  const legacy = {
    savedAt:10000, elapsed:90000, cycle:2700, task:'fish', progress:7999,
    levels:{axe:2, pier:1, lens:4}, wood:35, fish:40, coins:65, light:51,
    motion:false, sound:true, volumes:{music:0.25}, journal:{map:0,inside:true},
  }
  storage(t,JSON.stringify(legacy))
  const migrated = load(10000)
  assert.deepEqual(migrated,{...newGame(10000),gameVersion:'0.0.0',...legacy})
  const imported = importProgress(exportProgress(legacy,false),false)
  assert.deepEqual(replacement(migrated,10000,false,imported),migrated)
  assert.equal(advance(migrated,10001).fish,4)
  assert.ok(save(migrated))
  assert.deepEqual(load(10001),migrated)
})
