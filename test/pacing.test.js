import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { DAY, calendar, nextWindow } from '../src/game/calendar.js'
import { chapterStep, available, firstWindow, investigate, nextStep, stepStart } from '../src/game/chapters.js'
import { observe, clueAt, readyClue } from '../src/game/watch.js'
import { advance, OFFLINE_LIMIT } from '../src/game/rules.js'
import { chapterHint } from '../src/almanac.js'

const hour=3600000
const at=(day,h)=>(day-1)*DAY+(h-19.5)*60000
const backup=s=>importProgress(exportProgress(s,false),false)

function until(s,end) {
  while (s.elapsed<end) advance(s,s.savedAt+Math.min(OFFLINE_LIMIT,end-s.elapsed))
}

function firstWatch() {
  const s=newGame(0)
  Object.assign(s,{journal:{wood:5000,light:11000,fish:19000,catch0:19000,pier:600000},store:5,plot:2})
  s.levels.pier=1
  for (const key of ['map','three','tide','glass','shore','cat','return','cup']) {
    until(s,clueAt(s))
    if (key==='tide') continue
    assert.ok(observe(s,key,key!=='three' && key!=='shore'))
    s.journal.inside=key!=='three' && key!=='shore'
  }
  s.journal.catch2=at(6,19)
  return s
}

test('a regular watch cannot chain investigations, even with every building and catch ready',()=>{
  let s=firstWatch()
  const dates={}
  assert.equal(firstWindow(s,nextStep(s)),at(13,19))
  while (nextStep(s)) {
    const step=nextStep(s)
    const start=stepStart(s,step)
    const first=firstWindow(s,step)
    assert.ok(start>s.elapsed,step.key)
    assert.ok(first>=start)
    assert.ok(step.matches(calendar(first)))
    const waiting=chapterHint(s,step.inside)
    assert.ok(!waiting.includes('data-action='))
    assert.match(waiting,/Frühestens ab Tag/)
    assert.equal(investigate(s,step.key,step.inside),false)
    until(s,first-1)
    assert.equal(available(s,step),false,step.key)
    assert.deepEqual(backup(s),s)
    until(s,first)
    assert.equal(available(s,step),true,step.key)
    assert.equal(investigate(s,step.key,!step.inside),false)
    assert.ok(investigate(s,step.key,step.inside))
    dates[step.key]=s.elapsed
    const copy=backup(s)
    assert.deepEqual(copy,s)
    s=copy
  }
  for(const [key,h] of [['herb',18],['steps',35],['scope',65],['echo',100]]) {
    assert.ok(dates[key]>=h*hour,key)
  }
  assert.ok(dates.dream-dates.herb>=2*DAY)
  assert.ok(dates.rubbing-dates.steps>=DAY)
  assert.ok(dates.coast-dates.ruins>=8*hour)
  assert.ok(dates.coast<=140*hour)
})

test('a late dream permits an earlier comparison, while drying, tides and the next chapter still take time',()=>{
  const s=firstWatch()
  for (const key of ['bottle','shell','herb']) {
    const step=nextStep(s)
    until(s,firstWindow(s,step))
    assert.ok(investigate(s,key,step.inside))
  }
  const first=firstWindow(s,nextStep(s))
  assert.ok(first>=s.journal.herb+2*DAY)
  until(s,first+DAY/2)
  assert.ok(investigate(s,'dream',true))
  assert.equal(firstWindow(s,nextStep(s)),s.elapsed+60000)
  assert.match(chapterHint(s,true),/Noch in dieser Wache/)
  const loaded=backup(s)
  until(loaded,s.elapsed+59999)
  assert.equal(investigate(loaded,'copies',true),false)
  until(loaded,s.elapsed+60000)
  assert.ok(investigate(loaded,'copies',true))
  assert.ok(firstWindow(loaded,nextStep(loaded))>=35*hour)
  assert.deepEqual(backup(loaded),loaded)
})

test('old chapters and exact missed tides survive an update without accelerating the next step',()=>{
  const s=firstWatch()
  s.gameVersion='0.31.0'
  Object.assign(s.journal,{map:5000,three:15000,tide:150000,glass:160000,shore:170000,
    cat:180000,return:190000,cup:200000,pier:100000,bottle:210000,shell:at(2,16),shellTrace:at(2,7)})
  s.reading={bookmarks:['hint-herb','map'],read:['map']}
  const restored=backup(s)
  assert.equal(restored.journal.shellTrace,at(2,7))
  assert.deepEqual(restored.reading.read,['map'])
  assert.ok(!('bookmarks' in restored.reading))
  assert.equal(nextStep(restored).key,'herb')
  assert.equal(investigate(restored,'herb',false),false)
  restored.gameVersion=newGame(0).gameVersion
  assert.deepEqual(backup(restored),restored)
})

test('only an older watch can carry an uncollected early tide across the update',()=>{
  const s=firstWatch()
  until(s,at(10,8))
  s.journal.bottle=at(9,20)
  assert.equal(backup(s),null)
  delete s.journal.bottle
  assert.equal(available(s,nextStep(s)),false)
  s.gameVersion='0.31.0'
  const restored=backup(s)
  restored.gameVersion=newGame(0).gameVersion
  assert.ok(investigate(restored,'bottle',false))
  assert.equal(restored.journal.bottleTrace,at(9,19))
  assert.equal(firstWindow(restored,nextStep(restored)),at(12,8))
  assert.deepEqual(backup(restored),restored)
})

test('missed opportunities use the later of construction and pacing, and the next wait begins on collection',()=>{
  const s=firstWatch()
  s.levels.pier=0
  delete s.journal.pier
  until(s,at(14,3))
  assert.equal(firstWindow(s,nextStep(s)),undefined)
  s.journal.pier=s.elapsed
  s.levels.pier=1
  const high=at(14,19)
  assert.equal(firstWindow(s,nextStep(s)),high)
  until(s,at(20,7))
  assert.equal(nextStep(s).key,'bottle')
  assert.ok(investigate(s,'bottle',false))
  assert.equal(s.journal.bottleTrace,high)
  assert.deepEqual(backup(s),s)
  assert.equal(investigate(s,'shell',false),false)
  assert.equal(firstWindow(s,nextStep(s)),at(22,7))
  until(s,at(23,18))
  assert.ok(investigate(s,'shell',false))
  assert.equal(s.journal.shellTrace,at(22,7))
  assert.deepEqual(backup(s),s)
})

test('offline time retains the first eligible moon even if a different moon has risen',()=>{
  const s=firstWatch()
  const step=chapterStep('ladder')
  s.journal.scope=s.elapsed
  const first=nextWindow(s.elapsed+2*DAY,step.matches)
  assert.equal(firstWindow(s,step),first)
  until(s,first+2*DAY)
  assert.equal(available(s,step),true)
  assert.equal(readyClue(s),undefined)
})
