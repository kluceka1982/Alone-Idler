import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY } from '../src/game/calendar.js'
import { weatherAt, dryTime } from '../src/game/weather.js'
import { importProgress, exportProgress, newGame } from '../src/game/state.js'
import { visibleWonder } from '../src/game/wonders.js'
import { createLeisure } from '../src/game/leisure.js'
import { advance, selectTask } from '../src/game/rules.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { createTracks } from '../src/art/snowfall.js'
import { drawSnow } from '../src/art/particles.js'

const view=viewport(1440,900)
const phone=viewport(360,740)

test('a bank builds over minutes and survives a day with gaps and a low morning ceiling',()=>{
  assert.equal(weatherAt(386000).fog,0)
  assert.ok(weatherAt(446000).fog>0 && weatherAt(506000).fog<1)
  assert.equal(weatherAt(626000).fog,1)
  const scene=createSceneFrame()
  const samples=[]
  for(let elapsed=4820000;elapsed<=4820000+DAY;elapsed+=10000) {
    const frame=scene.step(10,view,{...newGame(0),elapsed,motion:false})
    assert.ok(frame.fog>.4 && !frame.rain && !frame.snow)
    samples.push(frame)
  }
  const dawn=samples.find(f=>f.hour===7)
  const midnight=samples.find(f=>f.hour===0)
  assert.ok(dawn.lowFog>.75 && dawn.sky.direct>.45)
  assert.ok(midnight.lowFog<.01 && midnight.sky.direct<.3)
  assert.ok(samples.some(f=>f.fog<.65) && samples.some(f=>f.fog>.97))
  assert.equal(weatherAt(6375000).fog,0)
})

test('a full winter day has lulls, gusts and growing drifts at the same time in both views',()=>{
  const start=23009000
  const desktop=createSceneFrame()
  let lulls=0,heavy=0,depth=0
  for(let elapsed=start;elapsed<=start+DAY;elapsed+=1000) {
    const state={...newGame(0),elapsed,motion:true}
    const frame=desktop.step(1000,view,state)
    assert.equal(frame.snowFront,1)
    assert.equal(frame.rain+frame.thunderstorm,0)
    assert.ok(frame.snowDrift>=depth && frame.snowDrift<=1)
    depth=frame.snowDrift
    if(!frame.snow) lulls++
    if(frame.snow>.8 && frame.meanWind>.6) heavy++
    if((elapsed-start)%60000===0) {
      const still=createSceneFrame().step(0,phone,{...state,motion:false})
      for(const key of ['sky','snow','snowCover','snowDrift','meanWind','fog','lowFog']) {
        assert.deepEqual(still[key],frame[key])
      }
      assert.equal(still.drifting,0)
    }
  }
  assert.equal(depth,1)
  assert.ok(lulls>60 && heavy>0 && heavy<300)
  assert.equal(dryTime(start,start+DAY),DAY)
  assert.ok(weatherAt(start+DAY+180000).snowDrift>0)
  assert.equal(weatherAt(start+2*DAY+180000).snowDrift,0)
})

test('snow covers real boot and paw prints, leaving no backlog after an absence',()=>{
  const tracks=createTracks()
  const bench={x:view.layout.benchX},cat={room:'coast',action:'walk',x:-20,y:21}
  const frame={elapsed:1000,wind:.5,snowCover:1,snow:0}
  const step=(keeper,pet={})=>tracks(frame,view.layout,keeper,pet)
  assert.equal(step({}).length,0)
  frame.elapsed+=100
  const marks=step(bench,cat)
  assert.ok(marks.some(m=>m.small) && marks.some(m=>!m.small))
  const count=marks.length
  frame.elapsed+=1000
  assert.equal(step(bench).length,count)
  assert.ok(marks.every(m=>m.depth<1))
  frame.snow=1
  for(let i=0;i<36;i++) {
    frame.elapsed+=1000
    step(bench)
  }
  assert.equal(marks.length,0)
  assert.ok(step({task:'fish'}).length>0)
  frame.elapsed+=DAY
  assert.equal(step(bench).length,0)
})

test('the pier lamp catches a nearby flake even with the beacon out',()=>{
  const frame=createSceneFrame().step(0,view,{...newGame(0),light:0,elapsed:26550000})
  const flake={x:frame.x+view.layout.lampPost-13,end:2*(frame.y+54),phase:.5,speed:150}
  function colors(f) {
    const marks=[]
    drawSnow({ctx:{},rect:c=>marks.push(c)},{...view,flakes:[[],[],[flake]]},f,2)
    return marks
  }
  assert.ok(!colors(frame).includes('#ffdfa3'))
  assert.ok(colors({...frame,fixtureLights:{dock:true}}).includes('#ffdfa3'))
})

test('a pre-front whale sketch survives a save round trip even in the new snowfall',()=>{
  const whale=24220000
  assert.ok(weatherAt(whale).snow)
  assert.equal(visibleWonder(whale),undefined)
  const state={...newGame(0),elapsed:whale+1000,journal:{whale}}
  assert.deepEqual(importProgress(exportProgress(state,false),false).journal,state.journal)
})

test('a winter watch earns the same with or without automatic leisure and room changes',()=>{
  const state={...newGame(0),elapsed:23009000,campfire:45000,light:100,oil:2,fish:242}
  const control=structuredClone(state)
  const leisure=createLeisure(state,()=>.27)
  let paused=false
  for(let now=0;now<=DAY;now+=1000) {
    const report={}
    advance(state,now,report)
    advance(control,now)
    if(now===5000 || now===1120000) {
      for(const s of [control,state]) selectTask(s,now===5000?'fish':'wood')
    }
    leisure.step(false,report,['coast','study','bedroom'][Math.floor(now/90000)%3])
    if(state.task) assert.equal(leisure.current,null)
    if(leisure.current) paused=true
    assert.deepEqual(state,control)
  }
  assert.ok(paused && state.slept>0 && state.fish===250 && state.wood>12)
})
