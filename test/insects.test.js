import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { collectFind } from '../src/game/collections.js'
import { wildlifeAt } from '../src/art/wildlife.js'
import { fireflyLight } from '../src/art/particles.js'
import { seasonalShore } from '../src/art/seasons.js'
import { beePosition, drawHiveFlight, drawTerrace, terraceDiscoveries } from '../src/art/terrace.js'
import { discoveryGlints } from '../src/art/discoveries.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'

const view=viewport(1440,900,1)
const world={...view,roomLayout:roomLayout(view.w,view.h),bedLayout:bedroomLayout(view.w,view.h)}
const at=elapsed=>createSceneFrame(4.3).step(0,view,{motion:true,elapsed,light:90,levels:{lens:3}})
const hive={plot:1,built:{hive:18000000},jobs:{}}

function paint(draw) {
  const marks=[]
  const ctx={save(){},restore(){},translate(){},scale(){},globalAlpha:1}
  const mark=(color,x,y)=>marks.push({color,x,y,alpha:ctx.globalAlpha})
  draw({ctx,rect:mark,line:mark,oval:mark,poly:mark,glow:mark})
  assert.ok(marks.every(m=>Number.isFinite(m.x+m.y+m.alpha) && m.alpha>=0 && m.alpha<=1))
  return marks
}
const bees=(f,s=hive)=>paint(p=>{
  const near=drawHiveFlight(p,s,view.layout,f)
  drawTerrace(p,s,view.layout,f,near)
}).filter(m=>m.color==='#ffb526')

test('four traces remain on a frosty night and a storm still allows the spring memory',()=>{
  const frame=at(53550000),spots=new Map()
  const s={...hive,journal:{},elapsed:frame.elapsed}
  terraceDiscoveries(s,view.layout,frame,spots)
  assert.equal(frame.wildlife.bees,false)
  assert.deepEqual(spots.get('bee3').visits.map(v=>v.key),['bee0','bee1','bee2','bee3'])
  const traces=paint(p=>discoveryGlints(p,spots,frame)).map(m=>m.color)
  for(const color of ['#ffe445','#ffa6b7','#ffc159','#85441f']) assert.ok(traces.includes(color))
  assert.ok(!traces.includes('#f1f5ed'))
  for(let i=0;i<4;i++) assert.ok(collectFind(s,'bee'+i,false))
  const storm=at(32464000)
  assert.ok(storm.thunderstorm && storm.rain && !bees(storm).length)
  assert.ok(collectFind({...hive,journal:{},elapsed:storm.elapsed},'bee0',false))
})

test('summer insects share flight restrictions even in the heat of a fading shower',()=>{
  const visitors=f=>paint(p=>seasonalShore(p,{...world,x:f.x,y:f.y},f,true))
    .filter(m=>m.color==='#ffbc31')
  assert.equal(visitors(at(11100000)).length,4)
  assert.equal(visitors(at(6451000)).length,0)
  for(const t of [8160000,65816000]) {
    const f=at(t)
    assert.ok(f.seasonal.heat>0 && !f.wildlife.bees)
    assert.equal(visitors(f).length,0)
    assert.equal(bees(f).length,0)
  }
  const damp=at(3855000)
  assert.ok(damp.wet && damp.wildlife.forage>0 && damp.wildlife.forage<.5)
  assert.equal(bees(damp).length,1)
  const f=at(11100000)
  const clear={...f,clouds:0,wind:0,meanWind:0}
  const morning=wildlifeAt({...f.date,hours:7,season:0,extension:0},f.sky,clear,0,true)
  assert.ok(morning.forage>0 && morning.forage<f.wildlife.forage)
  assert.equal(wildlifeAt(f.date,f.sky,{...clear,wet:1},0,true).forage,0)
})

test('the greenhouse redirects bees towards available flowers and gusts flatten their arcs',()=>{
  const f={...at(11100000),time:5,wind:0}
  const box=view.layout.arbor.x+32
  assert.ok(beePosition(hive,view.layout,f).x<box)
  for(const [built,target,top] of [[{},-47,38],[{herbs:0},box+14,30],[{wall:0},box+12,37]]) {
    const bee=beePosition({...hive,plot:2,built:{...hive.built,...built}},view.layout,f)
    assert.ok(Math.abs(bee.x+.65-target)<.01)
    assert.equal(bee.y,top-2.3)
    assert.equal(bee.fold,1)
  }
  const wind=(wind,crosswind)=>beePosition(hive,view.layout,{...f,wind,crosswind,time:f.time/2})
  assert.ok(wind(.8,1).x>wind(.8,-1).x)
  assert.ok(wind(.8,1).y>wind(.2,1).y)
})

test('five summer bees visit two flowers, fold their wings and carry pollen back to the board',()=>{
  const f=at(11100000),box=view.layout.arbor.x+32
  const s={plot:2,built:{hive:0,wall:0,herbs:0},jobs:{},elapsed:f.elapsed,watered:f.elapsed}
  const pose=(time,index=0)=>beePosition(s,view.layout,{...f,time},index)
  assert.equal(bees(f,s).length,5)
  assert.equal(bees(at(846000),s).length,2)
  assert.equal(bees(f,{...s,built:{}}).length,0)
  assert.equal(pose(.5).walk,true)
  assert.equal(pose(2).fold,0)
  const first=pose(5),second=pose(8.5)
  assert.equal(first.fold,1)
  assert.equal(first.pollen,0)
  assert.equal(first.x,box+28-.65)
  assert.equal(first.y,37-2.3)
  assert.equal(pose(7).fold,0)
  assert.equal(second.fold,1)
  assert.equal(second.x,box+22+.65)
  assert.equal(second.y,32-2.3)
  assert.equal(second.pollen,1)
  assert.equal(pose(11).dir,-1)
  assert.equal(pose(13.7).walk,true)
  assert.equal(pose(13.7).y,33.75)
  assert.equal(pose(14.4).opacity,0)
  assert.equal(pose(5-2.9,1).x,box+18-.65)
  s.watered=0
  assert.equal(pose(5-2.9,1).x,box+14-.65)
})

test('the butterfly perches in dim light and folds its wings as the cat leaves in rain',()=>{
  const draw=createIslandCat(2)
  const f=at(990000),visit={place:'meadow',since:f.elapsed-6000}
  const dawn=at(30825000)
  const resting=draw(dawn,world,{},{place:'meadow',since:dawn.elapsed-2000},{})
  assert.equal(resting.butterfly.rest,1)
  assert.equal(resting.action,'sit')
  const flying=draw(f,world,{},visit,{}).butterfly
  assert.equal(flying.rest,0)
  const home={place:'door',from:'meadow',since:f.elapsed}
  const shower=ms=>draw({...f,elapsed:f.elapsed+ms,rain:.1,wildlife:{butterfly:false}},world,{},home,{})
  const landing=shower(450).butterfly
  assert.ok(landing.y>flying.y && landing.rest>0 && landing.alpha<1)
  assert.equal(shower(950).butterfly,undefined)
})

test('fireflies fade over the seasons and glow under clouds without relying on the moon',()=>{
  const night=at(10536000)
  const sky={...night.sky,moonAlpha:1,moonlight:0,direct:1}
  const light=(day,hours=0,conditions={})=>{
    const date={day,hours,season:Math.floor((day-1)/5)%4}
    return fireflyLight({sky:{...sky,...conditions},wildlife:wildlifeAt(date,sky,night,0,true)})
  }
  assert.ok(light(1)<light(3) && light(3)<light(6))
  assert.equal(light(6),light(11))
  assert.ok(light(11)>light(13) && light(13)>light(15))
  assert.ok(light(15,23.99)<.001 && light(21,.01)<.001)
  assert.equal(light(16),0)
  assert.equal(light(8,0,{direct:0}),light(8))
  assert.ok(light(8,0,{moonlight:1})<light(8))
  assert.equal(light(8,0,{moonAlpha:0}),0)
})
