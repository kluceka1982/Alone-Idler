import test from 'node:test'
import assert from 'node:assert/strict'
import { load, save, newGame, replacement, exportProgress, importProgress } from '../src/game/state.js'
import { selectTask, advance, OFFLINE_LIMIT } from '../src/game/rules.js'
import { prepareTime } from '../src/game/time.js'
import { readingState } from '../src/game/reading.js'

test('old watches retain individual night choices without turning on default room lights by day',()=>{
  const old=newGame(0)
  delete old.lighting
  const restore=()=>importProgress(exportProgress(old,false),false)
  const dark={day:{},night:{}}
  assert.deepEqual(restore().lighting,dark)
  old.roomLights={study:true,bedroom:true}
  old.sleepLights={study:false,bedroom:false}
  old.nightLights=null
  assert.deepEqual(restore().lighting,dark)
  old.nightLights={until:570000,on:{dock:true,end:true}}
  old.elapsed=700000
  const loaded=restore()
  assert.deepEqual(loaded.lighting,{day:{},night:{dock:true,end:true}})
  assert.ok(!('nightLights' in loaded) && !('roomLights' in loaded) && !('sleepLights' in loaded))
  assert.deepEqual(newGame(0).lighting,dark)
  old.lighting={day:{study:true},night:{dock:false}}
  assert.equal(restore(),null)
  old.lighting={day:[],night:{}}
  assert.equal(restore(),null)
})

test('reset and import retain preferences, but only reset starts a new clock', () => {
  const preferences = {
    sound:true, motion:false, parallax:false, lightning:false, nightMode:true, artScale:1, autoLeisure:false,
    volumes:{music:0.25, environment:0, feedback:1, musicMuted:true, environmentMuted:false},
    diorama:{camera:'follow', weather:'soft', tempo:'lively', delay:5, introduced:true},
  }
  const state = {...newGame(0), ...preferences, elapsed:3000, journal:{map:10,inside:true}, wood:68}
  const backup = exportProgress(state,false)
  assert.deepEqual(replacement(state,5000,false), {...newGame(5000), ...preferences})
  const imported = importProgress(backup,false)
  const current = {...newGame(8000), motion:true, volumes:{music:1}, artScale:4, autoLeisure:true}
  assert.deepEqual(replacement(current,9000,false,imported), state)
  assert.equal(importProgress(backup,true),null)
  assert.equal(replacement(state,5000,true).journal.tide,150000)
})

test('old backups keep local settings and a new export carries them to a fresh browser', () => {
  const local = {...newGame(0), sound:true, motion:true, lightning:false, nightMode:true, artScale:1,
    autoLeisure:false, volumes:{musicMuted:true}, diorama:{camera:'rare',weather:'natural',tempo:'calm',delay:1,introduced:false}}
  const {sound, ...progress} = newGame(100)
  const old = JSON.stringify({format:'alone-v1',trial:false,progress})
  const restored = replacement(local,200,false,importProgress(old,false))
  assert.deepEqual(restored,{...local,savedAt:100})
  const backup = exportProgress({...restored,language:'en',manualLeisure:'tea'},false)
  assert.deepEqual(replacement(newGame(200),300,false,importProgress(backup,false)),{...restored,language:'en'})
})

test('invalid preferences cannot inject audio channels, scales or language choices', () => {
  const state = {...newGame(0), sound:'yes', language:'fr', motion:1, artScale:20, autoLeisure:'false',
    volumes:{music:-1, environment:1.5, feedback:0, musicMuted:'yes', environmentMuted:true, extra:1}}
  const imported = importProgress(exportProgress(state,false),false)
  assert.deepEqual(replacement(newGame(1),2,false,imported), {
    ...newGame(0), volumes:{feedback:0,environmentMuted:true},
  })
})

test('import keeps mouse tracking off if disabled in the backup or on this device', t => {
  storage(t)
  const restore = state => importProgress(exportProgress(state,false),false)
  const fresh = newGame(0)
  const off = {...fresh, motion:true, parallax:false}
  const on = {...fresh, motion:true, parallax:true}
  const imported = restore(off)
  assert.ok(save(replacement(fresh,1000,false,imported)))
  assert.equal(load(1000).parallax,false)
  assert.equal(replacement(on,1000,false,imported).parallax,false)
  assert.equal(replacement(off,1000,false,restore(on)).parallax,false)
  assert.equal(replacement(fresh,1000,false,restore(on)).parallax,true)
  // Older backups have no camera setting.
  assert.equal(replacement(off,1000,false,restore(fresh)).parallax,false)
  assert.equal(replacement(on,1000,false,restore(fresh)).parallax,true)
  assert.equal(restore({...fresh,parallax:'false'}).parallax,undefined)
})

test('import credits time since export once, including partial rounds and the offline cap', t => {
  storage(t)
  const state = newGame(1000)
  selectTask(state,'fish')
  advance(state,8900)
  const backup = exportProgress(state,false)
  for (const gap of [60000, 12 * 3600000]) {
    const now = state.savedAt + gap
    const imported = importProgress(backup,false)
    assert.ok(save(replacement({...newGame(now),sharedTime:true},now,false,imported)))
    const restored = load(now)
    prepareTime(restored,now,true)
    const report = {}
    advance(restored,now,report)
    assert.equal(report.duration,Math.min(gap,OFFLINE_LIMIT))
    assert.equal(report.capped,gap > OFFLINE_LIMIT)
    assert.equal(restored.elapsed,state.elapsed + report.duration)
    if (gap === 60000) {
      assert.equal(restored.fish,state.fish + 16)
      assert.equal(restored.progress,3900)
    }
    assert.ok(save(restored))
    const reloaded = load(now)
    advance(reloaded,now)
    assert.deepEqual(reloaded,restored)
  }
})

test('import excludes shared time, manual pauses and timestamps ahead of the device clock', () => {
  const now = 60000
  for (const options of [{sharedTime:true}, {paused:true}, {savedAt:now + 1000}]) {
    const state = {...newGame(0),...options}
    const imported = importProgress(exportProgress(state,false),false)
    const restored = replacement(newGame(now),now,false,imported)
    prepareTime(restored,now,true)
    assert.equal(restored.savedAt,now)
    assert.equal(restored.paused,state.paused)
    if (!restored.paused) advance(restored,now + 100)
    assert.equal(restored.elapsed,state.paused ? 0 : 100)
  }
})

test('broken timers, tasks and diary entries cannot replace progress', () => {
  for (const invalid of [{cycle:10000}, {task:['fish']}, {journal:{map:200}}]) {
    assert.equal(importProgress(exportProgress({...newGame(0), ...invalid},false),false),null)
  }
})

test('reading positions and shared read marks travel with the watch, but not a reset', t => {
  storage(t)
  const reading=readingState({
    page:'archive', read:['map'], season:2, slot:5,
    filters:{category:'Karten',query:'Seekarte',unreadOnly:true},
    positions:{archive:{top:350,open:['record-map'],anchor:'map',offset:-42}},
  })
  const state={...newGame(0),journal:{map:0,inside:true},reading}
  assert.ok(save(state))
  assert.deepEqual(load(10).reading,reading)
  assert.deepEqual(importProgress(exportProgress(state,false),false).reading,reading)
  assert.equal(replacement(state,10,false).reading,undefined)
  assert.equal(replacement(state,10,true).reading,undefined)
})

test('legacy bookmark data is dropped on load and import while other journal settings survive', t => {
  const reading={page:'archive',read:['map'],bookmarks:['hint-map','map'],
    positions:{archive:{top:350,open:['record-map']},bookmarks:{top:200}},
    filters:{category:'Karten',query:'Seekarte',bookmarkedOnly:true}}
  const state={...newGame(0),reading}
  storage(t,JSON.stringify(state))
  const expected=readingState({page:'archive',read:['map'],positions:{archive:reading.positions.archive},
    filters:{category:'Karten',query:'Seekarte'}})
  assert.ok(!('bookmarks' in expected || 'bookmarkedOnly' in expected.filters))
  assert.deepEqual(load(0).reading,expected)
  assert.deepEqual(importProgress(exportProgress(state,false),false).reading,expected)
})

test('invalid reading preferences leave the watch playable', t => {
  const reading={page:'unknown',read:1,season:-1,slot:9,positions:{archive:{top:'300'}},
    filters:{condition:[],query:42,unreadOnly:'false'}}
  const state={...newGame(0),reading}
  storage(t,JSON.stringify(state))
  assert.deepEqual(load(0),{...state,reading:readingState()})
  assert.deepEqual(importProgress(exportProgress(state,false),false).reading,readingState())
})

// Use an isolated in-memory save slot so tests never touch browser data.
function storage(t, existing) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const data = {
    getItem: () => existing,
    setItem: (_, value) => { existing = value },
  }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: data })
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor)
    else delete globalThis.localStorage
  })
  return data
}

test('reloading preserves the current round and counts elapsed time once', t => {
  storage(t)
  const state = newGame(1000)
  selectTask(state, 'fish')
  advance(state, 8000)
  assert.ok(save(state))
  const restored = load(9000)
  assert.deepEqual(restored, state)
  assert.equal(advance(restored, 9000).fish, 2)
  save(restored)
  assert.equal(advance(load(9000), 9000).fish, 0)
})

test('older saves keep surplus stock and stop work immediately', t => {
  storage(t, JSON.stringify({ ...newGame(0), wood: 2000, coins: 3000, task: 'wood', progress: 4500 }))
  const state = load(0)
  assert.equal(state.task, null)
  assert.equal(state.progress, 0)
  assert.equal(advance(state, 10000).coins, 0)
  assert.equal(state.wood, 2000)
  assert.equal(state.coins, 3000)
})

test('invalid saved timers start a fresh game', t => {
  storage(t,JSON.stringify({ ...newGame(0), cycle: 15000 }))
  assert.deepEqual(load(700),newGame(700))
})

test('unavailable browser storage leaves the game playable', t => {
  const slot = storage(t)
  slot.getItem = slot.setItem = () => { throw new Error('Storage disabled') }
  const state = load(0)
  assert.equal(save(state),false)
  assert.equal(advance(state,10000).coins,2)
})

test('unversioned local and exported saves migrate before validation without losing timers or preferences', t => {
  const legacy = {
    savedAt:10000, elapsed:90000, cycle:2700, task:'fish', progress:7999,
    levels:{axe:2, pier:1, lens:4}, wood:35, fish:40, coins:65, light:51,
    motion:false, sound:true, volumes:{music:0.25}, journal:{map:0,inside:true},
  }
  storage(t,JSON.stringify(legacy))
  const migrated = load(10000)
  assert.deepEqual(migrated,{...newGame(10000),gameVersion:'0.0.0',...legacy})
  const imported = importProgress(exportProgress(legacy,false),false)
  assert.deepEqual(replacement(migrated,10000,false,imported),migrated)
  assert.equal(advance(migrated,10001).fish,4)
  assert.ok(save(migrated))
  assert.deepEqual(load(10001),migrated)
})
