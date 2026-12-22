import test from 'node:test'
import assert from 'node:assert/strict'
import { exportProgress, importProgress, newGame } from '../src/game/state.js'
import { advance, lightRemaining, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { buildQuote, reserveBuild } from '../src/game/construction.js'
import { HOUR, oilCapacity, provision, capacity } from '../src/game/supplies.js'
import { observe, readyClue, clueAt, shortFollowUp } from '../src/game/watch.js'
import { prepareTime, continueWatch } from '../src/game/time.js'

const restore=s=>importProgress(exportProgress(s,false),false)
const minute=60000

test('oil storage grows between garden projects and the clock counts only usable fuel',()=>{
  const s=newGame(0)
  for(const [store,plot,cans] of [[0,0,4],[1,0,7],[2,0,10],[2,1,12],[3,1,18],[4,1,25],[4,2,29],[5,2,29]]) {
    Object.assign(s,{store,plot,wood:500,fish:250,oil:0,light:1,cycle:9999})
    assert.equal(oilCapacity(s),cans)
    assert.ok(provision(s,'oil'))
    assert.equal(s.oil,cans)
    assert.equal(s.wood,500-10*cans)
    assert.equal(s.fish,250-5*cans)
    assert.equal(lightRemaining(s),cans*1000000+1)
    assert.deepEqual(restore(s),s)
    assert.equal(restore({...s,oil:cans+1}),null)
    assert.equal(lightRemaining({...s,light:0}),0)
  }
  advance(s,OFFLINE_LIMIT)
  assert.equal(lightRemaining(s),200001)
})

test('old saves keep manual control, light never switches jobs, and a switch begins a fresh round',()=>{
  const s=newGame(0)
  delete s.alternateWork
  assert.equal(restore(s).alternateWork,false)
  assert.equal(restore({...s,alternateWork:'yes'}),null)
  s.wood=499
  selectTask(s,'wood')
  advance(s,5000)
  assert.equal(s.task,null)
  s.alternateWork=true
  s.light=81 // one point burns before maintenance finishes
  selectTask(s,'light')
  advance(s,11000)
  assert.equal(s.task,null)
  s.wood=499
  selectTask(s,'wood')
  advance(s,16000)
  assert.equal(s.task,'fish')
  assert.equal(s.progress,0)
  advance(s,23999)
  assert.equal(s.fish,5)
  advance(s,24000)
  assert.equal(s.fish,7)
  assert.ok(selectTask(s,'fish'))
  advance(s,30000)
  assert.equal(s.task,null)
})

test('a reservation before the first work round survives a day away and matches live production',()=>{
  const s={...newGame(0),alternateWork:true}
  assert.deepEqual(buildQuote(s,'store').costs,[['wood',120],['fish',60],['coins',150]])
  assert.ok(reserveBuild(s,'store'))
  assert.equal(reserveBuild(s,'pier'),false)
  assert.equal(s.coins,24)
  selectTask(s,'light')
  advance(s,6000)
  selectTask(s,'wood')
  const live=restore(s),report={}
  advance(s,s.savedAt+24*HOUR,report)
  assert.ok(report.capped)
  assert.equal(report.duration,OFFLINE_LIMIT)
  assert.equal(report.switched,'wood')
  assert.equal(s.store,1)
  assert.equal(s.queued,null)
  assert.equal(report.completed[0].at,6000+163*5000+28*8000+10*minute)
  assert.equal(s.task,null)
  assert.equal(s.wood,capacity(s,'wood'))
  assert.equal(s.fish,capacity(s,'fish'))
  for(let t=6000;t<6000+OFFLINE_LIMIT;) {
    t=Math.min(t+7319,6000+OFFLINE_LIMIT)
    advance(live,t)
  }
  assert.deepEqual({...s,savedAt:live.savedAt},live)
  assert.deepEqual(restore(s),s)
  const copy=structuredClone(s)
  advance(s,s.savedAt)
  assert.deepEqual(s,copy)
})

test('neither a paused watch nor shared time spends a reservation during an absence',()=>{
  for (const mode of [{paused:true},{sharedTime:true}]) {
    const s={...newGame(0),...mode,alternateWork:true}
    selectTask(s,'fish')
    reserveBuild(s,'store')
    const before=structuredClone(s)
    prepareTime(s,24*HOUR,true)
    advance(s,24*HOUR)
    assert.deepEqual(s,{...before,savedAt:24*HOUR})
    continueWatch(s,24*HOUR)
    advance(s,24*HOUR+8000)
    assert.equal(s.fish,7)
    assert.equal(s.queued,'store')
  }
})

test('a long absence opens one lead, never a whole chapter, with a minute for a late paired observation',()=>{
  let s=newGame(0)
  for(const [key,seconds] of [['light',6],['wood',5],['fish',8]]) {
    selectTask(s,key)
    advance(s,s.savedAt+seconds*1000)
  }
  for(const [lead,follow] of [['map','three'],['glass','shore'],['cat'],['return','cup']]) {
    advance(s,s.savedAt+48*HOUR)
    assert.equal(readyClue(s),lead)
    assert.ok(observe(s,lead,true))
    s.journal.inside=true
    assert.equal(readyClue(s),undefined)
    if (!follow) continue
    assert.ok(shortFollowUp(s,follow))
    assert.equal(clueAt(s),s.elapsed+minute)
    advance(s,s.savedAt+minute-1)
    assert.equal(readyClue(s),undefined)
    s=restore(s)
    advance(s,s.savedAt+1)
    assert.equal(readyClue(s),follow)
    assert.ok(observe(s,follow,follow==='cup'))
    s.journal.inside=follow==='cup'
    assert.equal(readyClue(s),undefined)
  }
  assert.deepEqual(restore(s),s)
  assert.equal(s.journal.bottle,undefined)
})
