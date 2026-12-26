import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { DAY } from '../src/game/calendar.js'
import { advance, selectTask } from '../src/game/rules.js'
import { advanceHorizon, observeWindow, pinWindow } from '../src/game/lantern.js'
import { createLeisure } from '../src/game/leisure.js'
import { easternPassage, easternSighting } from '../src/art/panorama.js'
import { drawSight } from '../src/art/horizon.js'
import { channelDistance, pennant, reef, vesselVisibility } from '../src/art/navigation.js'
import { boatTrip } from '../src/art/bay.js'
import { atBay } from '../checks/bayFixture.mjs'

function watch(elapsed) {
  const s=newGame(0)
  s.elapsed=elapsed
  s.journal={light:0,keel:0}
  s.levels.lens=3
  return s
}

test('a watch with no scheduled passage shows the right ship without granting an early note',()=>{
  const at=27643000,s=watch(at-12000)
  assert.ok(observeWindow(s,'east'))
  for(let t=s.elapsed+1000;t<=at;t+=1000) {
    assert.equal(easternPassage(t),null)
    assert.equal(easternSighting(s,t).key,'whiteSail')
    assert.equal(s.horizon.pending.east,undefined)
  }
  s.elapsed=at
  advanceHorizon(s,at-12000)
  assert.equal(easternSighting(s,at).key,'whiteSail')
  assert.equal(easternSighting(s,at+18000),undefined)
  const winter=54267000
  assert.ok(easternPassage(winter)>0)
  assert.equal(easternSighting(s,winter),undefined)
  assert.deepEqual(s.horizon.pending.east,{key:'whiteSail',at})
})

test('the first crossing at 13:00 starts at the time boundary and pins keep the original timestamp',()=>{
  const at=35610000
  for(const start of [observeWindow,pinWindow]) {
    const s=watch(at-12000)
    start(s,'east')
    assert.equal(easternSighting(s,at-1),undefined)
    s.elapsed=at
    advanceHorizon(s,at-12000)
    assert.equal(easternSighting(s,at).key,'threeMasts')
    assert.equal(s.horizon.pending.east.at,at)
  }
})

test('the three masts have no hull and the smoke and pennants follow the projected wind',()=>{
  for(const crosswind of [-1,1]) {
    const frame={crosswind,time:5,wind:.5}
    const noop=()=>{}
    const strokes=[]
    let fills=0
    const c={save:noop,restore:noop,translate:noop,scale:noop,beginPath:noop,
      moveTo:x=>strokes.push(x),lineTo:noop,stroke:noop,fill:()=>fills++}
    drawSight(c,'threeMasts',0,0,1,5,frame)
    assert.equal(fills,0)
    assert.ok(strokes.length>=3)
    drawSight(c,'smokeTrail',0,0,1,5,frame)
    assert.equal(Math.sign(strokes.at(-1)),crosswind)
    assert.equal(Math.sign(pennant(frame,8)[0]),crosswind)
  }
})

test('both services approach the quay on the same clock and fade with distance',()=>{
  for(const time of [DAY,5*DAY,20*DAY]) {
    assert.equal(channelDistance(time),0)
    assert.equal(channelDistance(time-DAY/2),1)
    assert.ok(channelDistance(time-DAY*.9)>channelDistance(time-DAY*.99))
  }
  assert.equal(vesselVisibility(0,1),1)
  assert.ok(vesselVisibility(1,0)>vesselVisibility(1,1))
  assert.equal(reef({}),0)
  for(const w of [{storm:1},{snow:1},{thunderstorm:1}]) assert.ok(reef(w)>.5)
})

test('the fishing boat rows back before the fixed check without changing the catch or the clock',()=>{
  const s={...newGame(0),elapsed:430000,autoSleep:false,motion:true}
  s.built.rowboat=0
  assert.ok(selectTask(s,'fish',true))
  const control=structuredClone(s)
  let distance=1
  for(const t of [22700,24000,27000,29999]) {
    advance(s,t)
    const trip=boatTrip(s,null,true)
    assert.equal(trip.returning,t>22700)
    assert.ok(t===22700 || trip.distance<distance)
    distance=trip.distance
    assert.equal(s.boatFishing,true)
  }
  assert.ok(distance<.001)
  const report={}
  advance(s,30000,report)
  advance(control,30000)
  assert.equal(report.moored,true)
  assert.equal(s.boatFishing,false)
  assert.equal(s.task,'fish')
  assert.deepEqual(s,control)
})

test('a saved return keeps its launch, find and remaining time even after reloading',()=>{
  for(const mode of [{sharedTime:true},{paused:true},{}]) {
    const s={...atBay(),...mode,motion:true,elapsed:540801600,autoLeisure:false}
    const life=createLeisure(s)
    assert.ok(life.start('salvage'))
    s.elapsed+=12000
    life.step(false)
    assert.equal(life.current.found,'flotsam')
    const at=540821700
    s.elapsed=at
    life.step(false)
    s.elapsed+=9000
    const copy=JSON.parse(JSON.stringify({...s,frozenScene:life.snapshot()}))
    const away=mode.sharedTime || mode.paused?0:3000
    copy.elapsed+=away
    const restored=createLeisure(copy)
    restored.restore({})
    assert.equal(restored.current.launched,540801600)
    assert.equal(restored.current.found,'flotsam')
    assert.equal(boatTrip(copy,restored.scene,true).distance,
      boatTrip({...s,elapsed:s.elapsed+away},life.scene,true).distance)
    copy.elapsed=at+19999
    restored.step(false)
    assert.equal(restored.current.key,'salvage')
    copy.elapsed++
    restored.step(false)
    assert.equal(restored.scene.key,'shelter')
    assert.deepEqual(copy.journal,s.journal)
  }
})
