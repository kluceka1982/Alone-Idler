import test from 'node:test'
import assert from 'node:assert/strict'
import { afterMist, follow } from '../checks/yearsFixture.mjs'
import { exportProgress, importProgress } from '../src/game/state.js'
import { calendar, DAY, tides } from '../src/game/calendar.js'
import { bayNotes } from '../src/game/bay.js'
import { projects, HOUR } from '../src/game/construction.js'
import { nextStep, stepStart, firstWindow, investigate } from '../src/game/chapters.js'
import { createLeisure, unavailable } from '../src/game/leisure.js'
import { advance, selectTask } from '../src/game/rules.js'
import { watchCamera } from '../src/game/diorama.js'
import { chapterHint, discoveries, drawing, stamp } from '../src/almanac.js'

const backup=s=>importProgress(exportProgress(s,false),false)

test('a 0.34 watch keeps its volumes, sheets and observations without either new building',()=>{
  const s=afterMist()
  s.gameVersion='0.34.0'
  delete s.chartroom
  delete s.wall
  delete s.built.chartroom
  delete s.built.breakwater
  const old=backup(s)
  assert.deepEqual(old,{...s,chartroom:false,wall:[]})
  assert.equal(nextStep(old).key,'oldBooks')
  assert.equal(unavailable(old,'breakwaterWatch'),'Erst bauen')
  old.chartroom=true
  old.journal.inside=true
  assert.equal(backup(old),null)
})

test('construction prerequisites cannot be backdated and the wall preserves unique, real sheets in order',()=>{
  assert.equal(projects.chartroom.duration,72*HOUR)
  assert.equal(projects.breakwater.duration,96*HOUR)
  assert.deepEqual(projects.breakwater.price,{wood:90000,fish:40000,coins:160000})
  const s=afterMist()
  for(const [key,ready] of [['chartroom',s.journal.coast],['breakwater',s.built.boathouse]]) {
    const at=ready+projects[key].duration
    assert.ok(backup({...s,built:{...s.built,[key]:at}}))
    assert.equal(backup({...s,built:{...s.built,[key]:at-1}}),null)
  }
  s.journal.inside=true
  s.chartroom=true
  s.wall=[3,0,4,1,2]
  assert.deepEqual(backup(s),s)
  for(const wall of [[0,0],[5],[-1],[1.2],['0'],null])
    assert.equal(backup({...s,wall}),null)
  const camera=watchCamera('manual','cliffs',0,'coast',()=>true,()=>true,()=>true)
  assert.equal(camera.manual(1,0),'chartroom')
  assert.equal(camera.manual(1,1),'coast')
})

test('chapter IX uses the observatory, existing volumes and past drawings, retaining missed seasons',()=>{
  let s=afterMist()
  const w=s.workshop
  s.workshop={...w,bound:[1]}
  assert.equal(nextStep(s),undefined)
  assert.match(chapterHint(s,false),/zwei.*Jahrgänge/)
  s.workshop=w
  delete s.built.observatory
  assert.equal(nextStep(s),undefined)
  s.built.observatory=180*HOUR
  delete s.built.chartroom
  delete s.built.breakwater
  assert.equal(stepStart(s,nextStep(s)),300*HOUR)
  s.elapsed--
  assert.equal(investigate(s,'oldBooks',true),false)
  follow(s)
  for(const [name,season] of [['springInk',0],['autumnInk',2]]) {
    const step=nextStep(s),first=firstWindow(s,step)
    assert.equal(step.key,name)
    assert.equal(calendar(first).season,season)
    s.elapsed=first+6*DAY
    assert.match(chapterHint(s,step.inside),/nachholen/)
    if(step.cliffs) assert.equal(investigate(s,name,false),false)
    follow(s)
    assert.equal(s.journal[name+'Trace'],first)
    s=backup(s)
    assert.equal(stepStart(s,nextStep(s)),s.elapsed+8*HOUR)
  }
  follow(s)
  follow(s)
  assert.ok(s.journal.starChart<=400*HOUR)
  assert.match(drawing('starChart'),/Himmelstreppe und Kiel/)
  assert.equal(nextStep(s),undefined)
  assert.match(chapterHint(s,false),/Kartenstube/)
  assert.deepEqual(backup(s),s)
})

test('the autumn comparison dates both star drawings by the night observed, even after a late entry',()=>{
  const s=afterMist()
  s.journal.ladderTrace=s.journal.ladder
  s.journal.ladder+=6*60000
  follow(s)
  follow(s)
  assert.equal(nextStep(s).key,'autumnInk')
  s.elapsed=firstWindow(s,nextStep(s))
  const hint=chapterHint(backup(s),false,false,true)
  assert.ok(hint.includes(discoveries.ladder[0]+' · '+stamp(s.journal.ladderTrace)))
  assert.ok(!hint.includes(stamp(s.journal.ladder)))
  assert.ok(hint.includes(discoveries.keel[0]+' · '+stamp(s.journal.keel)))
})

test('chapter X requires the right room even after missing the morning, then normal play continues',()=>{
  const s=afterMist()
  delete s.built.breakwater
  while(!s.journal.starChart) follow(s)
  assert.equal(stepStart(s,nextStep(s)),450*HOUR)
  for(const key of ['oldMap','thirdLight','twoPlaces','twoCups']) {
    const step=nextStep(s)
    assert.equal(step.key,key)
    s.elapsed=firstWindow(s,step)
    assert.equal(investigate(s,key,true,false,undefined,false,'bedroom'),false)
    assert.equal(investigate(s,key,true,false,undefined,false,step.room==='study'?'chartroom':'study'),false)
    if(key==='twoCups') {
      assert.equal(calendar(s.elapsed).hours,5)
      s.elapsed+=5*60000
    }
    follow(s)
    assert.deepEqual(backup(s),s)
  }
  assert.ok(s.elapsed<550*HOUR)
  assert.equal(calendar(s.journal.twoCupsTrace).hours,5)
  assert.equal(nextStep(s),undefined)
  assert.match(discoveries.twoCups[1],/Ich habe heute zwei Tassen auf den Tisch gestellt./)
  const wood=s.wood
  selectTask(s,'wood')
  advance(s,s.elapsed+60000)
  assert.ok(s.wood>wood)
  assert.ok(backup(s))
  delete s.journal.twoCupsTrace
  assert.equal(backup(s),null)
})

test('the sheltered shore can be observed at both tides without taking the boat out',()=>{
  const s=afterMist()
  delete s.built.rowboat
  const leisure=createLeisure(s)
  for(const [key,tide] of [['sandpipers',0],['rockPool',2]]) {
    const limit=s.elapsed+8*HOUR
    while(s.elapsed<limit && (calendar(s.elapsed).tide!==tide || unavailable(s,'breakwaterWatch'))) s.elapsed+=15000
    assert.ok(s.elapsed<limit)
    assert.ok(leisure.start('breakwaterWatch'))
    s.elapsed+=12000
    const report={}
    leisure.step(false,report,'bay')
    assert.equal(report.bayNote,key)
    assert.equal(s.journal[key],s.elapsed)
    assert.ok(bayNotes[key][1].includes(tides[calendar(s.elapsed).tide]))
    leisure.stop()
  }
  // The earlier voyage in VII still needs its boat in the saved history.
  s.built.rowboat=60*HOUR
  assert.ok(backup(s))
  s.journal.rockPool=s.journal.sandpipers
  assert.equal(backup(s),null)
})
