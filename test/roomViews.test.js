import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { windowScale, signalLayout } from '../src/art/anchors.js'
import { bedroomLayout } from '../src/art/bedroom.js'
import { chartLayout } from '../src/art/chartroom.js'
import { roomLayout } from '../src/art/study.js'
import { windowDraft } from '../src/art/furnishings.js'
import { windowTide } from '../src/art/headlands.js'
import { windowReach, windowSky } from '../src/art/lighting.js'
import { coastalLight, coastalSky } from '../src/art/panorama.js'
import { mothAt } from '../src/art/seasons.js'
import { skyView, sunlight } from '../src/art/weather.js'

const view=viewport(1440,900)
function frame(elapsed,world=view) {
  return skyView(createSceneFrame().step(0,world,{elapsed,motion:true,light:90,levels:{lens:3}}),world)
}

test('all three windows cast shadows away from the western disc in their own crop',()=>{
  for(const world of [view,viewport(320,568)]) {
    const {w,h}=world
    for(const {pane} of [roomLayout(w,h),bedroomLayout(w,h),chartLayout(world)]) {
      const span=pane.width/windowScale(world,pane)
      for(const elapsed of [1180000,1200000,1220000]) {
        const f=frame(elapsed,world),before=structuredClone(f)
        const disc=coastalSky(f).sky.sunX*w
        const sky=windowSky(coastalLight(f,world),span)
        assert.equal(Math.sign(sky.shadowX),Math.sign(span/2-disc))
        assert.ok(Math.abs(sky.sunX-Math.max(0,Math.min(1,disc/span)))<1e-8)
        assert.deepEqual(f,before)
      }
    }
  }
  const noon=extension=>windowReach(sunlight(12,extension))
  assert.ok(noon(-1.5)>noon(0) && noon(0)>noon(1.5))
})

test('chartroom bearings use the narrow side camera and clear the window bars',()=>{
  for(const world of [view,viewport(320,568)]) {
    const {pane}=chartLayout(world),scale=windowScale(world,pane)
    const {x,rows}=signalLayout(world,pane)
    assert.ok(x*scale>0 && x*scale<pane.width)
    assert.ok(Math.abs(x*scale-pane.width/2)>2)
    for(const row of rows) {
      const y=pane.height*.72-row*scale
      assert.ok(y>pane.height/2+2 && y<pane.height)
    }
  }
})

test('the wet rock faces and foam follow the existing tide even without signals',()=>{
  const f=frame(888000),before=structuredClone(f)
  function edges(drop) {
    const faces=[],foam=[]
    const p={ctx:{save(){},restore(){}},poly:(...a)=>faces.push(a),line(){},
      rect:(colour,x,y)=>{if(colour==='#deffff') foam.push(y)}}
    windowTide(p,view,{x:0,y:view.horizon,alpha:1},{...f,date:{...f.date,drop}})
    return {faces,foam}
  }
  const high=edges(0),low=edges(6)
  assert.equal(high.faces.length,0)
  assert.ok(low.faces.length && low.foam.length)
  assert.ok(low.foam.every((y,i)=>y>high.foam[i]+3))
  assert.deepEqual(f,before)
})

test('a normal breeze moves the linen in either direction and respects reduced motion',()=>{
  const f={...frame(1200000),wind:.6,crosswind:1,storm:0,thunderstorm:0}
  assert.ok(windowDraft(f)>0)
  assert.equal(windowDraft({...f,crosswind:-1}),-windowDraft(f))
  assert.ok(windowDraft({...f,storm:1})>windowDraft(f))
  assert.equal(windowDraft({...f,motion:false}),0)
})

test('summer moth folds its wings in rain and thunder without extending its visit',()=>{
  for(const elapsed of [37444000,40452000]) {
    const wet=frame(elapsed),before=structuredClone(wet)
    const clear={...wet,rain:0,storm:0,thunderstorm:0,fog:0,wind:0}
    const still=mothAt(wet),flying=mothAt(clear)
    assert.ok(flying.flight>0 && still.flight===0)
    assert.ok(still.wing<flying.wing)
    assert.equal(still.look,flying.look)
    assert.equal(mothAt({...wet,hour:22}),undefined)
    assert.equal(mothAt({...wet,elapsed:18000}),undefined)
    assert.deepEqual(wet,before)
  }
})
