import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { advance, buy, clock, selectTask, MAX_LEVEL, OFFLINE_LIMIT } from '../src/game/rules.js'

test('repeating tasks, switching and pausing', () => {
  const state = newGame(0)
  selectTask(state, 'wood')
  assert.equal(advance(state, 12500).wood, 6)
  assert.equal(state.progress, 2500)
  selectTask(state, 'fish')
  assert.equal(state.progress, 0)
  assert.equal(advance(state, 20500).fish, 2)
  selectTask(state, 'fish')
  assert.equal(state.task, null)
})

test('offline progression is capped and matches continuous play', () => {
  const state = newGame(0)
  selectTask(state, 'wood')
  const live = structuredClone(state)
  const gains = advance(state, OFFLINE_LIMIT * 2)
  for (let t = 250; t <= OFFLINE_LIMIT; t += 250) advance(live, t)
  assert.equal(gains.wood, 1080)
  assert.equal(gains.coins, 160)
  assert.deepEqual(state, { ...live, savedAt: OFFLINE_LIMIT * 2 })
  assert.equal(state.light, 0)
  assert.equal(advance(state, state.savedAt).coins, 0)
})

test('maintenance relights the beacon and stops at full power', () => {
  const state = newGame(0)
  state.light = 0
  selectTask(state, 'light')
  advance(state, 36000)
  assert.equal(state.light, 100)
  assert.equal(state.coins, 30)
  assert.equal(state.task, null)
})

test('purchases deduct exact amounts, affect earnings and respect limits', () => {
  const state = newGame(0)
  assert.equal(buy(state, 'pier'), false)
  assert.ok(buy(state, 'axe'))
  assert.equal(state.wood, 0)
  assert.equal(state.coins, 4)
  selectTask(state, 'wood')
  assert.equal(advance(state, 5000).wood, 5)
  state.coins = state.wood = state.fish = 10000
  assert.ok(buy(state, 'pier'))
  selectTask(state, 'fish')
  assert.equal(advance(state, 13000).fish, 4)
  for (let i = 0; i < MAX_LEVEL; i++) assert.ok(buy(state, 'lens'))
  assert.equal(buy(state, 'lens'), false)
  assert.equal(advance(state, 23000).coins, 12)
  advance(state, 270000)
  assert.equal(clock(state).day, 2)
})
