import assert from 'node:assert/strict'
import { finishBuilds } from '../src/game/construction.js'
import { craft, recipes } from '../src/game/workshop.js'

// For tests of other systems, finish the order without simulating unrelated
// work rounds, weather or lamp consumption. Production tests use advance().
export function make(s,key) {
  assert.ok(craft(s,key),key)
  assert.equal(s.jobs[key],s.elapsed+recipes[key].duration)
  s.elapsed=s.jobs[key]
  finishBuilds(s,{completed:[]})
}

export async function finishAtBench(page,key) {
  const end=await page.evaluate(key=>{
    const s=JSON.parse(localStorage.getItem('licht-ueber-der-see:v1'))
    window.now=s.savedAt+s.jobs[key]-s.elapsed
    sessionStorage.setItem('now',String(window.now))
    return s.jobs[key]
  },key)
  assert.ok(Number.isFinite(end),key)
  await page.waitForFunction(([key,end])=>{
    const s=JSON.parse(localStorage.getItem('licht-ueber-der-see:v1'))
    return s.elapsed===end && !s.jobs[key]
  },[key,end])
}
