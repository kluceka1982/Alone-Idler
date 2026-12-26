import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { trialWatch, restoreJournal } from '../src/game/watch.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { DAY, calendar, nextWindow, yearOf, yearEnd } from '../src/game/calendar.js'
import { nextStep, investigate, traceKey } from '../src/game/chapters.js'
import { album, albumStatus, collectFind, completePage, finds, firstTrace, stoveDream } from '../src/game/collections.js'
import { plates, surveyChoices, surveySubject, sketchCoast } from '../src/game/surveys.js'
import { collectionPage, surveyCard, surveyShelf } from '../src/album.js'
import { make } from '../checks/workshopFixture.mjs'
import { craft, volumeYears } from '../src/game/workshop.js'
import { panorama, specimen } from '../src/art/album.js'

const backup=s=>importProgress(exportProgress(s,!!s.trial),!!s.trial)
const at=(day,hour)=>(day-1)*DAY+(hour-19.5)*60000

function mapped() {
  const s=trialWatch(newGame(150000))
  Object.assign(s.journal,{glass:150000,shore:150000,cat:150000,return:150000,cup:150000})
  Object.assign(s,{store:5,plot:2,task:'fish'})
  s.levels.pier=1
  advance(s,158000)
  while (nextStep(s)) {
    const step=nextStep(s)
    if (step.key==='scope') advance(s,at(6,1))
    advance(s,nextWindow(s.elapsed,step.matches))
    assert.ok(investigate(s,step.key,step.inside))
  }
  return s
}

test('all seasonal hints distinguish the first flower and remain available after collection',()=>{
  const state={...newGame(0),built:{hive:0},journal:{}}
  const page=(season,slot)=>collectionPage(state,false,season,slot,()=>'<article></article>')
  assert.match(page(0,4),/Kapitel III.*jeder Tageszeit.*jeder Gezeit/)
  assert.match(page(0,4),/Weitere Blüten · Flut · 13–19 Uhr/)
  state.journal.herb=at(2,3)
  for(let season=0;season<4;season++) {
    for(const [slot,f] of album(state.journal,season,state.built).entries()) {
      if(f.key!=='herb') {
        assert.ok(page(season,slot).includes(f.when+' · Jedes Wetter'),f.key)
        state.journal[f.key]=nextWindow(0,f.matches)
      }
      const html=page(season,slot)
      assert.ok(html.includes('Fundbedingungen') && html.includes(f.when+' · Jedes Wetter'),f.key)
      if(f.key==='herb') {
        assert.match(html,/Erste Blüte aus Kapitel III · Tag und Nacht · Alle Gezeiten/)
        assert.doesNotMatch(html,/Flut · 13–19 Uhr/)
      }
    }
  }
})

test('coastal sketches separate the original opportunity from the date of a late drawing',()=>{
  const s={elapsed:at(5,16),journal:{coast:0,shore:at(2,7)},surveys:[]}
  for(const choice of surveyChoices(s)) {
    const copy=structuredClone(s)
    assert.ok(sketchCoast(copy,choice.side,!!choice.side))
    const html=surveyCard(copy,0)
    assert.ok(html.includes(choice.when))
    assert.match(html,/Spur · Tag .*Nachgeholt · Tag 5 · 16:00/)
    assert.match(html,/Ganzjährig .*Jedes Wetter/)
  }
  const check=surveyShelf(s,['shore'],'shore',()=>plates.shore)
  assert.match(check,/Gegenprobe am Steg/)
  assert.match(check,/Alle Gezeiten/)
  assert.doesNotMatch(check,/bei Flut/)
})

test('existing flowers and catches fill the right slots without duplicating them',()=>{
  const s=mapped()
  delete s.surveys
  const restored=backup(s)
  assert.deepEqual(restored,{...s,surveys:[]})
  const season=calendar(s.journal.herb).season
  assert.equal(album(s.journal,season)[4].key,'herb')
  assert.equal(albumStatus(restored)[season].count,3)
  advance(restored,restored.savedAt+OFFLINE_LIMIT)
  assert.equal(collectFind(restored,'bloom'+season,false),false)
  assert.equal(collectFind(restored,'catch1',false),false)
  assert.equal(collectFind(restored,'toString',false),false)
  assert.equal(new Set([0,1,2,3].flatMap(n=>album(s.journal,n).map(specimen))).size,32)
})

test('the first shell needs a real catch, the rare one a later full moon and low tide',()=>{
  const s=newGame(0)
  assert.equal(collectFind(s,'beach0',false),false)
  s.task='fish'
  advance(s,at(2,1)-1)
  assert.equal(collectFind(s,'beach0',false),false)
  advance(s,at(2,1))
  assert.equal(collectFind(s,'rare0',false),false)
  assert.equal(collectFind(s,'beach0',true),false)
  assert.ok(collectFind(s,'beach0',false))
  assert.equal(s.journal.beach0Trace,undefined)
  advance(s,at(4,7)-1)
  assert.equal(collectFind(s,'rare0',false),false)
  advance(s,at(4,7))
  assert.ok(collectFind(s,'rare0',false))
  assert.equal(collectFind(s,'rare0',false),false)
  assert.deepEqual(backup(s),s)
})

test('exact eight-hour visits reach all 32 slots without automatically collecting traces',()=>{
  let s=mapped()
  const coast=s.journal.coast
  for (let visit=0;visit<3;visit++) {
    advance(s,s.savedAt+2*OFFLINE_LIMIT)
    for (const f of finds) {
      if (s.journal[f.key]!==undefined || album(s.journal,f.season)[4].key==='herb' && f.id==='bloom') continue
      const first=firstTrace(s.journal,f)
      assert.equal(collectFind(s,f.key,!f.inside),false)
      if (f.id==='sleep') assert.equal(collectFind(s,f.key,true,(f.season+1)%4),false)
      const acquired=collectFind(s,f.key,!!f.inside,f.season)
      assert.equal(acquired,first<=s.elapsed)
      if (acquired) {
        const seen=s.journal[traceKey(f.key)]??s.elapsed
        assert.ok(f.matches(calendar(seen)))
        assert.equal(collectFind(s,f.key,!!f.inside),false)
        const copy=backup(s)
        assert.deepEqual(copy,s)
        s=copy
      }
    }
  }
  assert.equal(s.journal.coast,coast)
  for (const [season,p] of albumStatus(s).entries()) {
    assert.ok(completePage(s.journal,season))
    assert.deepEqual(p,{count:8,traces:[]})
  }
})

test('forged traces and later dependent finds are dropped without erasing the story',()=>{
  const s=mapped()
  advance(s,s.savedAt+OFFLINE_LIMIT)
  assert.ok(collectFind(s,'post3',false))
  assert.ok(collectFind(s,'sky3',false))
  assert.equal(collectFind(s,'sleep3',true,3),false)
  advance(s,s.savedAt+OFFLINE_LIMIT)
  assert.ok(collectFind(s,'sleep3',true,3))
  assert.deepEqual(backup(s),s)
  s.journal.sky3Trace++
  assert.equal(backup(s),null)
  restoreJournal(s)
  assert.equal(s.journal.sky3,undefined)
  assert.equal(s.journal.sleep3,undefined)
  assert.ok(s.journal.post3)
  assert.ok(s.journal.coast)
})

test('the stove keeps a dream from the first qualifying new moon until it is solved',()=>{
  for(const [season,day] of [2,6,14,18].entries()) {
    const key='sleep'+season
    const s={elapsed:at(day,21),journal:{}}
    for(const clue of ['dream','post'+season,'sky'+season]) {
      assert.equal(stoveDream(s),undefined)
      s.journal[clue]=at(day,19)
    }
    assert.equal(stoveDream({...s,elapsed:s.elapsed-1}),undefined)
    assert.equal(stoveDream({...s,elapsed:at(day+1,5)}).key,key)
    assert.equal(stoveDream({...s,elapsed:at(day+6,21)}).key,key)
    assert.equal(stoveDream(s).key,key)
    assert.equal(collectFind(s,key,true,(season+1)%4),false)
    assert.equal(stoveDream(s).key,key)
    s.elapsed=at(day+6,12)
    assert.ok(collectFind(s,key,true,season))
    assert.equal(s.journal[key+'Trace'],at(day,21))
    assert.equal(stoveDream(s),undefined)
  }
})

test('the choice of two views persists across years, only one dated sheet is allowed each year',()=>{
  assert.equal(sketchCoast(newGame(0),0,false),false)
  const s=mapped()
  selectTask(s,'fish')
  const [shore,moon]=surveyChoices(s)
  assert.equal(shore.seen,s.elapsed)
  assert.equal(moon.seen,undefined)
  assert.equal(sketchCoast(s,1,true),false)
  assert.equal(sketchCoast(s,0,true),false)
  advance(s,s.savedAt+OFFLINE_LIMIT)
  advance(s,s.savedAt+OFFLINE_LIMIT)
  assert.equal(surveyChoices(s)[1].seen,moon.first)
  assert.ok(sketchCoast(s,1,true))
  assert.equal(sketchCoast(s,0,false),false)
  assert.deepEqual(backup(s),s)
  const year=yearOf(s.elapsed)
  advance(s,yearEnd(year)+7*60000-1)
  assert.equal(sketchCoast(s,0,false),false)
  advance(s,s.savedAt+1)
  assert.ok(sketchCoast(s,0,false))
  assert.deepEqual(backup(s),s)
  for (const bad of [{side:2},{at:0},{seen:s.surveys[0].seen+1}]) {
    const copy=structuredClone(s)
    Object.assign(copy.surveys[0],bad)
    assert.equal(backup(copy),null)
  }
  s.surveys.push(s.surveys.at(-1))
  assert.equal(backup(s),null)
})

test('annual views remain distinct and bindable after 2500 hours with no active task',()=>{
  const s=mapped()
  selectTask(s,'fish')
  const drawings=new Set()
  for (let i=0;i<313;i++) {
    advance(s,s.savedAt+OFFLINE_LIMIT)
    const side=i%2
    assert.ok(sketchCoast(s,side,!!side))
    drawings.add(panorama(s.surveys[i],surveySubject(i,side)))
  }
  assert.equal(drawings.size,313)
  Object.assign(s,{wood:100000,coins:100000,fish:50000})
  make(s,'bench')
  assert.ok(volumeYears(s).includes(300))
  assert.ok(craft(s,'binding',300))
  assert.deepEqual(backup(s),s)
})
