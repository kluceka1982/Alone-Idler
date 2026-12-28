import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { seaState } from '../src/art/sea.js'
import { shoreline } from '../src/art/motion.js'
import { spray } from '../src/art/squall.js'
import { drawRainSplashes } from '../src/art/particles.js'
import { drawWonder } from '../src/art/wonders.js'
import { oarPose } from '../src/art/bay.js'
import { oar } from '../src/art/rowboat.js'
import { drawKeeper } from '../src/art/keeper.js'
import { shipping } from '../src/art/shipping.js'

const view=viewport(1440,900,1)
const step=(elapsed,scene=createSceneFrame(4.3),dt=0)=>
  scene.step(dt,view,{motion:true,elapsed,light:90,levels:{lens:3}})
const clear=step(990000)
const night={...clear,sky:{...clear.sky,daylight:0,moonlight:0}}
const rough={...clear,wind:1,surf:1,storm:1}
const flat={...clear,wind:0,surf:0}

function paint(fine,draw) {
  const marks=[],stack=[]
  const ctx={globalAlpha:1,translate(){},rotate(){},scale(){},beginPath(){},clip(){},rect(){},
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
  const mark=(color,x,y,w)=>marks.push({color,x,y,w,alpha:ctx.globalAlpha})
  const p={ctx,rect:mark,line:mark,poly:mark,oval:mark,glow(){}}
  if(fine) p.fine=p
  draw(p)
  assert.equal(stack.length,0)
  assert.ok(marks.every(m=>Number.isFinite(m.x+m.y+m.alpha) && m.alpha>=0 && m.alpha<=1))
  return color=>marks.filter(m=>m.color===color)
}

test('airborne drops and pier foam keep their course across an autumn turn and a winter gale',()=>{
  for(const fine of [false,true]) for(const at of [16281000,81445000]) {
    const scene=createSceneFrame(4.284)
    const frames=[step(at-16,scene),step(at,scene,16)]
    assert.notEqual(frames[0].crosswind,frames[1].crosswind)
    const [before,after]=frames.map(f=>{
      const shore=paint(fine,p=>shoreline(p,view,f))
      const mist=paint(fine,p=>spray(p,0,0,f,seaState(f)))
      return [...shore('#eafaff'),...shore(fine?'#efffff':'#d5f4ff'),...mist(fine?'#ebfcff':'#e7f8ff')]
    })
    assert.ok(before.length>120)
    assert.equal(before.length,after.length)
    before.forEach((m,i)=>assert.ok(Math.abs(m.x-after[i].x)<1.5))
  }
})

test('higher surf lifts the same storm spray and the waterline recedes with the tide',()=>{
  for(const fine of [false,true]) {
    function heights(surf,drop) {
      const f={...rough,surf}
      return paint(fine,p=>spray(p,0,drop,f,seaState(f)))(fine?'#ebfcff':'#e7f8ff')
    }
    const calm=heights(.1,0),high=heights(.95,0),low=heights(.95,6)
    assert.ok(high.length)
    high.forEach((m,i)=>{
      assert.ok(m.y<=calm[i].y && m.alpha>calm[i].alpha)
      assert.ok(Math.abs(low[i].y-m.y-6)<1e-8)
    })
  }
})

test('the same rain impacts fade in both resolutions, in darkness and under lightning',()=>{
  const world={...view,rain:[[],[{x:44,phase:0,end:160,speed:160}],[]]}
  function impact(fine,frame,age) {
    const f={...frame,rain:1,time:1+age,windTrail:null}
    return paint(fine,p=>drawRainSplashes(p,world,f))('#deefff')[0].alpha
  }
  for(const fine of [false,true]) {
    const early=impact(fine,clear,.01)
    assert.equal(early,impact(!fine,clear,.01))
    assert.ok(impact(fine,clear,.29)<early*.12)
    assert.ok(impact(fine,night,.01)<early)
    assert.equal(impact(fine,{...night,flash:1},.01),impact(fine,{...clear,sky:{daylight:1,direct:1}},.01))
  }
})

test('a resting blade leaves no splash, the pull throws droplets and the recovery leaves fading rings',()=>{
  for(const fine of [false,true]) {
    const stroke=(time,held=true)=>paint(fine,p=>oar(p,0,0,oarPose(time,held),held,
      {...clear,time},seaState(clear),.2,false))
    assert.equal(stroke(2.15,false)('#a4d5d3').length,0)
    assert.ok(stroke(2.15)('#d9f9ee').length)
    assert.equal(stroke(1)('#d9f9ee').length,0)
    assert.ok(stroke(1)('#a4d5d3')[0].alpha>stroke(1.7)('#a4d5d3')[0].alpha)
  }
})

test('rough water breaks up the float rings without moving the cork or extending the cast',()=>{
  const pose={task:'fish',x:0,y:0,breath:0,cast:1,reach:1,reel:0}
  for(const fine of [false,true]) {
    const rings=fine?'#c4eeffbd':'#acd9ef97'
    const fish=(f,time,reel=0)=>paint(fine,p=>drawKeeper(p,view,{...f,time,crosswind:0},{...pose,reel}))
    assert.equal(fish(flat,1.1)(rings).length,2)
    assert.equal(fish(rough,1.1)(rings).length,0)
    assert.equal(fish(flat,.3,.2)(rings).length,0)
    assert.ok(fish(rough,.3)(rings)[0].alpha<fish(flat,.3)(rings)[0].alpha)
    const cork=fine?'#ee4225':'#ff4925'
    assert.deepEqual(fish(flat,1.1)(cork),fish(rough,1.1)(cork))
  }
})

test('the cutter, raft and buoys have dimmer night wakes and wider crests in rough water',()=>{
  const state={buoys:900000,provisions:800000,journal:{ruins:0},elapsed:clear.elapsed}
  for(const fine of [false,true]) {
    const wakes=f=>paint(fine,p=>shipping(p,view,f,state))('#a3d8e6')
    const day=wakes(flat),dark=wakes({...night,wind:0,surf:0}),storm=wakes(rough)
    assert.ok(day.length>=4)
    day.forEach((m,i)=>assert.ok(m.alpha>dark[i].alpha && m.w<storm[i].w))
  }
})

test('the whale spout bends with the wind and foam fades after the flukes slip under',()=>{
  for(const fine of [false,true]) {
    const whale=(progress,crosswind)=>paint(fine,p=>drawWonder(p,view,
      {...clear,wind:.25,crosswind,wonder:{key:'whale',alpha:1,progress}}))
    const tip=dir=>whale(.28,dir)('#def5f4').at(-1)
    assert.ok(tip(-1).x<tip(1).x)
    const early=whale(.75,1),late=whale(.95,1)
    assert.ok(early('#71889c').length && !late('#71889c').length)
    assert.ok(late('#e5f6ea')[0].alpha>0 && late('#e5f6ea')[0].alpha<early('#e5f6ea')[0].alpha)
  }
})
