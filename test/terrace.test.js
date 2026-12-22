import test from 'node:test'
import assert from 'node:assert/strict'
import { calendar, DAY, DAYS_PER_YEAR } from '../src/game/calendar.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { barrelFull, buildQuote, projects, wateringCan } from '../src/game/construction.js'
import { capacity, HOUR, provision, quote, smokeLimit } from '../src/game/supplies.js'
import { album, albumStatus, collectFind, completePage } from '../src/game/collections.js'
import { createLeisure, unavailable } from '../src/game/leisure.js'
import { weatherAt } from '../src/game/weather.js'
import { prepareTime } from '../src/game/time.js'

const backup=s=>importProgress(exportProgress(s,false),false)
const island=()=>({...newGame(0),elapsed:8*HOUR,plot:2,store:5,levels:{pier:3,lens:0,axe:0},
  autoSleep:false,light:0,wood:30000,fish:30000,coins:90000})

test('old watches unlock sites through existing levels without repeating the garden or the first catch',()=>{
  const old={...island(),gameVersion:'0.31.1',built:{barrel:HOUR},journal:{garden:5*HOUR}}
  for(const key of ['watered','smoked','smokeUntil']) delete old[key]
  const s=backup(old)
  assert.deepEqual(s.built,old.built)
  assert.deepEqual(s.journal,old.journal)
  assert.deepEqual([s.watered,s.smoked,s.smokeUntil],[0,0,0])
  for(const [key,hours] of Object.entries({arbor:2,hive:3,herbs:4,wall:5,nets:6,smokehouse:8})) {
    assert.equal(buildQuote(s,key).available,true)
    assert.equal(projects[key].duration,hours*HOUR)
  }
  assert.ok(buildQuote({...s,built:{}},'herbs').blocked)
  assert.ok(buildQuote({...s,plot:0},'herbs').blocked)
  assert.ok(buildQuote({...s,levels:{pier:2}},'nets').blocked)
  for(const key of ['wall','smokehouse']) assert.ok(buildQuote({...s,store:2},key).blocked)
})

test('nets work once at peak high water, only after completion, with no catches credited to the keeper',()=>{
  const s={...island(),jobs:{nets:8*HOUR+150000},fish:0}
  assert.equal(advance(s,150000).fish,0)
  assert.equal(advance(s,150000+DAY-1).fish,0)
  assert.equal(advance(s,150000+DAY).fish,30)
  assert.equal(advance(s,150000+DAY).fish,0)
  assert.equal(s.journal,undefined)
  s.fish=capacity(s,'fish')-1
  advance(s,150000+2*DAY-1)
  selectTask(s,'fish')
  assert.equal(advance(s,150000+2*DAY).fish,1)
  assert.equal(s.task,null)
  assert.equal(advance(s,150000+3*DAY).fish,0)
  assert.equal(s.journal,undefined)
  assert.deepEqual(backup(s),s)
})

test('rain barrel, automatic watering, smoking and 20 net hauls agree across pause, reload and offline cap',()=>{
  const s={...island(),built:{barrel:HOUR,herbs:6*HOUR,nets:7*HOUR,smokehouse:8*HOUR},rainWater:barrelFull}
  assert.ok(provision(s,'smoke'))
  s.paused=true
  prepareTime(s,60000)
  advance(s,60000)
  assert.equal(s.smokeUntil-s.elapsed,DAY)
  s.paused=false
  const live=backup(s)
  advance(live,60000+690000)
  assert.equal(live.rainWater,barrelFull-wateringCan)
  assert.equal(calendar(live.watered).hours,7)
  const report={}
  advance(s,60000+2*OFFLINE_LIMIT,report)
  for(let t=live.savedAt;t<60000+OFFLINE_LIMIT;) {
    t=Math.min(t+17499,60000+OFFLINE_LIMIT)
    advance(live,t)
  }
  assert.equal(report.netFish,600)
  assert.equal(report.smoked,2000)
  assert.deepEqual(s,{...live,savedAt:s.savedAt})
  assert.deepEqual(backup(s),s)
})

test('only an explicit batch spends fish, and only the next raft shift uses the finished credit',()=>{
  const s=island()
  assert.equal(provision(s,'smoke'),false)
  s.built.smokehouse=s.elapsed
  assert.ok(provision(s,'smoke'))
  assert.equal(s.fish,29000)
  assert.equal(provision(s,'smoke'),false)
  advance(s,DAY-1)
  assert.equal(s.smoked,0)
  assert.deepEqual(backup(s),s)
  advance(s,DAY)
  assert.equal(s.smoked,2000)
  assert.equal(s.fish,29000)
  assert.deepEqual(quote(s,'provisions').costs,[['fish',18000],['coins',17280]])
  assert.equal(provision({...s,fish:17999},'provisions'),false)
  assert.ok(provision(s,'provisions'))
  assert.equal(s.fish,11000)
  assert.equal(s.smoked,0)
  assert.deepEqual(quote(s,'provisions').costs,[['fish',20000],['coins',17280]])
  for(let i=0;i<10;i++) {
    assert.ok(provision(s,'smoke'))
    advance(s,s.savedAt+DAY)
  }
  assert.equal(s.smoked,smokeLimit)
  assert.equal(provision(s,'smoke'),false)
  assert.deepEqual(backup(s),s)
  assert.deepEqual(quote(s,'provisions').costs,[['coins',17280]])
  assert.ok(provision(s,'provisions'))
  assert.equal(s.fish,1000)
  assert.deepEqual(backup(s),s)
})

test('impossible production balances and deadlines are refused on import',()=>{
  const s=island()
  for (const patch of [{watered:1},{smoked:2000},{smokeUntil:s.elapsed+DAY}])
    assert.equal(backup({...s,...patch}),null)
  s.built.smokehouse=s.elapsed
  for (const patch of [{smoked:2000},{smoked:1},{smoked:-2000},{smoked:22000},
    {smokeUntil:s.elapsed},{smokeUntil:s.elapsed+DAY+1},{smokeUntil:s.elapsed+1}])
    assert.equal(backup({...s,...patch}),null)
})

test('all four hive pages can be revisited outside their season, without losing the original bead',()=>{
  const s=island()
  assert.equal(collectFind(s,'bee0',false),false)
  const full=Object.fromEntries(album({},0).map(f=>[f.key,0]))
  s.built.hive=s.elapsed
  assert.equal(album(full,0,s.built).length,9)
  assert.ok(completePage(full,0))
  assert.equal(collectFind(s,'bee0',false),false)
  advance(s,OFFLINE_LIMIT)
  assert.ok(albumStatus(s).every(page=>page.traces.length===1 && !page.count))
  for(let season=0;season<4;season++) {
    const key='bee'+season
    assert.equal(collectFind(s,key,true),false)
    assert.ok(collectFind(s,key,false))
    assert.equal(calendar(s.journal[key+'Trace']).season,season)
    assert.equal(collectFind(s,key,false),false)
  }
  assert.deepEqual(backup(s),s)
  assert.equal(backup({...s,built:{}}),null)
  s.journal.bee1Trace++
  assert.equal(backup(s),null)
})

test('herbs and the covered seat unlock independently, with shelter for a cat in a shower',()=>{
  const s=island()
  assert.ok(unavailable(s,'mint',{}))
  assert.ok(unavailable(s,'covered',{}))
  s.built={herbs:6*HOUR,barrel:HOUR}
  assert.ok(unavailable(s,'coveredTea',{}))
  assert.equal(unavailable(s,'mint',{}),'')
  assert.equal(unavailable(s,'balm',{storm:1}),'')
  s.built.arbor=4*HOUR
  for(const key of ['covered','coveredRead','coveredTea']) {
    assert.equal(unavailable(s,key,{rain:1}),'')
    assert.ok(unavailable(s,key,{rain:1,storm:1}))
  }
  for(let i=0;i<3600 && weatherAt(s.elapsed).rain<.2;i++) s.elapsed+=1000
  assert.ok(weatherAt(s.elapsed).rain>.1)
  const leisure=createLeisure(s)
  assert.ok(leisure.start('coveredRead'))
  assert.equal(leisure.cat.visit.place,'arbor')
  advance(s,6000)
  leisure.step(false)
  assert.equal(s.journal.drySeat,s.elapsed)
  assert.equal(leisure.current.key,'coveredRead')
  leisure.stop()
  assert.deepEqual(backup(s),s)
})

test('small stories are dated once, and do not advance the main story',()=>{
  const s={...island(),journal:{wood:0},built:{hive:8*HOUR,shelter:HOUR}}
  selectTask(s,'wood')
  advance(s,OFFLINE_LIMIT)
  assert.equal(s.journal.glove,8*HOUR+5000)
  assert.equal(calendar(s.journal.honey).season,2)
  assert.equal(calendar(s.journal.pawprints).season,3)
  const notes={...s.journal}
  for(let i=0;i<9;i++) advance(s,s.savedAt+OFFLINE_LIMIT)
  assert.deepEqual(s.journal,{...notes,birthday:10*DAYS_PER_YEAR*DAY})
  assert.deepEqual(backup(s),s)
})
