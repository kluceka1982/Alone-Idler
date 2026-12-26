import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { coastalSky, drawPanorama, panoramaSky, panoramaWeather } from '../src/art/panorama.js'
import { lanternWindows } from '../src/art/lantern.js'
import { rainSlope } from '../src/art/particles.js'
import { west } from '../src/art/discoveries.js'
import { windDirection } from '../src/game/weather.js'
import { calendar } from '../src/game/calendar.js'

const world=viewport(1280,800)
const frameAt=elapsed=>createSceneFrame().step(1000,world,{elapsed,motion:true,light:90,levels:{lens:3}})

test('only the moon carries a halo, and the coastal rainbow keeps its sighting without a solar reflection',()=>{
  const night=frameAt(8920000)
  assert.equal(night.wonder.key,'halo')
  for(const direction of ['west','east','north','south']) {
    const view=panoramaSky(panoramaWeather(night,direction),direction)
    assert.equal(view.wonder,view.sky.moonAlpha?night.wonder:undefined)
  }
  for(const t of [2090000,28630000]) {
    const frame=frameAt(t),view=coastalSky(frame)
    assert.equal(frame.wonder.key,'rainbow')
    assert.equal(view.wonder,frame.wonder)
    assert.ok(frame.sky.sunAlpha>0)
    assert.equal(view.sky.sunAlpha,0)
    assert.equal(view.sky.daylight,frame.sky.daylight)
  }
})

test('the sand and standing birds disappear for the entire high tide, leaving submerged shoals',()=>{
  const f=frameAt(6630000)
  for(let h=0;h<24;h++) {
    const date=calendar(f.elapsed+(h-10)*60000)
    const colours=new Set()
    const ctx={save(){},restore(){},translate(){},scale(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},
      fill(){colours.add(this.fillStyle)},fillRect(){colours.add(this.fillStyle)}}
    drawPanorama({ctx},world,{...f,date},{direction:'south',pending:{}})
    assert.ok(colours.has('#328b92a8'))
    for(const paint of ['#f2cd88','#fff1cd']) {
      if(date.tide===0) assert.ok(!colours.has(paint))
      if(date.tide===2) assert.ok(colours.has(paint))
    }
  }
})

test('snow falls down the tower glass and the ice recedes with frost even in winter',()=>{
  const f=frameAt(24100000)
  function glass(time,frost) {
    const flakes=[],ice=[]
    const c={globalAlpha:1,beginPath(){},fill(){},moveTo(){},lineTo(){},save(){},restore(){},
      ellipse(x,y){flakes.push(y)},stroke(){ice.push(this.globalAlpha)}}
    lanternWindows(c,{...f,time,frost},{w:500,top:120})
    return {flakes,ice}
  }
  const first=glass(0,0),next=glass(.01,.25)
  assert.ok(first.flakes.length>50)
  assert.ok(first.flakes.every((y,i)=>next.flakes[i]>y || y-next.flakes[i]>179))
  assert.equal(first.ice.length,0)
  assert.ok(next.ice.length>0 && next.ice.every(a=>a===.5))
  assert.ok(glass(0,1).ice.length>next.ice.length)
})

test('clouds and rain follow the same compass bearing in all four windows',()=>{
  const f=frameAt(32470000)
  assert.equal(windDirection(f.elapsed),'Nord')
  for(const [dir,sign] of [['west',-1],['north',0],['east',1],['south',0]]) {
    const view=panoramaSky(f,dir)
    assert.equal(Math.sign(view.driftTime)||0,sign)
    assert.equal(Math.sign(rainSlope(view))||0,sign)
  }
})

test('fog, heavy rain and snow hide recorded stars without losing deferred targets',()=>{
  const s={elapsed:28630000,journal:{scope:0,ladder:0,keel:0}}
  function draw(f) {
    let stars=0
    const spots=new Map()
    west({ctx:{},oval(){stars++},glow(){},rect(){}},world,f,s,spots)
    return {stars,keys:[...spots.keys()]}
  }
  const clear=draw(frameAt(8920000))
  assert.ok(clear.stars>0 && clear.keys.length>0)
  for(const t of [510000,3390000,23430000,28630000]) {
    assert.deepEqual(draw(frameAt(t)),{stars:0,keys:clear.keys})
  }
})
