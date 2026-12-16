import { test } from 'node:test'
import assert from 'node:assert/strict'
import { coastalWeather } from '../src/art/weather.js'
import { keeperPose } from '../src/art/keeper.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { advance, buy, selectTask } from '../src/game/rules.js'
import { newGame } from '../src/game/state.js'

const view=viewport(1440,846)

test('the woodcutter works above the path with space for the stump and chips',()=>{
  const state={...newGame(0),motion:true,task:'wood'}
  for(const [w,h] of [[320,472],[390,748],[900,600],[1440,846],[2560,1080]]) {
    const {layout,w:width}=viewport(w,h)
    const pose=keeperPose(state,layout,0)
    assert.ok(pose.x-6>31 && pose.y<=-20)
    assert.ok(layout.centre+pose.x+25<width)
    assert.ok(pose.x<=110)
  }
})

test('two axe impacts coincide with splitting the wood and stop in reduced motion',()=>{
  const state={...newGame(0),motion:true,task:'wood'}
  const hits=[]
  let last=false
  for(let progress=0;progress<5000;progress+=100) {
    const pose=keeperPose({...state,progress},view.layout,0)
    if(pose.impact && !last) hits.push(progress)
    last=pose.impact
  }
  assert.deepEqual(hits,[1200,3700])
  const still={...state,motion:false,progress:1200}
  assert.equal(keeperPose(still,view.layout,0).impact,false)
  assert.deepEqual(keeperPose(still,view.layout,0),keeperPose({...still,progress:4000},view.layout,0))
})

test('gusts build up smoothly and strengthen the surf, especially in rain',()=>{
  let min=1, max=0, previous=coastalWeather(0,0)
  for(let i=1;i<=720;i++) {
    const dry=coastalWeather(i/24,0), wet=coastalWeather(i/24,1)
    min=Math.min(min,dry.wind)
    max=Math.max(max,dry.wind)
    assert.ok(Math.abs(dry.wind-previous.wind)<0.04)
    assert.ok(wet.wind>dry.wind && wet.wind<=1)
    assert.ok(wet.surf>=dry.surf && wet.surf<=1)
    previous=dry
  }
  assert.ok(min<0.15 && max>0.6)
})

test('the keeper casts, waits and reels without changing game state or paying out',()=>{
  const state={...newGame(0), motion:true}
  selectTask(state,'fish')
  const pose=()=>keeperPose(state,view.layout,0)
  assert.equal(pose().reach,0)
  advance(state,3400)
  assert.equal(pose().reach,1)
  advance(state,7400)
  const before=structuredClone(state)
  for(let i=0;i<100;i++) assert.ok(pose().reel>0)
  assert.deepEqual(state,before)
  assert.equal(advance(state,8000).fish,2)
  assert.equal(pose().reach,0)
  selectTask(state,'wood')
  assert.equal(pose().task,'wood')
  selectTask(state,'light')
  assert.ok(pose().y<0)
  selectTask(state,'light')
  assert.equal(pose().task,null)
})

test('maintenance relights the beacon and buying a lens brightens and widens it',()=>{
  const state={...newGame(0), light:0, fish:10, coins:35}
  const frame=createSceneFrame()
  const beam=()=>frame.step(0,view,state).light
  assert.equal(beam().power,0)
  selectTask(state,'light')
  advance(state,5999)
  assert.equal(beam().power,0)
  advance(state,6000)
  const repaired=beam()
  assert.ok(repaired.power>0)
  assert.ok(buy(state,'lens'))
  assert.ok(beam().power>repaired.power)
  assert.ok(beam().diameter>repaired.diameter)
  assert.equal(state.light,20)
})

test('reduced motion keeps the fishing pose and gust steady while the task advances',()=>{
  const state={...newGame(0),motion:false}
  selectTask(state,'fish')
  const frame=createSceneFrame()
  const a=frame.step(500,view,state)
  const pose=keeperPose(state,view.layout,a.time)
  advance(state,7400)
  const b=frame.step(7400,view,state)
  assert.deepEqual(keeperPose(state,view.layout,b.time),pose)
  assert.equal(a.wind,b.wind)
  assert.equal(a.surf,b.surf)
})
