import test from 'node:test'
import assert from 'node:assert/strict'
import { load, save, newGame, replacement, exportProgress, importProgress } from '../src/game/state.js'
import { selectTask, advance } from '../src/game/rules.js'

test('reset and import retain preferences and start timing at confirmation', () => {
  const preferences = {sound:true, motion:false, volumes:{music:0.25}}
  const state = {...newGame(0), ...preferences, elapsed:3000, journal:{map:10,inside:true}, wood:68}
  const backup = exportProgress(state,false)
  assert.deepEqual(replacement(state,5000,false), {...newGame(5000), ...preferences})
  const imported = importProgress(backup,false)
  const current = {...state,sound:false}
  assert.deepEqual(replacement(current,9000,false,imported), {...current,savedAt:9000})
  assert.equal(importProgress(backup,true),null)
  assert.equal(replacement(state,5000,true).journal.tide,150000)
})

test('broken timers, tasks and diary entries cannot replace progress', () => {
  for (const invalid of [{cycle:10000}, {task:['fish']}, {journal:{map:200}}]) {
    assert.equal(importProgress(exportProgress({...newGame(0), ...invalid},false),false),null)
  }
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
  assert.deepEqual(migrated,{...newGame(10000),...legacy})
  const imported = importProgress(exportProgress(legacy,false),false)
  assert.deepEqual(replacement(migrated,10000,false,imported),migrated)
  assert.equal(advance(migrated,10001).fish,4)
  assert.ok(save(migrated))
  assert.deepEqual(load(10001),migrated)
})
