import { test } from 'node:test'
import assert from 'node:assert/strict'
import { activeLights, setLights, toggleLight } from '../src/game/lights.js'
import { DAY } from '../src/game/calendar.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { beaconHalo, distantBeam, shadowAt, surfaceLight, windowSlant } from '../src/art/lighting.js'
import { distantReflection, headlandVisibility, tidalShelf } from '../src/art/headland.js'
import { pennant } from '../src/art/cliffBuildings.js'
import { beaconExposure, beamAxis, projectBeacon, waveScale } from '../src/art/perspective.js'
import { animate, pierPiles, signalReflection } from '../src/art/motion.js'
import { coastalLight, coastalSky } from '../src/art/panorama.js'
import { skyView } from '../src/art/weather.js'
import { drawFixtures } from '../src/art/construction.js'
import { bedroomWindowLight } from '../src/art/studyLight.js'
import { createWick, wickSmoke } from '../src/art/candlelight.js'
import { seaState, waterLight } from '../src/art/sea.js'
import { MAX_LEVEL } from '../src/game/rules.js'

const view=viewport(1440,900)
const scene=(elapsed,motion=true)=>createSceneFrame().step(500,view,{elapsed,motion,light:100,levels:{lens:2}})

test('all on and all off change just the listed lights in the chosen period',()=>{
  const state=newGame(0)
  const pier=['dock','end']
  for(const period of ['day','night']) {
    toggleLight(state,'books',period)
    toggleLight(state,'dock',period)
  }
  for(const period of ['day','night']) {
    const other=period==='day'?'night':'day'
    const before={...state.lighting[other]}
    setLights(state,pier,true,period)
    assert.deepEqual(state.lighting[period],{books:true,dock:true,end:true})
    assert.deepEqual(state.lighting[other],before)
    toggleLight(state,'end',period)
    setLights(state,pier,false,period)
    assert.deepEqual(state.lighting[period],{books:true})
    assert.deepEqual(state.lighting[other],before)
    assert.deepEqual(importProgress(exportProgress(state,false),false).lighting,state.lighting)
  }
  assert.equal(state.light,80)
})

test('planning ahead changes only the selected period, never the active clock or beacon',()=>{
  let state={...newGame(0),motion:false}
  toggleLight(state,'dock','night')
  toggleLight(state,'end','night')
  assert.deepEqual(activeLights(state),{})
  assert.equal(state.elapsed,0)
  state=importProgress(exportProgress(state,false),false)
  state.elapsed=90000
  assert.deepEqual(activeLights(state),{dock:true,end:true})
  toggleLight(state,'study','day')
  toggleLight(state,'dock','day')
  toggleLight(state,'dock','day')
  assert.deepEqual(activeLights(state),{dock:true,end:true})
  state.elapsed=570000
  assert.deepEqual(activeLights(state),{study:true})
  assert.equal(state.light,80)
})

test('day and night each remember individual lights across sleep, reload and later days',()=>{
  let state={...newGame(0),elapsed:89999,autoSleep:false,motion:false}
  const scene=createSceneFrame()
  const draw=()=>scene.step(0,view,state)
  for(const time of [89999,90000]) {
    state.elapsed=time
    assert.deepEqual(draw().fixtureLights,{})
    assert.ok(Object.values(draw().wicks).every(w=>!w.brightness && w.smoke===null))
  }
  for(const key of ['books','dock','end']) toggleLight(state,key)
  assert.equal(draw().wicks.books.brightness,1)
  assert.equal(draw().wicks.bedroom.brightness,1)
  assert.equal(draw().wicks.garland.brightness,0)
  assert.equal(draw().wicks.study.brightness,0)
  state.elapsed=270000
  state.sleepSince=state.elapsed
  state=importProgress(exportProgress(state,false),false)
  assert.deepEqual(activeLights(state),{books:true,dock:true,end:true})
  assert.equal(draw().wicks.books.brightness,1)
  toggleLight(state,'books')
  assert.equal(draw().wicks.bedroom.brightness,0)
  state.sleepSince=null
  state.elapsed=570000
  assert.deepEqual(activeLights(state),{})
  for(const key of ['study','dock','garland']) toggleLight(state,key)
  toggleLight(state,'dock')
  assert.equal(draw().wicks.study.brightness,1)
  assert.equal(draw().wicks.garland.brightness,1)
  assert.equal(draw().wicks.books.brightness,0)
  state=importProgress(exportProgress(state,false),false)
  state.elapsed=DAY*4+90000
  assert.deepEqual(draw().fixtureLights,{dock:true,end:true})
  assert.equal(draw().wicks.study.brightness,0)
  toggleLight(state,'dock')
  state.elapsed=DAY*4+570000
  assert.deepEqual(draw().fixtureLights,{study:true,garland:true})
  state.elapsed=DAY*5+90000
  assert.deepEqual(draw().fixtureLights,{end:true})
  assert.equal(state.light,80)
})

test('only an extinguished wick smokes, never a loaded, relit or still one',()=>{
  const wick=createWick()
  assert.deepEqual(wick(false,0,true),{brightness:0,smoke:null})
  assert.equal(wick(true,.5,true).brightness,1)
  assert.deepEqual(wick(false,.5,true),{brightness:.5,smoke:null})
  assert.ok(wick(false,.4,true).smoke>0)
  const relit=wick(true,.1,true)
  assert.equal(relit.smoke,null)
  assert.ok(relit.brightness>0 && relit.brightness<1)
  assert.deepEqual(wick(true,.5,true),{brightness:1,smoke:null})
  assert.deepEqual(wick(false,.1,false),{brightness:0,smoke:null})
  assert.deepEqual(wick(false,.1,true),{brightness:0,smoke:null})
})

test('switching to an unlit night dims both rooms in real time, then the smoke lifts clear and disperses',()=>{
  const state={elapsed:60000,motion:true,light:80,levels:{lens:0},
    lighting:{day:{study:true,books:true},night:{}}}
  for(const step of [40,100]) {
    const frame=createSceneFrame()
    frame.step(0,view,state)
    const sleep={...state,elapsed:90000,sleepSince:90000}
    function after(ms) {
      let f
      for(let t=0;t<ms;t+=step) f=frame.step(step,view,sleep)
      assert.deepEqual(f.wicks.study,f.wicks.bedroom)
      return f.wicks.bedroom
    }
    const dim=after(400)
    assert.ok(dim.brightness<1 && dim.brightness>.5)
    const dark=after(800)
    assert.equal(dark.brightness,0)
    function thread(age) {
      const ys=[]
      wickSmoke({ctx:{save(){},restore(){}},rect(c,x,y){ys.push(y)}},0,0,age)
      return ys
    }
    const first=thread(dark.smoke),last=thread(after(800).smoke)
    assert.equal(Math.max(...first),0)
    assert.ok(last.length && Math.max(...last)<0 && Math.min(...last)<Math.min(...first))
    assert.deepEqual(after(1000),{brightness:0,smoke:null})
  }
})

test('summer exposure follows the painted sky without changing the clock or lamp',()=>{
  const raw=scene(10651000),before=structuredClone(raw)
  const f=skyView(raw,view)
  assert.ok(f.sky.daylight<raw.sky.daylight && f.light.exposure>raw.light.exposure)
  assert.equal(f.light.exposure,beaconExposure(f.sky,1-f.sky.direct))
  assert.equal(f.light.power,raw.light.power)
  assert.deepEqual(raw,before)
})

test('each afternoon shadow falls away from the visible western disc',()=>{
  for(const world of [view,viewport(390,844)]) {
    for(const elapsed of [2670000,2730000,7000000,21400000]) {
      const raw=createSceneFrame().step(0,world,{elapsed,motion:true,light:0,levels:{lens:2}})
      const f=coastalLight(skyView(raw,world),world)
      const disc=coastalSky(f).sky
      assert.ok(disc.sunAlpha>0)
      for(const x of [0,41,world.layout.compact?-66:-84,world.layout.end]) {
        assert.equal(Math.sign(shadowAt(f.sky,x)),Math.sign(f.x+x-world.w*disc.sunX))
      }
    }
  }
})

test('path lamps only glow when selected, even in winter twilight',()=>{
  function lamps(elapsed,selection) {
    const f=skyView(scene(elapsed),view),marks=[]
    if(selection) f.fixtureLights=selection
    const ctx={save(){},restore(){},translate(){}}
    drawFixtures({ctx,rect(){},oval(){},line(){},glow(x){marks.push({x,alpha:ctx.globalAlpha})}},
      {built:{lamps:0},jobs:{}},view.layout,f)
    return selection?marks.map(m=>m.x):marks[0]?.alpha??0
  }
  assert.equal(scene(23610000).date.night,false)
  assert.equal(lamps(23610000),0)
  assert.equal(lamps(23609999),0)
  assert.deepEqual(lamps(23609999,{stepMiddle:true}),[35,35])
  assert.equal(lamps(23760000),0)
  assert.deepEqual(lamps(23850000,{stepMiddle:true}),[35,35])
  assert.equal(lamps(23850000),0)
})

test('moonlit boards keep their direction through midnight and a flash survives heavy rain',()=>{
  const slope=t=>{
    const f=skyView(scene(t),view)
    const levels=surfaceLight(f)
    assert.ok(levels.moon>0)
    return windowSlant(f.sky,levels)
  }
  assert.ok(Math.abs(slope(3149999)-slope(3150000))<.01)
  const f=skyView(scene(3746840),view)
  assert.equal(f.rain,1)
  const ctx={},rays=[]
  const p={ctx,gradient(){},glow(){},poly(){rays.push(ctx.globalAlpha)}}
  bedroomWindowLight(p,{bed:80,floor:120,pane:{x:10,width:60,cols:3}},f,surfaceLight(f))
  assert.equal(rays.length,3)
  assert.ok(rays.every(alpha=>alpha>.95))
})

test('the distant beam shares the main lamp power, exposure and lens spread',()=>{
  const beam=(light,lens,exposure)=>distantBeam({...projectBeacon(2,view.w,light,lens),exposure},view.w)
  const off=beam(0,5,1),bright=beam(100,5,1)
  assert.equal(off.alpha,0)
  assert.equal(off.halo,0)
  assert.ok(bright.alpha>beam(50,5,1).alpha)
  assert.ok(bright.radius>beam(100,0,1).radius)
  assert.ok(bright.halo>beam(100,5,.5).halo)
})

test('all views share the inclination of the sweep and the contrast of the halo',()=>{
  const project=t=>distantBeam({...projectBeacon(t,view.w,90,3),exposure:.85},view.w)
  const side=project(0),near=project(7),away=project(21)
  assert.ok(Math.sin(near.rotation)>.99 && Math.sin(away.rotation)<-.99)
  assert.ok(away.length<near.length && near.length<side.length)
  assert.ok(beaconHalo(scene(888000).light)<beaconHalo(scene(270000).light))
  assert.ok(beaconHalo(scene(888000).light)<beaconHalo(scene(3747000).light))
  assert.equal(beaconHalo({...scene(270000).light,power:0}),0)
})

test('low morning fog leaves the lantern clear while snow and spray veil the cape',()=>{
  const f=scene(63960000)
  const calm={wind:0,surf:0}
  const low=headlandVisibility(f,calm)
  const full=headlandVisibility({...f,lowFog:0},calm)
  assert.ok(low.tower>full.tower && low.shore===full.shore)
  const clear={...f,snow:0,fog:0,lowFog:0}
  const spray=headlandVisibility(clear,{wind:1,surf:1})
  const white=headlandVisibility({...clear,snow:1,meanWind:1},calm)
  assert.ok(white.tower<spray.tower && spray.shore<spray.tower && spray.tower<1)
  assert.deepEqual(headlandVisibility(clear,calm),{tower:1,shore:1})
})

test('the pennant reverses with the trees, hangs in a lull and settles in still mode',()=>{
  const frame={wind:1,crosswind:1,time:.25,rain:0,motion:true}
  const a=pennant(frame),b=pennant({...frame,crosswind:-1})
  const calm=pennant({...frame,wind:0})
  assert.ok(a.reach>0 && b.reach===-a.reach)
  assert.ok(!calm.reach && calm.fall>a.fall && a.flutter)
  assert.equal(pennant({...frame,motion:false}).flutter,0)
})

test('both distant ledges uncover wet rock without moving the summit or the tide clock',()=>{
  const f=scene(270000)
  function sample(drop,side) {
    const stones=[]
    const p={ctx:{save(){},restore(){},translate(){},scale(){}},line(){},rect(){},
      poly:(_,x,water,a,top)=>stones.push({top,water})}
    tidalShelf(p,{...f,date:{...f.date,drop}},seaState(f),0,0,side)
    return stones
  }
  for(const side of [-1,1]) {
    const high=sample(0,side),low=sample(6,side)
    assert.ok(high.length<low.length)
    assert.equal(high[0].top,low[0].top)
    assert.ok(high[0].water<low[0].water)
  }
})

test('the gold line in the basin follows the lamp past the pool and vanishes when unlit',()=>{
  const flash=(time,power)=>distantReflection({...projectBeacon(time,view.w,power,3),exposure:.8},-65,101,22,.62)
  assert.ok(flash(7.5,90)>flash(7.5,30))
  assert.equal(flash(7.5,0),0)
  assert.equal(flash(21,90),0)
  assert.equal(flash(0,90),0)
})

test('both rows of reflected timber reach the actual tide line at either density',()=>{
  const {end,waterline,originY}=view.layout
  for(const scale of [1,4]) for(const drop of [0,6]) {
    const base=scene(270000)
    const frame={...base,date:{...base.date,drop}}
    const timber=[],rows=[]
    const shore={width:view.layout.width*scale}
    const ctx={clearRect(){},save(){},restore(){},scale(){},drawImage(src,x,y){if(src===shore)rows.push(y)}}
    const p={ctx,rect(c,x,y,w,h){if(c==='#161e2e') timber.push([x,y+h])},line(){},glow(){},oval(){},poly(){}}
    if(scale===4) p.fine=p
    pierPiles(p,view.layout,drop)
    for(const x of [end+18,end+28]) assert.ok(timber.some(([a,y])=>a===x && y===waterline+drop))
    animate(p,{...view,x:base.x,y:base.y,waves:{swells:[],ripples:[]}},shore,frame)
    assert.equal(rows[0],(originY+waterline+drop)*scale-1)
  }
})

test('harbour and signal trails follow daylight, fog, swell, wind and tide',()=>{
  const night=scene(270000),day=scene(935000)
  assert.ok(waterLight(night).reflection>waterLight(day).reflection)
  assert.ok(waterLight(night).reflection>waterLight({...night,fog:1}).reflection)
  function trail(drop,crosswind,stillness=0) {
    const points=[]
    signalReflection({ctx:{},rect:(_,x,y)=>points.push([x,y])},view,{x:40},
      {...night,wind:1,crosswind,stillness,date:{drop}})
    return points
  }
  const left=trail(0,-1),right=trail(0,1),low=trail(6,1)
  assert.ok(left.at(-1)[0]<right.at(-1)[0])
  assert.ok(right[0][1]<low[0][1])
  assert.notDeepEqual(right,trail(0,1,1))
})

test('the landing reflects below its own tide line with the same ripples as the jetty',()=>{
  const frame=scene(270000)
  const world={...view,x:frame.x,y:frame.y,waves:{swells:[],ripples:[]}}
  for(const scale of [1,4]) for(const drop of [0,6]) {
    const landing={x:view.layout.end+37,y:64,width:64,canvas:{width:64*scale},waterline:111+drop}
    const shore={width:view.layout.width*scale}
    const shifts=new Map(),rows=[]
    const ctx={clearRect(){},save(){},restore(){},scale(){},
      drawImage(source,sx,sy,sw,sh,x,y,w,h) {
        if(source===shore) shifts.set(y,x-world.x+view.layout.originX)
        if(source!==landing.canvas) return
        assert.equal(x-world.x-landing.x,shifts.get(y))
        assert.equal(h,1/scale)
        assert.equal(sh,1)
        assert.ok(sy>=0 && sy<(landing.waterline-landing.y)*scale)
        rows.push(y)
      }}
    const p={ctx,fine:scale===4,rect(){},line(){},glow(){},oval(){},poly(){}}
    if(p.fine) p.fine=p
    const current={...frame,date:{...frame.date,drop}}
    animate(p,world,shore,current)
    assert.equal(rows.length,0)
    animate(p,world,shore,current,landing)
    assert.equal(rows[0],world.y+landing.waterline)
    assert.ok(rows.length>scale)
  }
})

test('surface lighting follows the lunar disc, cloud cover, flash and drying wood',()=>{
  const night=scene(270000)
  const sky={...night.sky,direct:1}
  const reflection=overrides=>surfaceLight({...night,sky:{...sky,...overrides}})
  assert.equal(reflection({}).moon,0)
  assert.equal(reflection({moonlight:.45}).moon,.45)
  assert.equal(reflection({moonlight:1}).moon,1)
  assert.equal(reflection({moonlight:1,direct:0}).moon,0)
  const rain=surfaceLight(scene(90000)),dry=surfaceLight(scene(990000))
  const drying=surfaceLight(scene(220000))
  assert.ok(dry.sun>rain.sun && dry.lamp<rain.lamp)
  assert.ok(rain.film>drying.film && drying.film>dry.film)
  assert.equal(surfaceLight({...night,wet:1,snowCover:1}).film,0)
  assert.ok(surfaceLight(scene(3746840)).flash>.9)
  assert.equal(surfaceLight(scene(3746840,false)).flash,0)
})

test('a full turn in fog lights the sea on axis, never behind the lens, at every level',()=>{
  const frame=scene(630000)
  const world={...view,x:frame.x,y:frame.y,waves:{swells:[]}}
  const ctx={clearRect(){},save(){},restore(){},scale(){},drawImage(){}}
  const mist=[],crests=[]
  const p={ctx,oval(){},line(){},poly(){},
    glow(x,y,r,color) {
      if(color==='#ffb46566' && ctx.globalAlpha>0) mist.push([x,y*.28+3])
    },
    rect(color,x,y) {
      if(color==='#fff2c7' && ctx.globalAlpha>0) crests.push(y+1)
    },
  }
  assert.equal(frame.fog,1)
  for(let lens=0;lens<=MAX_LEVEL;lens++) for(const power of [0,1,50,100]) {
    for(let time=0;time<28;time+=.5) {
      const light={...projectBeacon(time,world.w,power,lens),exposure:frame.light.exposure}
      // Undo the half-lived ripple's perspective growth to place two
      // wave crests exactly opposite each other around the tower.
      world.waves.ripples=[34,-34].map(distance=>{
        const {row,offset}=beamAxis(light,distance)
        const factor=1/(1+.065*.5*waveScale(row))
        return {offset:offset*factor,start:row*factor,phase:.5,speed:0,size:2}
      })
      mist.length=crests.length=0
      const current={...frame,time,light,wind:0}
      animate(p,world,{width:1},current)
      const coarse={mist:mist.splice(0),crests:crests.splice(0)}
      animate({...p,fine:p},world,{width:1},current)
      assert.deepEqual({mist,crests},coarse)
      assert.equal(crests.length,power?1:0)
      assert.equal(mist.length>0,!!power)
      if(!power) continue
      const {offset,row}=beamAxis(light,34)
      assert.ok(Math.abs(mist[0][0]-world.x-offset)<1e-8)
      assert.ok(Math.abs(mist[0][1]-world.horizon-row)<1e-8)
      assert.ok(Math.abs(crests[0]-mist[0][1])<1e-8)
    }
  }
})
