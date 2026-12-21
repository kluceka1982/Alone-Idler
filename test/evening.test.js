import { test } from 'node:test'
import assert from 'node:assert/strict'
import { coastalWeather } from '../src/art/weather.js'
import { keeperPose } from '../src/art/keeper.js'
import { feedingAt, feedingDuration } from '../src/art/gulls.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { advance, buy, selectTask, takeFish } from '../src/game/rules.js'
import { newGame } from '../src/game/state.js'

const view=viewport(1440,846)

test('the throw follows the end of the pier, finishes and respects reduced motion',()=>{
  const state={...newGame(0),motion:true,task:'wood'}
  for(const pier of [0,5]) {
    const {layout}=viewport(320,472,pier)
    const pose=(t=Infinity)=>keeperPose(state,layout,0,feedingAt(t,1))
    assert.equal(pose(0).task,'feed')
    assert.equal(pose(0).x,layout.end+18)
    assert.ok(pose(0.6).handX<pose(0.3).handX)
    assert.deepEqual(pose(feedingDuration),pose())
    assert.equal(keeperPose({...state,motion:false},layout,0,feedingAt(1,50)).task,'wood')
  }
})

test('larger portions show several throws but only spend the fish once',()=>{
  for(const [amount,throws] of [[1,1],[2,2],[5,3],[10,4],[50,5],[60750,5]]) {
    const state={...newGame(0),motion:true,fish:amount}
    assert.ok(takeFish(state,amount))
    const after=structuredClone(state)
    const swings=new Set()
    for(let i=0;i<24*10;i++) {
      const pose=keeperPose(state,view.layout,0,feedingAt(i/24,amount),true)
      if(pose.task==='feed' && pose.handX===-18) swings.add(pose.feeding.index)
    }
    assert.equal(swings.size,throws)
    assert.ok(keeperPose(state,view.layout,0,feedingAt(10,amount),true).atFire)
    assert.deepEqual(state,after)
  }
})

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

test('gusts build up smoothly and strengthen the surf, especially in land rain',()=>{
  let min=1, max=0, previous=coastalWeather(90000,true)
  for(let i=1;i<=720;i++) {
    const wet=coastalWeather(90000+i*1000/24,true)
    min=Math.min(min,wet.wind)
    max=Math.max(max,wet.wind)
    assert.ok(Math.abs(wet.wind-previous.wind)<0.04)
    assert.ok(wet.surf>=0 && wet.surf<=1)
    assert.ok(wet.surf>wet.swell*0.5)
    previous=wet
  }
  assert.ok(min<0.45 && max>0.85)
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
  selectTask(state,'light')
  state.oil=1
  assert.ok(buy(state,'lens'))
  assert.equal(beam().power,repaired.power)
  advance(state,state.jobs.lens)
  assert.equal(state.light,90)
  state.light=20 // compare at the same brightness
  assert.ok(beam().power>repaired.power)
  assert.ok(beam().diameter>repaired.diameter)
})

test('reduced motion keeps the fishing pose and gust steady while the task advances',()=>{
  const state={...newGame(0),motion:false,elapsed:90000}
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
