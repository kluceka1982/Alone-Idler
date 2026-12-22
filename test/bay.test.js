import test from 'node:test'
import assert from 'node:assert/strict'
import { atBay } from '../checks/bayFixture.mjs'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { advance, selectTask, unloadDepot } from '../src/game/rules.js'
import { capacity, HOUR, SERVICE_SHIFT } from '../src/game/supplies.js'
import { DAY, calendar, nextWindow } from '../src/game/calendar.js'
import { nextStep, investigate, stepStart } from '../src/game/chapters.js'
import { createLeisure, unavailable } from '../src/game/leisure.js'
import { calmAt, depotLimits, sunset } from '../src/game/bay.js'
import { catRestriction } from '../src/game/catLife.js'
import { weatherAt } from '../src/game/weather.js'
import { chapterHint, chapterReady, drawing } from '../src/almanac.js'

const backup=s=>importProgress(exportProgress(s,false),false)
function next(at,match) {
  for(let t=at;t<at+8*HOUR;t+=10000) if(match(t)) return t
  assert.fail('No matching weather window')
}

test('older saves keep the coast and invalid construction chains cannot open the bay',()=>{
  const old=newGame(0)
  old.gameVersion='0.32.0'
  for(const key of ['bay','boatFishing','depot']) delete old[key]
  assert.deepEqual(backup(old),{...newGame(0),gameVersion:'0.32.0'})
  assert.equal(backup({...old,bay:true}),null)
  assert.equal(backup({...old,depot:{wood:1,fish:0}}),null)
  const s=atBay()
  assert.deepEqual(backup(s),s)
  assert.equal(backup({...s,workshop:null}),null)
  assert.equal(backup({...s,built:{...s.built,rowboat:60*HOUR-1}}),null)
  assert.equal(unavailable(old,'boatshed'),'Erst bauen')
  assert.equal(selectTask(old,'fish',true),false)
})

test('the story marker follows the voyage button, including sleep and a stay already in progress',()=>{
  const s=atBay()
  function check(ready) {
    assert.equal(chapterReady(s,nextStep(s)),ready)
    assert.equal(chapterHint(s,false,true).includes('data-action="voyage"'),ready)
  }
  check(true)
  s.sleepSince=s.elapsed
  check(false)
  s.sleepSince=null
  s.elapsed+=60000
  s.manualLeisure='boatshed'
  check(false)
  delete s.manualLeisure
  check(true)
  for(const key of ['boatMark','notches','boatPrint','boatChart']) s.journal[key]=s.elapsed
  check(false)
  s.elapsed=next(stepStart(s,nextStep(s)),t=>!calmAt(t))
  check(false)
  s.elapsed=next(s.elapsed,calmAt)
  check(true)
  s.sleepSince=s.elapsed
  check(false)
})

test('chapter VII needs a stay, retains daylight, and requires a deliberate calm voyage and return',()=>{
  const s=atBay()
  s.elapsed--
  assert.equal(nextStep(s),undefined)
  s.elapsed++
  assert.equal(nextStep({...s,built:{}}),undefined)
  assert.equal(nextStep(s).key,'boatMark')
  const leisure=createLeisure(s)
  assert.ok(leisure.start('boatshed'))
  advance(s,59999)
  leisure.step(true)
  assert.equal(s.journal.boatMark,undefined)
  advance(s,60000)
  leisure.step(true)
  assert.equal(s.journal.boatMark,s.elapsed)
  assert.equal(s.journal.plank,52*HOUR)
  assert.equal(investigate(s,'notches',false,true),false)
  const first=nextWindow(stepStart(s,nextStep(s)),nextStep(s).matches)
  s.elapsed=nextWindow(first,c=>c.night)
  assert.equal(investigate(s,'notches',false),false)
  assert.ok(investigate(s,'notches',false,true))
  assert.equal(s.journal.notchesTrace,first)
  s.elapsed+=3*DAY-1
  assert.equal(investigate(s,'boatPrint',false,true),false)
  s.elapsed++
  assert.ok(investigate(s,'boatPrint',false,true))
  s.elapsed+=8*HOUR
  assert.equal(investigate(s,'boatChart',false,true),false)
  assert.ok(investigate(s,'boatChart',true))
  s.elapsed=next(s.elapsed+8*HOUR,t=>!calmAt(t))
  assert.equal(leisure.start('drift'),false)
  s.elapsed=next(s.elapsed,t=>calmAt(t))
  s.manualLeisure='drift'
  leisure.restore({})
  assert.equal(nextStep(s).key,'depart')
  assert.equal(investigate(s,'depart',false,true),false)
  assert.ok(leisure.start('drift'))
  assert.equal(s.journal.depart,s.elapsed)
  s.elapsed+=15000
  assert.equal(investigate(s,'islandView',false,true,'lookBack'),false)
  s.elapsed=next(s.journal.depart+DAY/4,calmAt)
  assert.ok(leisure.start('lookBack'))
  assert.equal(s.journal.islandView,s.elapsed)
  s.elapsed+=DAY/4-1
  assert.equal(investigate(s,'homecoming',false,true),false)
  s.elapsed++
  leisure.step(true)
  assert.ok(investigate(s,'homecoming',false,true))
  leisure.stop()
  assert.match(chapterHint(s,false,true),/Abdruck/)
  assert.match(drawing('homecoming'),/Insel/)
  assert.equal(nextStep(s),undefined)
  assert.deepEqual(backup(s),s)
  s.journal.boatMark=150*HOUR
  assert.equal(backup(s),null)
})

test('only ship overflow goes into the depot, limited per cargo and per withdrawal',()=>{
  const s=atBay()
  const wood=capacity(s,'wood'), fish=capacity(s,'fish')
  Object.assign(s,{wood:wood-30,fish:fish-10,buoys:SERVICE_SHIFT,provisions:SERVICE_SHIFT,oil:10})
  const report={}
  advance(s,DAY,report)
  assert.deepEqual(report.stored,{wood:270,fish:140})
  assert.equal(unloadDepot(s),false)
  s.wood-=10
  assert.ok(unloadDepot(s))
  assert.deepEqual(s.depot,{wood:260,fish:140})
  Object.assign(s.depot,{wood:5999,fish:2999})
  advance(s,2*DAY)
  assert.deepEqual(s.depot,depotLimits)
  assert.deepEqual(backup(s),s)
  s.fish-=4000
  assert.ok(unloadDepot(s))
  assert.equal(s.fish,fish-1000)
  assert.equal(s.depot.fish,0)
  s.depot.wood++
  assert.equal(backup(s),null)
})

test('boat fishing makes regular catches and switches to the pier when the sea turns',()=>{
  const s=atBay()
  s.elapsed=next(s.elapsed,t=>calmAt(t) && calmAt(t+10000))
  const fish=s.fish
  assert.ok(selectTask(s,'fish',true))
  s.bay=true
  advance(s,8000)
  assert.ok(s.fish>fish)
  assert.equal(s.boatFishing,true)
  assert.deepEqual(backup(s),s)
  const end=next(s.elapsed-8000,t=>!calmAt(t))
  const report={}
  advance(s,s.savedAt+end-s.elapsed,report)
  assert.ok(report.moored)
  assert.equal(s.boatFishing,false)
  assert.equal(s.task,'fish')
  assert.equal(selectTask(s,'fish',true),false)
})

test('the tide, moon and evening govern finds, and the cat only sleeps on warm boards',()=>{
  const s=atBay(), leisure=createLeisure(s)
  for(const [key,activity,match] of [
    ['brassKey','salvage',c=>c.phase===3],
    ['seaGlass','salvage',c=>c.tide===0],
    ['flotsam','salvage',()=>true],
    ['lastLight','sunsetRow',sunset],
    ['afloat','lookBack',()=>true],
  ]) {
    s.elapsed=next(s.elapsed,t=>calmAt(t) && calmAt(t+12000) && match(calendar(t)) && match(calendar(t+12000)))
    assert.ok(leisure.start(activity))
    s.elapsed+=11999
    leisure.step(true)
    assert.equal(s.journal[key],undefined)
    s.elapsed++
    leisure.step(true)
    assert.equal(s.journal[key],s.elapsed)
  }
  leisure.stop()
  assert.deepEqual(backup(s),s)
  const sunny=next(s.elapsed,t=>!catRestriction('dock',calendar(t),weatherAt(t),s))
  assert.ok(catRestriction('dock',calendar(sunny),{rain:1},s))
})
