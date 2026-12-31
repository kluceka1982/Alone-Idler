import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { drawRain, drawRainSplashes, drawSnow, precipitationLayer, rainSlope, snowCrystal } from '../src/art/particles.js'
import { wetShore } from '../src/art/squall.js'
import { winterShore } from '../src/art/snowfall.js'
import { drawLanding } from '../src/art/bay.js'
import { snowTint, winterDepth } from '../src/art/winter.js'
import { lanternWindows } from '../src/art/lantern.js'
import { windows } from '../src/art/lanternCamera.js'
import { drawPanorama, panoramaSky } from '../src/art/panorama.js'
import { positionMist } from '../src/art/weather.js'

const view=viewport(1440,900,1)
const state={motion:true,light:90,levels:{lens:3}}
const frameAt=elapsed=>createSceneFrame().step(1000,view,{...state,elapsed})

test('a gust deflects the next segment of a raindrop without reversing its flight',()=>{
  const scene=createSceneFrame()
  const world={...view,rain:[[{x:210,end:170,phase:.1,speed:60}]]}
  let x=210
  for(let elapsed=31658000;elapsed<31659000;elapsed+=20) {
    const f=scene.step(20,view,{...state,elapsed})
    assert.ok(f.rain && rainSlope(f)<0)
    const lines=[]
    drawRain({ctx:{},line:(_,a)=>lines.push(a)},world,f,0)
    assert.equal(lines.length,1)
    assert.ok(Math.abs(lines[0]-x-.02*60*rainSlope(f))<1e-8)
    x=lines[0]
  }
  const still=scene.step(100,view,{...state,elapsed:31659000,motion:false})
  assert.ok(Math.abs(210+still.rainDrift*60-x)<1e-8)
})

test('thunderstorm streaks match storm winds and stay clipped to their own panes',()=>{
  const f=frameAt(32481000)
  assert.ok(f.thunderstorm && f.rain)
  assert.equal(rainSlope(f),rainSlope({...f,storm:f.thunderstorm,thunderstorm:0}))
  const panes=[]
  let active,x
  const ctx={save(){},restore(){active=null},beginPath(){},ellipse(){},fill(){},stroke(){},
    rect(left,top,width){panes.push({left,width,angles:[]})},clip(){active=panes.at(-1)},
    moveTo(a){x=a},lineTo(a){active.angles.push(Math.sign(x-a))}}
  lanternWindows(ctx,f,{w:500,top:120})
  assert.equal(panes.length,4)
  for(const [i,{direction,skyLeft,skyRight}] of windows.entries()) {
    const {left,width,angles}=panes[i]
    assert.equal(left,skyLeft*500)
    assert.equal(width,(skyRight-skyLeft)*500)
    assert.ok(angles.length && angles.every(a=>a===Math.sign(rainSlope(panoramaSky(f,direction)))))
  }
})

test('the six tips of a nearby snow crystal turn together around the same centre',()=>{
  function tips(angle) {
    const points=[]
    snowCrystal({rect(_,x,y,w,h){
      if(w===.25 && h===.25 && Math.hypot(x-10,y-20)>1.4) points.push([x,y])
    }},9.75,19.75,2,true,'#f4fcff',angle)
    assert.equal(points.length,6)
    for(const [x,y] of points) {
      assert.ok(points.some(([a,b])=>Math.abs(a+x-20)+Math.abs(b+y-40)<1e-8))
    }
    return points
  }
  assert.notDeepEqual(tips(0),tips(.4))
  assert.deepEqual(tips(.4),tips(.4))
})

test('all four lantern panes draw tapered drops on the fine grid',()=>{
  const f=frameAt(32481000)
  let pane
  const samples=[]
  const ctx={save(){},restore(){},beginPath(){},clip(){},rect(x,y,width){
    pane={x,width,lines:[]}
    samples.push(pane)
  }}
  const fine={rect(){},oval(){},line(_,x,y,a,b,w){pane.lines.push({x,y,a,b,w})}}
  lanternWindows(ctx,f,{w:500,top:120},fine)
  assert.equal(samples.length,4)
  for(const [i,{lines,x,width}] of samples.entries()) {
    const slope=rainSlope(panoramaSky(f,windows[i].direction))
    assert.ok(lines.length>0)
    for(let j=0;j<lines.length;j+=3) {
      const start=lines[j],end=lines[j+2]
      assert.ok(start.w<end.w)
      assert.ok(end.a>=x && end.a<=x+width)
      assert.ok(Math.abs((end.a-start.x)/(end.b-start.y)-slope)<1e-8)
    }
  }
})

test('sea splashes follow the tide in perspective without changing the fall cycle',()=>{
  const drops=[2,51,102].map(depth=>({x:80,speed:100,end:100+depth,phase:(depth+110)/(depth+132)}))
  const world={...view,horizon:100,rain:[[],[],drops]}
  function impacts(drop) {
    const rows=[]
    drawRainSplashes({ctx:{},rect:(_,x,y)=>rows.push(y)},world,{time:0,rain:1,wind:0,date:{drop}})
    return rows
  }
  assert.deepEqual(impacts(0),[102,102,151,151,202,202])
  assert.deepEqual(impacts(6),[102,102,154,154,208,208])
})

test('impacts stay on the water even when the drops fall on different foreground layers',()=>{
  const rain=[110,125,170].map(end=>[{x:40,end,speed:100,phase:(end+10)/(end+32)}])
  const world={...view,horizon:100,rain}
  const frame={time:0,rain:1,wind:0}
  for(const fine of [false,true]) {
    const rows=[]
    const p={ctx:{},rect:(_,x,y)=>rows.push(y),oval(){}}
    if(fine) p.fine=p
    for(let i=0;i<3;i++) precipitationLayer(p,world,frame,i)
    assert.deepEqual(rows,[])
    drawRainSplashes(p,world,frame)
    assert.deepEqual(rows.splice(0),[125,125,170,170])
    drawRainSplashes(p,{...world,windowBounds:{right:100,top:0,bottom:200}},frame)
    assert.deepEqual(rows,[125,125])
    assert.equal(p.ctx.globalAlpha,1)
  }
})

test('eaves, loose snow and falling clumps follow the projected wind',()=>{
  function sample(crosswind,drips=1) {
    const f={...frameAt(23203000),time:62,wind:1,crosswind,drips,snowCover:1,snow:0,drifting:1}
    const roof=[],powder=[],clumps=[],opacity=[]
    const ctx={save(){},translate(){},restore(){}}
    const p={ctx,rect(color,x,y){if(color==='#f2faff' && y>25 && ctx.globalAlpha<1) powder.push(x)},
      oval(color,x){if(color==='#e1f3ff') clumps.push(x)},
      line(color,a,b,x){if(color==='#c4e6f4') {roof.push(x);opacity.push(ctx.globalAlpha)}}}
    wetShore(p,view.layout,f)
    winterShore(p,{...view,x:0,y:0},f,[])
    return {roof,powder,clumps,opacity}
  }
  const left=sample(-1),right=sample(1),still=sample(0)
  for(const key of ['roof','powder','clumps']) {
    assert.ok(left[key].length && left[key].some((x,i)=>x<still[key][i]))
    assert.ok(left[key].every((x,i)=>x<=still[key][i] && still[key][i]<=right[key][i]))
  }
  assert.ok(sample(1,0).opacity.every(a=>a===0))
  assert.ok(sample(1,.27).opacity.some(a=>a>0 && a<.84))
})

test('at the same screen position only flakes beside the pier catch its lamp',()=>{
  const f={...frameAt(23203000),time:0,driftTime:0,snow:1,light:{power:0}}
  const x=f.x+view.layout.lampPost-13,y=f.y+54
  const world={...view,flakes:[[],[],[{x,end:2*y,phase:.5,speed:1}]]}
  const colours=frame=>{
    const paints=[]
    drawSnow({ctx:{},rect:colour=>paints.push(colour)},world,frame,2)
    return paints
  }
  assert.ok(!colours(f).includes('#ffdfa3'))
  f.fixtureLights={dock:true}
  assert.ok(colours(f).includes('#ffdfa3'))
  for(const {direction} of windows) assert.equal(colours(panoramaSky(f,direction))[0],'#f4fcff')
})

test('snow builds in shades on both sides of the old threshold',()=>{
  const shades=[0,.05,.12,.13,.5,1].map(snowCover=>{
    const f={...frameAt(23203000),snowCover,frost:0,sky:{daylight:1}}
    const {cover}=winterDepth(f)
    const ctx={globalAlpha:1,save(){},restore(){},translate(){}}
    const roof=[]
    const p={ctx,rect(){},oval(){},poly(){},line(colour){if(colour==='#f4fbff') roof.push(ctx.globalAlpha)}}
    drawLanding(p,{built:{landing:0,boathouse:0}},view.layout,f)
    assert.deepEqual(roof,cover?[cover,cover]:[])
    return parseInt(snowTint('#354e51','#abc1c6',cover).slice(1),16)
  })
  assert.equal(shades[0],0x354e51)
  assert.equal(shades.at(-1),0xabc1c6)
  assert.ok(shades.slice(1).every((v,i)=>v>shades[i]))
})

test('fog softens the distant silhouette while the watch marker stays bright',()=>{
  const f=frameAt(4134000)
  const s={...state,elapsed:f.elapsed,levels:{lens:4},journal:{keel:0,light:0,twoCups:0},
    horizon:{direction:'west',pending:{west:{key:'unlitTower'}}}}
  const before=structuredClone(s)
  const marker={},paint=[]
  const ctx={save(){},restore(){},translate(){},scale(){},moveTo(){},lineTo(){},ellipse(){},beginPath(){},
    fill(){if(this.fillStyle==='#243247') paint.push(this.globalAlpha)},stroke(){},
    createRadialGradient(){return {addColorStop(){}}},fillRect(){if(typeof this.fillStyle==='object') marker.alpha=this.globalAlpha}}
  drawPanorama({ctx},view,f,s)
  assert.equal(marker.alpha,1)
  assert.ok(paint.length && paint.every(a=>a>0 && a<.3))
  assert.deepEqual(s,before)
})

test('preview mist and live mist move at two depths and lift above low fog',()=>{
  const f=frameAt(4134000)
  function layers(driftTime,lowFog) {
    const far={},near={}
    const {coast}=positionMist({...f,driftTime,lowFog},view.w,view.horizon,far,near)
    return {far,near,coast}
  }
  const high=layers(0,0),later=layers(10,0),low=layers(0,1)
  assert.ok(high.coast<low.coast && high.far.y<low.far.y)
  assert.ok(later.far.x>high.far.x && later.near.x>later.far.x)
})
