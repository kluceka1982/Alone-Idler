import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { lanternLight } from '../src/art/lantern.js'
import { posts, windows } from '../src/art/lanternCamera.js'
import { headlandColours, horizonVisibility, panoramaSky, panoramaWeather } from '../src/art/panorama.js'
import { skyView } from '../src/art/weather.js'
import { sightWater } from '../src/art/horizon.js'
import { DAY } from '../src/game/calendar.js'

const world=viewport(1440,900)
function scene(elapsed,options={}) {
  const raw=createSceneFrame(4).step(0,world,{motion:true,elapsed,light:90,levels:{lens:3},...options})
  return skyView(raw,world)
}

test('the tower posts cast shorter shadows in summer and point away from the lit pane',()=>{
  for(const elapsed of [720000,990000,1200000]) {
    const f=scene(elapsed),before=structuredClone(f)
    const {sun,slope}=lanternLight(f,world.w)
    assert.ok(sun>0)
    const pane=windows.find(p=>panoramaSky(f,p.direction).sky.sunAlpha)
    const u=pane.left+pane.span*panoramaSky(f,pane.direction).sky.sunX
    for(const x of posts.slice(1,-1)) assert.equal(Math.sign(slope(x*world.w)),Math.sign(x-u))
    assert.deepEqual(f,before)
  }
  const noon=n=>lanternLight(scene(990000+n*DAY),world.w).reach
  assert.ok(noon(5)<noon(0) && noon(0)<noon(15))
})

test('moon, lightning and scattering change the tower light independently of lamp power',()=>{
  const full=scene(21480000,{light:0})
  assert.equal(lanternLight(full,world.w).lit,0)
  assert.ok(lanternLight(full,world.w).moon>.9)
  assert.equal(lanternLight(scene(270000),world.w).moon,0)
  const flash=scene(3746850),quiet=scene(3746850,{lightning:false})
  assert.ok(flash.flash>.9 && !quiet.flash)
  assert.ok(lanternLight(flash,world.w).lit<lanternLight(quiet,world.w).lit)
  assert.equal(flash.light.power,quiet.light.power)
  const f=scene(888000)
  for(const key of ['rain','snow','fog','thunderstorm','storm'])
    assert.ok(lanternLight({...f,[key]:1},world.w).haze>lanternLight(f,world.w).haze)
})

test('snow squalls obscure all four shores while seasonal colour follows snow on the ground',()=>{
  const storm=scene(23221000),clear=scene(888000)
  for(const {direction} of windows) {
    const view=panoramaSky(storm,direction)
    assert.ok(horizonVisibility(view)<.4)
    assert.ok(horizonVisibility(view)<horizonVisibility(panoramaSky(clear,direction)))
  }
  const seasons=[0,1,2,3].map(season=>headlandColours({...clear,
    seasonStrength:1,date:{...clear.date,season}}))
  assert.equal(new Set(seasons.map(p=>p.grass)).size,4)
  assert.equal(new Set(seasons.map(p=>p.tree)).size,4)
  assert.equal(seasons[3].snow,null)
  assert.ok(headlandColours(storm).snow)
})

test('a single passing whale or flock stays west while the sea glows on all bearings',()=>{
  for(const [elapsed,key] of [[14167000,'whale'],[965000,'migration'],[8754000,'plankton'],
    [26248000,'aurora'],[5045000,'mistSea']]) {
    const f=scene(elapsed),before=structuredClone(f)
    assert.equal(f.wonder.key,key)
    for(const {direction} of windows) {
      const local=key==='whale'||key==='migration'
      assert.equal(panoramaWeather(f,direction).wonder,local && direction!=='west'?undefined:f.wonder)
    }
    assert.deepEqual(f,before)
  }
})

test('the oar rolls with the swell while the sand and the second arch keep their bearings',()=>{
  const f=scene(3481000),before=structuredClone(f)
  const oar=sightWater('brokenOar',f)
  assert.notEqual(oar.roll,0)
  assert.equal(sightWater('brokenOar',{...f,motion:false}).roll,0)
  for(const key of ['secondArch','paleSand','farCliff','capeLight','unlitTower']) {
    const water=sightWater(key,f)
    assert.equal(water.roll,0)
    assert.equal(water.drift,0)
  }
  const sand=drop=>sightWater('paleSand',{...f,date:{...f.date,drop}})
  assert.ok(sand(6).width>sand(3).width && sand(6).edge>sand(3).edge)
  assert.deepEqual(f,before)
})
