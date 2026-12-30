import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cloudField, cloudLayers, drift, sunlight } from '../src/art/weather.js'
import { weatherAt, rainIntensity } from '../src/game/weather.js'
import { calendar, DAY, yearEnd } from '../src/game/calendar.js'
import { newGame } from '../src/game/state.js'
import { advance } from '../src/game/rules.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'

test('fronts blend continuously across many days with short showers and multi-day dry spells',()=>{
  const wet=[], dry=[]
  let start=0, previous=weatherAt(0)
  for(let elapsed=1000;elapsed<=20*DAY;elapsed+=1000) {
    const now=weatherAt(elapsed)
    for(const key of ['clouds','fog','rain','snow','snowCover','frost','wind','storm','thunderstorm','wet','drips']) {
      assert.ok(now[key]>=0 && now[key]<=1)
      assert.ok(Math.abs(now[key]-previous[key])<0.11,key+' jumped at '+elapsed)
    }
    if(!!now.rain!==!!previous.rain) {
      if(now.rain) {
        dry.push(elapsed-start)
        const before=weatherAt(elapsed-2000)
        assert.ok(!before.rain && before.clouds>0.8)
      } else wet.push(elapsed-start)
      start=elapsed
    }
    previous=now
  }
  assert.ok(Math.max(...dry)>2*DAY)
  assert.ok(Math.min(...wet)<60000 && Math.max(...wet)>180000)
  assert.ok(new Set(wet).size>=10 && new Set(dry).size>=10)
})

test('spring showers shorten, summer favours thunder and autumn favours gales',()=>{
  const changes=[0,0,0]
  for(let at=0;at<yearEnd(10);at+=12000) {
    const now=weatherAt(at), old=weatherAt(at,true)
    const {season}=calendar(at)
    if(season===0 && now.rain<old.rain) changes[0]++
    if(season===1 && now.thunderstorm>old.thunderstorm) changes[1]++
    if(season===2 && now.storm>old.storm) changes[2]++
    assert.equal(now.fog,old.fog)
    assert.equal(now.snow,old.snow)
  }
  assert.ok(changes.every(count=>count>0))
})

test('only a passing gale or thunderstorm gives the eaves eight quiet seconds',()=>{
  for(const time of [90000,220000,3400000,3482000,26550000]) assert.equal(weatherAt(time).stillness,0)
  for(const start of [3400000,3750000]) {
    let seconds=0
    for(let at=start;at<start+180000;at+=1000) {
      const {stillness,rain,drips}=weatherAt(at)
      if(stillness!==1) continue
      assert.equal(rain,0)
      assert.ok(drips>0)
      seconds++
    }
    assert.equal(seconds,8)
  }
})

test('the first shower is preceded by a darker sky and rising wind and surf',()=>{
  const scene=createSceneFrame(), view=viewport(1440,900)
  const shot=elapsed=>scene.step(0,view,{...newGame(0),motion:false,elapsed})
  const clear=shot(0), bank=shot(55000), wet=shot(90000)
  assert.equal(bank.rain,0)
  assert.ok(bank.clouds>clear.clouds && bank.sky.direct<clear.sky.direct)
  assert.ok(bank.wind>clear.wind && bank.surf>clear.surf)
  assert.equal(wet.rain,1)
  assert.ok(shot(220000).clouds>shot(260000).clouds)
})

test('offline progress, resize, a fresh scene and archive lookups share island weather',()=>{
  const state={...newGame(0),motion:true}
  const scene=createSceneFrame(), view=viewport(1440,900)
  for(const elapsed of [90000,220000,630000,990000,1980000,3400000,3746840,3750000,11220000,13920000,20590000,21000000,26550000,26820000]) {
    advance(state,elapsed)
    const outside=scene.step(1234,view,state)
    const reloaded=createSceneFrame().step(0,viewport(390,844),structuredClone(state))
    for(const key of ['sky','rain','snow','snowCover','frost','fog','clouds','wind','surf','swell','storm','thunderstorm','wet','drips','flash','boltX','thunder']) {
      assert.deepEqual(outside[key],reloaded[key])
    }
    assert.equal(rainIntensity(elapsed),outside.rain)
    const still=scene.step(100,view,{...state,motion:false})
    for(const key of ['sky','rain','snow','snowCover','frost','fog','clouds']) assert.deepEqual(still[key],outside[key])
  }
})

test('frost precedes the first snow and retreats by day, snow builds up and outlasts the flakes',()=>{
  const night=weatherAt(20590000), morning=weatherAt(21000000), noon=weatherAt(21240000)
  assert.ok(night.frost>0.8 && night.frost>morning.frost && morning.frost>noon.frost)
  assert.equal(night.snow+night.snowCover,0)
  assert.ok(morning.snow>0 && morning.snowCover>0)
  assert.equal(noon.snow,0)
  assert.ok(noon.snowCover>morning.snowCover)
  assert.ok(weatherAt(21450000).snowCover<noon.snowCover)
  const heavy=weatherAt(26550000)
  assert.equal(heavy.snow,1)
  assert.equal(heavy.snowCover,1)
  assert.equal(heavy.wet+heavy.drips+heavy.rain,0)
})

test('only winter brings snow and ice, even across fronts spanning a change of season',()=>{
  for(const year of [1,2,3,4,5,6,7,8,313]) {
    const spring=yearEnd(year)
    const winter=spring-5*DAY
    for(let at=winter-180000;at<=spring+180000;at+=5000) {
      const {snow,snowCover,frost,rain,thunderstorm}=weatherAt(at)
      if(calendar(at).season!==3) assert.equal(snow+snowCover+frost,0)
      else assert.equal(rain,0)
      if(snow) assert.equal(thunderstorm,0)
    }
    assert.ok(weatherAt(spring-1000).snowCover<0.001)
    assert.ok(weatherAt(winter+1000).frost<0.001)
  }
})

test('storm, thundercloud and ordinary rain are distinct even without animation',()=>{
  const scene=createSceneFrame(), view=viewport(390,844)
  const shot=elapsed=>scene.step(0,view,{...newGame(0),motion:false,elapsed})
  const rain=shot(90000), storm=shot(3400000), thunder=shot(3746840)
  assert.equal(storm.storm,1)
  assert.equal(thunder.thunderstorm,1)
  assert.equal(thunder.flash,0)
  assert.equal(rain.storm+rain.thunderstorm,0)
  assert.ok(storm.surf>thunder.surf && thunder.surf>rain.surf)
  assert.ok(storm.wind>thunder.wind && thunder.wind>rain.wind)
})

test('the eaves drip after a shower and stone dries last',()=>{
  const wet=weatherAt(90000), after=weatherAt(220000), later=weatherAt(259000)
  assert.equal(wet.wet,1)
  assert.equal(after.rain,0)
  assert.ok(after.drips>0 && after.wet>after.drips)
  assert.equal(later.drips,0)
  assert.ok(later.wet>0 && later.wet<after.wet)
  assert.equal(weatherAt(320000).wet,0)
})

test('single flashes are spaced apart, with the same delayed thunder when flashes are off',()=>{
  const scene=createSceneFrame(), view=viewport(1440,900)
  const state={...newGame(0),motion:true}
  const strikes=new Set(), echoes=new Set()
  for(let elapsed=3730000;elapsed<3820000;elapsed+=100) {
    state.elapsed=elapsed
    const shot=scene.step(100,view,state)
    if(shot.flash>0) {
      assert.ok(shot.flash<=1 && shot.thunder==null)
      assert.equal(scene.step(0,view,{...state,lightning:false}).flash,0)
      assert.equal(scene.step(0,view,{...state,motion:false}).flash,0)
      strikes.add(shot.strike)
    }
    if(shot.thunder!=null) {
      const delay=elapsed/1000-shot.thunder
      assert.ok(delay>=2 && delay<7)
      assert.equal(scene.step(0,view,{...state,lightning:false}).thunder,shot.thunder)
      echoes.add(shot.thunder)
    }
  }
  assert.ok(strikes.size>=2)
  assert.deepEqual(echoes,strikes)
  const times=[...strikes]
  for(let i=1;i<times.length;i++) assert.ok(times[i]-times[i-1]>=12)
})

test('ground shadows follow the sun and shorten at noon', () => {
  const morning = sunlight(7), noon = sunlight(12), evening = sunlight(17)
  assert.ok(morning.sunX < noon.sunX && noon.sunX < evening.sunX)
  assert.ok(morning.shadowX > 0 && evening.shadowX < 0)
  assert.ok(Math.abs(noon.shadowX) < 1e-10)
  assert.ok(noon.shadowY < morning.shadowY && noon.shadowY < evening.shadowY)
  assert.ok(noon.shadowAlpha > 0)
  assert.equal(sunlight(23).shadowAlpha,0)
})

test('mist is thickest at dawn and returns at dusk', () => {
  assert.ok(sunlight(6).mist > sunlight(19.5).mist)
  assert.ok(sunlight(19.5).mist > sunlight(12).mist)
  assert.ok(sunlight(19.5).mist > sunlight(23).mist)
})

test('twilight never shows both discs and keeps every opacity within range', () => {
  for (let minute=0; minute<1440; minute++) {
    const sky = sunlight(minute/60)
    assert.equal(sky.sunAlpha*sky.moonAlpha,0)
    for (const alpha of [sky.daylight,sky.sunAlpha,sky.moonAlpha,sky.shadowAlpha,sky.mist]) {
      assert.ok(alpha >= 0 && alpha <= 1)
    }
  }
})

test('panorama clouds have distinct silhouettes that persist across window changes',()=>{
  for(const [w,horizon] of [[455,159],[276,305]]) {
    function silhouette(direction) {
      return cloudLayers(direction).map(bank=>{
        const height=Math.round(horizon*bank.depth)
        const shape=cloudField(w,height,bank)
        const columns=[]
        for(let x=0;x<w;x+=4) {
          let filled=0
          for(let y=0;y<height;y++) if(shape(x,y)>0) filled++
          columns.push(filled)
        }
        return columns
      })
    }
    const views=['north','east','south','west'].map(silhouette)
    for(let i=0;i<3;i++) {
      // Sorting removes the horizontal shift that used to disguise identical banks.
      const profiles=views.map(v=>[...v[i]].sort((a,b)=>a-b).join())
      assert.equal(new Set(profiles).size,4)
    }
    assert.deepEqual(silhouette('north'),views[0])
    assert.deepEqual(cloudLayers('east').map(b=>b.speed),cloudLayers().map(b=>b.speed))
  }
})

test('drifting layers wrap on the pixel grid without skipping a column', () => {
  for (const width of [312,561]) {
    for (const speed of [0.75,1.65,2.8,1.1,3.8]) {
      assert.equal(drift(0,speed,width,-3),width-3)
      assert.equal(drift((width-1)/speed,speed,width),width-1)
      assert.equal(drift(width/speed,speed,width),0)
      assert.equal(drift((width+1)/speed,speed,width),1)
      for(const x of [-.5,-.25,0,.25,.5]) {
        const wrapped=x<0?width+x:x
        assert.equal(drift((width+x)/speed,speed,width,0,4),wrapped)
        assert.equal(drift(-width/speed,speed,width,x,4),wrapped)
      }
    }
  }
})
