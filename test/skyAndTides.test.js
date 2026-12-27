import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { coastalSky, drawPanorama, panoramaSky, panoramaWeather } from '../src/art/panorama.js'
import { lanternWindows } from '../src/art/lantern.js'
import { rainSlope } from '../src/art/particles.js'
import { west } from '../src/art/discoveries.js'
import { windDirection } from '../src/game/weather.js'
import { calendar } from '../src/game/calendar.js'
import { dawnView } from '../src/art/weather.js'
import { shelfOffset } from '../src/art/squall.js'
import { matchesSight } from '../src/game/lantern.js'

const world=viewport(1280,800)
const frameAt=elapsed=>createSceneFrame().step(1000,world,{elapsed,motion:true,light:90,levels:{lens:3}})

test('summer dawn keeps the last stars and the setting full moon for the cape watch',()=>{
  const f=frameAt(66809000) // 04:59 on day 48
  const state={levels:{lens:4},journal:{keel:0,light:0}}
  const before=structuredClone(f)
  const dawn=dawnView(f)
  assert.ok(matchesSight(state,'capeLight',f.elapsed))
  assert.ok(!matchesSight(state,'capeLight',f.elapsed+1000))
  assert.ok(dawn.sky.stars>f.sky.stars && dawn.sky.daylight<f.sky.daylight)
  const west=panoramaSky(dawn,'west'),east=panoramaSky(dawn,'east')
  assert.ok(west.sky.moonlight>0 && !west.sky.sunAlpha)
  assert.ok(east.sky.sunAlpha>0 && east.sky.sunAlpha<f.sky.sunAlpha && !east.sky.moonlight)
  assert.equal(panoramaSky({...dawn,date:{...dawn.date,phase:1}},'west').sky.moonlight,0)
  assert.deepEqual(f,before)
  for(const time of [66810000,66855000]) {
    const gap=Math.abs(dawnView(frameAt(time)).sky.daylight-dawnView(frameAt(time-1)).sky.daylight)
    assert.ok(gap<.001)
  }
})

test('extra winter stars go out with the sky in sea fog and heavy snow',()=>{
  for(const time of [25089000,23212000]) {
    const f=frameAt(time)
    assert.ok(f.fog>.65 || f.snow>.65)
    assert.equal(f.sky.stars,0)
    assert.equal(f.seasonal.stars,0)
  }
  assert.ok(frameAt(21580000).seasonal.stars>.5)
})

test('sun and reflection leave one pane at the right and enter the next from the left',()=>{
  for(const [t,from,to] of [[2250000,'east','south'],[2610000,'south','west']]) {
    const at=(time,dir)=>panoramaSky(frameAt(time),dir).sky.sunX
    assert.ok(at(t-30000,from)<1 && at(t-1,from)>1)
    assert.ok(at(t,to)<0 && at(t+30000,to)>0)
    for(let i=-30000;i<30000;i+=1000) {
      if(i===-1000) continue
      const dir=i<0?from:to
      const step=at(t+i+1000,dir)-at(t+i,dir)
      assert.ok(step>=0 && step<.02)
    }
  }
})

test('only the western arch gets a bolt or distant lightning, with weaker colour towards the east',()=>{
  const bolt=frameAt(3746840),red=frameAt(7179000),heat=frameAt(7937000)
  assert.equal(heat.wonder.key,'heatLightning')
  assert.equal(red.wonder.key,'redSky')
  assert.ok(bolt.flash>.9)
  for(const dir of ['north','east','south','west']) {
    const view=panoramaWeather(bolt,dir)
    assert.equal(view.boltX!=null,dir==='west')
    assert.ok(view.flash>0)
    assert.equal(!!panoramaWeather(heat,dir).wonder,dir==='west')
    assert.equal(panoramaWeather({...bolt,flash:0},dir).flash,0)
  }
  const glow=dir=>panoramaWeather(red,dir).wonder.alpha
  assert.ok(glow('west')>glow('north') && glow('south')>glow('east') && glow('east')>0)
  assert.equal(glow('west'),1)
})

test('storm banks follow the same projected drift as the regular clouds at both resolutions',()=>{
  const f=frameAt(23212000)
  for(const fine of [1,4]) for(const electric of [true,false]) {
    const offset=dir=>shelfOffset(panoramaSky(f,dir).driftTime*10,world.w,electric,fine)
    assert.equal(offset('north'),offset('south'))
    assert.ok(offset('west')<0 && offset('east')>-world.w)
    assert.equal(offset('west')+offset('east'),-world.w)
  }
})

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
    drawPanorama({ctx},world,{...f,date},{horizon:{direction:'south',pending:{}}})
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
    const c={globalAlpha:1,beginPath(){},fill(){},moveTo(){},lineTo(){},save(){},restore(){},rect(){},clip(){},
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
    assert.equal(Math.sign(view.rainDrift)||0,sign)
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
