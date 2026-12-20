import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, migrate, exportProgress, importProgress, replacement } from '../src/game/state.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { prepareTime, continueWatch } from '../src/game/time.js'
import { createLeisure } from '../src/game/leisure.js'

test('old saves keep the eight-hour allowance and ignore malformed pause flags', () => {
  const {sharedTime, waitOnReturn, paused, ...old} = newGame(100)
  const state = migrate(old)
  assert.deepEqual(state, newGame(100))
  assert.deepEqual(migrate({...old, sharedTime:'false', paused:1, waitOnReturn:{}}),state)
  prepareTime(state, 100 + 2 * OFFLINE_LIMIT, true)
  advance(state, 100 + 2 * OFFLINE_LIMIT)
  assert.equal(state.elapsed, OFFLINE_LIMIT)
})

test('time mode and return preference travel with the save and survive reset', () => {
  const preferences = {motion:true,volumes:{music:.5}}
  const state = {...newGame(0), ...preferences, sharedTime:true, waitOnReturn:true}
  const imported = importProgress(exportProgress(state,false),false)
  assert.deepEqual(replacement({...newGame(10),...preferences},20,false,imported),{...state,savedAt:20})
  assert.deepEqual(replacement({...state, paused:true},20,false),{...state,savedAt:20})
})

test('a short tab switch and a long standby preserve a partial round and all island timers', () => {
  const state = {...newGame(0), sharedTime:true}
  selectTask(state,'fish')
  advance(state,7900)
  const expected = structuredClone(state)
  for (const [now,returning] of [[8100,true],[86400000,false]]) {
    prepareTime(state,now,returning)
    const report = {}
    advance(state,now,report)
    assert.equal(report.duration,0)
    assert.deepEqual(state,{...expected,savedAt:now})
  }
  prepareTime(state,86400100)
  assert.equal(advance(state,86400100).fish,2)
  assert.equal(state.elapsed,8000)
})

test('manual pause takes precedence in both modes until an explicit continuation', () => {
  for (const sharedTime of [true,false]) {
    const state = {...newGame(0),sharedTime,paused:true}
    prepareTime(state,3600000,true)
    assert.equal(state.paused,true)
    continueWatch(state,7200000)
    prepareTime(state,7200100)
    advance(state,7200100)
    assert.equal(state.elapsed,100)
    assert.equal(state.paused,false)
  }
})

test('only shared time waits on return or standby, never on a regular tick', () => {
  for (const sharedTime of [true,false]) {
    for (const [now, returning] of [[600,true],[60000,false]]) {
      const state = {...newGame(0),sharedTime,waitOnReturn:true}
      prepareTime(state,100)
      assert.equal(state.paused,false)
      prepareTime(state,now,returning)
      assert.equal(state.paused,sharedTime)
    }
  }
})

test('reloading a frozen island restores automatic leisure and the current cat visit', () => {
  const state = {...newGame(0),sharedTime:true,autoSleep:false}
  const leisure = createLeisure(state,()=>0)
  assert.ok(leisure.start('write',false))
  advance(state,30000)
  leisure.step(false)
  const saved = JSON.parse(JSON.stringify({...state,frozenScene:leisure.snapshot()}))
  prepareTime(saved,86400000,true)
  const restored = createLeisure(saved,()=>.9)
  restored.restore({})
  assert.deepEqual(restored.current,leisure.current)
  assert.deepEqual(restored.cat.visit,leisure.cat.visit)
})
