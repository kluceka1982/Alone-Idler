import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calendar, clock, DAY, fishKey, nextWindow, species } from '../src/game/calendar.js'
import { available, chapters, investigate, nextStep, observationTime } from '../src/game/chapters.js'
import { advance, buy, OFFLINE_LIMIT, releaseFish, selectTask, takeFish } from '../src/game/rules.js'
import { HOUR, provision } from '../src/game/supplies.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { observe, readyClue, restoreJournal, trialWatch } from '../src/game/watch.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'

const at = (day, hour) => (day - 1) * DAY + (hour - 19.5) * 60000
const backup = s => importProgress(exportProgress(s,!!s.trial),!!s.trial)

test('calendar, clock and future windows agree across midnight, seasons and years', () => {
  for (const [day,h,tide] of [[1,22,0],[2,1,1],[2,7,2],[2,13,3],[2,19,0]]) {
    const elapsed = at(day,h)
    assert.equal(calendar(elapsed).tide,tide)
    assert.equal(clock({elapsed}).hour,h)
    assert.equal(clock({elapsed}).day,day)
    if (day > 1) assert.notEqual(calendar(elapsed-1).tide,tide)
  }
  assert.equal(calendar(at(1,22)).drop,0)
  assert.equal(calendar(at(2,10)).drop,6)
  assert.equal(nextWindow(0,c=>c.phase===1 && c.night),at(2,0))
  assert.equal(nextWindow(at(2,5),c=>c.phase===1 && c.night),at(2,21))
  assert.equal(nextWindow(at(6,0),c=>c.season===0),at(21,0))
  for (const [i] of species.entries()) {
    const first = nextWindow(0,c=>c.fish===i)
    assert.equal(calendar(first).fish,i)
    assert.equal(calendar(first+20*DAY).fish,i)
  }
})

test('eight hours of fishing only record actual first catches, including exact boundary rounds', () => {
  const s = {...newGame(0),store:5,plot:2,task:'fish',progress:6000}
  const live = structuredClone(s)
  const report={}
  advance(s,OFFLINE_LIMIT,report)
  assert.equal(report.discovery,'Hering')
  advance(s,OFFLINE_LIMIT,report)
  assert.equal(report.discovery,undefined)
  for (let t=0;t<OFFLINE_LIMIT;) advance(live,t=Math.min(OFFLINE_LIMIT,t+7123))
  assert.deepEqual(live,s)
  assert.equal(s.journal.catch0,2000)
  assert.equal(s.journal.catch1,at(2,1))
  for (const [i] of species.entries()) assert.equal(calendar(s.journal[fishKey(i)]).fish,i)
  assert.deepEqual(backup(s),s)
  const small = {...newGame(0),fish:249,task:'fish'}
  advance(small,at(2,7))
  assert.equal(small.journal.catch1,undefined)
  assert.ok(releaseFish(small))
  assert.equal(releaseFish(small),false)
  selectTask(small,'fish')
  advance(small,small.savedAt+8000)
  assert.equal(small.journal.catch1,at(2,7)+8000)
  assert.equal(small.fish,250)
})

test('feeding the gulls makes room for a new species without changing earlier catches', () => {
  const s = {...newGame(0),fish:249,task:'fish'}
  s.levels.pier = 5
  advance(s,at(2,1))
  assert.equal(s.fish,250)
  assert.equal(s.task,null)
  const before = structuredClone(s)
  assert.ok(takeFish(s))
  assert.deepEqual(s,{...before,fish:249})
  const restored = backup(s)
  selectTask(restored,'fish')
  const report = {}
  assert.equal(advance(restored,restored.savedAt+8000,report).fish,1)
  assert.equal(report.discovery,'Flunder')
  assert.equal(restored.journal.catch0,8000)
  assert.equal(restored.journal.catch1,at(2,1)+8000)
  assert.equal(restored.task,null)
})

test('feeding leaves ongoing work alone and cannot overdraw an empty basket', () => {
  const s = {...newGame(0),fish:1,task:'wood',progress:3400}
  assert.ok(takeFish(s))
  assert.equal(takeFish(s),false)
  assert.equal(s.fish,0)
  assert.equal(advance(s,1600).wood,3)
})

test('one feeding can free several rounds, including a partial final catch', () => {
  const s = {...newGame(0),fish:250}
  s.levels.pier = 5
  assert.ok(takeFish(s,50))
  assert.equal(backup(s).fish,200)
  selectTask(s,'fish')
  assert.equal(advance(s,32000).fish,48)
  assert.equal(s.task,'fish')
  assert.equal(advance(s,40000).fish,2)
  assert.equal(s.task,null)
  assert.equal(s.fish,250)
})

test('feeding rejects invalid quantities without partially spending the stock', () => {
  const s = newGame(0)
  for (const n of [0,-1,1.5,NaN,Infinity,'2',null,s.fish+1]) {
    assert.equal(takeFish(s,n),false)
    assert.equal(s.fish,5)
  }
  assert.ok(takeFish(s,5))
  assert.equal(s.fish,0)
})

function afterWatch() {
  const s=trialWatch(newGame(150000))
  Object.assign(s.journal,{glass:150000,shore:150000,cat:150000,return:150000,cup:150000})
  return s
}

test('chapters require the watch, construction, two catch seasons and the right tide or sky', () => {
  assert.equal(nextStep(newGame(0)),undefined)
  const s=afterWatch()
  assert.equal(available(s,nextStep(s)),false)
  s.levels.pier=1
  assert.equal(available(s,nextStep(s)),false)
  s.task='fish'
  advance(s,158000)
  assert.ok(investigate(s,'bottle',false))
  assert.equal(investigate(s,'shell',false),false)
  advance(s,at(2,7))
  assert.ok(investigate(s,'shell',false))
  assert.equal(investigate(s,'herb',false),false)
  s.plot=1
  assert.ok(investigate(s,'herb',false))
  assert.equal(investigate(s,'dream',true),false)
  advance(s,at(2,21))
  assert.ok(investigate(s,'dream',true))
  assert.ok(investigate(s,'copies',true))
  advance(s,at(3,10))
  assert.ok(investigate(s,'steps',false))
  assert.ok(investigate(s,'rubbing',false))
  assert.equal(investigate(s,'scope',true),false)
  s.plot=2
  assert.equal(investigate(s,'scope',true),false)
  assert.equal(investigate(s,'coast',true),false)
})

// Chapter VII uses the boat and a real stay instead of diary actions alone.
const shoreChapters=chapters.slice(0,5)
for (const [index,chapter] of shoreChapters.entries()) {
  test(chapter.title + ' – each observation survives backup and opens only the next action', () => {
    let s=afterWatch()
    Object.assign(s,{plot:2,store:5,task:'fish'})
    s.levels.pier=1
    advance(s,158000)
    for (const step of chapters.slice(0,index+1).flatMap(c=>c.steps)) {
      if (step.key==='scope') advance(s,at(6,1))
      const current=nextStep(s)
      assert.equal(current.key,step.key)
      if (!current.matches(calendar(s.elapsed))) {
        assert.equal(investigate(s,step.key,current.inside),false)
        const next=nextWindow(s.elapsed,current.matches)
        advance(s,next-1)
        assert.equal(available(s,current),false)
        advance(s,next)
      }
      assert.equal(investigate(s,step.key,!current.inside),false)
      assert.ok(investigate(s,step.key,current.inside))
      assert.equal(investigate(s,step.key,current.inside),false)
      const restored=backup(s)
      assert.deepEqual(restored,s)
      s=restored
    }
    assert.equal(nextStep(s)?.key,shoreChapters[index+1]?.steps[0].key)
  })
}

test('old catches are dated once and invalid observations cannot unlock later chapters', () => {
  const s=afterWatch()
  s.levels.pier=1
  s.journal.fish=8000
  assert.equal(backup(s).journal.catch0,8000)
  for (const invalid of [{catch1:8000},{coast:150000},{bottle:150000,shell:150000}]) {
    assert.equal(backup({...s,journal:{...s.journal,...invalid}}),null)
  }
  Object.assign(s.journal,{bottle:150000,shell:150000,coast:150000})
  restoreJournal(s)
  assert.equal(nextStep(s).key,'shell')
  assert.equal(s.journal.coast,undefined)
})

test('frozen frames share tides and lunar darkness and have a longer summer day', () => {
  const frame=createSceneFrame(), view=viewport(1440,900)
  const draw=(d,h)=>frame.step(1000,view,{...newGame(0),elapsed:at(d,h),motion:false})
  assert.equal(draw(2,0).sky.moonlight,0)
  assert.equal(draw(4,0).sky.moonlight,1)
  assert.ok(draw(6,18).sky.daylight>draw(16,18).sky.daylight)
  assert.equal(draw(2,10).date.drop,6)
  assert.equal(draw(2,10).time,0)
})

test('clock follows the visible sun through twilight in every season', () => {
  const frame=createSceneFrame(), view=viewport(390,844)
  const s=newGame(0)
  for (const day of [2,6,11,16]) {
    for (let minute=0;minute<1440;minute++) {
      s.elapsed=at(day,0)+minute*1000
      assert.equal(clock(s).sun,frame.step(0,view,s).sky.sunAlpha>0)
    }
  }
  assert.equal(clock({elapsed:at(6,19)}).sun,true)
  assert.equal(clock({elapsed:at(16,18)}).sun,false)
})

test('only high water after both the pier and the first catch leaves a trace', () => {
  for (const last of ['pier','fish']) {
    const s=afterWatch()
    s.levels.pier=1
    const late=at(2,1)
    Object.assign(s.journal,{pier:150000,fish:150000,[last]:late})
    advance(s,late)
    const restored=backup(s)
    assert.equal(investigate(restored,'bottle',false),false)
    advance(restored,at(3,1))
    assert.ok(investigate(restored,'bottle',false))
    assert.equal(restored.journal.bottleTrace,at(2,19))
    assert.deepEqual(backup(restored),restored)
    restored.journal.bottleTrace=150000
    assert.equal(backup(restored),null)
  }
})

test('a missed tide survives multiple capped returns without completing the next step', () => {
  let s=afterWatch()
  s.levels.pier=1
  Object.assign(s.journal,{fish:8000,bottle:150000})
  const first=at(2,7)
  advance(s,first-1)
  assert.equal(available(s,nextStep(s)),false)
  advance(s,at(2,13))
  for (let i=0;i<4;i++) {
    const start=s.elapsed
    advance(s,s.savedAt+2*OFFLINE_LIMIT)
    assert.equal(s.elapsed,start+OFFLINE_LIMIT)
    s=backup(s)
    assert.equal(nextStep(s).key,'shell')
    assert.equal(observationTime(s,nextStep(s)),first)
    assert.equal(investigate(s,'shell',true),false)
    assert.equal(investigate(s,'herb',false),false)
  }
  assert.ok(investigate(s,'shell',false))
  assert.equal(investigate(s,'shell',false),false)
  assert.equal(s.journal.shell,s.elapsed)
  assert.equal(s.journal.shellTrace,first)
  assert.deepEqual(backup(s),s)
  delete s.journal.shellTrace
  assert.equal(backup(s),null)
})

// Use the normal purchases from checks/economy.mjs. The watch is open for
// one minute per visit, always starting at 19:30 or 07:30 island time.
for (const interval of [HOUR,8*HOUR]) {
  test('one-minute visits every '+interval/HOUR+' h reach the second coast from a new watch', t => {
    let s=newGame(0)
    for (let visit=0;visit<=2500*HOUR && s.journal?.coast===undefined;visit+=interval) {
      advance(s,visit)
      if (!s.light) {
        selectTask(s,'light')
        advance(s,visit+36000)
      }
      provision(s,'oil')
      if (interval>HOUR) provision(s,'store')
      for (const key of ['lens','axe','pier']) while (buy(s,key)) {}
      if (interval===HOUR) provision(s,'store')
      provision(s,'garden')
      provision(s,'greenhouse')
      const task=s.wood<2*s.fish?'wood':'fish'
      if (task!==s.task) selectTask(s,task)
      const clue=readyClue(s)
      if (clue) assert.ok(observe(s,clue,clue!=='three' && clue!=='shore'))
      while (available(s,nextStep(s))) {
        const step=nextStep(s)
        assert.ok(investigate(s,step.key,step.inside))
        assert.ok(step.matches(calendar(s.journal[step.key+'Trace']??s.elapsed)))
        assert.equal(investigate(s,step.key,step.inside),false)
      }
      advance(s,visit+60000)
      s=backup(s)
    }
    assert.ok(s.journal.coast,nextStep(s)?.key)
    assert.ok(s.journal.dreamTrace)
    if (interval===8*HOUR) assert.ok(s.journal.shellTrace)
    t.diagnostic('Second coast after '+(s.journal.coast/HOUR).toFixed(2)+' h')
  })
}
