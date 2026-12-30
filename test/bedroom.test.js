import { make } from '../checks/workshopFixture.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { bedroomPieces, craft, furnish, recipes } from '../src/game/workshop.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { activity, MAX_ENERGY, restDefaults, toggleSleep } from '../src/game/rest.js'
import { advance, selectTask, OFFLINE_LIMIT } from '../src/game/rules.js'
import { DAY } from '../src/game/calendar.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { keeperPose } from '../src/art/keeper.js'
import { bedroomLayout, sleepBreath } from '../src/art/bedroom.js'
import { rockingMotion } from '../src/art/bedroomKeeper.js'
import { rockerRoll } from '../src/art/rocker.js'
import { createCat } from '../src/art/cat.js'
import { roomLayout } from '../src/art/study.js'
import { playPhrase, songFor } from '../src/music.js'

const restore = s => importProgress(exportProgress(s,false),false)

test('the shoulders follow the rocker and the head settles a little later',()=>{
  const keys=['swing','lean','tilt']
  const peaks=keys.map(()=>0)
  let lastTilt=0
  for(let i=0;i<=200;i++) {
    const motion=rockingMotion(i/25)
    if(i<=30) keys.forEach((key,j)=>{
      if(motion[key]>rockingMotion(peaks[j])[key]) peaks[j]=i/25
    })
    assert.ok(Math.abs(motion.tilt)<4*Math.PI/180)
    assert.ok(Math.abs(motion.tilt-lastTilt)<.015)
    lastTilt=motion.tilt
  }
  assert.ok(peaks[0]<peaks[1] && peaks[1]<peaks[2])
  for(const key of keys) {
    assert.ok(rockingMotion(0)[key]===0 && rockingMotion(8)[key]===0)
    assert.ok(rockingMotion(.9)[key]>rockingMotion(.9+8/3)[key])
    assert.ok(rockingMotion(2.2)[key]<0)
  }
})

test('the keeper pushes through planted toes, then lifts and settles both boots',()=>{
  const rest=rockingMotion(0)
  assert.equal(rest.far.angle,0)
  assert.equal(rest.near.angle,0)
  assert.ok(rockingMotion(.15).far.push>rockingMotion(.15).near.push)
  for(const side of ['far','near']) {
    let previous=Infinity
    for(let i=0;i<3;i++) {
      const start=i*8/3
      const push=rockingMotion(start+.22)
      assert.ok(push[side].angle<0 && push[side].push<previous)
      previous=push[side].push
      assert.equal(push[side].x,rest[side].x)
      assert.equal(push[side].y,rest[side].ground)
      const lifted=rockingMotion(start+.8)
      assert.ok(lifted.swing>0 && lifted.kneeY<0)
      assert.ok(lifted[side].y<rest[side].ground && lifted[side].x<rest[side].x)
      assert.deepEqual(rockingMotion(start+1.9)[side],rest[side])
    }
    assert.deepEqual(rockingMotion(8)[side],rest[side])
  }
})

test('the rocker pitches along the runners with a level seat and two floor contacts',()=>{
  const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' != '+b)
  const project=([a,b,c,d,dx,dy],x,y)=>[a*x+c*y+dx,b*x+d*y+dy]
  let last=-Infinity
  for(let i=-20;i<=20;i++) {
    const {side,across,contacts}=rockerRoll(i/20)
    const [left, right]=contacts
    close(right[0]-left[0],61)
    close(left[1],12)
    close(right[1],12)
    assert.ok(contacts[0][0]>last)
    last=contacts[0][0]
    const [headX,headY]=project(across(-16,-.26),0,-88)
    assert.equal(Math.sign(headX),Math.sign(i))
    assert.equal(Math.sign(-88-headY),Math.sign(i))
    for(const [j,x] of [-29,32].entries()) {
      const profile=side(x)
      const [a,b,c,d]=profile
      close(a*d-b*c,1)
      // The tangent of the actual runner, not just its shadow, meets the floor.
      const u=b/(.042*d)
      const [px,py]=project(profile,x-6+u,12-.021*u*u)
      close(px,contacts[j][0])
      close(py,12)
      // Both front posts stay joined to the same horizontal seat rail.
      const foot=project(profile,x-10,-30)
      const seat=project(across(-34,-1),x-10,-30)
      close(foot[0],seat[0])
      close(foot[1],seat[1])
    }
  }
})

test('a sleeping breath follows real time, holds still without motion and resets on waking',()=>{
  const state={...newGame(0),motion:true}
  const view=viewport(1280,748)
  const scene=createSceneFrame()
  const breath=ms=>sleepBreath(scene.step(ms,view,state).sleepTime)
  toggleSleep(state)
  assert.equal(breath(0),0)
  const half=breath(1000)
  assert.ok(Math.abs(half-.5)<1e-10)
  assert.equal(breath(1000),1)
  state.motion=false
  assert.equal(breath(12000),1)
  state.motion=true
  assert.ok(Math.abs(breath(1400)-half)<1e-10)
  assert.equal(breath(1400),0)
  assert.equal(breath(2000),1)
  toggleSleep(state)
  assert.equal(breath(100),0)
  toggleSleep(state)
  state.motion=false
  assert.equal(breath(2000),0)
})

test('sleep keeps the cat out of the study and off the coast until the keeper wakes',()=>{
  const view=viewport(1280,748)
  const room=roomLayout(view.w,view.h)
  const scene=createSceneFrame(), step=createCat()
  const state=newGame(0)
  const pose=(inside,join=false)=>step(scene.step(100,view,state),room,false,{inside,join,camp:view.layout.camp})
  state.motion=false
  assert.equal(pose(true).place,'sill')
  assert.equal(pose(false,true).place,'camp')
  toggleSleep(state)
  assert.equal(pose(false,true),null)
  assert.equal(pose(true),null)
  toggleSleep(state)
  assert.equal(pose(true).place,'sill')
  state.motion=true
  advance(state,90000)
  assert.equal(pose(true),null)
  assert.equal(pose(false),null)
  advance(state,570000)
  assert.ok(pose(true))
})

test('the armchair stays beside the stove and clear of the bedside table across screen sizes',()=>{
  for(const [width,height] of [[276,284],[320,482],[390,758],[844,338],[1280,748],[1920,1028],[2560,1028]]) {
    const {w,h}=viewport(width,height)
    const {chair,stove,scale,seat,floor,bed,pane}=bedroomLayout(w,h)
    const gap=chair-46*scale-(stove+30*scale)
    assert.ok(gap>=0 && gap<7)
    assert.ok(stove-30*scale>=0 && bed+153*scale<w)
    assert.ok(chair+46*scale<=bed-41*scale)
    assert.ok(seat>floor && seat+28*scale<h)
    assert.ok(pane.width>0 && pane.height>0 && pane.bottom<seat-60*scale)
  }
})

test('each bedroom recipe is paid once, stored first, and free to place and remove',()=>{
  const s={...newGame(0),store:5,plot:2,wood:90000,fish:40000,coins:140000}
  assert.equal(craft(s,'picture'),false)
  make(s,'bench')
  for (const key of bedroomPieces) {
    assert.equal(furnish(s,key),false)
    const expected=structuredClone(s)
    for (const [k,cost] of Object.entries(recipes[key].price)) {
      const short={...s,[k]:cost-1}
      assert.equal(craft(short,key),false)
      expected[k]-=cost
    }
    make(s,key)
    expected.elapsed+=recipes[key].duration
    expected.workshop.pieces[key]={at:expected.elapsed,shown:false}
    assert.equal(craft(s,key),false)
    assert.deepEqual(s,expected)
    assert.ok(furnish(s,key))
    assert.ok(s.workshop.pieces[key].shown)
    assert.deepEqual(restore(s),s)
    const plain=structuredClone(s)
    furnish(plain,key)
    const placed=structuredClone(s)
    selectTask(plain,'fish')
    selectTask(placed,'fish')
    assert.deepEqual(advance(plain,80000),advance(placed,80000))
    assert.ok(furnish(s,key))
    assert.deepEqual(s,expected)
  }
})

test('sleep replaces the current round, restores energy four times faster, and never gates work',()=>{
  const s={...newGame(0),energy:0}
  selectTask(s,'fish')
  assert.equal(advance(s,9500).fish,2)
  assert.ok(toggleSleep(s))
  assert.equal(s.progress,0)
  assert.equal(activity(s),'sleep')
  const awake=structuredClone(s)
  toggleSleep(awake)
  advance(awake,19500)
  assert.equal(advance(s,19500).fish,0)
  assert.equal(s.energy,4*awake.energy)
  assert.equal(s.slept,10000)
  assert.deepEqual(restore(s),s)
  selectTask(s,'wood')
  assert.equal(activity(s),'wood')
  assert.equal(s.sleepSince,null)
  assert.equal(advance(s,24500).wood,3)
  assert.equal(s.energy,35000)
})

test('night starts at 21, leaves work uninterrupted and honours manual waking until dawn',()=>{
  const s=newGame(0)
  advance(s,89999)
  assert.equal(activity(s),null)
  advance(s,90000)
  assert.equal(s.sleepSince,90000)
  advance(s,96000)
  toggleSleep(s)
  const back=restore(s)
  advance(back,500000)
  assert.equal(back.slept,6000)
  assert.equal(back.sleepSince,null)
  const working={...newGame(0),fish:225,task:'fish'}
  advance(working,96000)
  assert.equal(activity(working),'fish')
  advance(working,110000)
  assert.equal(working.sleepSince,104000)
  advance(working,570000)
  assert.equal(working.slept,466000)
  assert.equal(working.energy,MAX_ENERGY)
  assert.equal(activity(working),null)
  const off={...newGame(0),autoSleep:false}
  advance(off,270000)
  assert.equal(off.slept,0)
  assert.ok(toggleSleep(off))
  advance(off,570000)
  assert.equal(off.sleepSince,null)
  assert.equal(off.slept,300000)
})

test('the fire keeps the keeper up through showers until the last ember',()=>{
  const s={...newGame(0),campfire:60000}
  advance(s,210000)
  assert.equal(activity(s),null)
  advance(s,270000)
  assert.equal(s.sleepSince,211200)
  assert.equal(s.slept,58800)
})

test('last oil reserve takes priority, then a low beacon wakes the keeper on the exact tick',()=>{
  const s={...newGame(0),elapsed:90000,light:12,cycle:7000}
  const stocked={...s,oil:1}
  advance(s,12999)
  assert.equal(activity(s),'sleep')
  const report={}
  advance(s,13000,report)
  assert.equal(report.alarm,true)
  assert.equal(s.light,10)
  assert.equal(s.slept,13000)
  assert.equal(s.sleepSince,null)
  assert.equal(toggleSleep(s),false)
  selectTask(s,'light')
  advance(s,55000)
  assert.equal(activity(s),'sleep')
  advance(stocked,125000)
  assert.equal(stocked.oil,0)
  assert.equal(stocked.sleepSince,90000)
  assert.equal(stocked.light,99)
})

test('a capped return across 20 nights agrees with irregular ticks and a mid-sleep backup',()=>{
  const online={...newGame(0),store:5,plot:2,oil:29,light:100,bedroom:true}
  const offline=structuredClone(online)
  const report={}
  advance(offline,OFFLINE_LIMIT+DAY,report)
  assert.equal(report.slept,20*480000)
  assert.equal(report.slept,offline.slept)
  assert.ok(report.capped)
  for(let t=0;t<OFFLINE_LIMIT;) advance(online,t=Math.min(OFFLINE_LIMIT,t+7967))
  assert.deepEqual({...online,savedAt:offline.savedAt},offline)
  const s=newGame(0)
  advance(s,201234)
  const copy=restore(s)
  advance(copy,370000)
  advance(s,370000)
  assert.deepEqual(copy,s)
  assert.equal(copy.slept,280000)
})

test('old watches migrate, simultaneous work and sleep or invalid energy cannot be imported',()=>{
  const s=newGame(0)
  const legacy={...s}
  for (const key of [...Object.keys(restDefaults),'bedroom']) delete legacy[key]
  assert.deepEqual(restore(legacy),s)
  for(const patch of [{sleepSince:0,task:'fish'},{energy:MAX_ENERGY+1},{slept:1},{sleepSince:-1},{autoSleep:1}]) {
    assert.equal(restore({...s,...patch}),null)
  }
})

test('sleep slows the scene, hides the outdoor keeper and leaves the beacon and a soft score running',()=>{
  const s={...newGame(0),motion:true,elapsed:90000}
  const view=viewport(1280,748)
  const frame=createSceneFrame()
  const a=frame.step(1000,view,s)
  toggleSleep(s)
  const b=frame.step(1000,view,s)
  assert.ok(b.time>a.time && b.time-a.time<0.5)
  assert.ok(b.light.power>0 && b.light.rotation!==a.light.rotation)
  assert.ok(b.date.night && !b.flash && !b.lightning)
  assert.equal(keeperPose(s,view.layout,b.time).task,'sleep')
  const score=songFor(b.date,true)
  assert.notEqual(score,songFor(b.date))
  const notes=[]
  playPhrase(score,0,(pitch,offset,duration,gain,attack)=>notes.push({pitch,gain,attack}))
  assert.ok(notes.length>5 && notes.every(n=>n.gain<0.04 && n.attack>0.5))
})
