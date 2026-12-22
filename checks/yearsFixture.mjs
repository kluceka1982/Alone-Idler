import assert from 'node:assert/strict'
import { atCliffs } from './cliffFixture.mjs'
import { firstWindow, investigate, nextStep } from '../src/game/chapters.js'
import { HOUR } from '../src/game/supplies.js'
import { craft } from '../src/game/workshop.js'
import { sketchCoast } from '../src/game/surveys.js'

export function follow(s) {
  const step=nextStep(s)
  s.elapsed=Math.max(s.elapsed,firstWindow(s,step))
  assert.ok(investigate(s,step.key,step.inside,step.bay,step.activity,step.cliffs,step.room),step.key)
}

export function afterMist() {
  const s=atCliffs()
  while(nextStep(s)) follow(s)
  Object.assign(s.built,{breakwater:176*HOUR,chartroom:268*HOUR})
  for(let i=0;i<5;i++) {
    s.elapsed=(252+i*9)*HOUR
    assert.ok(sketchCoast(s,i%2,!!(i%2)))
  }
  Object.assign(s,{elapsed:300*HOUR,wood:80000,fish:40000,coins:140000})
  s.workshop.years[32]={wood:3260,fish:724,lit:5*HOUR,ships:0}
  for(const year of [1,6,32]) assert.ok(craft(s,'binding',year))
  return s
}
