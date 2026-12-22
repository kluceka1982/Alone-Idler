import assert from 'node:assert/strict'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { advance, buy, isFull, selectTask, OFFLINE_LIMIT } from '../src/game/rules.js'
import { capacity, HOUR, provision, services, SERVICE_SHIFT } from '../src/game/supplies.js'
import { projects, reserveBuild } from '../src/game/construction.js'
import { craft, volumeYears } from '../src/game/workshop.js'
import { createLeisure, unavailable } from '../src/game/leisure.js'
import { clueAt, observe, readyClue } from '../src/game/watch.js'
import { available, firstWindow, investigate, nextStep } from '../src/game/chapters.js'

const checkpoints = [10, 100, 500, 2500]
const hours = ms => (ms / HOUR).toFixed(2)
assert.equal(OFFLINE_LIMIT, 8 * HOUR)

// No gifts or synthetic resources. The only decisions are made at visits.
// A checkpoint between visits reads the totals without a new action.
function simulate(interval, build, coast = false, expand = false, activeStart = false, prepared = false) {
  const s = newGame(0)
  s.alternateWork=prepared
  const leisure=createLeisure(s,()=>.5)
  const totals = { wood: 0, fish: 0, coins: 0, idle: 0, dark: 0, used: 0, lostCoins: 0 }
  const milestones = []
  const spent = {wood:0,fish:0,coins:0}
  let netFish=0, credit=0
  function runTo(end) {
    const report = {}
    const gains = advance(s, end, report)
    netFish+=report.netFish
    for (const k in totals) totals[k] += gains[k] ?? report[k]
    for (const {key,at} of report.completed) {
      if (key in s.levels && s.levels[key] < 5) continue
      milestones.push((key==='store' ? 'L'+s.store : key) + '@' + hours(at))
    }
    assert.equal(s.elapsed, end)
    for (const k of ['wood','fish','coins']) assert.ok(s[k] <= capacity(s,k))
  }
  let next = 0, at500
  for (const h of checkpoints) {
    while (s.elapsed < h * HOUR) {
      if (s.elapsed === next) {
        next += activeStart && s.elapsed<40*HOUR ? HOUR/6 : interval
        // A short first session earns its resources through normal work.
        if (prepared && !s.elapsed) {
          for (const [task,seconds] of [['light',6],['wood',75],['fish',80]]) {
            assert.ok(selectTask(s,task))
            runTo(s.savedAt+seconds*1000)
          }
        }
        // On frequent visits, tend the lamp personally once before buying oil.
        if (!s.light || (activeStart && s.elapsed>0 && s.journal?.light===undefined)) {
          selectTask(s,'light')
          runTo(s.savedAt + 36000)
        }
        if (build) {
          if (!activeStart || s.journal?.light!==undefined) provision(s, 'oil')
          if (prepared || interval > HOUR) provision(s,'store')
          for (const key of ['lens','axe','pier']) while (buy(s,key)) {
            if (s.levels[key] === 5) milestones.push(key + '@' + hours(s.elapsed))
          }
          if (!prepared && interval === HOUR) provision(s,'store')
          provision(s,'garden')
          provision(s,'greenhouse')
          if (expand) {
            // The prepared keeper can stay one minute for a second observation.
            const clue=readyClue(s)
            if(clue) {
              const inside=clue!=='three' && clue!=='shore'
              assert.ok(observe(s,clue,inside))
              s.journal.inside=inside
              const at=clueAt(s)
              if(prepared && at>s.elapsed && at<=s.elapsed+60000) {
                runTo(at)
                const follow=readyClue(s)
                assert.ok(observe(s,follow,follow!=='three' && follow!=='shore'))
                s.journal.inside=follow!=='three' && follow!=='shore'
              }
            }
            else {
              const step=nextStep(s)
              if(step?.activity) {
                if((step.key==='boatMark' || available(s,step)) && !unavailable(s,step.activity)) {
                  if(s.task) selectTask(s,s.task)
                  assert.ok(leisure.start(step.activity))
                  if(step.key==='boatMark') {
                    runTo(s.savedAt+60000)
                    leisure.step(true)
                  }
                  leisure.stop()
                  s.journal.inside=false
                }
              } else if(step && investigate(s,step.key,step.inside,step.bay,undefined,step.cliffs,step.room)) {
                s.journal.inside=step.inside
                if (prepared && step.key==='dream') {
                  const at=firstWindow(s,nextStep(s))
                  if (at<=s.elapsed+60000) {
                    runTo(at)
                    assert.ok(investigate(s,'copies',true))
                  }
                }
              }
            }
            craft(s,'bench')
            for (const key of Object.keys(projects)) buy(s,key)
            if(s.workshop && s.workshop.bound.length<2 && s.built.fogBell) {
              craft(s,'binding',volumeYears(s).find(n=>!s.workshop.bound.includes(n)))
            }
            if (s.store===5) provision(s,'smoke')
          }
          // Save for the larger building contracts before booking routes.
          const funded=['depot','fogBell','observatory','chartroom','breakwater'].every(k=>s.jobs[k] || s.built[k])
          if (coast && (!expand || funded)) for (const [key, {price}] of Object.entries(services)) {
            const smoked=s.smoked
            if (s[key] < interval && provision(s,key)) {
              credit+=smoked-s.smoked
              for (const [k,n] of Object.entries(price)) spent[k] += n
            }
          }
        }
        if (prepared && !s.queued) {
          for (const key of ['store','garden','greenhouse','pier','lens']) {
            if (reserveBuild(s,key)) break
          }
        }
        const key = s.wood < 2 * s.fish ? 'wood' : 'fish'
        if (!isFull(s,key) && s.task !== key) selectTask(s,key)
      }
      runTo(Math.min(next, h * HOUR))
    }
    const { wood, fish, coins, idle, dark, used, lostCoins } = totals
    console.log([h,wood,fish,coins,used,hours(idle),hours(dark),lostCoins,milestones.splice(0).join(' ') || '–'].join(' | '))
    if (coast) {
      console.log('  Küstendienst', s.cutters, 'Kutter,', s.rafts, 'Flöße · Grundkosten', spent)
      if (expand) console.log('  Netzfang',netFish,'· angerechneter Proviant',credit)
      assert.deepEqual(importProgress(exportProgress(s,false),false),s)
      if (h === 500) at500 = { ...spent, lostCoins }
    }
  }
  assert.equal(s.plot, build ? 2 : 0)
  assert.equal(s.store, build ? 5 : 0)
  if (expand) {
    assert.deepEqual(Object.keys(s.built).sort(),Object.keys(projects).sort())
    const ends=['cup','shell','copies','rubbing','keel','coast','homecoming','mistShip','starChart','twoCups']
    console.log('  Kapitel I–X in Stunden',ends.map(k=>hours(s.journal[k])).join(' / '))
    assert.ok(ends.every(k=>Number.isFinite(s.journal[k])))
    if(activeStart) {
      const windows=[[1,4],[5,12],[18,35],[35,55],[65,100],[100,140],[150,200],[210,280],[300,400],[450,550]]
      ends.forEach((key,i)=>{
        const [min,max]=windows[i], h=s.journal[key]/HOUR
        assert.ok(h>=min && h<=max,key+' nach '+h+' Stunden')
      })
    }
    if(prepared) {
      assert.ok(s.journal.cup<=5*interval+2*60000)
      assert.ok(s.journal.copies<=Math.max(24*HOUR,10*interval))
      assert.ok(totals.dark<5*interval)
    }
    assert.ok(s.journal.twoCups>=450*HOUR && s.journal.twoCups<=550*HOUR)
    assert.ok(netFish>0 && credit>0)
  }
  if (coast) {
    // Both routes should remain sustainable after the initial build.
    const shifts = 2000 * HOUR / SERVICE_SHIFT
    for (const [key, {price}] of Object.entries(services)) {
      assert.ok(s[key] <= 2 * SERVICE_SHIFT)
      for (const [resource,cost] of Object.entries(price)) {
        assert.ok(spent[resource]-at500[resource] >= shifts*cost)
      }
    }
    assert.equal(totals.lostCoins, at500.lostCoins)
  }
  return totals
}

console.log('Aktiver Beginn mit allen Projekten und Küstendienst · bis Stunde 40 alle zehn Minuten, danach stündlich')
simulate(HOUR,true,true,true,true)

for (const hours of [1,2,4,8]) {
  console.log('Mit Vorbereitung, Aufgabenwechsel und Vormerkungen · Abstand in Stunden',hours)
  simulate(hours*HOUR,true,true,true,false,true)
}

for (const [label, interval, build] of [['Ohne Ausbau',8*HOUR,false],['Stündlich',HOUR,true],['Alle acht Stunden',8*HOUR,true]]) {
  console.log('\n' + label)
  console.log('Stunden | Holz | Fisch | Münzen | Kannen | Leerlauf h | Dunkel h | Geldbeutel voll (entgangene Münzen) | Neue Ausbauten @ Stunde')
  const base = simulate(interval, build)
  if (build) {
    console.log('Mit Küstendienst')
    const coast = simulate(interval, build, true)
    assert.ok(coast.idle < base.idle / 2)
    assert.equal(coast.dark, base.dark)
    console.log('Mit Küstendienst und allen Bauprojekten')
    simulate(interval, build, true, true)
  }
}
