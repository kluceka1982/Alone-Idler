import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DAY, calendar } from '../src/game/calendar.js'
import { coastLayout } from '../src/art/anchors.js'
import { plantWind } from '../src/art/wind.js'
import { blossom, flowerPose, flowers } from '../src/art/garden.js'
import { shrub } from '../src/art/foliage.js'
import { drawTerrace, terraceDiscoveries } from '../src/art/terrace.js'
import { discoveryGlints, keepsakes } from '../src/art/discoveries.js'
import { seasonalShore } from '../src/art/seasons.js'
import { shoreline } from '../src/art/motion.js'
import { collectFind } from '../src/game/collections.js'

const world={x:300,y:150,layout:coastLayout(440,320,150,1)}
const calm={...world,time:1,wind:0,crosswind:1,surf:0,swell:0,rain:0,snowCover:0,frost:0,
  date:calendar(11*DAY),seasonStrength:1,sky:{daylight:1}}

function brush(fine) {
  const marks=[]
  const p={marks,ctx:{save(){},restore(){},translate(){}}}
  for(const name of ['rect','line','oval','glow','poly']) p[name]=(...args)=>marks.push([name,...args])
  if(fine) p.fine=p
  return p
}

test('coastal stems and loose autumn leaves follow the projected gust in both resolutions',()=>{
  const wind={...calm,wind:.8}
  assert.ok(plantWind({...wind,storm:1})>plantWind(wind))
  assert.equal(plantWind({...wind,crosswind:0}),0)
  for(const fine of [false,true]) {
    function sample(crosswind,rain=0) {
      const frame={...wind,crosswind,rain},p=brush(fine)
      shoreline(p,world,frame)
      const stem=p.marks.find(m=>m[0]==='line' && m[1]==='#bb6737')
      const leaves=brush(fine)
      seasonalShore(leaves,world,frame)
      return {dx:stem[4]-stem[2],top:stem[5],leaf:leaves.marks[0][2]}
    }
    const left=sample(-1),right=sample(1),still=sample(0)
    assert.ok(left.dx<0 && right.dx>0 && still.dx===0)
    assert.ok(left.leaf<still.leaf && right.leaf>still.leaf)
    assert.ok(sample(1,1).top>right.top)
  }
})

test('glass keeps out wind, rain and snow while both beds follow the light',()=>{
  const rain={...calm,rain:1,wind:.8,crosswind:-1}
  const snow={...calm,snowCover:1,frost:.8}
  assert.ok(flowerPose(rain).lean<0 && flowerPose(rain).droop>0)
  assert.ok(flowerPose(rain).closed>flowerPose(calm).closed)
  assert.ok(flowerPose(snow).snow && flowerPose(snow).frost)
  for(const frame of [rain,snow]) assert.deepEqual(flowerPose(frame,true),flowerPose(calm))
  for(const glass of [false,true]) assert.ok(flowerPose({...calm,sky:{daylight:0}},glass).closed>0)
})

test('detailed petals fold towards the same stem as daylight fades',()=>{
  for(let season=0;season<4;season++) {
    function sample(closed) {
      const p=brush(true)
      blossom(p,11,7,season,closed)
      const petals=p.marks.filter(m=>m[1]===flowers[season])
      assert.equal(petals.length,[5,7,10,5][season])
      assert.ok(p.marks.some(m=>m[0]==='line' && m.at(-1)===.25))
      return Math.max(...petals.map(m=>Math.abs(m[2]-11)+m[4]))
    }
    assert.ok(sample(0)>sample(.5) && sample(.5)>sample(1))
  }
})

test('coastal shrubs keep their roots, bear autumn berries and shed the snow layer at thaw',()=>{
  function sample(season,bend,cover) {
    const p=brush(true)
    p.ctx.globalAlpha=.6
    shrub(p,5,20,season,bend,cover)
    assert.equal(p.ctx.globalAlpha,.6)
    const twigs=p.marks.filter(m=>m[1]==='#271f27')
    assert.ok(twigs.length && twigs.every(m=>m[2]===5 && m[3]===20))
    return {tip:twigs[2][4],colours:new Set(p.marks.map(m=>m[1]))}
  }
  for(let i=0;i<4;i++) {
    const {tip,colours}=sample(i,-1,0)
    assert.ok(tip<5 && sample(i,1,0).tip>5)
    assert.equal(colours.has('#9b2729'),i===2)
    assert.ok(!colours.has('#f2ffff'))
  }
  assert.ok(sample(3,0,.7).colours.has('#f2ffff'))
})

test('the wall shelters the herbs, snow thaws and watering still adds two flowers for a day',()=>{
  const elapsed=16*DAY+11.5*60000
  function terrace(wall,crosswind,watered=0,snowCover=0,frost=0) {
    const p=brush()
    const s={elapsed,watered,built:{herbs:0,wall},jobs:{}}
    drawTerrace(p,s,world.layout,{...calm,date:calendar(elapsed),wind:.8,crosswind,snowCover,frost})
    return p.marks
  }
  const stems=marks=>marks.filter(m=>m[1]==='#324630')
  const blooms=marks=>marks.filter(m=>m[1]==='#e6f4ff')
  assert.ok(stems(terrace(undefined,-1)).every(m=>m[4]<m[2]))
  assert.ok(stems(terrace(undefined,1)).every(m=>m[4]>m[2]))
  assert.deepEqual(terrace(0,-1),terrace(0,1))
  assert.equal(blooms(terrace(0,1,elapsed-DAY)).length,3)
  assert.equal(blooms(terrace(0,1,elapsed-DAY+1,1)).length,5)
  assert.ok(!terrace(0,1).some(m=>m[1]==='#d3eaf1'))
  assert.ok(terrace(0,1,0,0,1).some(m=>m[1]==='#d3eaf1'))
  assert.ok(terrace(0,1,0,1).some(m=>m[1]==='#f3fcff'))
})

test('only missed blooms are on paper and the shared target still accepts them',()=>{
  const s={plot:2,journal:{herb:0},elapsed:10*DAY-6.5*60000}
  function spot() {
    const spots=new Map()
    terraceDiscoveries(s,world.layout,{...world,date:calendar(s.elapsed)},spots)
    const p=brush()
    discoveryGlints(p,spots,calm)
    const target=spots.get('bloom2')
    return [target.x,target.y,target.width,target.height,p.marks.filter(m=>m[1]==='#a87c50').length]
  }
  const live=spot()
  assert.equal(live[4],1)
  s.elapsed+=6*60000
  assert.deepEqual(spot(),[...live.slice(0,4),2])
  assert.ok(collectFind(s,'bloom2',false))
  assert.ok(collectFind(s,'bloom1',false))
})

test('the first pressed flower keeps the species of its picking date including timestamp zero',()=>{
  for(const density of [1,4]) {
    for(let season=0;season<4;season++) {
      const p=brush()
      p.density=density
      keepsakes(p,{chart:{x:4,y:3,w:28,h:26}},{herb:season*5*DAY})
      const petals=p.marks.filter(m=>m[1]===flowers[season])
      assert.equal(petals.length,[5,7,10,5][season])
    }
  }
})
