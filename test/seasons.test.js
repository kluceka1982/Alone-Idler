import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { buoyPositions, sealRockX } from '../src/art/anchors.js'
import { seasonalEffects } from '../src/seasons.js'
import { driftLeaves, driftwood, seasonalLight } from '../src/art/seasons.js'
import { islandSounds } from '../src/ambience.js'
import { createAudio, tideSounds } from '../src/audio.js'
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

test('water fades from the pilings to the pools and back without a jump at midnight',()=>{
  const water=hours=>tideSounds(hours,.5)
  assert.equal(water(22).pools,0)
  assert.equal(water(10).pilings,0)
  for(let i=0;i<24;i++) {
    const a=water((22+i)%24), b=water((23+i)%24)
    assert.ok(i<12 ? a.pilings>b.pilings && a.pools<b.pools : a.pilings<b.pilings && a.pools>b.pools)
    assert.ok(Math.abs(a.pools-b.pools)<.02)
  }
})

test('the muted bell still swings on manual, automatic and arrival signals',()=>{
  const mix=createAudio()
  const fog=elapsed=>mix.ambience({elapsed,fog:1,fogBell:'fogBell'},{},'cliffs')
  mix.effect('answer',1000)
  fog(2000)
  assert.equal(mix.bellAge(2000),1)
  fog(73000)
  assert.equal(mix.bellAge(73000),0)
  mix.arrival({fogCutter:true},80000)
  assert.equal(mix.bellAge(81120),0)
  mix.arrival({fogRaft:true},85000)
  assert.equal(mix.bellAge(85000),0)
  mix.hold(true)
  fog(185000)
  assert.equal(mix.bellAge(185000),100)
})

test('seasonal and tidal loops have quiet boundaries and the ship and bird calls are audible',()=>{
  const sounds=islandSounds({createBuffer(channels,length){
    const samples=new Float32Array(length)
    return {getChannelData:()=>samples}
  }})
  for(const name of ['birds','crickets','rustle','howl','pilings','pools','mast','raftWhistle','wildGeese']) {
    const data=sounds[name].getChannelData(0)
    assert.ok(data.every(Number.isFinite))
    const threshold=name==='raftWhistle' ? .05 : .1
    assert.ok(data.some(value=>Math.abs(value)>threshold),name)
    assert.ok(Math.abs(data[0])+Math.abs(data.at(-1))<0.001,name)
  }
  const knocks=sounds.mast.getChannelData(0)
  for(const at of [0,.28,.59]) {
    assert.ok(knocks.subarray(at*24000,(at+.05)*24000).some(x=>Math.abs(x)>.1))
    assert.ok(knocks.subarray((at+.21)*24000,(at+.27)*24000).every(x=>Math.abs(x)<.02))
  }
})
