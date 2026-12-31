import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { calendar, DAY } from '../src/game/calendar.js'
import { advanceHorizon, enterNote, newHorizon, observationTime, observeWindow } from '../src/game/lantern.js'
import { animate, shoreline } from '../src/art/motion.js'
import { drawPanorama, panoramaSky } from '../src/art/panorama.js'
import { driftwood } from '../src/art/seasons.js'
import { seaState } from '../src/art/sea.js'
import { spray } from '../src/art/squall.js'

const view=viewport(1440,900,1)
const frameAt=elapsed=>createSceneFrame(4).step(0,view,{motion:true,elapsed,levels:{lens:3},light:0})
function canvas(mark) {
  const ctx={globalAlpha:1,save(){},restore(){},translate(){},scale(){},clearRect(){},drawImage(){}}
  return {ctx,rect:mark,oval:mark,line:mark,poly:mark,glow:mark}
}

test('thunder fills the troughs, then the short lull damps the sea without changing the weather',()=>{
  const thunder=frameAt(3736000)
  assert.ok(thunder.thunderstorm>.9 && !thunder.storm)
  assert.ok(seaState(thunder).surf>thunder.surf+.3)
  const lull=frameAt(8136000)
  assert.equal(lull.stillness,1)
  const before=structuredClone(lull)
  const quiet=seaState(lull)
  const normal=seaState({...lull,stillness:0})
  const easing=seaState({...lull,stillness:.5})
  for(const key of ['energy','gale','wind','surf']) {
    assert.ok(quiet[key]<easing[key] && easing[key]<normal[key],key)
  }
  assert.deepEqual(lull,before)
})

test('spray follows the projected wind and foam responds to clouds and moonlight',()=>{
  const f=frameAt(23212000)
  function drops(direction) {
    const sea=seaState(panoramaSky(f,direction))
    const points=[]
    spray(canvas((_,x,y)=>points.push([x,y])),0,0,f,sea)
    return points
  }
  const west=drops('west'),east=drops('east')
  assert.ok(west.length>0 && west.some(([x],i)=>x<east[i][0]))
  assert.ok(west.every(([x,y],i)=>x<=east[i][0] && y===east[i][1]))
  const light=(daylight,direct,moonlight=0)=>seaState({sky:{daylight,direct,moonlight}}).foam
  assert.ok(light(1,1)>light(1,0) && light(1,0)>light(0,1))
  assert.ok(light(0,1,1)>light(0,1) && light(0,0,1)===light(0,0))
})

test('rock summits stay fixed and the two rows of piles follow the water to low tide',()=>{
  const f=frameAt(150000)
  const world={...view,x:f.x,y:f.y}
  for(const fine of [false,true]) {
    function coast(drop) {
      const rocks=[],posts=[]
      const p=canvas((colour,...points)=>{
        if(colour==='#081420') rocks.push(points)
        if(colour==='#9da6a1') posts.push(points)
      })
      if(fine) p.fine=p
      shoreline(p,world,{...f,date:{...f.date,drop}})
      return {rocks,posts}
    }
    const high=coast(0),low=coast(6)
    assert.equal(high.rocks.length,3)
    assert.deepEqual(high.rocks,low.rocks)
    const {end,waterline}=world.layout
    for(const dx of [0,18,28,36,56]) {
      assert.ok(high.posts.some(([x,y])=>x===end+dx-2 && y===waterline))
      assert.ok(low.posts.some(([x,y])=>x===end+dx-2 && y===waterline+6))
    }
  }
})

test('the autumn branch turns at the actual low and high water within each observation window',()=>{
  function position(hour) {
    const f=frameAt(11*DAY+(hour-19.5)*60000)
    const p=canvas(()=>{})
    let left
    p.ctx.translate=x=>{left=x}
    driftwood(p,{...view,x:f.x,y:f.y},f)
    return left
  }
  assert.ok(position(10.25)<position(11.5))
  assert.ok(position(22.25)>position(23.5))
})

test('the outer lamp warms only ripples in front of the extended pier',()=>{
  function colour(pier,shore,row,on=true) {
    const f=frameAt(150000)
    if(on) f.fixtureLights={end:true}
    const world={...viewport(1440,900,pier),x:f.x,y:f.y}
    const paints=[]
    const p=canvas(colour=>paints.push(colour))
    // At half of its lifetime, place one ripple on the axis of the end post.
    const phase=.5,offset=(world.layout.end+3)*(1-.065*phase*row/42)
    const waves={swells:[],ripples:[{speed:0,phase,start:row,offset,size:7}]}
    animate(p,world,shore,{...f,waves,wind:0,sky:{...f.sky,moonlight:0,sunAlpha:0}})
    return paints.find(c=>c==='#ffb765' || c==='#98bfd6')
  }
  const mirror={width:500}
  assert.equal(colour(0,mirror,100),'#98bfd6')
  assert.equal(colour(1,mirror,100,false),'#98bfd6')
  assert.equal(colour(1,mirror,100),'#ffb765')
  assert.equal(colour(1,mirror,65),'#98bfd6')
  assert.equal(colour(1,null,100),'#98bfd6')
})

test('a change in tide or weather hides the sighting but preserves the original note',t=>{
  // The north stacks are composited together before fog is applied.
  globalThis.document={createElement:()=>({getContext:()=>({
    ...canvas(()=>{}).ctx,beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},fill(){},
  })})}
  t.after(()=>{delete globalThis.document})
  for(const [dir,key,from,to] of [['south','paleSand',870000,1590000],['north','whaleBack',244000,3400000]]) {
    const s={levels:{lens:4},journal:{keel:0,light:0},elapsed:from-observationTime,horizon:newHorizon()}
    observeWindow(s,dir)
    s.elapsed=from
    advanceHorizon(s,from-observationTime)
    assert.equal(s.horizon.pending[dir].key,key)
    function visible() {
      let halo=false
      const {ctx}=canvas(()=>{})
      Object.assign(ctx,{beginPath(){},moveTo(){},lineTo(){},stroke(){},fillRect(){},fill(){},ellipse(){},
        createRadialGradient(){halo=true;return {addColorStop(){}}}})
      drawPanorama({ctx},view,frameAt(s.elapsed),s)
      return halo
    }
    assert.ok(visible())
    s.elapsed=to
    advanceHorizon(s,from)
    assert.ok(!visible())
    assert.ok(enterNote(s,dir))
    assert.equal(s.journal[key],from)
  }
})
