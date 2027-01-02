import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { buildQuote, projects, upgrades, MAX_LEVEL, MAX_STORE } from '../src/game/construction.js'
import { upgradeSections, upgradeGroup } from '../src/upgradeSections.js'

test('Every upgrade and building appears in exactly one section', () => {
  const keys=Object.values(upgradeSections).flatMap(section=>Object.keys(section.items))
  assert.deepEqual(keys.sort(),[...Object.keys(upgrades),'store','garden','greenhouse',...Object.keys(projects)].sort())
  assert.deepEqual(Object.keys(upgradeSections.gear.items),['axe','pier','lens','store'])
  for (const key of ['garden','greenhouse','shelter','vane','chartroom']) assert.ok(upgradeSections.island.items[key])
  for (const key of ['landing','rack','nets','rowboat','breakwater']) assert.ok(upgradeSections.shore.items[key])
})

test('Projects move between groups as supplies, prerequisites and construction change', () => {
  const state=newGame(0)
  const group=key=>upgradeGroup(buildQuote(state,key))
  assert.equal(group('garden'),'locked')
  assert.equal(group('store'),'locked')
  state.queued='store'
  assert.equal(group('store'),'active')
  state.queued=null
  Object.assign(state,{wood:3000,fish:2000,coins:4000})
  assert.equal(group('store'),'ready')
  state.jobs.store=600000
  assert.equal(group('store'),'active')
  assert.equal(group('pier'),'locked')
  delete state.jobs.store
  state.store=2
  assert.equal(group('garden'),'ready')
  state.plot=1
  state.levels.pier=MAX_LEVEL
  state.store=MAX_STORE
  state.built.shelter=0
  for (const key of ['garden','pier','store','shelter']) assert.equal(group(key),'finished')
})
