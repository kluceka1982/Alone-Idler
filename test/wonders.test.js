import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendar, daylightAt, yearEnd } from '../src/game/calendar.js'
import { weatherAt } from '../src/game/weather.js'
import { clearWonderRequest, rememberWonder, requestedSight, startWonderReplay, toggleWonder, wonderAt, wonders } from '../src/game/wonders.js'
import { albumStatus } from '../src/game/collections.js'
import { advance } from '../src/game/rules.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { restoreJournal } from '../src/game/watch.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { albumDrawing, wonderPage } from '../src/album.js'

const dates={migration:970,rainbow:2095,mistSea:5050,redSky:7178,heatLightning:7938,
  plankton:8759,halo:8922,meteors:11927,whale:14172,aurora:26253}

test('all ten wonders recur in suitable weather with quiet intervals and soft edges',()=>{
  const counts={}
  let last, end=-Infinity, duration=0
  for(let at=0;at<yearEnd(2);at+=1000) {
    const sight=wonderAt(at)
    if(!sight) {
      if(last) {
        assert.ok(last.alpha<0.11)
        assert.ok(duration>=17 && duration<=54)
        end=at
        last=undefined
      }
      continue
    }
    const {key,alpha}=sight
    if(!last) {
      assert.ok(at-end>=90000)
      assert.ok(alpha<0.11)
      counts[key]=(counts[key]??0)+1
      duration=0
    } else assert.equal(key,last.key)
    duration++
    last=sight
    const {season,hours,extension,night,phase}=calendar(at)
    const {sunAlpha}=daylightAt(hours,extension)
    const {clouds,wind,rain,snow,wet,fog}=weatherAt(at)
    assert.ok(!snow && !rain && alpha>0 && alpha<=1)
    const matches={
      migration:sunAlpha>0.5 && (season===0 || season===2),
      rainbow:sunAlpha>0.5 && wet>0 && clouds<0.73,
      mistSea:season!==1 && wind<0.21 && hours+extension>5 && hours+extension<8,
      redSky:hours-extension>=17.4 && hours-extension<19.25 && clouds<weatherAt(at-45000).clouds,
      heatLightning:season===1 && weatherAt(at+45000).thunderstorm>0.5,
      plankton:season===1 && night && wind<0.31,
      halo:night && phase===3 && clouds>0.2 && clouds<0.58,
      meteors:night && clouds<0.17,
      whale:sunAlpha>0.5 && wind<0.3 && fog<0.1,
      aurora:season===3 && night && clouds<0.17,
    }
    assert.ok(matches[key],key+' at '+at)
  }
  assert.equal(Object.keys(wonders).length,10)
  for(const key of Object.keys(wonders)) assert.ok(counts[key]>=2,key)
})

test('each sighting follows island time across reloads, views and motion preferences',()=>{
  const scene=createSceneFrame()
  for(const [key,seconds] of Object.entries(dates)) {
    const state={...newGame(0),elapsed:seconds*1000,motion:true}
    const current=scene.step(50,viewport(1440,900),state)
    assert.equal(current.wonder.key,key)
    wonderAt(yearEnd(2000))
    const still=createSceneFrame().step(0,viewport(390,844),{...state,lightning:false,motion:false})
    assert.deepEqual(still.wonder,current.wonder)
    assert.equal(still.flash,0)
    assert.equal(still.lightning,false)
  }
})

test('only the first visible encounter leaves a dated sketch, independent of seasonal finds',()=>{
  const state=newGame(0)
  advance(state,dates.rainbow*1000)
  assert.equal(state.journal,undefined)
  assert.equal(rememberWonder(state),false)
  assert.equal(rememberWonder(state,'whale'),false)
  assert.ok(rememberWonder(state,'rainbow'))
  assert.deepEqual(state.journal,{rainbow:dates.rainbow*1000})
  state.elapsed=3535000
  assert.equal(wonderAt(state.elapsed).key,'rainbow')
  assert.equal(rememberWonder(state,'rainbow'),false)
  assert.equal(state.journal.rainbow,dates.rainbow*1000)
  for(const [key,seconds] of Object.entries(dates)) {
    state.elapsed=seconds*1000
    rememberWonder(state,key)
  }
  assert.equal(Object.keys(state.journal).length,10)
  assert.equal(new Set(Object.keys(wonders).map(albumDrawing)).size,10)
  assert.ok(albumStatus(state).every(p=>!p.count && !p.traces.length))
  assert.match(wonderPage(state,albumDrawing),/10 \/ 10 gesehen/)
  const backup=()=>importProgress(exportProgress(state,false),false)
  assert.deepEqual(backup().journal,state.journal)
  state.journal.halo=state.journal.whale
  state.journal.rainbow=state.elapsed+1
  assert.equal(backup(),null)
  restoreJournal(state)
  assert.equal(state.journal.halo,undefined)
  assert.equal(state.journal.rainbow,undefined)
  assert.equal(state.journal.whale,dates.whale*1000)
})

test('a rainbow in autumn can be the first sighting or a return after spring',()=>{
  const autumn=46760000
  assert.equal(calendar(autumn).season,2)
  for(const first of [dates.rainbow*1000,autumn]) {
    const state={...newGame(0),elapsed:first}
    assert.ok(rememberWonder(state,'rainbow'))
    state.elapsed=autumn
    assert.equal(wonderAt(autumn).key,'rainbow')
    assert.equal(rememberWonder(state,'rainbow'),false)
    assert.equal(importProgress(exportProgress(state,false),false).journal.rainbow,first)
  }
})

test('the earlier spring rainbow remains valid in 0.17 saves and exported backups',()=>{
  const state={...newGame(0),elapsed:2200000,journal:{rainbow:2126000}}
  assert.equal(wonderAt(state.journal.rainbow),undefined)
  assert.deepEqual(importProgress(exportProgress(state,false),false).journal,state.journal)
  restoreJournal(state)
  assert.deepEqual(state.journal,{rainbow:2126000})
  state.journal.rainbow=2000000
  assert.equal(importProgress(exportProgress(state,false),false),null)
})

test('only discovered sketches can be marked, cancelled and carried across saves',()=>{
  const state={...newGame(0),elapsed:2100000,journal:{rainbow:2095000}}
  const backup=()=>importProgress(exportProgress(state,false),false)
  assert.equal(toggleWonder(state,'whale'),false)
  assert.equal(toggleWonder(state,'map'),false)
  assert.ok(toggleWonder(state,'rainbow'))
  const page=wonderPage(state,albumDrawing)
  assert.match(page,/data-wonder="rainbow" aria-pressed="true"/)
  assert.doesNotMatch(page,/data-wonder="whale"/)
  assert.deepEqual(backup().wonderRequests,{rainbow:2100000})
  assert.ok(toggleWonder(state,'rainbow'))
  assert.equal(backup().wonderRequests?.rainbow,undefined)
  for(const requests of [{whale:2100000},{rainbow:2100001},{rainbow:1},['rainbow']]) {
    state.wonderRequests=requests
    assert.equal(backup(),null)
  }
})

test('a short rainbow window takes priority over passing birds without changing the natural timeline',()=>{
  const state={...newGame(0),elapsed:2095000,journal:{migration:970000,rainbow:2095000}}
  toggleWonder(state,'migration')
  toggleWonder(state,'rainbow')
  state.elapsed+=1000
  startWonderReplay(state)
  assert.equal(state.wonderReplay,undefined)
  assert.equal(requestedSight(state,'rainbow'),false)
  state.elapsed=2126000
  startWonderReplay(state)
  assert.equal(state.wonderReplay.key,'rainbow')
  assert.equal(requestedSight(state,'rainbow'),false)
  state.elapsed+=5000
  const restored=importProgress(exportProgress(state,false),false)
  assert.deepEqual(restored.wonderReplay,state.wonderReplay)
  assert.equal(wonderAt(restored.elapsed),undefined)
  const frame=createSceneFrame().step(0,viewport(390,844),restored)
  assert.equal(frame.wonder.key,'rainbow')
  assert.equal(frame.wonder.alpha,1)
  assert.ok(requestedSight(restored,'rainbow'))
  clearWonderRequest(restored,'rainbow')
  assert.deepEqual(restored.wonderRequests,{migration:2095000})
  assert.equal(requestedSight(restored,'rainbow'),false)
  assert.equal(wonderAt(restored.elapsed,restored.wonderReplay).key,'rainbow')
  assert.equal(rememberWonder(restored,'rainbow'),false)
  assert.deepEqual(restored.journal,state.journal)
  restored.wonderReplay.end+=2000
  assert.equal(importProgress(exportProgress(restored,false),false),null)
})

test('offline time skips opportunities without spending a request and the next natural return counts',()=>{
  const state=newGame(0)
  advance(state,2095000)
  rememberWonder(state,'rainbow')
  toggleWonder(state,'rainbow')
  advance(state,3535000)
  assert.equal(state.wonderReplay,undefined)
  assert.equal(state.wonderRequests.rainbow,2095000)
  startWonderReplay(state)
  assert.equal(state.wonderReplay,undefined)
  assert.ok(requestedSight(state,'rainbow'))
  clearWonderRequest(state,'rainbow')
  toggleWonder(state,'rainbow')
  assert.equal(requestedSight(state,'rainbow'),false)
})

test('each marked wonder returns in a suitable window, including natural returns and missed replays',()=>{
  for(const [key,seconds] of Object.entries(dates)) {
    const first=seconds*1000
    const state={...newGame(0),elapsed:first,journal:{[key]:first}}
    toggleWonder(state,key)
    assert.equal(requestedSight(state,key),false)
    for(state.elapsed+=2000;state.elapsed<first+yearEnd(2);state.elapsed+=2000) {
      startWonderReplay(state)
      if(requestedSight(state,key)) break
    }
    assert.ok(requestedSight(state,key),key)
    assert.equal(wonderAt(state.elapsed,state.wonderReplay).key,key)
    assert.equal(state.wonderRequests[key],first)
    if(state.wonderReplay) {
      const {start,end}=state.wonderReplay
      assert.ok(end-start>=18000 && end-start<=54000)
      for(let at=start;at<end;at+=1000) assert.equal(wonderAt(at),undefined)
      state.elapsed=end
      assert.equal(requestedSight(state,key),false)
      assert.equal(state.wonderRequests[key],first)
    }
  }
})
