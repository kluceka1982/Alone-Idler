import { test } from 'node:test'
import assert from 'node:assert/strict'
import { beaconExposure, beamAxis, createCamera, projectBeacon, reflectedLight, waveScale } from '../src/art/perspective.js'
import { MAX_LEVEL } from '../src/game/rules.js'

test('camera eases towards the pointer and returns to center on leave', () => {
  const camera = createCamera()
  camera.point(0,0)
  const first = camera.step(40,600,true)
  assert.deepEqual(first,{ x: 0, y: 0 })
  assert.equal(camera.step(230,600,true).x,1)
  assert.deepEqual(camera.step(1500,600,true),{ x: 2, y: 1 })
  camera.center()
  assert.deepEqual(camera.step(1500,600,true),{ x: 0, y: 0 })
})

test('camera limits movement on narrow screens and clears movement when animations stop', () => {
  const camera = createCamera()
  camera.point(-1,2)
  assert.deepEqual(camera.step(1500,312,true),{ x: 1, y: -1 })
  assert.deepEqual(camera.step(40,312,false),{ x: 0, y: 0 })
  assert.deepEqual(camera.step(800,312,true),{ x: 0, y: 0 })
})

test('the beam shortens towards the viewer and recedes behind the tower', () => {
  for (const width of [312, 600, 1280]) {
    const side = projectBeacon(0,width,80,0)
    const front = projectBeacon(7,width,80,0)
    const back = projectBeacon(21,width,80,0)
    assert.ok(back.length > 0 && back.length < front.length && front.length < side.length)
    assert.ok(front.diameter > side.diameter && side.diameter > back.diameter)
    assert.ok(front.startY > 0 && back.startY < 0)
    assert.ok(Math.abs(front.startX) < 1e-10)
  }
})

test('each lens widens the beam and its reflection without exceeding full power', () => {
  let previous = projectBeacon(0,600,100,0)
  for (let level=1; level<=MAX_LEVEL; level++) {
    const beam = projectBeacon(0,600,100,level)
    assert.ok(beam.diameter > previous.diameter)
    assert.ok(beam.power <= 1)
    assert.ok(reflectedLight(beam,139,38) > reflectedLight(previous,139,38))
    previous = beam
  }
})

test('only the illuminated side of the sea catches the beam', () => {
  const right = projectBeacon(0,600,80,0)
  const left = projectBeacon(14,600,80,0)
  const dark = projectBeacon(0,600,0,MAX_LEVEL)
  assert.ok(reflectedLight(right,139,38) > 0)
  assert.equal(reflectedLight(left,139,38),0)
  assert.ok(reflectedLight(left,-139,38) > 0)
  assert.equal(reflectedLight(right,139,10),0)
  assert.equal(dark.power,0)
  assert.equal(reflectedLight(dark,139,38),0)
})

test('wave crests grow from the horizon towards the foreground', () => {
  assert.equal(waveScale(0),0)
  assert.ok(waveScale(10) < waveScale(42))
  assert.ok(waveScale(42) < waveScale(65))
})

test('low mist follows the centre of the moving reflection for a full turn',()=>{
  for(let t=0;t<28;t+=0.25) {
    const beam=projectBeacon(t,485,86,2)
    for(let distance=34;distance<=306;distance+=34) {
      const {row,offset}=beamAxis(beam,distance)
      if(row>0) assert.ok(Math.abs(reflectedLight(beam,offset,row)-beam.power)<1e-10)
    }
  }
})

test('the cone and the water share a bounded exposure in sun, mist and rain',()=>{
  for(const daylight of [0,0.5,1]) {
    const clear=beaconExposure({daylight,mist:0},0)
    const fog=beaconExposure({daylight,mist:1},0)
    const rain=beaconExposure({daylight,mist:1},1)
    assert.ok(clear>0 && clear<fog && fog<=rain && rain<=1)
  }
})
