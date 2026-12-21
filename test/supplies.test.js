import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, selectTask, OFFLINE_LIMIT } from '../src/game/rules.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { capacity, provision, quote, HOUR, oilSlots } from '../src/game/supplies.js'

test('oil is prepared in affordable batches and refills exactly on the last lit tick', () => {
  const s = { ...newGame(0), light:1, wood:100, fish:14, cycle:9999 }
  assert.equal(quote(s,'oil').amount,2)
  assert.ok(provision(s,'oil'))
  assert.deepEqual([s.wood,s.fish,s.oil],[80,4,2])
  assert.equal(provision(s,'oil'),false)
  const report = {}
  assert.equal(advance(s,1,report).coins,2)
  assert.deepEqual([s.light,s.oil,report.used],[100,1,1])
  assert.equal(advance(s,2000001,report).coins,400)
  assert.deepEqual([s.light,s.oil,report.dark],[0,0,0])
  s.fish = 50
  assert.ok(provision(s,'oil'))
  assert.equal(s.oil,3)
  assert.equal(provision(s,'oil'),false)
  assert.equal(advance(s,2010001,report).coins,0)
  assert.equal(report.dark,10000)
  assert.equal(s.oil,3)
  selectTask(s,'light')
  advance(s,2016001)
  assert.equal(s.light,20)
})

test('old light pays before maintenance at the same instant, even with reserves', () => {
  for (const light of [0,1,80]) {
    const s = { ...newGame(0), light, oil:1, cycle:4000, task:'light' }
    const gains = advance(s,6000)
    assert.equal(gains.coins,light ? 2 : 0)
    assert.equal(s.light,light === 1 ? 100 : light === 0 ? 20 : 99)
    assert.equal(s.oil,light === 1 ? 0 : 1)
    assert.equal(gains.light,light === 1 ? 0 : 20)
  }
})

test('eight hours of maximum production fit in the final store from empty', () => {
  assert.equal(OFFLINE_LIMIT,8 * HOUR)
  for (const [task,amount] of [['fish',43200],['wood',74880]]) {
    const s = { ...newGame(0), task, fish:0, wood:0, coins:0, light:100, plot:2, store:5,
      oil:oilSlots[2], levels:{axe:5,pier:5,lens:5} }
    const report = {}
    const gains = advance(s,12 * HOUR,report)
    assert.equal(gains[task],amount)
    assert.equal(gains.coins,34560)
    assert.equal(s.elapsed,8 * HOUR)
    assert.equal(report.capped,true)
    assert.equal(report.dark,0)
    assert.equal(report.used,28)
    assert.equal(advance(s,12 * HOUR).coins,0)
  }
})

test('one jump and irregular online updates agree on gains, findings, idle time and timers', () => {
  for (const task of ['wood','fish','light',null]) {
    const s = { ...newGame(0), store:2, jobs:{garden:7200571}, cycle:9473, task, progress:task ? 4586 : 0,
      light:task === 'light' ? 0 : 47, oil:3, journal:{map:0,three:0} }
    const online = structuredClone(s)
    const totals = {wood:0,fish:0,light:0,coins:0}
    const times = { idle:0,dark:0,used:0,lostCoins:0 }
    const report = {}
    const end = OFFLINE_LIMIT - 271
    const gains = advance(s,end,report)
    for (let t=0; t<end;) {
      t = Math.min(end,t + 307 + t % 7919)
      const part = {}
      const chunk = advance(online,t,part)
      for (const k in totals) totals[k] += chunk[k]
      for (const k in times) times[k] += part[k]
    }
    assert.deepEqual(online,s)
    assert.deepEqual(totals,gains)
    for (const k in times) assert.equal(times[k],report[k])
    assert.equal(report.tide,true)
    assert.equal(report.finished,'garden')
    assert.equal(s.journal.garden,7200571)
    advance(s,end,report)
    assert.equal(report.tide,false)
    assert.equal(report.finished,undefined)
  }
})

test('the two projects unlock store levels in order and survive backups mid-build', () => {
  let s = newGame(0)
  const fill = () => {
    for (const k of ['wood','fish','coins']) s[k] = capacity(s,k)
  }
  for (const [key,hours] of [['garden',10],['greenhouse',40]]) {
    fill()
    assert.equal(provision(s,key),false)
    for (let i=0;i<2;i++) {
      fill()
      assert.ok(provision(s,'store'))
      advance(s,s.jobs.store)
    }
    fill()
    assert.equal(provision(s,'store'),false)
    assert.ok(provision(s,key))
    const end = s.elapsed + hours * HOUR
    assert.equal(s.jobs[key],end)
    fill()
    assert.equal(provision(s,key),false)
    const imported = importProgress(exportProgress(s,false),false)
    assert.deepEqual(imported,s)
    s = imported
    while (s.elapsed < end-1) advance(s,Math.min(end-1,s.savedAt+OFFLINE_LIMIT))
    assert.equal(s.journal?.[key],undefined)
    advance(s,end)
    assert.equal(s.journal[key],end)
    assert.equal(s.jobs[key],undefined)
  }
  assert.ok(provision(s,'store'))
  assert.equal(provision(s,'store'),false)
})

test('invalid new data and unknown schemas cannot be imported', () => {
  for (const invalid of [{store:6},{plot:2},{readyAt:1},{store:2,readyAt:11*HOUR},{oil:4},{schema:3}]) {
    assert.equal(importProgress(exportProgress({...newGame(0),...invalid},false),false),null)
  }
})
