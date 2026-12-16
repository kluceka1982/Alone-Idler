import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRain, rainIntensity } from '../src/art/particles.js'

test('showers fade in and out with dry intervals across a game day', () => {
  for (let start=0; start<1440000; start+=240000) {
    let previous = 0, wet = 0
    for (let second=0; second<240; second++) {
      const amount = rainIntensity(start+second*1000)
      assert.ok(amount >= 0 && amount <= 1)
      assert.ok(Math.abs(amount-previous) <= 0.15)
      if (amount > 0) wet++
      previous = amount
    }
    assert.equal(previous,0)
    assert.ok(wet >= 39 && wet <= 68)
  }
})

test('near rain falls faster and lands below the island', () => {
  const world = { w: 312, h: 654, y: 335 }
  const rain = createRain(world)
  assert.deepEqual(rain,createRain(world))
  assert.equal(rain.length,3)
  for (let i=1; i<rain.length; i++) {
    const previous = rain[i-1]
    const speed = Math.max(...previous.map(drop => drop.speed))
    const end = Math.max(...previous.map(drop => drop.end))
    assert.ok(rain[i].every(drop => drop.speed > speed && drop.end > end))
  }
  assert.ok(rain[2].every(drop => drop.end > world.y+46))
})
