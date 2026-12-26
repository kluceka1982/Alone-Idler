import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { newGame } from '../src/game/state.js'

const desktop = viewport(1440,846)
const phone = viewport(390,748)

test('one sweep reaches all four bearings and returns after 28 seconds', () => {
  const frame = createSceneFrame()
  const state = { ...newGame(0), motion: true }
  for (const [seconds,dx,dz] of [[0,1,0],[7,0,1],[14,-1,0],[21,0,-1],[28,1,0]]) {
    const { light,time } = frame.step(seconds ? 7000 : 0,desktop,state)
    assert.equal(time,seconds)
    assert.ok(Math.abs(light.dx-dx) < 1e-10 && Math.abs(light.dz-dz) < 1e-10)
  }
})

test('the lamp stays on the glass through parallax and resize', () => {
  const frame = createSceneFrame()
  const state = { ...newGame(0), motion: true, elapsed: 90000 }
  frame.camera.point(0,0)
  for (const view of [desktop,phone,desktop]) {
    const shot = frame.step(1500,view,state)
    assert.ok(shot.shift.x > 0)
    assert.equal(shot.lampX-shot.landX,view.layout.originX)
    assert.equal(shot.lampY-shot.landY,52)
    assert.equal(shot.rain,1)
  }
})

test('switching off mouse movement recentres the camera without stopping the light', () => {
  const frame = createSceneFrame()
  const state = { ...newGame(0), motion: true }
  frame.camera.point(0,0)
  const before = frame.step(1500,desktop,state)
  assert.ok(before.shift.x && before.shift.y)
  state.parallax = false
  assert.deepEqual(frame.step(0,desktop,state).shift,{x:0,y:0})
  frame.camera.point(1,1)
  const steady = frame.step(1500,desktop,state)
  assert.deepEqual(steady.shift,{x:0,y:0})
  assert.notEqual(steady.light.dx,before.light.dx)
  state.parallax = true
  assert.deepEqual(frame.step(1500,desktop,state).shift,{x:0,y:0})
  frame.camera.point(1,1)
  assert.ok(frame.step(1500,desktop,state).shift.x < 0)
})

test('reduced motion freezes the sweep while game time still drives weather and light', () => {
  const frame = createSceneFrame()
  const state = { ...newGame(0), motion: true }
  const first = frame.step(7000,desktop,state)
  Object.assign(state,{ motion: false, elapsed: 90000, light: 0 })
  const paused = frame.step(3000,desktop,state)
  assert.equal(first.rain,0)
  assert.equal(paused.rain,1)
  assert.equal(paused.time,first.time)
  assert.equal(paused.light.power,0)
  state.motion = true
  assert.equal(frame.step(500,desktop,state).time,7.5)
})

