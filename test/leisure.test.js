import { test } from 'node:test'
import assert from 'node:assert/strict'
import { breaks, createLeisure, places, unavailable } from '../src/game/leisure.js'
import { advance, selectTask } from '../src/game/rules.js'
import { newGame, exportProgress, replacement } from '../src/game/state.js'
import { capacity } from '../src/game/supplies.js'
import { keeperPose } from '../src/art/keeper.js'
import { roomPose } from '../src/art/roomKeeper.js'
import { viewport } from '../src/sceneFrame.js'

// From 05:30 the first morning has an uninterrupted dry stretch.
const morning = () => ({ ...newGame(0), elapsed:600000, oil:1 })
function tick(state,leisure,now,blocked=false) {
  const report={}
  advance(state,now,report)
  leisure.step(blocked,report)
}

test('three quiet minutes, a closed menu and an awake keeper are required',()=>{
  const state=morning(), leisure=createLeisure(state,()=>0)
  tick(state,leisure,179999)
  assert.equal(leisure.current,null)
  leisure.input()
  tick(state,leisure,359998)
  assert.equal(leisure.current,null)
  tick(state,leisure,360000,true)
  assert.equal(leisure.current,null)
  tick(state,leisure,360100)
  assert.equal(leisure.current.key,'bench')
  const first=leisure.current
  leisure.input()
  tick(state,leisure,420000,true)
  assert.equal(leisure.current,first)
  leisure.stop()
  tick(state,leisure,599999)
  assert.equal(leisure.current,null)
  tick(state,leisure,600000)
  assert.ok(leisure.current)
})

test('twenty minutes of leisure leave an identical game, including sleep, light, income and recovery',()=>{
  const state=morning(), control=structuredClone(state)
  const leisure=createLeisure(state,()=>0)
  const scenes=[]
  for (let now=0;now<=1200000;now+=1000) {
    tick(state,leisure,now)
    advance(control,now)
    if (leisure.current && leisure.current!==scenes.at(-1)) scenes.push(leisure.current)
    if (state.sleepSince!=null) assert.equal(leisure.current,null)
  }
  assert.deepEqual(state,control)
  assert.ok(state.slept>0)
  assert.equal(scenes.length,4)
  for(const [i,scene] of scenes.entries()) {
    assert.ok(!scenes.slice(Math.max(0,i-2),i).some(s=>s.key===scene.key))
    if (i) assert.equal(scene.since,scenes[i-1].until)
    assert.equal(scene.until-scene.since,i%2?300000:180000)
  }
})

test('a long automatic scene lasts up to fifteen minutes without catching up on skipped choices',()=>{
  const state={...morning(),autoSleep:false}, leisure=createLeisure(state,()=>.99999)
  tick(state,leisure,180000)
  const scene=leisure.current
  assert.ok(scene.until-scene.since>899000 && scene.until-scene.since<=900000)
  tick(state,leisure,1050000)
  assert.equal(leisure.current,scene)
  tick(state,leisure,2400000)
  assert.equal(leisure.current.since,state.elapsed)
})

test('fishing keeps all its rounds and a full basket leaves time to put away the rod',()=>{
  const state=morning()
  state.fish=capacity(state,'fish')-50
  selectTask(state,'fish')
  const leisure=createLeisure(state,()=>.5)
  tick(state,leisure,190000)
  assert.equal(state.task,'fish')
  assert.equal(leisure.current,null)
  assert.ok(!leisure.start('read'))
  assert.equal(state.progress,6000)
  tick(state,leisure,205000)
  assert.equal(state.task,null)
  assert.equal(state.fish,capacity(state,'fish'))
  tick(state,leisure,229999)
  assert.equal(leisure.current,null)
  tick(state,leisure,230000)
  assert.ok(leisure.current)
  selectTask(state,'wood')
  leisure.step(true)
  assert.equal(leisure.current,null)
  assert.equal(state.task,'wood')
})

test('manual choices outlast automatic ones, respect the night and work with automation disabled',()=>{
  const state={...morning(),autoLeisure:false}, leisure=createLeisure(state)
  tick(state,leisure,190000)
  assert.equal(leisure.current,null)
  assert.ok(leisure.start('tea'))
  tick(state,leisure,910000)
  assert.equal(leisure.current.key,'tea')
  tick(state,leisure,930000)
  assert.equal(leisure.current,null)
  assert.equal(leisure.start('tea'),false)
  assert.ok(!('autoLeisure' in JSON.parse(exportProgress(state,false)).progress))
  assert.equal(replacement(state,0,false).autoLeisure,false)
})

test('sleep during absence clears a chosen scene and the campfire has priority over automatic breaks',()=>{
  const state=morning(), leisure=createLeisure(state)
  leisure.start('read')
  tick(state,leisure,1500000,true)
  assert.equal(leisure.current,null)
  state.campfire=60000
  tick(state,leisure,1550000)
  assert.equal(state.campfire,10000)
  assert.equal(leisure.current,null)
  tick(state,leisure,1560000)
  assert.equal(state.campfire,0)
  assert.ok(leisure.current)
})

test('weather changes allow time to finish a gesture and delay the next choice',()=>{
  const state={...newGame(0),autoSleep:false}, leisure=createLeisure(state)
  leisure.start('jettyPipe')
  tick(state,leisure,70000)
  assert.equal(leisure.current.key,'jettyPipe')
  tick(state,leisure,89000)
  assert.ok(leisure.current)
  tick(state,leisure,90000)
  assert.equal(leisure.current,null)
  assert.equal(unavailable(state,'jetty'),'Nach dem Regen')
  assert.equal(unavailable(state,'tea'),'')
  assert.equal(unavailable(state,'read',{storm:1}),'Nach dem Sturm')
})

test('coastal poses align with their seats at both pier lengths and freeze in still mode',()=>{
  for (const width of [320,1440]) for (const level of [0,5]) {
    const {layout}=viewport(width,800,level)
    for (const [key,item] of Object.entries(breaks)) {
      if(places[item.place].room!=='coast') continue
      const state={...morning(),motion:false}, leisure=createLeisure(state)
      if(item.piece) {
        state.workshop={pieces:{[item.piece]:{shown:true}}}
        state.elapsed=990000
      }
      assert.ok(leisure.start(key))
      const pose=()=>keeperPose(state,layout,0,null,false,leisure.current)
      const first=pose()
      assert.equal(first.x,item.place==='kiefern'?layout.hammock.x:item.place==='bank'?layout.benchX:layout.end+19)
      state.elapsed+=3000
      assert.deepEqual(pose(),first)
      state.motion=true
      assert.notDeepEqual(pose(),first)
    }
  }
})

test('indoor poses survive storms and leave no duplicate on the coast',()=>{
  const state=morning(), leisure=createLeisure(state)
  for(const [key,item] of Object.entries(breaks)) {
    const room=places[item.place].room
    if(room==='coast') continue
    if(item.piece) {
      state.workshop={pieces:{[item.piece]:{shown:true}}}
      state.elapsed=1440000
    }
    assert.equal(unavailable(state,key,{storm:1,rain:1,snow:1}),'')
    assert.ok(leisure.start(key))
    const scene=leisure.current
    assert.equal(scene.room,room)
    const pose=keeperPose(state,viewport(390,750).layout,0,null,false,scene)
    assert.equal(pose.indoor,scene)
    assert.equal(pose.x,undefined)
    assert.deepEqual(roomPose(scene,scene.since,false),roomPose(scene,scene.since+36000,false,scene.since+34000))
    const restored=createLeisure(structuredClone(state))
    restored.restore({})
    assert.equal(restored.current.key,key)
    assert.equal(restored.current.room,room)
  }
})

test('automatic leisure prefers the room in view and never changes production or sleep',()=>{
  for(const room of ['study','bedroom']) {
    const state=morning(), control=structuredClone(state)
    const leisure=createLeisure(state,()=>0)
    for(let now=0;now<=1440000;now+=5000) {
      const report={}
      advance(state,now,report)
      advance(control,now)
      leisure.step(false,report,room)
      if(now===180000) assert.equal(leisure.current.room,room)
      if(leisure.current) assert.equal(leisure.current.room,room)
      assert.deepEqual(state,control)
    }
  }
})

test('the cat keeps the cushion for a whole visit, unless needed for the story',()=>{
  const state=morning(), leisure=createLeisure(state)
  leisure.start('book')
  assert.ok(leisure.current.bedside)
  state.elapsed+=180000
  leisure.start('doze')
  assert.ok(leisure.current.bedside)
  const control=structuredClone(state)
  tick(state,leisure,90000)
  advance(control,90000)
  assert.deepEqual(state,control)
  assert.equal(state.slept,0)
  leisure.stop()
  leisure.start('book')
  assert.equal(leisure.current.bedside,false)
  const clue={...morning(),journal:{map:1,three:2,tide:150000}}
  const reading=createLeisure(clue)
  reading.start('book')
  assert.equal(reading.current.bedside,false)
})

test('the brim tilts at the horn, hands lift the cup and turn a single page',()=>{
  const pose=(action,t,horn)=>roomPose({action,since:0},t*1000,true,horn)
  const first=pose('write',1.4,0)
  assert.equal(first.brim,1)
  assert.equal(first.head,0)
  assert.equal(pose('write',3,0).pen,1)
  assert.equal(pose('write',4.1,0).head,1)
  assert.equal(pose('write',8,0).pen,0)
  assert.equal(pose('tea',5).sip,1)
  assert.equal(pose('tea',9).sip,0)
  assert.ok(Math.abs(pose('read',4.7).turn-.5)<.001)
  assert.equal(pose('read',6.5).smooth,1)
  assert.equal(pose('read',21).pet,1)
  assert.equal(pose('read',29).pet,0)
})
