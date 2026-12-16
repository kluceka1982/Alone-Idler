import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drift, sunlight } from '../src/art/weather.js'

test('ground shadows follow the sun and shorten at noon', () => {
  const morning = sunlight(7), noon = sunlight(12), evening = sunlight(17)
  assert.ok(morning.sunX < noon.sunX && noon.sunX < evening.sunX)
  assert.ok(morning.shadowX > 0 && evening.shadowX < 0)
  assert.ok(Math.abs(noon.shadowX) < 1e-10)
  assert.ok(noon.shadowY < morning.shadowY && noon.shadowY < evening.shadowY)
  assert.ok(noon.shadowAlpha > 0)
  assert.equal(sunlight(23).shadowAlpha,0)
})

test('mist is thickest at dawn and returns at dusk', () => {
  assert.ok(sunlight(6).mist > sunlight(19.5).mist)
  assert.ok(sunlight(19.5).mist > sunlight(12).mist)
  assert.ok(sunlight(19.5).mist > sunlight(23).mist)
})

test('twilight never shows both discs and keeps every opacity within range', () => {
  for (let minute=0; minute<1440; minute++) {
    const sky = sunlight(minute/60)
    assert.equal(sky.sunAlpha*sky.moonAlpha,0)
    for (const alpha of [sky.daylight,sky.sunAlpha,sky.moonAlpha,sky.shadowAlpha,sky.mist]) {
      assert.ok(alpha >= 0 && alpha <= 1)
    }
  }
})

test('drifting layers wrap on the pixel grid without skipping a column', () => {
  for (const width of [312,561]) {
    for (const speed of [0.75,1.65,2.8,1.1,3.8]) {
      assert.equal(drift(0,speed,width,-3),width-3)
      assert.equal(drift((width-1)/speed,speed,width),width-1)
      assert.equal(drift(width/speed,speed,width),0)
      assert.equal(drift((width+1)/speed,speed,width),1)
    }
  }
})
