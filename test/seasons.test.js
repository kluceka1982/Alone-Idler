import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { buoyPositions, sealRockX } from '../src/art/anchors.js'
import { seasonalEffects } from '../src/seasons.js'
import { driftLeaves, driftwood, seasonalLight } from '../src/art/seasons.js'
import { islandSounds } from '../src/ambience.js'
import { weatherAt } from '../src/game/weather.js'
import { DAY, yearEnd } from '../src/game/calendar.js'

const view=viewport(1440,900)
function frame(seconds,motion=false,ms=0) {
  return createSceneFrame().step(ms,view,{motion,elapsed:seconds*1000,light:90,levels:{lens:2}})
}

test('the buoy hulls clear the seal rock at both camera limits and stay apart',()=>{
  for(let w=276;w<=900;w++) {
    const [left,right]=buoyPositions(w)
    const travel=w<360?1:2
    for(const shift of [-travel,travel]) {
      const rock=sealRockX(w,shift)
      assert.ok(rock+16<left-6)
    }
    assert.ok(left+6<right-6)
  }
})

test('seasonal light and animal calls follow the weather even with motion disabled',()=>{
  const spring=frame(2115).seasonal
  assert.ok(spring.birds>0.7 && spring.haze>0 && spring.petals>0)
  assert.equal(frame(90).seasonal.birds+frame(90).seasonal.petals,0)
  assert.equal(frame(270).seasonal.birds,0)
  assert.ok(frame(11100).seasonal.heat>0.8)
  assert.equal(frame(11100).seasonal.crickets,0)
  assert.ok(frame(8759).seasonal.crickets>0.8)
  assert.equal(frame(8759).seasonal.heat,0)
  assert.equal(frame(7990).seasonal.heat+frame(7990).seasonal.crickets,0)
  const gale=frame(19105)
  assert.ok(gale.seasonal.rustle>0 && gale.seasonal.howl>0.9 && gale.seasonal.leaves>0)
  assert.ok(gale.wind>weatherAt(19105000).wind)
  assert.ok(frame(21580).seasonal.stars>0.5)
  assert.ok(frame(26550).seasonal.hush>frame(21580).seasonal.hush)
  for(const t of [2115,11100,8759,21580]) {
    assert.deepEqual(frame(t,true,985).seasonal,frame(t).seasonal)
  }
})

test('wind and seasonal sights and sounds fade continuously across all four midnights',()=>{
  for(let season=0;season<4;season++) {
    const midnight=(yearEnd(3)+season*5*DAY)/1000
    for(const motion of [true,false]) {
      const before=frame(midnight-0.001,motion), after=frame(midnight,motion)
      assert.equal(after.date.season,season)
      assert.equal(after.seasonStrength,0)
      assert.ok(Math.abs(after.meanWind-before.meanWind)<0.0001)
      assert.ok(Math.abs(after.wind-before.wind)<0.001)
      for(const key of Object.keys(after.seasonal)) {
        assert.ok(Math.abs(after.seasonal[key]-before.seasonal[key])<0.0001,key)
      }
      for(const dir of [-1,1]) {
        assert.equal(frame(midnight+dir*60,motion).seasonStrength,0.5)
        assert.equal(frame(midnight+dir*120,motion).seasonStrength,1)
      }
    }
  }
})

test('a coastal storm silences birds and crickets in every season',()=>{
  const sky={daylight:1,direct:0}
  const storm={wind:0.95,fog:0,storm:1,thunderstorm:0,snowCover:0,frost:0}
  for(let season=0;season<4;season++) {
    const weather={...storm,rain:season===3?0:1,snow:season===3?1:0}
    for(let hours=0;hours<24;hours++) {
      const effects=seasonalEffects({season,hours},sky,weather)
      assert.equal(effects.birds+effects.crickets+effects.heat,0)
      for(const value of Object.values(effects)) assert.ok(value>=0 && value<=1)
    }
  }
})

function pixels(t,motion,ms,particleStep) {
  const draws=[]
  const draw=(...args)=>draws.push(JSON.stringify(args))
  const p={rect:draw,line:draw,oval:draw,ctx:{save(){},restore(){},translate:draw}}
  const current={...frame(t,motion,ms),particleStep}
  const world={...view,x:current.x,y:current.y}
  seasonalLight(p,world,current)
  for(const near of [false,true]) driftLeaves(p,world,current,near)
  const air=draws.splice(0)
  driftwood(p,world,current)
  return {air,wood:draws}
}

test('petals, leaves and glints keep their positions at lower density and freeze in still mode',()=>{
  for(const t of [2115,11100,16755,21580]) {
    const full=pixels(t,true,870,1), sparse=pixels(t,true,870,4)
    assert.ok(full.air.length>sparse.air.length && sparse.air.length>0)
    assert.ok(sparse.air.every(mark=>full.air.includes(mark)))
    assert.deepEqual(full.wood,sparse.wood)
    assert.deepEqual(pixels(t,false,0,1),pixels(t,false,4000,1))
    if(t===16755) {
      assert.ok(full.wood.length)
      assert.notDeepEqual(full.wood,pixels(t+7,true,870,1).wood)
      assert.deepEqual(pixels(t+80,true,870,1).wood,[])
    } else assert.deepEqual(full.wood,[])
  }
})

test('the four seasonal recordings are finite, audible and have quiet loop boundaries',()=>{
  const sounds=islandSounds({createBuffer(channels,length){
    const samples=new Float32Array(length)
    return {getChannelData:()=>samples}
  }})
  for(const name of ['birds','crickets','rustle','howl']) {
    const data=sounds[name].getChannelData(0)
    assert.ok(data.every(Number.isFinite))
    assert.ok(data.some(value=>Math.abs(value)>0.1))
    assert.ok(Math.abs(data[0])+Math.abs(data.at(-1))<0.001)
  }
})
