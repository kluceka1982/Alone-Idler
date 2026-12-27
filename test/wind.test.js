import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { weatherLabel, windBearing } from '../src/game/weather.js'
import { entryWeather } from '../src/archive.js'
import { drawFixtures } from '../src/art/construction.js'
import { animate } from '../src/art/motion.js'
import { drawRainSplashes } from '../src/art/particles.js'
import { panoramaSky } from '../src/art/panorama.js'
import { breakingSurf, seaState } from '../src/art/sea.js'
import { driftwood } from '../src/art/seasons.js'
import { plantWind, smokeWind } from '../src/art/wind.js'

const view=viewport(1440,900,1)
const step=(elapsed,scene=createSceneFrame(),dt=0,motion=true)=>
  scene.step(dt,view,{motion,elapsed,light:0,levels:{lens:3}})

test('a gale takes precedence over dry weather without losing archive filters',()=>{
  for(const [t,label,conditions] of [
    [3469000,'Sturm',['Sturm','Trocken']],
    [3384700,'Sturm · Regen',['Sturm','Regen']],
    [3746840,'Gewitter · Regen',['Gewitter','Regen']],
    [23205400,'Schneesturm',['Schneesturm','Schneefall']],
    [0,'Trocken',['Trocken']],
  ]) {
    assert.equal(weatherLabel(t),label)
    assert.deepEqual(entryWeather('shell',t),conditions)
  }
})

test('the vane takes the short way round while older smoke retains the previous wind',()=>{
  const scene=createSceneFrame()
  const before=step(2841900,scene),turn=step(2842000,scene,100)
  assert.equal(before.vane,5)
  assert.equal(windBearing(turn.elapsed),0)
  assert.ok(turn.vane>5 && turn.vane<8)
  assert.ok(smokeWind(turn,3).push>0 && smokeWind(turn,.05).push<0)
  assert.equal(step(2842000,scene).vane,turn.vane)
  assert.equal(step(2843000,scene,1000).vane,0)
  assert.equal(step(2841900,scene,0,false).vane,5)
  assert.equal(step(2842000,scene,0,false).vane,0)
})

test('the same gale bends smoke equally during thunder and quiets down with the sea',()=>{
  const thunder=step(3746840)
  const storm={...thunder,storm:thunder.thunderstorm,thunderstorm:0}
  assert.deepEqual(smokeWind(thunder,2),smokeWind(storm,2))
  const lull=step(3469000),normal={...lull,stillness:0}
  assert.equal(lull.stillness,1)
  assert.ok(plantWind(lull)<plantWind(normal)*.2)
  assert.ok(smokeWind(lull,2).push<smokeWind(normal,2).push*.2)
  const trough=step(8088800)
  assert.ok(breakingSurf(trough)>trough.surf+.5)
  assert.equal(breakingSurf(trough),seaState(trough).surf)
  assert.equal(breakingSurf(lull),normal.surf)
})

test('a gust after impact leaves the ring centred in every view',()=>{
  const scene=createSceneFrame()
  const speed=158,fall=250/speed
  const world={...view,rain:[[],[],[{x:200,speed,end:250,phase:(fall-.02)/(fall+.32)}]]}
  function centres(frame) {
    return ['west','east','north','south'].map(dir=>{
      let centre
      const fine={rect(){},oval:(_,x)=>{centre=x}}
      drawRainSplashes({ctx:{},fine},world,panoramaSky(frame,dir))
      return centre
    })
  }
  step(3431980,scene)
  const first=centres(step(3432100,scene,120))
  for(let i=1;i<=20;i++) {
    const now=centres(step(3432100+i*10,scene,10))
    assert.ok(now.every((x,j)=>Math.abs(x-first[j])<1e-8))
  }
})

function brush(mark) {
  const ctx={save(){},restore(){},translate(){},clearRect(){},drawImage(){},scale(){}}
  return {ctx,rect:mark,line:mark,poly:mark,oval:mark,glow(){}}
}

test('land wind shows the silver sides of all five fish on the completed rack',()=>{
  for(const fine of [false,true]) {
    function rack(eastWind,crosswind) {
      const silver=[],fish=[]
      const p=brush((colour,x)=>{
        if(colour==='#c5dee4') silver.push(x)
        if(colour==='#7699a5') fish.push(x)
      })
      if(fine) p.fine=p
      drawFixtures(p,{built:{rack:0},jobs:{}},view.layout,{...step(0),eastWind,crosswind,wind:.7})
      return {silver,fish}
    }
    assert.equal(rack(-1,0).silver.length,5)
    assert.equal(rack(1,0).silver.length,0)
    assert.ok(rack(0,-1).fish[0]<rack(0,1).fish[0])
  }
})

test('distant coastal gulls take the same shelter as the rest of the flock',()=>{
  for(const t of [935000,150000,630000,3746840,5040000]) {
    const f=step(t),wings=[]
    const p=brush(colour=>{if(colour==='#28254b') wings.push(p.ctx.globalAlpha)})
    animate(p,{...view,x:f.x,y:f.y,waves:{swells:[],ripples:[]}},{width:1},f)
    assert.equal(wings.length,f.wildlife.gulls?12:0)
    assert.ok(wings.every(a=>a===f.wildlife.gulls))
  }
})

test('gales lift the floating branch without changing its path on the tide',()=>{
  function branch(strength,stillness=0) {
    const f=step(16685000)
    const p=brush(()=>{})
    let position
    p.ctx.translate=(x,y)=>{position={x,y}}
    driftwood(p,{...view,x:f.x,y:f.y},{...f,date:{...f.date,hours:10.25},
      wind:strength,storm:strength,surf:strength,swell:1,stillness})
    return position
  }
  const calm=branch(0),storm=branch(1),quiet=branch(1,1)
  assert.equal(calm.x,storm.x)
  assert.equal(quiet.x,storm.x)
  assert.ok(storm.y>calm.y && storm.y>quiet.y)
})
