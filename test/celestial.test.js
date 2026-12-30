import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { daylightAt } from '../src/game/calendar.js'
import { discPositions } from '../src/art/anchors.js'
import { skyView, sunlight } from '../src/art/weather.js'
import { coastalSky, panoramaSky } from '../src/art/panorama.js'
import { roomLight } from '../src/art/studyLight.js'
import { indoorLight } from '../src/art/roomKeeper.js'
import { animate } from '../src/art/motion.js'
import { nightStars } from '../src/art/seasons.js'
import { disc, star } from '../src/art/coast.js'
import { wickFlame } from '../src/art/candlelight.js'
import { fogGlass } from '../src/art/glass.js'
import { west } from '../src/art/discoveries.js'

const view=viewport(1440,900,1)
const frameAt=elapsed=>createSceneFrame(4).step(0,view,{motion:true,elapsed,levels:{lens:3},light:0})

test('all four phases share a quarter-grid lunar surface, with a completely dark new moon',()=>{
  function draw(moon,phase) {
    const marks=[],glows=[]
    const glow=(...p)=>glows.push(p)
    const fine={glow,line(){},rect:(c,x,y,w=.25,h=.25)=>marks.push([c,x,y,w,h])}
    disc(moon,phase,{ctx:{clearRect(){}},fine,glow})
    return {marks,glows}
  }
  assert.deepEqual(draw(true,1),{marks:[],glows:[]})
  const full=draw(true,3)
  assert.deepEqual(draw(true,3),full)
  assert.ok(full.marks.length>6500 && new Set(full.marks.map(m=>m[0])).size>=9)
  const left=draw(true,0).marks,right=draw(true,2).marks
  assert.equal(left.length,right.length)
  assert.ok(left.length>2000 && left.length<full.marks.length/2)
  const mirror=new Set(right.map(([,x,y])=>[67.75-x,y].join()))
  assert.ok(left.every(([,x,y])=>mirror.has([x,y].join())))
  const day=draw(false,1)
  assert.ok(day.marks.length>full.marks.length && day.glows.length>0)
})

test('fine celestial paths stay continuous across midnight and independent of simulation state',()=>{
  const raw=frameAt(26190000),before=structuredClone(raw)
  for(const world of [view,viewport(390,844)]) {
    assert.deepEqual(discPositions(world,0,0,4),discPositions(world,24,0,4))
    const coarse=skyView(raw,world),fine=skyView(raw,world,4)
    for(const key of ['moonX','moonY','sunY']) {
      assert.ok(Number.isInteger(fine.sky[key]*4))
      assert.ok(Math.abs(coarse.sky[key]-fine.sky[key])<=.5)
    }
    const positions=new Set(Array.from({length:61},(_,i)=>discPositions(world,i/60,0,4).moonX))
    assert.ok(positions.size>5)
  }
  assert.deepEqual(raw,before)
})

test('a narrow lantern pane projects the point without squeezing its diffraction rays',()=>{
  const paint=span=>{
    const marks=[]
    star({span,horizon:120,fine:{rect:(...mark)=>marks.push(mark)}},100,60,'#d3f0ff',true)
    return marks
  }
  const a=paint(.18),b=paint(.22)
  assert.ok(a.length>=5)
  a.forEach(([,x,y,w,h],i)=>{
    assert.ok(Math.abs(b[i][1]-x-4)<1e-8)
    assert.deepEqual(b[i].slice(2),[y,w,h])
  })
})

test('the wick is fixed as the flame bends and returns to a frozen pose',()=>{
  const paint=time=>{
    const strokes=[]
    wickFlame({rect:(...r)=>strokes.push(r)},2,3,7.5,time)
    return strokes
  }
  const a=paint(0),b=paint(.35)
  assert.deepEqual(a,paint(0))
  assert.notDeepEqual(a,b)
  assert.deepEqual(a.slice(-2),b.slice(-2))
  assert.ok(a.every(([,x,y,w,h])=>Number.isFinite(x+y) && w>0 && h>0))
})

test('the reflection in the misted study pane mirrors the desk flame and fades with it',()=>{
  const pane={width:150,height:90,cols:5}
  function reflection(time,brightness) {
    const strokes=[]
    const ctx={save(){},restore(){},translate(){},scale(x,y){assert.deepEqual([x,y],[-1,1])}}
    const fine={oval(){},rect(...r){if(r[0]==='#ff841c') strokes.push([ctx.globalAlpha,...r])}}
    fogGlass({ctx,fine,glow(){},gradient(){},line(){},rect(){},oval(){}},pane,
      {time,sky:{daylight:0},fog:1,lowFog:0,wicks:{study:{brightness}}},true)
    return strokes
  }
  const lit=reflection(2,1)
  assert.ok(lit.length>50 && lit.every(([alpha])=>alpha>0))
  assert.notDeepEqual(lit,reflection(2.1,1))
  assert.ok(reflection(2,0).every(([alpha])=>alpha===0))
})

test('lower winter sun lengthens shadows without changing daylight or clock boundaries',()=>{
  const [winter,spring,summer]=[-1.5,0,1.5].map(extension=>sunlight(12,extension))
  assert.ok(winter.elevation<spring.elevation && spring.elevation<summer.elevation)
  assert.ok(winter.shadowY>spring.shadowY && spring.shadowY>summer.shadowY)
  for(const extension of [-1.5,0,1.5]) for(let m=0;m<1440;m++) {
    const sky=sunlight(m/60,extension)
    const light=daylightAt(m/60,extension)
    for(const key in light) assert.equal(sky[key],light[key])
    if(!light.sunAlpha) assert.equal(sky.shadowAlpha,0)
  }
  const dusk=frameAt(21452000)
  assert.ok(dusk.sky.daylight>0 && dusk.sky.moonlight>0)
  assert.equal(roomLight(dusk).glint,0)
})

test('coast and western panorama share the sun and the last light of the summer moon',()=>{
  for(const t of [10800000,990000,2730000,66809000,66810000,66855000]) {
    const raw=frameAt(t),before=structuredClone(raw)
    const frame=skyView(raw,view)
    const coast=coastalSky(frame).sky,window=panoramaSky(frame,'west').sky
    for(const key of ['sunAlpha','sunX','sunY','moonX','moonY','moonAlpha','moonlight']) {
      assert.equal(coast[key],window[key])
    }
    if(t===66809000) {
      assert.ok(coast.moonlight>0 && panoramaSky(frame,'east').sky.sunAlpha>0)
      assert.equal(coast.sunAlpha,0)
    }
    if(t===10800000 || t===990000) assert.equal(coast.sunAlpha,0)
    if(t===2730000) assert.ok(coast.sunAlpha>0)
    assert.deepEqual(raw,before)
  }
})

test('moon crosses midnight smoothly and its glints follow it across the water',()=>{
  const at=h=>discPositions(view,h,0)
  assert.deepEqual(at(24),at(0))
  assert.ok(at(21).moonX<at(0).moonX && at(0).moonX<at(4).moonX)
  assert.ok(at(21).moonY>at(0).moonY && at(0).moonY<at(4).moonY)
  const f=coastalSky(skyView(frameAt(26190000),view))
  const world={...view,x:f.x,y:f.y,waves:{swells:[],ripples:[]}}
  function trail(h) {
    const sky={...f.sky,...at(h)},marks=[]
    const p={ctx:{clearRect(){},save(){},restore(){},translate(){},scale(){}},
      rect(c,x,y){if(c==='#ffb25f') marks.push([x-sky.moonX,y])},line(){},glow(){},oval(){},poly(){}}
    animate(p,world,null,{...f,sky})
    return marks
  }
  const a=trail(21),b=trail(4)
  assert.ok(a.length>0 && a.length===b.length)
  assert.ok(a.every(([x,y],i)=>Math.abs(x-b[i][0])<1e-8 && y===b[i][1]))
})

test('indoor moonlight follows cloud transmission in both rooms',()=>{
  const f=frameAt(26190000)
  for(const bedroom of [false,true]) {
    function glow(direct,moonlight) {
      let level
      const ctx={save(){},restore(){}}
      indoorLight({ctx,rect(){},glow(x){if(x===-14) level=ctx.globalAlpha}},
        {...f,sky:{...f.sky,direct,moonlight}},bedroom)
      return level
    }
    assert.equal(glow(0,1),glow(1,0))
    assert.ok(glow(0,1)<glow(.5,1) && glow(.5,1)<glow(1,1))
  }
})

test('four repeatable star fields include winter stars, respect fog and leave the moon clear',()=>{
  const raw=frameAt(26190000)
  for(const world of [view,viewport(390,844),viewport(1024,768)]) {
    function draw(direction,f=raw) {
      const frame=panoramaSky(skyView(f,world),direction)
      const {moonX,moonY,moonlight}=frame.sky
      const dots=[]
      nightStars({ctx:{save(){},restore(){}},rect(c,x,y){
        if(moonlight) assert.ok(Math.hypot(x-moonX,y-moonY)>12)
        dots.push([c,x,y])
      }},world,frame)
      return dots
    }
    const fields=new Set()
    for(const d of ['north','east','south','west']) {
      const dots=draw(d)
      assert.deepEqual(dots,draw(d))
      assert.ok(dots.some(([c])=>c==='#d3f0ff'))
      fields.add(JSON.stringify(dots.filter(([c])=>c!=='#d3f0ff')))
      assert.deepEqual(draw(d,frameAt(25089000)),[])
    }
    assert.equal(fields.size,4)
  }
})

test('the keel stays below the ladder and the six recorded patterns clear the lunar arc',()=>{
  const journal={scope:0,ladder:0,keel:0,sky0:0,sky1:0,sky2:0,sky3:0}
  for(const world of [view,viewport(390,844),viewport(1024,768),viewport(844,390),viewport(284,284)]) {
    function pattern(phase,season=0) {
      const points=[]
      west({oval:(_,x,y)=>points.push([x,y])},world,{date:{night:true,phase,season}},{journal})
      assert.ok(points.length>0)
      for(const [x,y] of points) {
        assert.ok(x>=4 && x<world.w-4)
        for(let h=0;h<24;h+=.25) {
          const {moonX,moonY}=discPositions(world,h,0)
          assert.ok(Math.hypot(x-moonX,y-moonY)>15)
        }
      }
      return points.map(([,y])=>y)
    }
    assert.ok(Math.max(...pattern(1))<Math.min(...pattern(3)))
    for(let i=0;i<4;i++) pattern(2,i)
  }
})
