import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { trialWatch } from '../src/game/watch.js'
import { DAY, nextWindow } from '../src/game/calendar.js'
import { advance, selectTask } from '../src/game/rules.js'
import { investigate, nextStep } from '../src/game/chapters.js'
import { HOUR } from '../src/game/supplies.js'
import { make } from './workshopFixture.mjs'

// Start from a completed, earlier watch. Only its first six chapters have
// legacy dates. From the boathouse onwards the regular delays apply.
export function atBay() {
  const s=trialWatch(newGame(150000))
  Object.assign(s.journal,{glass:150000,shore:150000,cat:150000,return:150000,cup:150000})
  Object.assign(s,{store:5,plot:2,task:'fish',autoSleep:false})
  s.levels.pier=1
  advance(s,158000)
  while(nextStep(s)) {
    const step=nextStep(s)
    if(step.key==='scope') advance(s,5*DAY-18.5*60000)
    advance(s,nextWindow(s.elapsed,step.matches))
    assert.ok(investigate(s,step.key,step.inside))
  }
  selectTask(s,'fish')
  delete s.trial
  s.legacyChaptersUntil=s.elapsed
  s.journal.inside=false
  s.levels.pier=4
  Object.assign(s,{elapsed:43*HOUR,wood:64000,coins:90000,light:80})
  make(s,'bench')
  Object.assign(s.built,{landing:12*HOUR,boathouse:44*HOUR,rowboat:60*HOUR,depot:24*HOUR})
  s.elapsed=150*HOUR
  s.savedAt=0
  return s
}
