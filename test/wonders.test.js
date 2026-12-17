import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendar, daylightAt, yearEnd } from '../src/game/calendar.js'
import { weatherAt } from '../src/game/weather.js'
import { rememberWonder, wonderAt, wonders } from '../src/game/wonders.js'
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

test('the earlier spring rainbow remains valid in 0.17 saves and exported backups',()=>{
  const state={...newGame(0),elapsed:2200000,journal:{rainbow:2126000}}
  assert.equal(wonderAt(state.journal.rainbow),undefined)
  assert.deepEqual(importProgress(exportProgress(state,false),false).journal,state.journal)
  restoreJournal(state)
  assert.deepEqual(state.journal,{rainbow:2126000})
  state.journal.rainbow=2000000
  assert.equal(importProgress(exportProgress(state,false),false),null)
})
