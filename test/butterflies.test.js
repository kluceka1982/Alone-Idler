import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { createButterflyFlight } from '../src/art/butterflyFlight.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'
import { gardenBloom } from '../src/art/garden.js'
import { beePosition, herbSway, hiveX } from '../src/art/terrace.js'

const worlds=[viewport(1440,900),viewport(390,844)]
const spring=990000,summer=11100000,autumn=14095000
const state={elapsed:summer,motion:true,light:90,levels:{lens:3},plot:2,
  built:{hive:0,herbs:0,wall:0},watered:summer,jobs:{}}
const frame=(world,elapsed,time)=>createSceneFrame(time).step(0,world,{...state,elapsed})
const fly=(...args)=>createButterflyFlight()(...args)

test('spring dance lands on the two moving flowers in both widths and resolutions',()=>{
  for(const world of worlds) for(const fine of [false,true]) {
    const f=frame(world,spring,16)
    const pair=fly(world,{...state,plot:1,built:{}},f,{},null,fine)
    assert.deepEqual(pair.map(p=>p.kind),[3,0])
    for(const [i,p] of pair.entries()) {
      const [x,y]=gardenBloom(world.layout,f,i?1:4,fine)
      assert.equal(p.x,x)
      assert.ok(p.y<y && y-p.y<4)
      assert.equal(p.rest,1)
      assert.equal(p.size,.6*(i?.94:.9))
    }
  }
})

test('the peacock and blue give the bees room on both sides of the herb bed',()=>{
  const before=structuredClone(state)
  for(const world of worlds) {
    const {layout}=world
    for(const [time,kind,tip] of [[11.7,4,14],[17.2,2,28]]) {
      const f=frame(world,summer,time)
      const p=fly(world,state,f,{},null,true).find(p=>p.kind===kind)
      assert.equal(p.rest,1)
      assert.equal(p.x,hiveX(layout)+tip)
      for(let i=0;i<5;i++) {
        const bee=beePosition(state,layout,f,i)
        assert.ok(Math.hypot(p.x-bee.x,p.y-bee.y)>5)
      }
    }
    for(const watered of [0,summer]) {
      const bed={...state,built:{hive:0,herbs:0},watered}
      const f=frame(world,summer,watered?9:14.5)
      const p=fly(world,bed,f,{},null,true).find(p=>p.kind===4)
      assert.equal(p.rest,1)
      assert.equal(p.x,hiveX(layout)+14+herbSway(bed,f))
    }
  }
  assert.deepEqual(state,before)
})

test('the hat moves with the keeper, the bench must be empty and the axe clears the stump',()=>{
  for(const world of worlds) {
    const {benchX,clearing}=world.layout
    const at=(time,keeper,cat)=>fly(world,state,frame(world,summer,time),keeper,cat,true)
    const cap=breath=>at(27.5,{x:benchX,y:19,breath})[0]
    assert.equal(cap(1).kind,4)
    assert.equal(cap(1).x,benchX-5)
    assert.equal(cap(1).y-cap(-1).y,2)
    assert.equal(at(27.5,{task:'fish'})[0].x,benchX-2)
    assert.deepEqual(at(27.5,{task:'fish'},{place:'bench'}),[])
    const guest=at(50,{}).find(p=>p.kind===5)
    assert.equal(guest.x,clearing.x+14)
    assert.equal(guest.rest,1)
    assert.ok(!at(50,{task:'wood'}).some(p=>p.kind===5))
  }
})

test('the small tortoiseshell basks in early autumn without extending the cat season',()=>{
  for(const world of worlds) {
    const f=frame(world,autumn,12)
    assert.equal(f.wildlife.butterfly,false)
    const [fox]=fly(world,state,f,{},null,true)
    assert.equal(fox.kind,1)
    assert.equal(fox.stone.x,fox.x)
    assert.ok(fox.open>.8 && fox.x+12<world.w-world.layout.centre)
    for(const elapsed of [270000,16755000,26550000])
      assert.deepEqual(fly(world,state,frame(world,elapsed,12),{},null,true),[])
  }
})

test('the cat raises a paw towards the brimstone even at the portrait edge',()=>{
  for(const world of worlds) {
    const {w,h}=world
    const coast={...world,roomLayout:roomLayout(w,h),bedLayout:bedroomLayout(w,h)}
    const pose=createIslandCat(2)(frame(world,spring,3.55),coast,{},{place:'meadow',since:spring-3550},{})
    assert.equal(pose.butterfly.kind,0)
    assert.ok(pose.paw && (pose.butterfly.x-pose.x)*pose.dir>0)
    assert.ok(pose.butterfly.x+4<world.w-world.layout.centre)
  }
})

test('a real shower folds the wings in the grass until take-off, without replay on load',()=>{
  const world=worlds[0],watch=createButterflyFlight(),f=frame(world,spring,0)
  const at=(ms,rain)=>watch(world,state,{...f,elapsed:spring+ms,rain},{},null,true)
  assert.deepEqual(at(0,.1),[])
  at(500,0)
  at(1000,.1)
  const [approach]=at(2000,.1)
  at(3000,.1)
  const [rest]=at(4000,.1)
  assert.ok(rest.grass && rest.open<.05 && rest.y>approach.y)
  assert.equal(rest.rest,1)
  at(5000,0)
  at(6000,0)
  const [leaving]=at(7000,0)
  assert.ok(leaving.rest===0 && leaving.y<rest.y)
  assert.deepEqual(at(60000,.1),[])
})
