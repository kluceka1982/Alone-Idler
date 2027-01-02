import assert from 'node:assert/strict'
import { afterMist, follow } from './yearsFixture.mjs'
import { nextStep } from '../src/game/chapters.js'
import { exportProgress, importProgress } from '../src/game/state.js'
import { projects, HOUR, MAX_LEVEL, MAX_STORE } from '../src/game/construction.js'
import { oilCapacity } from '../src/game/supplies.js'
import { pieces } from '../src/game/recipes.js'
import { album, firstTrace } from '../src/game/collections.js'
import { DAY, nextWindow, untilHour } from '../src/game/calendar.js'
import { everyday, islandNotes } from '../src/game/watch.js'
import { rainIntensity } from '../src/game/weather.js'
import { bayNotes, validBayNote } from '../src/game/bay.js'
import { cliffNotes, validCliffNote } from '../src/game/cliffs.js'
import { catStories, sightings, matchesSight } from '../src/game/lantern.js'
import { wonders, visibleWonder } from '../src/game/wonders.js'

// Exercise the menus with a complete collection, using dates the game can restore.
export function fullWatch() {
  const s=afterMist()
  while(nextStep(s)) follow(s)
  assert.ok(s.journal.twoCups)
  s.elapsed+=30*DAY
  s.elapsed+=untilHour(s.elapsed,14)
  Object.assign(s,{store:MAX_STORE,levels:{axe:MAX_LEVEL,pier:MAX_LEVEL,lens:MAX_LEVEL},
    wall:[0,1,2,3,4],wood:120000,fish:60000,coins:210000,light:100,energy:960000,
    task:null,progress:0,autoSleep:false,sharedTime:true,sound:false,motion:true,
    closeWarning:'off',savedAt:Date.now(),cutters:40,rafts:40,reading:{page:'book'}})
  const j=s.journal
  Object.assign(j,{inside:false,wood:30000,light:6000,axe:40000,pier:90000,lens:110000,
    garden:380000,greenhouse:500000})
  for (const [i,key] of Object.keys(projects).entries()) s.built[key]??=(45+i)*HOUR
  for (const [i,key] of pieces.entries()) s.workshop.pieces[key]={shown:true,at:(90+i*4)*HOUR}
  s.oil=oilCapacity(s)
  islandNotes(s)
  j.glove=s.built.shelter+DAY
  function findDate(check,start) {
    for(let at=start;at<s.elapsed;at+=10000) if(check(at)) return at
    assert.fail('Missing observation')
  }
  j.drySeat=findDate(at=>rainIntensity(at)>.1,s.built.arbor)
  for(const [entries,check] of [[bayNotes,validBayNote],[cliffNotes,validCliffNote],[sightings,matchesSight]]) {
    for(const key in entries) j[key]=findDate(at=>check(s,key,at),j.twoCups)
  }
  for(const [i,key] of Object.keys(catStories).entries()) j[key]=(201+i)*HOUR
  for(const key of everyday) assert.ok(j[key]!==undefined,key)
  for(let season=0;season<4;season++) {
    for(const entry of album(j,season,s.built)) {
      j[entry.key]??=entry.id==='fish'?nextWindow(j.fish,entry.matches):firstTrace(j,entry,s.built)
      assert.ok(j[entry.key]<=s.elapsed,entry.key)
    }
  }
  const unseen=new Set(Object.keys(wonders))
  for(let at=0;unseen.size && at<s.elapsed;at+=10000) {
    const key=visibleWonder(at)
    if(unseen.delete(key)) j[key]=at
  }
  assert.equal(unseen.size,0)
  Object.assign(s.workshop.years[32],{wood:22000,fish:9000,ships:20})
  s.workshop.plans.push({kind:'wood',title:'Holz sammeln',amount:10000,progress:10000,started:248*HOUR,finished:253*HOUR,defaultTitle:true})
  const restored=importProgress(exportProgress(s,true),true)
  assert.ok(restored,'Test watch must survive export and import')
  return restored
}
