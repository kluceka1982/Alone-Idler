import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { seasonalEffects } from '../src/seasons.js'
import { driftLeaves, floatingLeaves, seasonalShore } from '../src/art/seasons.js'
import { drawHiveFlight, drawTerrace } from '../src/art/terrace.js'
import { doorstep } from '../src/art/companions.js'
import { drawCoastCat } from '../src/art/cat.js'

const view=viewport(1440,900,1)
const at=(elapsed,scene=createSceneFrame(4.3),dt=0)=>scene.step(dt,view,
  {motion:true,elapsed,light:90,levels:{lens:3}})
const world=f=>({...view,x:f.x,y:f.y})

function paint(fine,draw) {
  const marks=[],stack=[]
  const ctx={globalAlpha:1,translate(){},scale(){},
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
  const mark=(color,x,y)=>marks.push({color,x,y,alpha:ctx.globalAlpha})
  const p={ctx,rect:mark,line:mark,oval:mark,poly:mark}
  if(fine) p.fine=p
  draw(p)
  assert.equal(ctx.globalAlpha,1)
  assert.ok(marks.every(m=>Number.isFinite(m.x+m.y+m.alpha) && m.alpha>=0 && m.alpha<=1))
  return marks
}
const ground=(f,fine=false)=>paint(fine,p=>seasonalShore(p,world(f),f,true))
const floating=(f,fine=false)=>paint(fine,p=>floatingLeaves(p,world(f),f))

test('pollen floats over open flowers in dry spring and summer light',()=>{
  for(const t of [846000,6451000]) {
    const f=at(t)
    assert.ok(f.seasonal.pollen>.6)
    for(const fine of [false,true]) {
      const motes=marks=>marks.filter(m=>m.color==='#ffe792' || m.color==='#fff9cb')
      const bed=motes(ground(f,fine))
      const verge=motes(paint(fine,p=>seasonalShore(p,world(f),f,true,false)))
      assert.ok(verge.length && bed.length>verge.length)
      const sparse=motes(ground({...f,particleStep:3},fine))
      assert.deepEqual(sparse,bed.filter((_,i)=>i%3===0))
    }
    for(const weather of [{rain:.02},{wet:1},{fog:.8},{storm:1},{meanWind:.9}]) {
      assert.equal(seasonalEffects(f.date,f.sky,{...f,...weather}).pollen,0)
    }
  }
  for(const t of [270000,10606000,16716000,24030000]) assert.equal(at(t).seasonal.pollen,0)
})

test('the last shower holds petals on the boards and damps rustling after rain',()=>{
  const spring=at(3855000),autumn=at(19286000)
  assert.ok(spring.wet>.6 && spring.seasonal.petals>0 && spring.seasonal.petals<.5)
  assert.ok(autumn.wet>.9 && autumn.seasonal.rustle>0 && autumn.seasonal.rustle<.25)
  const rain=at(90000)
  assert.deepEqual(ground(rain),ground({...rain,time:30,crosswind:-1}))
  const dry=at(846000)
  assert.notDeepEqual(ground(dry),ground({...dry,time:30}))
  const downpour=at(19138000)
  assert.deepEqual(ground(downpour),ground({...downpour,time:30,crosswind:-1}))
  assert.ok(ground(autumn).every(m=>m.y<=43))
})

test('loose leaves keep travelling through the day 13 wind reversal',()=>{
  for(const time of [0,3,4.3]) {
    const scene=createSceneFrame(time)
    const a=at(16280984,scene,16),b=at(16281000,scene,16)
    assert.ok(a.crosswind*b.crosswind<0)
    for(const fine of [false,true]) {
      const before=ground(a,fine),after=ground(b,fine)
      assert.ok(before.length && before.every(({x,y},i)=>Math.hypot(x-after[i].x,y-after[i].y)<1))
    }
  }
})

test('fog dims distant leaves and moonlight and the stair lamps catch nearby leaves',()=>{
  const f=at(44120000)
  const night={...f,fog:0,sky:{daylight:0,moonlight:0,direct:1}}
  const opacity=(frame,near=false)=>Math.max(...paint(false,p=>driftLeaves(p,world(frame),frame,near)).map(m=>m.alpha))
  assert.ok(opacity(f)<opacity({...f,fog:0})*.3)
  assert.ok(opacity(night)<opacity({...night,sky:{...night.sky,moonlight:1}}))
  assert.equal(opacity(night,true),opacity(night))
  assert.ok(opacity({...night,fixtureLights:{foot:true}},true)>opacity(night,true))
})

test('floating petals and leaves follow the tide, wind and swell seaward of the pier',()=>{
  for(const t of [846000,16281000]) for(const fine of [false,true]) {
    const f=at(t)
    const high={...f,date:{...f.date,hours:22,drop:0}}
    const low={...f,date:{...f.date,hours:10,drop:6}}
    const a=floating(high,fine),b=floating(low,fine)
    assert.ok(a.length && a.every((m,i)=>Math.abs(b[i].y-m.y-6)<1e-8))
    assert.ok(b.every(m=>m.x>0 && m.x<f.x+view.layout.end))
    assert.ok(a.some((m,i)=>b[i].x!==m.x))
    assert.notDeepEqual(floating({...f,driftTime:3},fine),floating(f,fine))
    assert.notDeepEqual(floating({...f,swell:.1},fine),floating({...f,swell:.9},fine))
  }
  for(const t of [11100000,24030000]) assert.deepEqual(floating(at(t)),[])
})

test('returning bees and the flight board carry seasonal pollen only during flight',()=>{
  const state={built:{hive:0},jobs:{}}
  for(const [t,baskets,board] of [[846000,'#ffe445','#efac23'],[11100000,'#f39eaa','#df7288']]) {
    const f=at(t)
    const snapshot=structuredClone(f)
    for(const fine of [false,true]) {
      const hive=frame=>paint(fine,p=>{
        const near=drawHiveFlight(p,state,view.layout,frame)
        drawTerrace(p,state,view.layout,frame,near)
      }).map(m=>m.color)
      const colours=fine && f.date.season===1?['#fa877e','#fc8f80']:[baskets,board]
      assert.ok(colours.every(c=>hive(f).includes(c)))
      assert.ok(!hive(at(8030000)).some(c=>colours.includes(c)))
    }
    assert.deepEqual(f,snapshot)
  }
})

test('the doorstep leaf changes colour and stays closer to the paw when wet',()=>{
  function leaf(season,wet) {
    const f=at(846000),cat={dir:1,x:0,y:0}
    doorstep(cat,{}, {...f,date:{...f.date,season},wet},.5,.5)
    if(!cat.leaf) return
    return paint(false,p=>drawCoastCat(p,world(f),cat,f.time))[1]
  }
  assert.equal(new Set([0,1,2].map(s=>leaf(s,0).color)).size,3)
  assert.ok(leaf(2,1).x<leaf(2,0).x)
  assert.equal(leaf(3,0),undefined)
})
