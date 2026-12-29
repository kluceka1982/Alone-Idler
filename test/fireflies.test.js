import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { skyView } from '../src/art/weather.js'
import { createFireflyFlight } from '../src/art/fireflyFlight.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { leisurePose } from '../src/art/leisure.js'
import { herbSway, hiveX } from '../src/art/terrace.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'

const worlds=[viewport(1440,900),viewport(390,844)]
const midnight=8945000,twilight=8715000
const state={elapsed:midnight,motion:true,light:90,levels:{lens:3},plot:2,
  built:{hive:0,herbs:0,wall:0},jobs:{}}
function frame(world,time,elapsed=midnight,motion=true) {
  const f=createSceneFrame(time).step(0,world,{...state,elapsed,motion})
  return skyView(f,world)
}
const seated=world=>({x:world.layout.benchX,y:19,task:null,breath:0})

test('summer lights gather briefly, remain still with motion off and vanish by day and in winter',()=>{
  for(const w of worlds) {
    const watch=createFireflyFlight()
    const together=watch(w,state,frame(w,5.45),{}).flies
    assert.equal(together.length,16)
    assert.ok(together.every(p=>p.signal>.99 && p.x>0 && p.x<w.w-w.layout.centre))
    const apart=watch(w,state,frame(w,9.5),{}).flies
    assert.ok(apart.some(p=>p.signal<.15) && apart.some(p=>p.signal>.75))
    const still=t=>watch(w,state,frame(w,t,midnight,false),seated(w))
    assert.deepEqual(still(12),still(44))
    for(const elapsed of [11100000,26550000])
      assert.equal(watch(w,state,frame(w,5,elapsed),{}),undefined)
  }
})

test('the meadow cat follows the light with eyes and paw without changing the visit',()=>{
  for(const w of worlds) {
    const coast={...w,roomLayout:roomLayout(w.w,w.h),bedLayout:bedroomLayout(w.w,w.h)}
    for(const place of ['meadow','bench','arbor','pier']) {
      const visit=Object.freeze({place,since:twilight-3650})
      const f=frame(w,3.65,twilight)
      const cat=createIslandCat(2)(f,coast,{},visit,{})
      const fly=createFireflyFlight()(w,state,f,{},cat).flies.at(-1)
      assert.ok(cat.paw && cat.action==='sit' && fly.reflection,place)
      assert.ok((fly.x-cat.x)*cat.dir>0 && fly.y<cat.y-10,place)
      assert.ok(fly.x+3<w.w-w.layout.centre,place)
    }
  }
})

test('a guest sits beside the keeper or on the extended hand, never during work',()=>{
  for(const w of worlds) {
    const watch=createFireflyFlight()
    const at=(time,keeper,cat)=>watch(w,state,frame(w,time),keeper,cat).flies
    const bench=at(14.2,seated(w)).find(p=>p.land===1)
    assert.equal(bench.x,w.layout.benchX+12)
    assert.equal(bench.y,11.6)
    const keeper=seated(w)
    const hand=at(43.55,keeper).find(p=>p.land===1)
    assert.ok(keeper.openPalm && hand.reflection)
    assert.equal(hand.x,keeper.x-16.6)
    assert.equal(hand.y,keeper.y-15)
    const sitting=leisurePose(state,w.layout,{action:'sit',place:'bank',since:midnight-3500},0)
    const guest=at(43.55,sitting).find(p=>p.land===1)
    assert.ok(sitting.openPalm)
    assert.equal(guest.y,sitting.y-15)
    for(const busy of [{task:'fish'},{action:'read'},{indoor:{room:'study'}}]) {
      const pose={...seated(w),...busy}
      assert.ok(!at(43.55,pose).some(p=>p.land))
      assert.equal(pose.openPalm,undefined)
    }
    assert.ok(!at(14.2,seated(w),{place:'bench'}).some(p=>p.land))
  }
})

test('fireflies rest on both outer herbs and leave the chopping block clear for the axe',()=>{
  const before=structuredClone(state)
  for(const w of worlds) {
    const watch=createFireflyFlight()
    const bed={...state,built:{herbs:0}}
    for(const [t,tip] of [[27.7,14.2],[31.75,30]]) {
      const f=frame(w,t)
      const herb=watch(w,bed,f,{}).flies.find(p=>p.land===1 && p.x<0)
      assert.equal(herb.x,hiveX(w.layout)+tip+herbSway(bed,f))
    }
    const f=frame(w,28.35),bare={...state,built:{}}
    const perch=watch(w,bare,f,{}).flies.filter(p=>p.land===1)
    assert.equal(perch.length,1)
    assert.equal(perch[0].x,w.layout.clearing.x+14)
    assert.equal(perch[0].y,w.layout.clearing.y-5.6)
    assert.ok(!watch(w,bare,f,{task:'wood',...w.layout.clearing}).flies.some(p=>p.land))
  }
  assert.deepEqual(state,before)
})

test('the first drops bring two lights under cover, without replay on a wet reload',()=>{
  for(const w of worlds) {
    const watch=createFireflyFlight(),onset=40730500
    const at=ms=>watch(w,state,frame(w,ms/1000,onset+ms),{})
    assert.ok(!at(-500).leaves)
    for(let ms=0;ms<5500;ms+=500) {
      const scene=at(ms)
      assert.ok(scene.leaves)
      assert.ok(scene.flies.slice(-2).every(p=>p.x+2<w.w-w.layout.centre))
    }
    const pair=at(5500).flies.slice(-2)
    assert.ok(pair.every(p=>p.land===1 && p.signal<.05))
    const wet=frame(w,6,onset+6000)
    assert.ok(!createFireflyFlight()(w,state,wet,{})?.leaves)
    assert.ok(!at(20000)?.leaves)
  }
})

test('the last firefly goes dark and folds its wings in the grass at summer dawn',()=>{
  for(const w of worlds) {
    const at=elapsed=>createFireflyFlight()(w,state,frame(w,45,elapsed),{})
    const first=at(10586800),last=at(10591800)
    assert.ok(first.grass && last.grass)
    assert.equal(first.flies.length,1)
    assert.ok(first.flies[0].signal>.4)
    assert.equal(last.flies[0].signal,0)
    assert.equal(last.flies[0].land,1)
    assert.ok(last.flies[0].y>first.flies[0].y)
  }
})
