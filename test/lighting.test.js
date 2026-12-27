import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { surfaceLight } from '../src/art/lighting.js'
import { beamAxis, projectBeacon, waveScale } from '../src/art/perspective.js'
import { animate } from '../src/art/motion.js'
import { MAX_LEVEL } from '../src/game/rules.js'

const view=viewport(1440,900)
const scene=(elapsed,motion=true)=>createSceneFrame().step(500,view,{elapsed,motion,light:100,levels:{lens:2}})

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
