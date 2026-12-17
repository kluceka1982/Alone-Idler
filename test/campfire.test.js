import test from 'node:test'
import assert from 'node:assert/strict'
import { addFirewood, advance, FIREWOOD_MS, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { exportProgress, importProgress, newGame } from '../src/game/state.js'
import { dryTime, rainIntensity, weatherAt } from '../src/game/weather.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { keeperPose } from '../src/art/keeper.js'
import { createCat } from '../src/art/cat.js'
import { roomLayout } from '../src/art/study.js'

const backup = state => importProgress(exportProgress(state,false),false)

test('adding a chosen amount frees the wood store immediately and preserves ongoing work',()=>{
  const s = {...newGame(0),wood:500,task:'fish',progress:1200}
  const before = structuredClone(s)
  for (const n of [0,-1,1.5,NaN,Infinity,'2',null,501]) assert.equal(addFirewood(s,n),false)
  assert.deepEqual(s,before)
  assert.ok(addFirewood(s,50))
  assert.deepEqual(s,{...before,wood:450,campfire:50*FIREWOOD_MS})
  assert.ok(addFirewood(s,450))
  assert.equal(addFirewood(s,1),false)
  selectTask(s,'wood')
  assert.equal(advance(s,5000).wood,3)
  assert.equal(s.campfire,500*FIREWOOD_MS-5000)
})

test('the first shower stops the fire, including across saves, then the remaining fuel burns down',()=>{
  const s = newGame(0)
  addFirewood(s,2)
  advance(s,90000)
  assert.ok(rainIntensity(s.elapsed))
  assert.equal(s.campfire,2000)
  const restored = backup(s)
  advance(restored,190000)
  assert.equal(restored.campfire,2000)
  assert.ok(addFirewood(restored,1))
  advance(restored,210000)
  assert.equal(rainIntensity(restored.elapsed),0)
  assert.equal(restored.campfire,31200)
  advance(restored,241200)
  assert.equal(restored.campfire,0)
  advance(restored,3000000)
  assert.equal(restored.campfire,0)
  assert.equal(restored.wood,9)
})

test('only rain pauses the fire, with identical elapsed fuel for small steps and a capped return',()=>{
  const s = {...newGame(0),wood:1000,store:1}
  addFirewood(s,1000)
  const live = structuredClone(s)
  for(let t=0;t<OFFLINE_LIMIT;) advance(live,t=Math.min(OFFLINE_LIMIT,t+7123))
  advance(s,OFFLINE_LIMIT*2)
  assert.equal(s.campfire,live.campfire)
  assert.ok(s.campfire>1000*FIREWOOD_MS-OFFLINE_LIMIT)
  let t=15*1440000
  while (t<OFFLINE_LIMIT && !weatherAt(t).snow) t+=10000
  assert.ok(weatherAt(t).snow)
  assert.equal(dryTime(t,t+1000),1000)
})

test('old saves have no fire and impossible timers are rejected',()=>{
  const s=newGame(0)
  delete s.campfire
  assert.equal(backup(s).campfire,0)
  for(const campfire of [-1,0.5,null,'30000']) assert.equal(backup({...s,campfire}),null)
})

test('the idle keeper sits by the flames only while dry, even with motion disabled',()=>{
  for(const [w,h] of [[320,472],[390,748],[844,338],[1440,846]]) {
    const view=viewport(w,h)
    const frame=createSceneFrame()
    const s={...newGame(0),motion:false,campfire:300000}
    function pose() {
      const current=frame.step(100,view,s)
      return keeperPose(s,view.layout,current.time,undefined,current.fire)
    }
    assert.ok(pose().atFire)
    assert.ok(view.layout.camp.x>0 && view.layout.centre+pose().x+12<view.w)
    assert.ok(view.horizon+pose().y+12<view.h)
    selectTask(s,'wood')
    assert.equal(pose().task,'wood')
    selectTask(s,'wood')
    advance(s,90000)
    assert.ok(!pose().atFire)
    advance(s,210000)
    assert.ok(pose().atFire)
    advance(s,600000)
    assert.ok(!pose().atFire)
  }
})

test('the cat curls up at the keeper’s feet and runs home when the shower arrives',()=>{
  for (const [w,h] of [[320,472],[1440,846]]) {
    const view=viewport(w,h)
    const {camp}=view.layout
    const room=roomLayout(view.w,view.h)
    const stepCat=createCat(), scene=createSceneFrame()
    const s={...newGame(0),motion:true,campfire:300000}
    function step(dt,inside=false) {
      const frame=scene.step(dt,view,s)
      const keeper=keeperPose(s,view.layout,frame.time,null,frame.fire)
      return stepCat(frame,room,false,{camp,join:keeper.atFire,inside})
    }
    assert.equal(step(300).action,'walk')
    const curled=step(2600)
    assert.equal(curled.place,'camp')
    assert.equal(curled.action,'sleep')
    assert.ok(curled.x>camp.x && curled.x<camp.x+25 && curled.y>camp.y)
    advance(s,90000)
    const returning=step(600)
    assert.equal(returning.action,'walk')
    assert.equal(returning.dir,-1)
    assert.equal(step(1100).place,'hearth')
    assert.equal(step(2000,true).action,'sleep')
    advance(s,210000)
    assert.equal(step(3000).place,'camp')
    selectTask(s,'wood')
    assert.equal(step(2000).place,'hearth')
    selectTask(s,'wood')
    s.motion=false
    assert.equal(step(0).action,'sleep')
    assert.equal(step(0).place,'camp')
    advance(s,600000)
    assert.equal(step(0).place,'hearth')
  }
})
