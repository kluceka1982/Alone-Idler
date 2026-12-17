import { DAY } from './calendar.js'
import { restoreChapters } from './chapters.js'
import { restoreFinds } from './collections.js'
import { wonders, visibleWonder } from './wonders.js'

const order=['map','three','tide','glass','shore','cat','return','cup']
export const everyday=['wood','fish','light','axe','pier','lens','garden','greenhouse']

export function nextClue(state) {
  return order.find(key=>state.journal?.[key]===undefined)
}

export function record(state,key,at=state.elapsed) {
  state.journal ??= {}
  state.journal[key] ??= at
}

// One high water per game day, with at least one game hour after the sketch.
export function highWater(first) {
  return 150000+Math.ceil((first+60000-150000)/DAY)*DAY
}

export function checkTide(state) {
  if(state.journal?.three===undefined || state.journal.tide!==undefined) return false
  const at=highWater(state.journal.three)
  if(state.elapsed<at) return false
  record(state,'tide',at)
  return true
}

export function observe(state,key,inside) {
  if(key!==nextClue(state) || !key || key==='tide') return false
  if(inside!==(key!=='three' && key!=='shore')) return false
  record(state,key)
  return true
}

export function signals(state,inside) {
  const j=state.journal
  if(j?.map===undefined) return 0
  return inside && j.tide!==undefined && j.cup===undefined ? 2 : 3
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
    if(!valid(at) || at<last || (key==='tide' && at<highWater(saved.three))) break
    record(state,key,at)
    last=at
  }
  for(const key of everyday) if(valid(saved?.[key])) record(state,key,saved[key])
  restoreChapters(state,saved,valid)
  restoreFinds(state.journal,saved,valid)
  for(const key of Object.keys(wonders)) {
    const at=saved?.[key]
    if(valid(at) && visibleWonder(at)===key) record(state,key,at)
  }
  if(state.journal.map!==undefined) state.journal.inside=saved.inside===true
  if(state.journal.cup!==undefined && saved.cleared===true) state.journal.cleared=true
}

export function trialWatch(state) {
  state.elapsed=150000
  state.journal={map:15000,three:45000,tide:150000,inside:true}
  return state
}
