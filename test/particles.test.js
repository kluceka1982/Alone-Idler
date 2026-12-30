import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createParticleStep, createRain, createSnow, drawRain, drawRainSplashes, drawSnow } from '../src/art/particles.js'
import { createGlassRain } from '../src/art/glass.js'
import { shoreline, shoreLights } from '../src/art/motion.js'
import { roomLayout } from '../src/art/study.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'

test('still drizzle has short visible beads and no splash, steady rain has long streaks', () => {
  const world = { w: 312, h: 654, y: 335 }
  world.rain = createRain(world)
  function still(amount) {
    const lines=[], splashes=[]
    const p={ctx:{},line:(_,x,y,endX,endY)=>lines.push(y-endY),rect:()=>splashes.push(1)}
    const frame={time:0,rain:amount,wind:0.3}
    drawRain(p,world,frame,2)
    assert.equal(splashes.length,0)
    drawRainSplashes(p,world,frame)
    return { lines,splashes }
  }
  const drizzle=still(0.36), rain=still(1)
  assert.ok(drizzle.lines.length>0 && drizzle.splashes.length===0)
  assert.ok(Math.max(...drizzle.lines)<Math.min(...rain.lines))
  assert.ok(rain.splashes.length>0)
  assert.deepEqual(still(0),{lines:[],splashes:[]})
})

test('only drops in the rotating shaft catch the light after dark',()=>{
  const world=viewport(1440,848)
  world.rain=createRain({...world,y:world.horizon})
  const frame=createSceneFrame().step(14000,world,{elapsed:90000,motion:true,light:100,levels:{lens:5}})
  function sample(overrides) {
    const drops=[]
    const p={ctx:{},line:(color,x,y)=>drops.push({color,x,y,alpha:p.ctx.globalAlpha}),rect(){}}
    for(let i=0;i<3;i++) drawRain(p,world,{...frame,...overrides},i)
    assert.equal(p.ctx.globalAlpha,1)
    return drops
  }
  const lit=sample({}), dark=sample({light:{...frame.light,power:0}})
  assert.deepEqual(sample({sky:{daylight:1}}),dark)
  assert.deepEqual(sample({sky:{daylight:1,direct:0}}),lit)
  const caught=lit.filter((drop,i)=>drop.color!==dark[i].color)
  assert.ok(caught.length>0 && caught.length<dark.length/2)
  assert.ok(caught.every(drop=>drop.x<frame.lampX && drop.alpha>dark[lit.indexOf(drop)].alpha))
  assert.deepEqual(lit.map(({x,y})=>[x,y]),dark.map(({x,y})=>[x,y]))
})

test('snow drifts with the wind, catches the beacon and keeps stable subsets at lower density',()=>{
  const world=viewport(1440,900)
  world.flakes=createSnow({...world,y:world.horizon})
  const frame=createSceneFrame().step(14000,world,{elapsed:26550000,motion:true,light:100,levels:{lens:2}})
  function sample(overrides) {
    const pixels=[]
    const p={ctx:{},rect:(...args)=>pixels.push(JSON.stringify(args))}
    for(let i=0;i<3;i++) drawSnow(p,world,{...frame,...overrides},i)
    assert.equal(p.ctx.globalAlpha,1)
    return pixels
  }
  const still=sample({})
  assert.deepEqual(still,sample({}))
  assert.notDeepEqual(still,sample({driftTime:1}))
  const dim=sample({light:{...frame.light,power:0}})
  assert.ok(still.some(pixel=>pixel.includes('#fff5b9')))
  assert.ok(!dim.some(pixel=>pixel.includes('#fff5b9')))
  const reduced=sample({particleStep:4})
  assert.ok(reduced.length>0 && reduced.length<still.length)
  assert.ok(reduced.every(pixel=>still.includes(pixel)))
})

test('near rain falls faster and lands below the island', () => {
  const world = { w: 312, h: 654, y: 335 }
  const rain = createRain(world)
  assert.deepEqual(rain,createRain(world))
  assert.equal(rain.length,3)
  for (let i=1; i<rain.length; i++) {
    const previous = rain[i-1]
    const speed = Math.max(...previous.map(drop => drop.speed))
    const end = Math.max(...previous.map(drop => drop.end))
    assert.ok(rain[i].every(drop => drop.speed > speed && drop.end > end))
  }
  assert.ok(rain[2].every(drop => drop.end > world.y+46))
})

test('4× rain keeps every drop and beam intersection on all three depth planes',()=>{
  const world=viewport(1440,900)
  world.rain=createRain({...world,y:world.horizon})
  const frame=createSceneFrame().step(14000,world,{elapsed:90000,motion:true,light:100,levels:{lens:5}})
  for(let index=0;index<3;index++) for(const particleStep of [1,2,4]) {
    const coarse=[],fine=[]
    const p={ctx:{},rect(){},line:(color,x,y)=>coarse.push([color,x,y,p.ctx.globalAlpha])}
    drawRain(p,world,{...frame,particleStep},index)
    p.fine={rect(){},oval(){},line(color,a,b,x,y) {
      if(color==='#fff5b9' || color==='#c9e6ff') fine.push([color,x,y,p.ctx.globalAlpha])
    }}
    drawRain(p,world,{...frame,particleStep},index)
    assert.ok(coarse.length)
    assert.deepEqual(fine,coarse)
    assert.equal(p.ctx.globalAlpha,1)
  }
})

test('4× ice, rain beads and spray keep nested samples as particle density falls',()=>{
  const world=viewport(390,844)
  world.flakes=createSnow({...world,y:world.horizon})
  const pane=roomLayout(world.w,world.h).pane
  const drops=createGlassRain(pane)
  const frame=createSceneFrame().step(14000,world,{elapsed:26550000,motion:true,light:80,levels:{lens:2}})
  const sample=particleStep=>{
    const calls=[]
    const mark=(...coords)=>calls.push(JSON.stringify(coords))
    const p={ctx:{save(){},restore(){},translate(){},scale(){}},rect:mark,line:mark,glow:mark,poly:mark,
      fine:{line:mark,oval:mark,rect:mark,glow:mark,poly:mark}}
    for(let i=0;i<3;i++) drawSnow(p,world,{...frame,particleStep},i)
    const flakes=calls.splice(0)
    drops(p,7,1,particleStep)
    const beads=calls.splice(0)
    shoreline(p,{...world,x:0,y:0},{...frame,storm:1,surf:.9,particleStep})
    shoreLights(p,{...world,x:0,y:0},frame)
    return [flakes,beads,calls]
  }
  const full=sample(1),half=sample(2),quarter=sample(4)
  for(const [a,b] of [[full,half],[half,quarter]]) for(let i=0;i<a.length;i++) {
    assert.ok(a[i].length>b[i].length && b[i].length>0)
    const all=new Set(a[i])
    assert.ok(b[i].every(mark=>all.has(mark)))
  }
})

function sample(step,ms,count) {
  let result
  for(let i=0;i<count;i++) result=step(ms)
  return result
}

test('only sustained slow frames reduce density, recovery needs longer stable windows',()=>{
  const step=createParticleStep()
  assert.equal(sample(step,80,49),1)
  assert.equal(step(80),2)
  assert.equal(sample(step,80,50),4)
  assert.equal(sample(step,80,100),4)
  assert.equal(sample(step,40,299),4)
  assert.equal(step(40),2)
  assert.equal(sample(step,40,300),1)
  assert.equal(sample(step,40,300),1)
})

test('pauses, a single rebuild and a 60 Hz display at the 24 fps cap do not thin the scene',()=>{
  const step=createParticleStep()
  for(const gap of [0,500,3600000]) {
    assert.equal(sample(step,80,49),1)
    assert.equal(step(gap),1)
  }
  for(let i=0;i<600;i++) assert.equal(step(i===10 ? 180 : i%2 ? 50 : 100/3),1)
  assert.equal(sample(step,80,50),2)
  assert.equal(sample(step,45,450),2)
  assert.equal(step(0),2)
})

test('rain and foam use stable subsets and leave the lights and reeds in place',()=>{
  for(const [width,height] of [[1440,900],[390,844]]) {
    const world=viewport(width,height,5)
    world.rain=createRain({...world,y:world.horizon})
    const glass=createGlassRain(roomLayout(world.w,world.h).pane)
    function render(step) {
      const pixels=[]
      const draw=(...args)=>pixels.push(JSON.stringify(args))
      const p={rect:draw,line:draw,glow:draw,poly:draw,ctx:{save(){},restore(){},translate(){},scale(){}}}
      const frame={time:7,rain:1,wind:0.55,particleStep:step}
      drawRainSplashes(p,world,frame)
      for(let i=0;i<3;i++) drawRain(p,world,frame,i)
      const rain=pixels.splice(0)
      glass(p,7,1,step)
      const drops=pixels.splice(0)
      shoreline(p,{...world,x:0,y:0},{time:7,wind:0.55,surf:0.8,swell:0.5,
        sky:{daylight:0},rain:1,date:{drop:2,season:0},particleStep:step})
      shoreLights(p,{...world,x:0,y:0},{time:7,sky:{daylight:0}})
      const fixed=pixels.filter(x=>/#ffb14f|#71924c|#ffe9a688/.test(x))
      return {rain,drops,foam:pixels,fixed}
    }
    const full=render(1), half=render(2), quarter=render(4)
    for(const key of ['rain','drops','foam']) {
      assert.ok(quarter[key].length>0)
      for(const [a,b] of [[full,half],[half,quarter]]) {
        assert.ok(a[key].length>b[key].length)
        const all=new Set(a[key])
        assert.ok(b[key].every(x=>all.has(x)))
        assert.deepEqual(b.fixed,a.fixed)
      }
    }
  }
})
