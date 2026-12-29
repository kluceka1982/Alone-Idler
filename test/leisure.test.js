import { test } from 'node:test'
import assert from 'node:assert/strict'
import { breaks, createLeisure, places, unavailable } from '../src/game/leisure.js'
import { advance, selectTask } from '../src/game/rules.js'
import { newGame, exportProgress, replacement } from '../src/game/state.js'
import { capacity } from '../src/game/supplies.js'
import { keeperPose } from '../src/art/keeper.js'
import { pierLamp } from '../src/art/anchors.js'
import { roomPose } from '../src/art/roomKeeper.js'
import { viewport } from '../src/sceneFrame.js'

// From 05:30 the first morning has an uninterrupted dry stretch.
const morning = () => ({ ...newGame(0), elapsed:600000, oil:1 })
function tick(state,leisure,now,blocked=false) {
  const report={}
  advance(state,now,report)
  leisure.step(blocked,report)
}

test('three quiet minutes, a closed menu and an awake keeper are required',()=>{
  const state=morning(), leisure=createLeisure(state,()=>0)
  tick(state,leisure,179999)
  assert.equal(leisure.current,null)
  leisure.input()
  tick(state,leisure,359998)
  assert.equal(leisure.current,null)
  tick(state,leisure,360000,true)
  assert.equal(leisure.current,null)
  tick(state,leisure,360100)
  assert.equal(leisure.current.key,'bench')
  const first=leisure.current
  leisure.input()
  tick(state,leisure,420000,true)
  assert.equal(leisure.current,first)
  leisure.stop()
  tick(state,leisure,599999)
  assert.equal(leisure.current,null)
  tick(state,leisure,600000)
  assert.ok(leisure.current)
})

test('twenty minutes of leisure leave an identical game, including sleep, light, income and recovery',()=>{
  const state=morning(), control=structuredClone(state)
  const leisure=createLeisure(state,()=>0)
  const scenes=[]
  for (let now=0;now<=1200000;now+=1000) {
    tick(state,leisure,now)
    advance(control,now)
    // Keep the original choice when a pipe gives way to quiet sitting.
    if (leisure.current && leisure.current.since!==scenes.at(-1)?.since) scenes.push({...leisure.current})
    if (state.sleepSince!=null) assert.equal(leisure.current,null)
  }
  assert.deepEqual(state,control)
  assert.ok(state.slept>0)
  assert.equal(scenes.length,4)
  for(const [i,scene] of scenes.entries()) {
    assert.ok(!scenes.slice(Math.max(0,i-2),i).some(s=>s.key===scene.key))
    if (i) assert.equal(scene.since,scenes[i-1].until)
    assert.equal(scene.until-scene.since,i%2?300000:180000)
  }
})

test('a long automatic scene lasts up to fifteen minutes without catching up on skipped choices',()=>{
  const state={...morning(),autoSleep:false}, leisure=createLeisure(state,()=>.99999)
  tick(state,leisure,180000)
  const scene=leisure.current
  assert.ok(scene.until-scene.since>899000 && scene.until-scene.since<=900000)
  tick(state,leisure,1050000)
  assert.equal(leisure.current,scene)
  tick(state,leisure,2400000)
  assert.equal(leisure.current.since,state.elapsed)
})

test('fishing keeps all its rounds and a full basket leaves time to put away the rod',()=>{
  const state=morning()
  state.fish=capacity(state,'fish')-50
  selectTask(state,'fish')
  const leisure=createLeisure(state,()=>.5)
  tick(state,leisure,190000)
  assert.equal(state.task,'fish')
  assert.equal(leisure.current,null)
  assert.ok(!leisure.start('read'))
  assert.equal(state.progress,6000)
  tick(state,leisure,205000)
  assert.equal(state.task,null)
  assert.equal(state.fish,capacity(state,'fish'))
  tick(state,leisure,229999)
  assert.equal(leisure.current,null)
  tick(state,leisure,230000)
  assert.ok(leisure.current)
  selectTask(state,'wood')
  leisure.step(true)
  assert.equal(leisure.current,null)
  assert.equal(state.task,'wood')
})

test('manual choices outlast automatic ones, respect the night and work with automation disabled',()=>{
  const state={...morning(),autoLeisure:false}, leisure=createLeisure(state)
  tick(state,leisure,190000)
  assert.equal(leisure.current,null)
  assert.ok(leisure.start('tea'))
  tick(state,leisure,910000)
  assert.equal(leisure.current.key,'tea')
  tick(state,leisure,930000)
  assert.equal(leisure.current,null)
  assert.equal(leisure.start('tea'),false)
  assert.equal(JSON.parse(exportProgress(state,false)).progress.autoLeisure,false)
  assert.equal(replacement(state,0,false).autoLeisure,false)
})

test('sleep during absence clears a chosen scene and the campfire has priority over automatic breaks',()=>{
  const state=morning(), leisure=createLeisure(state)
  leisure.start('read')
  tick(state,leisure,1500000,true)
  assert.equal(leisure.current,null)
  state.campfire=60000
  tick(state,leisure,1550000)
  assert.equal(state.campfire,10000)
  assert.equal(leisure.current,null)
  tick(state,leisure,1560000)
  assert.equal(state.campfire,0)
  assert.ok(leisure.current)
})

test('weather changes allow time to finish a gesture and delay the next choice',()=>{
  const state={...newGame(0),autoSleep:false}, leisure=createLeisure(state)
  leisure.start('jettyPipe')
  tick(state,leisure,70000)
  assert.equal(leisure.current.key,'jettyPipe')
  tick(state,leisure,89000)
  assert.ok(leisure.current)
  tick(state,leisure,90000)
  assert.equal(leisure.current,null)
  assert.equal(leisure.scene.place,'fenster')
  assert.equal(unavailable(state,'jetty'),'Nach dem Regen')
  assert.equal(unavailable(state,'tea'),'Nach dem Regen')
  assert.equal(unavailable(state,'tea',{rain:.2}),'')
  assert.equal(unavailable(state,'read',{storm:1}),'Nach dem Sturm')
})

test('storm retreat survives a frozen watch, a short clearing and disabled automation',()=>{
  for(const key of ['bench','jetty']) for(const motion of [true,false]) {
    let state={...newGame(0),elapsed:3340000,motion,sharedTime:true,autoLeisure:false,autoSleep:false}
    let leisure=createLeisure(state)
    const layout=viewport(390,844,1).layout
    const sample=seconds=>{
      tick(state,leisure,seconds*1000,true)
      return keeperPose(state,layout,0,null,false,leisure.scene)
    }
    const reload=()=>{
      state=JSON.parse(JSON.stringify({...state,frozenScene:leisure.snapshot()}))
      leisure=createLeisure(state)
      leisure.restore({})
    }
    assert.ok(leisure.start(key))
    const sitting=sample(18)
    const reaction=sample(24)
    const walking=sample(37)
    if(motion) {
      assert.ok(reaction.handY<sitting.handY)
      assert.ok(walking.x>sitting.x && walking.rise===1)
    } else assert.deepEqual(walking,sitting)
    reload()
    assert.deepEqual(sample(37),walking)
    assert.equal(sample(38).indoor.place,'fenster')
    assert.equal(state.manualLeisure,undefined)
    assert.equal(unavailable(state,key),'Nach dem Sturm')
    assert.equal(leisure.start(key),false)
    assert.equal(sample(140).indoor.room,'study')
    reload()
    assert.equal(sample(199).indoor.room,'study')
    assert.equal(sample(200).x,layout.benchX)
  }
})

test('the keeper stays behind the pier rope when fishing, sitting down and getting up',()=>{
  for(const [w,h,pier] of [[320,568,0],[1440,900,1]]) {
    const {layout}=viewport(w,h,pier)
    for(const motion of [true,false]) {
      for(const progress of [0,500,3900,7400,7999]) {
        assert.ok(keeperPose({task:'fish',motion,progress},layout,0).onPier)
      }
      for(const action of ['sit','pipe']) {
        const scene={action,place:'steg',since:0,sit:true,badWeather:5000}
        for(const elapsed of [0,800,4000,16000,17500]) {
          assert.ok(keeperPose({motion,elapsed},layout,0,null,false,scene).onPier)
        }
        assert.ok(!keeperPose({motion,elapsed:4000},layout,0,null,false,{...scene,place:'bank'}).onPier)
      }
    }
  }
})

test('only the walk from the pier passes behind the stair rail',()=>{
  for(const [w,h,pier] of [[320,568,0],[1440,900,1]]) {
    const {layout}=viewport(w,h,pier)
    const sample=(place,elapsed)=>keeperPose({elapsed,motion:true},layout,0,null,false,
      {action:'sit',place,since:0,badWeather:0})
    assert.ok(!sample('steg',14000).stairs)
    let ms=14000
    while(ms<20000 && sample('steg',ms).x<pierLamp[0]) ms+=25
    const crossing=sample('steg',ms)
    assert.ok(Math.abs(crossing.x-pierLamp[0])<=1)
    assert.ok(crossing.y>pierLamp[1] && !crossing.stairs)
    const climbing=sample('steg',17500)
    assert.ok(climbing.stairs && climbing.right && climbing.y>50)
    assert.ok(!climbing.upperSteps)
    const returning=sample('steg',19000)
    assert.ok(returning.stairs && !returning.right && returning.y<50)
    assert.ok(returning.upperSteps)
    assert.ok(!sample('bank',19000).stairs)
  }
})

test('shelter never replaces a task, a sleeping keeper or a burning campfire',()=>{
  const state={...newGame(0),elapsed:3400000,autoSleep:false}
  const leisure=createLeisure(state,()=>0)
  leisure.step(false)
  assert.equal(leisure.scene.room,'study')
  leisure.stop()
  assert.equal(leisure.scene.room,'study')
  selectTask(state,'fish')
  leisure.step(false)
  assert.equal(leisure.scene,null)
  selectTask(state,'fish')
  state.sleepSince=state.elapsed
  leisure.step(false)
  assert.equal(leisure.scene,null)
  state.sleepSince=null
  state.campfire=60000
  leisure.step(false)
  assert.equal(leisure.scene.room,'study')
  state.elapsed=3480000
  leisure.step(false)
  assert.equal(leisure.scene,null)
  assert.equal(state.campfire,60000)
})

test('the pipe cools and is put away without restarting the same seat or the idle timer',()=>{
  for(const [pipe,seat] of [['benchPipe','bench'],['jettyPipe','jetty']]) for(const manual of [true,false]) {
    const state={...morning(),motion:true}
    const leisure=createLeisure(state,()=>0)
    assert.ok(leisure.start(pipe,manual))
    const {since,until}=leisure.current
    const pose=ms=>{
      tick(state,leisure,ms)
      return keeperPose(state,viewport(1440,900).layout,0,null,false,leisure.scene)
    }
    assert.ok(pose(500).rise>0)
    const seated=pose(3000)
    assert.equal(seated.action,'pipe')
    assert.ok(pose(116000).ember<1)
    assert.ok(pose(118000).lower>0)
    const quiet=pose(120000)
    assert.equal(quiet.action,'sit')
    assert.equal(quiet.x,seated.x)
    assert.equal(quiet.y,seated.y)
    assert.equal(leisure.current.key,seat)
    assert.equal(leisure.current.since,since)
    assert.equal(leisure.current.until,until)
    assert.equal(state.manualLeisure,manual?seat:undefined)
  }
})

test('coastal poses align with their seats at both pier lengths and freeze in still mode',()=>{
  for (const width of [320,1440]) for (const level of [0,5]) {
    const {layout}=viewport(width,800,level)
    for (const [key,item] of Object.entries(breaks)) {
      if(places[item.place].room!=='coast') continue
      const state={...morning(),motion:false}, leisure=createLeisure(state)
      state.elapsed=key==='shower'?75000:key==='stars'?0:990000
      state.built={arbor:0,herbs:0,barrel:0}
      state.plot=2
      if(item.piece) {
        state.workshop={pieces:{[item.piece]:{shown:true}}}
        state.elapsed=990000
      }
      assert.ok(leisure.start(key))
      const pose=()=>keeperPose(state,layout,0,null,false,leisure.current)
      const first=pose()
      const positions={kiefern:layout.hammock.x,bank:layout.benchX,laube:layout.arbor.x,steg:layout.end+19,
        galerie:-13,klippen:layout.camp.x+25,haustuer:-8,
        garten:layout.garden.x+Math.round(layout.garden.width*.49),
        waldweg:key==='carve'?layout.clearing.x+14:28+Math.round(Math.min(105,layout.clearing.x-14)*.56)}
      assert.equal(first.x,positions[item.place],key)
      state.elapsed+=3000
      assert.deepEqual(pose(),first)
      state.motion=true
      assert.notDeepEqual(pose(),first)
    }
  }
})

test('the gallery, stars, garden and doorstep respect visibility, rain and construction',()=>{
  const state={...morning(),elapsed:990000}
  assert.equal(unavailable(state,'blossoms'),'Erst ein Gartenbeet anlegen')
  for(const plot of [1,2]) assert.equal(unavailable({...state,plot},'blossoms'),'')
  assert.equal(unavailable(state,'binoculars'),'')
  assert.ok(unavailable(state,'binoculars',{fog:.85}))
  assert.equal(unavailable(state,'lookout',{fog:.85}),'')
  assert.ok(unavailable(state,'stars'))
  assert.ok(unavailable(state,'shower'))
  assert.equal(unavailable(state,'shower',{rain:1}),'')
  assert.ok(unavailable(state,'shower',{rain:1,storm:.7}))
  for(const key of ['lookout','binoculars','stars','harmonica','walk','carve','blossoms','shower']) {
    assert.equal(unavailable({...state,plot:1},key,{thunderstorm:.9}),'Nach dem Sturm')
  }
  state.elapsed=0
  assert.equal(unavailable(state,'stars'),'')
  assert.ok(unavailable(state,'stars',{clouds:1}))
  assert.ok(unavailable(state,'binoculars'))
  assert.equal(unavailable(state,'warm',{storm:1}),'')
})

test('outings persist across reloads, cost nothing and stop for work or sleep',()=>{
  for(const key of ['lookout','binoculars','stars','harmonica','walk','carve','blossoms','shower','warm']) {
    const state={...morning(),autoSleep:false,plot:1,store:2,autoLeisure:false,
      elapsed:key==='stars'?3000000:key==='shower'?75000:990000}
    const control=structuredClone(state)
    const leisure=createLeisure(state)
    assert.ok(leisure.start(key),key)
    tick(state,leisure,8000)
    advance(control,8000)
    const loaded=createLeisure(state)
    loaded.restore({})
    assert.equal(loaded.current.key,key)
    assert.deepEqual(state,{...control,manualLeisure:key})
    selectTask(state,'wood')
    selectTask(control,'wood')
    loaded.step(false)
    assert.equal(loaded.current,null)
    assert.deepEqual(state,control)
    assert.ok(!loaded.start(key))
    selectTask(state,'wood')
    assert.ok(loaded.start(key))
    state.sleepSince=state.elapsed
    loaded.step(false)
    assert.equal(loaded.scene,null)
  }
})

test('the walk pauses at the bend, the mouth organ rests and the ship moves with island time',()=>{
  const state={...morning(),motion:true,elapsed:990000}
  const leisure=createLeisure(state)
  const layout=viewport(1440,900).layout
  const sample=t=>{
    state.elapsed=leisure.current.since+t*1000
    return keeperPose(state,layout,0,null,false,leisure.scene)
  }
  leisure.start('walk')
  for(let ms=0;ms<70000;ms+=50) {
    const p=sample(ms/1000)
    assert.equal(p.y,22-Math.round((p.x-28)*.255))
    assert.ok(p.legs.some(leg=>leg.y===0))
  }
  assert.ok(sample(10).x<sample(20).x)
  assert.equal(sample(20).x,sample(50).x)
  assert.ok(sample(60).x>sample(70).x)
  leisure.start('harmonica')
  assert.equal(sample(3).play,1)
  assert.equal(sample(160).play,0)
  assert.equal(sample(171).play,1)
  leisure.start('binoculars')
  assert.ok(sample(30).passage<sample(60).passage)
  assert.ok(sample(30).gallery)
  state.elapsed=5550000
  leisure.step(true)
  state.elapsed+=20000
  leisure.step(true)
  assert.equal(leisure.current.key,'lookout')
})

test('indoor poses survive storms and leave no duplicate on the coast',()=>{
  const state=morning(), leisure=createLeisure(state)
  for(const [key,item] of Object.entries(breaks)) {
    const room=places[item.place].room
    if(!['study','bedroom'].includes(room)) continue
    state.built={herbs:0,barrel:0}
    if(item.piece) {
      state.workshop={pieces:{[item.piece]:{shown:true}}}
      state.elapsed=1440000
    }
    assert.equal(unavailable(state,key,{storm:1,rain:1,snow:1}),'')
    assert.ok(leisure.start(key))
    const scene=leisure.current
    assert.equal(scene.room,room)
    const pose=keeperPose(state,viewport(390,750).layout,0,null,false,scene)
    assert.equal(pose.indoor,scene)
    assert.equal(pose.x,undefined)
    assert.deepEqual(roomPose(scene,scene.since,false),roomPose(scene,scene.since+36000,false,scene.since+34000))
    const restored=createLeisure(structuredClone(state))
    restored.restore({})
    assert.equal(restored.current.key,key)
    assert.equal(restored.current.room,room)
  }
})

test('automatic leisure prefers the room in view and never changes production or sleep',()=>{
  for(const room of ['study','bedroom']) {
    const state=morning(), control=structuredClone(state)
    const leisure=createLeisure(state,()=>0)
    for(let now=0;now<=1440000;now+=5000) {
      const report={}
      advance(state,now,report)
      advance(control,now)
      leisure.step(false,report,room)
      if(now===180000) assert.equal(leisure.current.room,room)
      if(leisure.current) assert.equal(leisure.current.room,room)
      assert.deepEqual(state,control)
    }
  }
})

test('the cat keeps the cushion for a whole visit, unless needed for the story',()=>{
  const state=morning(), leisure=createLeisure(state)
  leisure.start('book')
  assert.ok(leisure.current.bedside)
  state.elapsed+=180000
  leisure.start('doze')
  assert.ok(leisure.current.bedside)
  const control=structuredClone(state)
  tick(state,leisure,90000)
  advance(control,90000)
  assert.deepEqual(state,control)
  assert.equal(state.slept,0)
  leisure.stop()
  leisure.start('book')
  assert.equal(leisure.current.bedside,false)
  const clue={...morning(),journal:{map:1,three:2,tide:150000}}
  const reading=createLeisure(clue)
  reading.start('book')
  assert.equal(reading.current.bedside,false)
})

test('the brim tilts at the horn, hands lift the cup and turn a single page',()=>{
  const pose=(action,t,horn)=>roomPose({action,since:0},t*1000,true,horn)
  const first=pose('write',1.4,0)
  assert.equal(first.brim,1)
  assert.equal(first.eyes,1)
  assert.equal(first.head,0)
  assert.equal(pose('write',3,0).pen,1)
  assert.equal(pose('write',4.1,0).head,1)
  assert.equal(pose('write',8,0).pen,0)
  assert.equal(pose('tea',5).sip,1)
  assert.equal(pose('tea',9).sip,0)
  assert.ok(Math.abs(pose('read',4.7).turn-.5)<.001)
  assert.equal(pose('read',6.5).smooth,1)
  assert.equal(pose('read',21).pet,1)
  assert.equal(pose('read',29).pet,0)
})

test('the same draw favours a longer automatic stay at the stove, in fog and in rain',()=>{
  const duration=(key,elapsed)=>{
    const state={...morning(),elapsed,autoSleep:false}
    const leisure=createLeisure(state,()=>.5)
    assert.ok(leisure.start(key,false))
    return (leisure.current.until-elapsed)/60000
  }
  assert.equal(duration('watch',990000),7)
  assert.equal(duration('warm',990000),12)
  assert.equal(duration('watch',630000),12)
  assert.equal(duration('watch',90000),12)
})
