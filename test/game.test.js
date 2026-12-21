import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { advance, buy, clock, selectTask, MAX_LEVEL, OFFLINE_LIMIT, limits, cost } from '../src/game/rules.js'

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
  assert.equal(gains.wood, limits.wood - 12)
  assert.equal(state.task, null)
  assert.equal(gains.coins, 160)
  assert.deepEqual(state, { ...live, savedAt: OFFLINE_LIMIT * 2 })
  assert.equal(state.light, 0)
  assert.equal(advance(state, state.savedAt).coins, 0)
})

test('a full basket stops fishing until space is freed and fishing is selected again', () => {
  const state = newGame(0)
  state.fish = limits.fish - 1
  state.wood = 20
  selectTask(state, 'fish')
  assert.equal(advance(state, 8100).fish, 1)
  assert.equal(state.fish, limits.fish)
  assert.equal(state.task, null)
  assert.equal(state.progress, 0)
  selectTask(state, 'fish')
  assert.equal(state.task, null)
  assert.ok(buy(state, 'pier'))
  assert.equal(advance(state, 16100).fish, 0)
  selectTask(state, 'fish')
  assert.equal(advance(state, 24100).fish, 2)
  advance(state,state.jobs.pier)
  state.fish -= 4
  selectTask(state,'fish')
  assert.equal(advance(state,state.elapsed+8000).fish,4)
})

test('a full purse caps payouts without stopping other work', () => {
  const state = newGame(0)
  state.coins = limits.coins - 1
  selectTask(state, 'wood')
  assert.equal(advance(state, 20000).coins, 1)
  assert.equal(state.coins, limits.coins)
  assert.equal(state.light, 78)
  assert.equal(state.task, 'wood')
  assert.ok(buy(state, 'axe'))
  assert.equal(advance(state, 30000).coins, 2)
})

test('every upgrade fits in storage', () => {
  const state = newGame(0)
  for (const key of Object.keys(state.levels)) {
    state.levels[key] = MAX_LEVEL - 1
    for (const [item, price] of cost(state, key)) assert.ok(price <= limits[item])
  }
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
  Object.assign(state, limits)
  assert.ok(buy(state, 'pier'))
  selectTask(state, 'fish')
  assert.equal(advance(state, 13000).fish, 2)
  advance(state,state.jobs.pier)
  assert.equal(state.levels.pier,1)
  for (let i = 0; i < MAX_LEVEL; i++) {
    state.coins = limits.coins
    state.fish = limits.fish
    assert.ok(buy(state, 'lens'))
    assert.equal(state.levels.lens,i)
    advance(state,state.jobs.lens)
  }
  assert.equal(buy(state, 'lens'), false)
  state.light=100
  state.coins=0
  assert.equal(advance(state,state.elapsed+10000).coins,12)
  assert.equal(clock({...state,elapsed:270000}).day,2)
})
