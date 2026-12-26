import test from 'node:test'
import assert from 'node:assert/strict'
import { atCliffs, clearNight } from '../checks/cliffFixture.mjs'
import { atBay } from '../checks/bayFixture.mjs'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { DAY } from '../src/game/calendar.js'
import { advance, OFFLINE_LIMIT } from '../src/game/rules.js'
import { buildQuote, startBuild } from '../src/game/construction.js'
import { HOUR, SERVICE_SHIFT } from '../src/game/supplies.js'
import { available, nextStep, stepStart, firstWindow, investigate } from '../src/game/chapters.js'
import { firstWeather, cliffWeather, constellations } from '../src/game/cliffs.js'
import { createLeisure, unavailable } from '../src/game/leisure.js'
import { weatherAt } from '../src/game/weather.js'
import { watchCamera } from '../src/game/diorama.js'
import { phase } from '../src/art/construction.js'
import { chapterHint, drawing } from '../src/almanac.js'
import { fogSignal } from '../src/ambience.js'

const backup=s=>importProgress(exportProgress(s,false),false)
const until=(s,t)=>{
  while(s.elapsed<t) advance(s,s.savedAt+Math.min(OFFLINE_LIMIT,t-s.elapsed))
}

test('0.33 saves keep their boat and diary, cliff projects require stores or an aligned telescope',()=>{
  const s=atBay()
  s.gameVersion='0.33.0'
  delete s.cliffs
  assert.deepEqual(backup(s),{...s,cliffs:false})
  assert.equal(backup({...s,cliffs:true,bay:true}),null)
  assert.ok(buildQuote({...s,store:4},'fogBell').blocked)
  assert.ok(buildQuote({...s,plot:1},'observatory').blocked)
  assert.ok(buildQuote({...s,journal:{}},'observatory').blocked)
  assert.ok(buildQuote(newGame(0),'observatory').blocked)
  assert.equal(unavailable(newGame(0),'vista'),'Erst bauen')
  Object.assign(s,{wood:90000,fish:40000,coins:140000,cliffs:true})
  const start=s.elapsed
  assert.ok(startBuild(s,'fogBell'))
  assert.ok(startBuild(s,'observatory'))
  assert.equal(s.jobs.fogBell,start+48*HOUR)
  assert.equal(s.jobs.observatory,start+64*HOUR)
  advance(s,2*OFFLINE_LIMIT)
  assert.equal(s.elapsed,start+OFFLINE_LIMIT)
  for(const [part,n] of [[.2,2],[.45,3],[.75,4],[1,5]]) {
    until(s,start+Math.round(64*HOUR*part))
    assert.equal(phase(s,'observatory'),n)
    assert.deepEqual(backup(s),s)
  }
  assert.equal(s.built.fogBell,start+48*HOUR)
  s.built.observatory=s.journal.scope+64*HOUR-1
  assert.equal(backup(s),null)
})

test('chapter VIII waits for VII, the bell and actual fog, with a retained trace for each weather change',()=>{
  let s=atCliffs()
  assert.equal(nextStep({...s,built:{...s.built,fogBell:undefined}}),undefined)
  assert.equal(nextStep({...s,journal:{...s.journal,homecoming:undefined}}).key,'homecoming')
  assert.equal(stepStart(s,nextStep(s)),210*HOUR)
  assert.equal(available(s,nextStep(s)),false)
  for(const key of ['reply','soundings','bearing','course','mistShip']) {
    const step=nextStep(s),first=firstWindow(s,step)
    assert.equal(step.key,key)
    assert.ok(first>s.elapsed)
    until(s,first)
    assert.ok(available(s,step))
    if(step.weather) {
      assert.ok(cliffWeather[step.weather].matches(weatherAt(first)))
      until(s,firstWeather(first+DAY,step.weather==='clear'?'fog':'clear'))
      assert.match(chapterHint(s,false,false,true),/Jetzt nachholen/)
      assert.equal(investigate(s,key,false,true),false)
    }
    assert.equal(investigate(s,key,!step.inside,false,null,true),false)
    assert.equal(s.journal[key],undefined)
    assert.ok(investigate(s,key,step.inside,false,null,step.cliffs))
    if(step.weather) assert.equal(s.journal[key+'Trace'],first)
    const restored=backup(s)
    assert.deepEqual(restored,s)
    s=restored
  }
  assert.equal(nextStep(s),undefined)
  assert.ok(s.elapsed<280*HOUR)
  assert.match(drawing('mistShip'),/Schwalbenflicken/)
  delete s.journal.replyTrace
  assert.equal(backup(s),null)
})

test('all three observatory watches use the sky and retain their drawings once',()=>{
  const s=atCliffs(),leisure=createLeisure(s)
  assert.ok(unavailable(s,'telescope',{fog:1,clouds:.2}))
  for(const key of Object.keys(constellations)) {
    s.elapsed=clearNight(s.elapsed,key)
    assert.ok(leisure.start('telescope'))
    s.elapsed+=11999
    leisure.step(true)
    assert.equal(s.journal[key],undefined)
    const report={}
    s.elapsed++
    leisure.step(true,report)
    assert.equal(report.cliffNote,key)
    assert.equal(s.journal[key],s.elapsed)
    assert.match(drawing(key),/polyline/)
    leisure.stop()
  }
  assert.deepEqual(backup(s),s)
  s.journal.anchor=s.journal.tern
  assert.equal(backup(s),null)
})

test('the fog bell records real arrivals at sea without changing cargo or duplicating entries',()=>{
  const s=atCliffs()
  const at=firstWeather(s.elapsed+DAY,'fog')
  Object.assign(s,{elapsed:at-DAY,buoys:SERVICE_SHIFT,provisions:SERVICE_SHIFT,oil:10})
  const ordinary=structuredClone(s)
  delete ordinary.built.fogBell
  const report={}, withoutBell={}
  assert.deepEqual(advance(s,DAY,report),advance(ordinary,DAY,withoutBell))
  assert.ok(report.fogCutter && report.fogRaft)
  assert.ok(!withoutBell.fogCutter && !withoutBell.fogRaft)
  assert.equal(ordinary.journal.fogRaft,undefined)
  assert.equal(s.journal.fogRaft,at)
  assert.equal(s.journal.fogCutter,at)
  const again=structuredClone(s)
  again.elapsed=firstWeather(at+DAY,'fog')-DAY
  const later={}
  advance(again,2*DAY,later)
  assert.ok(later.fogCutter && later.fogRaft)
  assert.equal(again.journal.fogCutter,at)
  assert.equal(again.journal.fogRaft,at)
  advance(s,2*DAY)
  assert.equal(s.journal.fogCutter,at)
  assert.deepEqual(backup(s),s)
})

test('the diorama can move between both outdoor views and the rooms',()=>{
  const camera=watchCamera('rare','coast',0,'coast',()=>true,()=>true)
  assert.equal(camera.manual(-1,1),'cliffs')
  assert.equal(camera.manual(1,2),'coast')
  assert.equal(camera.manual(1,3),'bay')
})

test('the distant reply sounds after four seconds and leaves the first strike unchanged',()=>{
  const context={createBuffer(_,length,rate) {
    const samples=new Float32Array(length)
    return {getChannelData:()=>samples,rate}
  }}
  const one=fogSignal(context,false),two=fogSignal(context,true)
  const cut=4*two.rate
  assert.deepEqual(one.getChannelData().slice(0,cut),two.getChannelData().slice(0,cut))
  assert.ok(two.getChannelData().slice(cut).some(v=>Math.abs(v)>.02))
  assert.ok(two.getChannelData().every(v=>Number.isFinite(v) && Math.abs(v)<1))
})
