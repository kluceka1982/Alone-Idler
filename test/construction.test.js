import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, buy, income, OFFLINE_LIMIT, reward, selectTask } from '../src/game/rules.js'
import { capacity, HOUR, oilCapacity, provision } from '../src/game/supplies.js'
import { barrelFull, buildQuote, projects, reserveBuild, slots, startBuild } from '../src/game/construction.js'
import { exportProgress, importProgress, newGame } from '../src/game/state.js'
import { dryTime } from '../src/game/weather.js'
import { make } from '../checks/workshopFixture.mjs'
import { atBay } from '../checks/bayFixture.mjs'

const backup = s=>importProgress(exportProgress(s,false),false)
const stocked = ()=>({...newGame(0),wood:4500,fish:2250,coins:9000,store:2,
  levels:{axe:2,pier:1,lens:0},journal:{wood:0,pier:0}})

test('each site has a prerequisite, charges once and survives a reload before and after completion',()=>{
  for (const [key,item] of Object.entries(projects)) {
    const s=stocked()
    Object.assign(s,{store:3,plot:1,wood:13500,fish:6750,coins:27000})
    s.levels.pier=3
    if(item.duration>8*HOUR) {
      if(key==='observatory' || key==='chartroom') Object.assign(s,atBay())
      else s.elapsed=44*HOUR
      Object.assign(s,{store:5,plot:2,wood:100000,fish:50000,coins:200000})
      s.levels.pier=4
      if(key==='boathouse' || key==='rowboat') s.built.landing=12*HOUR
      if(key==='breakwater') Object.assign(s.built,{landing:12*HOUR,boathouse:44*HOUR,depot:24*HOUR})
      if(key==='rowboat') {
        s.built.boathouse=44*HOUR
        make(s,'bench')
      }
    }
    if (key==='herbs') {
      s.elapsed=HOUR
      s.built.barrel=HOUR
    }
    assert.ok(buildQuote(newGame(0),key).blocked)
    assert.equal(startBuild({...s,wood:0},key),false)
    const before=structuredClone(s)
    assert.ok(startBuild(s,key))
    assert.equal(startBuild(s,key),false)
    assert.equal(s.jobs[key],before.elapsed+item.duration)
    for(const [k,n] of Object.entries(item.price)) assert.equal(s[k],before[k]-n)
    while(item.duration-1-s.savedAt>OFFLINE_LIMIT) advance(s,s.savedAt+OFFLINE_LIMIT)
    advance(s,item.duration-1)
    assert.deepEqual(backup(s),s)
    assert.equal(s.built[key],undefined)
    advance(s,item.duration)
    assert.equal(s.built[key],before.elapsed+item.duration)
    assert.equal(startBuild(s,key),false)
    assert.deepEqual(backup(s),s)
  }
})

test('old plot timer migrates with all its remaining time and preserves existing levels',()=>{
  const s=stocked()
  delete s.built
  delete s.jobs
  delete s.queued
  delete s.rainWater
  s.elapsed=9*HOUR
  s.readyAt=10*HOUR
  s.gameVersion='0.29.8'
  const migrated=backup(s)
  assert.deepEqual(migrated.jobs,{garden:10*HOUR})
  assert.deepEqual(migrated.levels,s.levels)
  assert.ok(startBuild(migrated,'hut'))
  const report={}
  advance(migrated,HOUR,report)
  assert.deepEqual(report.completed.map(item=>item.name),['Gartenbeet','Kleine Vorratshütte'])
  assert.equal(oilCapacity(migrated),15)
  assert.ok(provision(migrated,'oil'))
  assert.equal(migrated.oil,15)
  assert.deepEqual(backup(migrated),migrated)
})

test('one slot until store level two, two thereafter, one cancellable reservation and no advance payment',()=>{
  const s=stocked()
  s.store=1
  assert.ok(provision(s,'store'))
  assert.equal(slots(s),1)
  assert.equal(buy(s,'lens'),false)
  const before=structuredClone(s)
  assert.ok(reserveBuild(s,'lens'))
  assert.equal(reserveBuild(s,'shelter'),false)
  assert.ok(reserveBuild(s,'lens'))
  assert.deepEqual(s,before)
  assert.ok(reserveBuild(s,'lens'))
  assert.deepEqual(backup(s),s)
  advance(s,30*60000)
  assert.equal(slots(s),2)
  assert.equal(s.jobs.lens,35*60000)
  assert.equal(s.queued,null)
  assert.equal(s.fish,before.fish-10)
  assert.ok(startBuild(s,'rack'))
  assert.equal(startBuild(s,'barrel'),false)
  assert.equal(capacity(s,'fish'),2250)
  advance(s,42*60000)
  assert.equal(capacity(s,'fish'),2588)
  assert.equal(income(s),4)
})

test('offline reservation starts at the first affordable work round, including after a long absence',()=>{
  const s={...newGame(0),wood:20,fish:8,coins:40,journal:{wood:0},light:0}
  assert.ok(buy(s,'pier'))
  assert.ok(reserveBuild(s,'shelter'))
  advance(s,300000)
  assert.equal(s.queued,'shelter')
  assert.equal(s.journal.pier,300000)
  selectTask(s,'wood')
  const live=backup(s)
  advance(s,OFFLINE_LIMIT*2)
  for(let t=300000;t<300000+OFFLINE_LIMIT;) {
    t=Math.min(t+7231,300000+OFFLINE_LIMIT)
    advance(live,t)
  }
  assert.equal(capacity(s,'wood'),575)
  assert.equal(s.built.shelter,300000+20*5000+360000)
  assert.deepEqual(s,{...live,savedAt:s.savedAt})
})

test('a running task uses the old pier through the last construction round, then the new pier',()=>{
  const s=stocked()
  s.levels.pier=0
  s.fish=8
  delete s.journal.pier
  assert.ok(buy(s,'pier'))
  selectTask(s,'fish')
  advance(s,299999)
  assert.equal(reward(s,'fish'),2)
  assert.equal(s.journal.pier,undefined)
  advance(s,304000)
  assert.equal(s.fish,37*2+4)
  assert.equal(s.task,'fish')
  assert.equal(s.journal.pier,300000)
})

test('the barrel counts rain only after completion, consistently online and offline',()=>{
  const s=stocked()
  startBuild(s,'barrel')
  const live=structuredClone(s)
  const start=s.jobs.barrel
  advance(s,start)
  assert.equal(s.rainWater,0)
  advance(s,2*HOUR)
  for(let i=1000;i<=2*HOUR;i+=1000) advance(live,i)
  assert.equal(s.rainWater,Math.min(barrelFull,2*HOUR-start-dryTime(start,2*HOUR)))
  assert.ok(s.rainWater>0)
  assert.deepEqual(s,live)
  assert.deepEqual(backup(s),s)
})

test('invalid construction data cannot create free upgrades or overbook slots',()=>{
  for(const patch of [{jobs:{pier:0}},{jobs:{lens:300001}},{jobs:{axe:12}},{jobs:{pier:1,lens:1}},
      {queued:'oil'},{queued:'unknown'},{queued:'pier',jobs:{pier:2}},{rainWater:1},
      {built:{shelter:0}},{jobs:{hut:1}},{jobs:null},{built:[]},{jobs:{garden:1}}]) {
    assert.equal(backup({...newGame(0),...patch}),null)
  }
})
