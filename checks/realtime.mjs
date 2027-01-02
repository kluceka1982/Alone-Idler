import { navigate } from './watchNavigation.mjs'
import assert from 'node:assert/strict'
import { setTimeout as wait } from 'node:timers/promises'
import { advance } from '../src/game/rules.js'
import { rememberWonder } from '../src/game/wonders.js'

// Keep the real browser clock, automatic saves and Pixi's normal frame cap.
export async function realtime(page, seed, ready) {
  const minutes=Number(process.env.ALONE_MINUTES ?? 120)
  assert.ok(Number.isFinite(minutes) && minutes>=0.2 && minutes<=480)
  await wait(2000)
  const start=await page.evaluate(()=>{
    const app=window.stageApp
    const meter=window.meter={frames:0, reduced:0, started:performance.now(), previous:0}
    app.ticker.add(()=>{
      meter.frames++
      if(window.frame.particleStep>1) meter.reduced++
    },null,-100)
    const origin=watch.state.savedAt-watch.state.elapsed
    return {origin,offset:Date.now()-origin,count:app.ticker.count}
  })
  const initial={...seed,savedAt:start.origin}
  function compare(actual,inside,sightings) {
    const expected=structuredClone(initial)
    // Only the renderer can tell which wonders cleared the window. Replay
    // its sight lines against the independent clock, never the saved journal.
    for(const [key,at] of sightings) {
      assert.ok(at>=expected.elapsed && at<=actual.elapsed)
      advance(expected,start.origin+at)
      assert.ok(rememberWonder(expected,key),'Invalid or duplicate sighting: '+key)
    }
    advance(expected,actual.savedAt)
    expected.journal.inside=inside
    assert.deepEqual(actual,expected)
  }
  const duration=minutes*60000
  let inside=false, checks=0, switches=0, lastSaved=start.origin
  let maxSprites=0, minFPS=Infinity, remaining=duration, frames=0
  console.log(page.viewportSize(),'start',new Date(start.origin).toISOString(),minutes,'min')
  for (;;) {
    // Sample before switching so a manual save cannot mask failed autosaves.
    await wait(Math.min(60000,remaining))
    const sample=await page.evaluate(()=>{
      const {stage,ticker}=window.stageApp
      const elapsed=performance.now()-meter.started
      const fps=meter.frames*1000/(elapsed-meter.previous)
      const result={elapsed,fps,frames:meter.frames,reduced:meter.reduced,count:ticker.count,hidden:document.hidden,
        ...sceneCounts(),
        room:stage.children.find(g=>g.label==='room').visible,
        saved:readSave(),live:watch.state,sightings:window.sightings,heap:performance.memory.usedJSHeapSize}
      meter.previous=elapsed
      meter.frames=meter.reduced=0
      return result
    })
    const {elapsed,fps,saved,live,heap,sprites}=sample
    assert.equal(sample.hidden,false)
    assert.equal(sample.room,inside)
    assert.equal(sample.count,start.count)
    assert.ok(live.savedAt-saved.savedAt<7000 && saved.savedAt<=live.savedAt)
    assert.ok(saved.savedAt>=lastSaved)
    // The game clock already ran during startup and the warm-up frames.
    assert.ok(Math.abs(live.elapsed-start.offset-elapsed)<5000,'Game clock diverged')
    lastSaved=saved.savedAt
    compare(saved,inside,sample.sightings)
    compare(live,inside,sample.sightings)
    if(checks<2) maxSprites=Math.max(maxSprites,sample.regular)
    assert.ok(sample.regular<=maxSprites,'Sprite count grew')
    minFPS=Math.min(fps,minFPS)
    frames+=sample.frames
    checks++
    console.log(page.viewportSize().width,checks,inside?'room':'coast',Math.round(elapsed/1000),'s',
      fps.toFixed(2),'fps',sample.reduced,'reduced',sprites,'sprites',(heap/1e6).toFixed(2),'MB JS')
    remaining=duration-elapsed
    if(remaining<=0) break
    await navigate(page,'#enter')
    inside=!inside
    switches++
  }
  await page.reload()
  await ready(page)
  assert.equal(await page.evaluate(()=>stageApp.stage.children.find(g=>g.label==='room').visible),inside)
  const reload=await page.evaluate(()=>({live:watch.state,saved:readSave(),sightings:window.sightings}))
  compare(reload.live,inside,reload.sightings)
  compare(reload.saved,inside,reload.sightings)
  const mean=frames*1000/(duration-remaining)
  assert.ok(mean>=23,'Frame target missed: '+mean)
  console.log('OK',page.viewportSize(),minutes,'min real time,',checks,'samples,',switches,
    'switches, reload, mean',mean.toFixed(2),'fps, min',minFPS.toFixed(2),'fps')
}
