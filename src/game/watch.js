import { DAY, DAYS_PER_SEASON, DAYS_PER_YEAR, nextWindow, yearEnd, yearOf } from './calendar.js'
import { rainIntensity } from './weather.js'
import { bayNotes, validBayNote } from './bay.js'
import { cliffNotes, validCliffNote, constellations } from './cliffs.js'
import { followUpDelay, lateObservation, restoreChapters } from './chapters.js'
import { restoreFinds } from './collections.js'
import { sightings, catStories, matchesSight } from './lantern.js'
import { wonders, validMemory } from './wonders.js'

const order=['map','three','tide','glass','shore','cat','return','cup']
const work=['wood','fish','light','axe','pier','lens','garden','greenhouse']
const milestones=['birthday','pawprints','honey','plank']
export const everyday=[...work,'glove','drySeat',...milestones,...Object.keys(bayNotes),...Object.keys(cliffNotes),...Object.keys(catStories)]

// Date seasonal memories from the finished site, even on a later return.
function memoryDate(s,key) {
  if (key==='birthday') return 10*DAYS_PER_YEAR*DAY
  if (key==='plank' && s.built.boathouse!==undefined) return s.built.boathouse+DAYS_PER_YEAR*DAY
  const {shelter,hive}=s.built
  const season=DAYS_PER_SEASON*DAY
  if (key==='pawprints' && shelter!==undefined)
    return Math.max(shelter,yearEnd(yearOf(shelter))-season)
  if (key==='honey' && hive!==undefined) {
    const autumn=yearEnd(yearOf(hive))-2*season
    return hive<autumn ? autumn : autumn+DAYS_PER_YEAR*DAY
  }
}

export function islandNotes(s) {
  for (const key of milestones) {
    if (s.journal?.[key]!==undefined) continue
    const at=memoryDate(s,key)
    if (at<=s.elapsed) record(s,key,at)
  }
}

export function nextClue(state) {
  return order.find(key=>state.journal?.[key]===undefined)
}

export function record(state,key,at=state.elapsed) {
  state.journal ??= {}
  state.journal[key] ??= at
}

// Day one starts at 19:30. Once a moment has passed, it remains available.
export const firstEvening = 2*DAY-30000
const evening = c => c.hours>=19
// Only paired observations can share a late visit. Keep the original
// calendar floors and start a fresh minute after the player's first action.
const followUps={
  three:['map',firstEvening+DAY],
  shore:['glass',firstEvening+4*DAY],
  cup:['return',firstEvening+6*DAY-6*60000],
}
export function shortFollowUp(state,key) {
  const pair=followUps[key]
  if (!pair || state.trial) return false
  const [before,earliest]=pair
  const at=state.journal?.[before]
  return lateObservation(at,clueAt(state,before),earliest)
}

export function clueAt(state,key=nextClue(state)) {
  const j=state.journal ?? {}
  if (!key) return
  if (state.trial && key!=='tide') return 0
  if (key==='map') {
    if ([j.wood,j.fish,j.light].some(t=>t===undefined)) return
    return nextWindow(Math.max(firstEvening,j.wood,j.fish,j.light),evening)
  }
  const previous=j[order[order.indexOf(key)-1]]
  if (previous===undefined) return
  if (shortFollowUp(state,key)) return previous+followUpDelay
  switch (key) {
    case 'three': return nextWindow(previous+DAY,evening)
    case 'tide': return highWater(previous)
    case 'glass': return previous<firstEvening ? previous : previous+23*60000 // next evening at 21:00
    case 'shore': return nextWindow(previous+DAY/2,evening)
    case 'cat': return previous+DAY/2
    case 'return': return previous+DAY
    case 'cup': return previous+DAY/4
  }
}

export function readyClue(state) {
  const key=nextClue(state)
  if (key!=='tide' && clueAt(state,key)<=state.elapsed) return key
}

export function secondCupVisible(state) {
  const j=state.journal
  return j?.return!==undefined && !j.cleared && (j.cup!==undefined || readyClue(state)==='cup')
}

// Pre-update sketches can still have a same-evening high water in the log.
export function highWater(first,gap=first<firstEvening ? 60000 : DAY/2) {
  return 150000+Math.ceil((first+gap-150000)/DAY)*DAY
}

export function checkTide(state) {
  if(state.journal?.three===undefined || state.journal.tide!==undefined) return false
  const at=highWater(state.journal.three)
  if(state.elapsed<at) return false
  record(state,'tide',at)
  return true
}

export function observe(state,key,inside) {
  if(!key || key!==readyClue(state)) return false
  if(inside!==(key!=='three' && key!=='shore')) return false
  record(state,key)
  return true
}

export function signals(state,inside) {
  const j=state.journal
  if(j?.map===undefined) return 0
  if (j.three===undefined && clueAt(state,'three')>state.elapsed) return 0
  const gap = j.glass!==undefined || clueAt(state,'glass')<=state.elapsed
  return inside && j.tide!==undefined && gap && j.cup===undefined ? 2 : 3
}

// Keep valid earlier observations even if a later record is incomplete.
export function restoreJournal(state) {
  const saved=state.journal
  if(saved===undefined) return
  const valid=at=>Number.isSafeInteger(at) && at>=0 && at<=state.elapsed
  state.journal={}
  let last=0
  for(const key of order) {
    const at=saved?.[key]
    if(!valid(at) || at<last || (key==='tide' && at<highWater(saved.three,60000))) break
    record(state,key,at)
    last=at
  }
  for(const key of work) if(valid(saved?.[key])) record(state,key,saved[key])
  for(const key of Object.keys(bayNotes)) {
    if(valid(saved?.[key]) && validBayNote(state,key,saved[key])) record(state,key,saved[key])
  }
  for(const key of milestones) {
    if(valid(saved?.[key]) && saved[key]===memoryDate(state,key)) record(state,key,saved[key])
  }
  if(valid(saved?.glove) && saved.glove>state.built.shelter) record(state,'glove',saved.glove)
  if(valid(saved?.drySeat) && saved.drySeat>=state.built.arbor && rainIntensity(saved.drySeat)>.1)
    record(state,'drySeat',saved.drySeat)
  restoreChapters(state,saved,valid)
  for(const key of Object.keys(cliffNotes)) {
    if(Object.hasOwn(constellations,key) && state.journal.scope===undefined) continue
    if(valid(saved?.[key]) && validCliffNote(state,key,saved[key])) record(state,key,saved[key])
  }
  for(const key of Object.keys(sightings)) {
    if(valid(saved?.[key]) && matchesSight(state,key,saved[key])) record(state,key,saved[key])
  }
  for(const key of Object.keys(catStories)) {
    if(valid(saved?.[key]) && state.journal.light<=saved[key]) record(state,key,saved[key])
  }
  restoreFinds(state.journal,saved,valid,state.built)
  for(const key of Object.keys(wonders)) {
    const at=saved?.[key]
    if(valid(at) && validMemory(key,at)) record(state,key,at)
  }
  if(state.journal.map!==undefined) state.journal.inside=saved.inside===true
  if(state.journal.cup!==undefined && saved.cleared===true) state.journal.cleared=true
}

export function trialWatch(state) {
  state.trial=true
  state.elapsed=150000
  state.journal={map:15000,three:45000,tide:150000,inside:true}
  return state
}
