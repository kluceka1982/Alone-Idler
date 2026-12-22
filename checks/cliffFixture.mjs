import assert from 'node:assert/strict'
import { atBay } from './bayFixture.mjs'
import { firstWindow, investigate, nextStep } from '../src/game/chapters.js'
import { HOUR } from '../src/game/supplies.js'
import { calendar } from '../src/game/calendar.js'
import { weatherAt } from '../src/game/weather.js'
import { nightSky, starAt } from '../src/game/cliffs.js'

export function atCliffs() {
  const s=atBay()
  while(nextStep(s)) {
    const step=nextStep(s)
    s.elapsed=firstWindow(s,step)
    assert.ok(investigate(s,step.key,step.inside,step.bay,step.activity))
  }
  Object.assign(s.built,{observatory:180*HOUR,fogBell:200*HOUR})
  s.elapsed=209*HOUR
  return s
}

export function clearNight(start,key) {
  const fits=t=>starAt(calendar(t))===key && nightSky(calendar(t),weatherAt(t))
  for(let t=start;t<start+8*HOUR;t+=15000) if(fits(t) && fits(t+15000)) return t
  assert.fail('No clear night for '+key)
}
