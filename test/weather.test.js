import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drift, sunlight } from '../src/art/weather.js'
import { weatherAt, rainIntensity } from '../src/game/weather.js'
import { DAY } from '../src/game/calendar.js'
import { newGame } from '../src/game/state.js'
import { advance } from '../src/game/rules.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'

test('fronts blend continuously across many days with short showers and multi-day dry spells',()=>{
  const wet=[], dry=[]
  let start=0, previous=weatherAt(0)
  for(let elapsed=1000;elapsed<=20*DAY;elapsed+=1000) {
    const now=weatherAt(elapsed)
    for(const key of ['clouds','fog','rain','wind']) {
      assert.ok(now[key]>=0 && now[key]<=1)
      assert.ok(Math.abs(now[key]-previous[key])<0.11,key+' jumped at '+elapsed)
    }
    if(!!now.rain!==!!previous.rain) {
      if(now.rain) {
        dry.push(elapsed-start)
        const before=weatherAt(elapsed-2000)
        assert.ok(!before.rain && before.clouds>0.8)
      } else wet.push(elapsed-start)
      start=elapsed
    }
    previous=now
  }
  assert.ok(Math.max(...dry)>2*DAY)
  assert.ok(Math.min(...wet)<60000 && Math.max(...wet)>180000)
  assert.ok(new Set(wet).size>=10 && new Set(dry).size>=10)
})

test('the first shower is preceded by a darker sky and rising wind and surf',()=>{
  const scene=createSceneFrame(), view=viewport(1440,900)
  const shot=elapsed=>scene.step(0,view,{...newGame(0),motion:false,elapsed})
  const clear=shot(0), bank=shot(55000), wet=shot(90000)
  assert.equal(bank.rain,0)
  assert.ok(bank.clouds>clear.clouds && bank.sky.direct<clear.sky.direct)
  assert.ok(bank.wind>clear.wind && bank.surf>clear.surf)
  assert.equal(wet.rain,1)
  assert.ok(shot(220000).clouds>shot(260000).clouds)
})

test('offline progress, resize, a fresh scene and archive lookups share island weather',()=>{
  const state={...newGame(0),motion:true}
  const scene=createSceneFrame(), view=viewport(1440,900)
  for(const elapsed of [90000,630000,990000,1980000,3750000,11220000,13920000]) {
    advance(state,elapsed)
    const outside=scene.step(1234,view,state)
    const reloaded=createSceneFrame().step(0,viewport(390,844),structuredClone(state))
    for(const key of ['sky','rain','fog','clouds','wind','surf','swell']) {
      assert.deepEqual(outside[key],reloaded[key])
    }
    assert.equal(rainIntensity(elapsed),outside.rain)
    const still=scene.step(100,view,{...state,motion:false})
    for(const key of ['sky','rain','fog','clouds']) assert.deepEqual(still[key],outside[key])
  }
})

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
