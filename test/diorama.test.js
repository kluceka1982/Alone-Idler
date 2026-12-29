import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, exportProgress, importProgress, replacement } from '../src/game/state.js'
import { advance, selectTask } from '../src/game/rules.js'
import { createLeisure } from '../src/game/leisure.js'
import { dioramaOptions, gestureAge, keeperRoom, watchCamera, weatherPicture } from '../src/game/diorama.js'

const minute=60000

test('diorama preferences travel with backups, use safe defaults and survive a new watch',()=>{
  const defaults={delay:3,tempo:'calm',camera:'stay',weather:'strong',introduced:false}
  assert.deepEqual(dioramaOptions(),defaults)
  assert.deepEqual(dioramaOptions({delay:-1,tempo:42,camera:'door',weather:'dry',introduced:'yes'}),defaults)
  const diorama={delay:10,tempo:'quiet',camera:'rare',weather:'natural',introduced:true}
  const state={...newGame(0),diorama}
  assert.deepEqual(replacement(state,32,false).diorama,diorama)
  assert.deepEqual(importProgress(exportProgress(state,false),false).diorama,diorama)
})

test('camera holds for five minutes and ignores passing destinations and the cat',()=>{
  const camera=watchCamera('follow','coast',0,'study')
  assert.equal(camera.step(5*minute-1,'study'),'coast')
  assert.equal(camera.step(5*minute,'study'),'study')
  assert.equal(camera.step(11*minute,'coast'),'study')
  assert.equal(camera.step(11*minute+29000,'bedroom'),'study')
  assert.equal(camera.step(11*minute+58000,'bedroom'),'study')
  assert.equal(camera.step(11*minute+59000,'bedroom'),'bedroom')
  assert.equal(camera.manual(1,12*minute),'coast')
  assert.equal(camera.step(17*minute-1,'bedroom'),'coast')
  assert.equal(camera.step(17*minute,'bedroom'),'bedroom')
  assert.equal(keeperRoom({sleepSince:0},null),'bedroom')
  assert.equal(keeperRoom({task:'wood'},{room:'study'}),'coast')
  assert.equal(keeperRoom({},null),'coast')
})

test('rare changes are at least eight minutes apart and never catch up in a burst',()=>{
  const camera=watchCamera('rare','coast',0,'study')
  assert.equal(camera.step(8*minute-1,'study'),'coast')
  assert.equal(camera.step(8*minute,'study'),'study')
  assert.equal(camera.step(120*minute,'study'),'bedroom')
  assert.equal(camera.step(120*minute+10,'coast'),'bedroom')
  assert.equal(camera.manual(-1,121*minute),'study')
  assert.equal(camera.step(129*minute-1,'coast'),'study')
  const still=watchCamera('stay','bedroom',0,'coast')
  assert.equal(still.step(60*minute,'study'),'bedroom')
  assert.equal(still.manual(1,61*minute),'coast')
  assert.equal(still.step(120*minute,'study'),'coast')
})

test('the idle delay counts from input and livelier gestures do not accelerate work',()=>{
  for(const delay of [1,3,5,10]) {
    const state={...newGame(0),autoSleep:false,diorama:{delay}}
    const leisure=createLeisure(state,()=>0)
    state.elapsed=26000
    leisure.input()
    state.elapsed+=delay*minute-1
    leisure.step(false)
    assert.equal(leisure.current,null)
    state.elapsed++
    leisure.step(false)
    assert.equal(leisure.current.since,state.elapsed)
  }
  const duration=tempo=>{
    const state={...newGame(0),diorama:{tempo}}
    const leisure=createLeisure(state,()=>.6)
    leisure.start('write',false)
    return leisure.current.until
  }
  assert.ok(duration('quiet')>duration('calm'))
  assert.equal(duration('lively'),duration('calm'))
  assert.equal(gestureAge(28,'lively',true),1)
  assert.equal(gestureAge(28,'calm',true),28)
})

test('weather intensity changes the picture only',()=>{
  const actual=Object.freeze({rain:1,snow:.6,drifting:.4,fog:.9,lowFog:.2,flash:0,wind:.7,snowCover:.56})
  const soft=weatherPicture(actual,'soft'), natural=weatherPicture(actual,'natural')
  assert.equal(weatherPicture(actual,'strong'),actual)
  for(const key of ['rain','snow','fog','lowFog','drifting']) {
    assert.ok(soft[key]>0 && soft[key]<natural[key] && natural[key]<actual[key])
  }
  for(const key of ['flash','wind','snowCover']) assert.equal(soft[key],actual[key])
})

test('one hour of automatic island life leaves work, energy, fuel, inventory and progress unchanged',()=>{
  const active={...newGame(0),elapsed:600000,light:98,oil:3,store:4,plot:2,diorama:dioramaOptions({camera:'follow',delay:1,tempo:'lively'})}
  const control={...structuredClone(active),autoLeisure:false}
  const idle=createLeisure(active,()=>.41), off=createLeisure(control)
  const camera=watchCamera('follow','coast',active.elapsed,'coast')
  const orders=new Map([[130,'fish'],[310,'fish'],[1400,'wood'],[1610,'wood']])
  const seen=new Set()
  let room='coast'
  for(let second=0;second<=3600;second++) {
    const task=orders.get(second)
    if(task) for(const state of [active,control]) selectTask(state,task)
    const report={}
    advance(active,second*1000,report)
    advance(control,second*1000)
    idle.step(false,report,idle.current?null:room)
    off.step(false,report)
    room=camera.step(active.elapsed,keeperRoom(active,idle.current))
    assert.equal(off.current,null)
    if(active.task || active.sleepSince!=null) assert.equal(idle.current,null)
    if(idle.current) seen.add(idle.current.key)
    if(second%30===0) assert.deepEqual({...active,autoLeisure:false},control)
  }
  assert.ok(seen.size>=3 && active.slept>0)
  assert.ok(active.fish>5 && active.wood>12 && active.oil<3)
})
