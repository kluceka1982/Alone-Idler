import { make } from '../checks/workshopFixture.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { yearEnd, yearOf, DAY } from '../src/game/calendar.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { HOUR, provision } from '../src/game/supplies.js'
import { craft, furniture, furnish, planTitle, recipes, selectPlan, startPlan, volumeYears } from '../src/game/workshop.js'

const backup = s => importProgress(exportProgress(s,false),false)
const stocked = () => ({
  ...newGame(0), elapsed:80*HOUR, plot:2, store:5, wood:120000, fish:60000, coins:240000,
  levels:{axe:5,pier:5,lens:5}, light:100, oil:29, journal:{greenhouse:70*HOUR},
})
function ready() {
  const s = stocked()
  s.elapsed-=HOUR
  make(s,'bench')
  assert.ok(craft(s,'binding',1))
  return s
}

test('greenhouse unlocks the bench and each piece is paid for just once', () => {
  const s = stocked()
  assert.equal(craft({...s,plot:1},'bench'),false)
  assert.equal(craft(s,'rug'),false)
  assert.equal(furnish(s,'rug'),false)
  for (const key of ['bench',...furniture]) {
    const before = structuredClone(s)
    for (const [k,n] of Object.entries(recipes[key].price)) {
      const short = structuredClone(s)
      short[k] = n-1
      assert.equal(craft(short,key),false)
      assert.deepEqual(short,{...before,[k]:n-1})
    }
    make(s,key)
    for (const [k,n] of Object.entries(recipes[key].price)) assert.equal(s[k],before[k]-n)
    const paid = structuredClone(s)
    assert.equal(craft(s,key),false)
    if (key !== 'bench') {
      assert.ok(furnish(s,key))
      assert.equal(s.workshop.pieces[key].shown,false)
      assert.deepEqual(backup(s),s)
      assert.ok(furnish(s,key))
    }
    assert.deepEqual(s,paid)
  }
})

test('old notes can be bound retroactively and only closed years can be bound once', () => {
  const s = stocked()
  delete s.workshop
  const restored = backup(s)
  assert.deepEqual(restored,{...s,workshop:null})
  make(restored,'bench')
  assert.equal(startPlan(restored,'fish',5000,'Heringe'),false)
  assert.deepEqual(volumeYears(restored),[9,1])
  const before = structuredClone(restored)
  for (const n of [0,2,11,12,'9',NaN]) assert.equal(craft(restored,'binding',n),false)
  assert.deepEqual(restored,before)
  assert.ok(craft(restored,'binding',9))
  const bound = structuredClone(restored)
  assert.equal(craft(restored,'binding',9),false)
  assert.deepEqual(restored,bound)
  assert.deepEqual(backup(restored),bound)
})

test('midnight separates exact catches and partial baskets, while light covers the preceding interval', () => {
  const s = ready()
  const boundary = yearEnd(11)
  assert.equal(yearOf(boundary-1),11)
  assert.equal(yearOf(boundary),12)
  s.elapsed = boundary-16000
  s.fish = 60750-17
  selectTask(s,'fish')
  advance(s,20000)
  assert.deepEqual(s.workshop.years[11],{fish:12,wood:0,ships:0,lit:16000})
  assert.deepEqual(s.workshop.years[12],{fish:5,wood:0,ships:0,lit:4000})
  assert.equal(s.task,null)
  assert.ok(craft(s,'binding',11))
  assert.deepEqual(backup(s),s)
})

test('paused plans resume without counting earlier work or incoming cargo', () => {
  const s = ready()
  assert.ok(provision(s,'buoys'))
  assert.ok(startPlan(s,'fish',5000,'Am Steg'))
  assert.equal(startPlan(s,'fish',7000,'Zweiter Korb'),false)
  s.fish = 0
  selectTask(s,'fish')
  advance(s,8000)
  assert.ok(startPlan(s,'lit',8,'Am Licht'))
  advance(s,DAY)
  assert.equal(s.workshop.plans[0].progress,12)
  assert.equal(s.workshop.plans[1].progress,DAY-8000)
  assert.equal(s.workshop.years[11].fish,DAY/8000*12)
  assert.equal(s.workshop.years[11].ships,1)
  assert.ok(selectPlan(s,1))
  advance(s,2*DAY)
  assert.equal(s.workshop.plans[1].progress,DAY-8000)
  assert.deepEqual(backup(s),s)
  assert.ok(selectPlan(s,0))
  const report = {}
  advance(s,2*DAY+OFFLINE_LIMIT,report)
  assert.equal(report.plan,'fish')
  assert.equal(s.workshop.active,null)
  assert.equal(s.workshop.plans[0].finished,80*HOUR+2*DAY+416*8000)
  assert.equal(selectPlan(s,0),false)
  assert.deepEqual(backup(s),s)
  advance(s,s.savedAt,report)
  assert.equal(report.plan,undefined)
})

test('all goals finish at the same instant online and offline, past the eight-hour cap', () => {
  for (const [kind,amount,time] of [['fish',5000,417*8000],['wood',10000,770*5000],['lit',8,8*HOUR],['ships',20,10*DAY]]) {
    const s = ready()
    assert.ok(provision(s,'buoys'))
    assert.ok(provision(s,'provisions'))
    assert.ok(startPlan(s,kind,amount,'Mein Vorhaben'))
    selectTask(s,kind==='fish'?'fish':'wood')
    const live = structuredClone(s)
    const report = {}
    advance(s,16*HOUR,report)
    for (let t=0;t<OFFLINE_LIMIT;) advance(live,t=Math.min(OFFLINE_LIMIT,t+7921))
    live.savedAt = s.savedAt
    assert.deepEqual(live,s)
    assert.equal(report.plan,kind)
    assert.equal(s.workshop.plans[0].finished,80*HOUR+time)
    assert.equal(s.workshop.active,null)
    assert.deepEqual(backup(s),s)
    assert.ok(startPlan(s,kind,amount,'Noch einmal'))
    assert.equal(s.workshop.plans[1].progress,0)
  }
})

test('darkness and a full store halt the corresponding goals', () => {
  const s = ready()
  s.oil = 0
  s.light = 1
  assert.ok(startPlan(s,'lit',8,'Die lange Nacht'))
  advance(s,HOUR)
  assert.equal(s.workshop.plans[0].progress,10000)
  assert.ok(startPlan(s,'wood',10000,'Die Kiefern'))
  s.wood = 121499
  selectTask(s,'wood')
  advance(s,2*HOUR)
  assert.equal(s.workshop.plans[1].progress,1)
})

test('default goals follow the game language while explicit names survive a backup', () => {
  const s = ready()
  assert.ok(startPlan(s,'wood',10000))
  assert.ok(startPlan(s,'fish',5000,'Fishing'))
  const [wood,fish] = backup(s).workshop.plans
  assert.equal(wood.defaultTitle,true)
  assert.equal(planTitle({...wood,title:'Gather wood'}),'Holz sammeln')
  assert.equal(planTitle(fish),'Fishing')
  assert.equal(planTitle({kind:'fish',title:'Fishing'}),'Fischen')
  assert.equal(planTitle({kind:'lit',title:'Fishing'}),'Fishing')
})

test('broken workshop backups and invalid goals are rejected', () => {
  const s = ready()
  for (const args of [['wood',0,'Test'],['fish',Infinity,'Test'],['lit',8,' '],['ships',20,'x'.repeat(49)],['toString',8,'Test']]) {
    assert.equal(startPlan(s,...args),false)
  }
  assert.ok(startPlan(s,'wood',10000,'Ein Vorrat'))
  advance(s,10000)
  const w = s.workshop
  for (const patch of [{pieces:{rug:1}}, {pieces:{fake:true}}, {bound:[1,1]}, {bound:[11]}, {bound:[]},
    {years:{11:{lit:10001,wood:0,fish:0,ships:0}}}, {active:1}, {plans:[null]},
    {plans:[{...w.plans[0],progress:1}]}, {plans:[{...w.plans[0],title:1}]},
    {plans:[{...w.plans[0],defaultTitle:'no'}]}]) {
    assert.equal(backup({...s,workshop:{...w,...patch}}),null)
  }
})

test('a long watch keeps hundreds of distinct volumes and one continuous light goal', () => {
  const s = ready()
  assert.ok(startPlan(s,'lit',2500,'Mein langes Licht'))
  for (let i=0;i<313;i++) {
    s.light = 100
    s.oil = 29
    advance(s,s.savedAt+OFFLINE_LIMIT)
    const year = yearOf(s.elapsed)-1
    s.wood = s.fish = 50000
    assert.ok(craft(s,'binding',year))
  }
  assert.equal(s.workshop.plans[0].finished,2580*HOUR)
  assert.equal(s.workshop.bound.length,314)
  assert.equal(s.workshop.years[300].lit,8*HOUR)
  assert.deepEqual(backup(s),s)
})
