import test from 'node:test'
import assert from 'node:assert/strict'
import { afterMist, follow } from '../checks/yearsFixture.mjs'
import { nextStep } from '../src/game/chapters.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { createCatLife } from '../src/game/catLife.js'
import { horizonPage } from '../src/horizon.js'
import { DAY, calendar } from '../src/game/calendar.js'
import { prepareTime } from '../src/game/time.js'
import { watchCamera } from '../src/game/diorama.js'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { createLeisure, unavailable } from '../src/game/leisure.js'
import { lanternPieces, recipes } from '../src/game/recipes.js'
import { lanternCamera, plan, railTop, windows } from '../src/art/lanternCamera.js'
import { towerFigures, workingArm } from '../src/art/lanternKeeper.js'
import { createWaves } from '../src/art/motion.js'
import { easternPassage, gullFlight, panoramaSky, panoramaWeather } from '../src/art/panorama.js'
import { craft, furnish } from '../src/game/workshop.js'
import { lanternOpen, canObserve, hasBook, directions, sightings, observeWindow,
  enterNote, matchesSight, pinWindow, validHorizon } from '../src/game/lantern.js'

const restore=s=>importProgress(exportProgress(s,false),false)

test('during service the long shadow lies under the lens mount while the boots stay in front',()=>{
  const world={w:456,h:284,lanternHorizon:124}
  const view=lanternCamera(world)
  const s=newGame(0)
  s.levels.lens=3
  for(const power of [0,1]) {
    const frame={time:0,light:{power,dx:1}}
    const spots=[],marks=[]
    const ctx={beginPath(){},moveTo(){},lineTo(){},ellipse(){},fill(){marks.push(this.fillStyle)}}
    towerFigures({ctx},world,frame,s,null,null,view,(spot,draw)=>{
      if(Object.values(view.spots).includes(spot)) return
      spots.push(spot)
      if(spot.depth<0) draw()
    },2)
    const [shadow,keeper]=spots
    assert.ok(shadow.depth<0 && keeper.depth>0)
    assert.equal(shadow.x,keeper.x)
    assert.equal(shadow.y,keeper.y)
    assert.equal(marks.length,1+power)
  }
})

test('the lantern room keeps its furniture and staircase in the same position for every direction',()=>{
  for(const [w,h] of [[284,570],[456,284],[680,284]]) {
    const world={w,h,lanternHorizon:h*.46}
    const view=lanternCamera(world)
    assert.equal(view.project(0,0).x,view.w/2)
    for(const [key,[x,z]] of Object.entries(plan)) {
      const q=view.spots[key]
      assert.deepEqual(q,view.project(x,z))
      assert.ok(q.x>0 && q.x<view.w && q.y>0 && q.y<view.bottom)
    }
    assert.ok(view.spots.stairs.x<view.w/2 && view.spots.stairs.depth>0)
    const east=windows.find(pane=>pane.direction==='east')
    const {seat}=view.spots
    assert.ok(seat.depth<0 && seat.x>east.left*view.w && seat.x<(east.left+east.span)*view.w)
  }
})

test('a wide room leaves more floor around the stairs and the mat without stretching them',()=>{
  const views=[560,1000].map(w=>lanternCamera({w,h:290,lanternHorizon:133}))
  const [normal,wide]=views
  assert.ok(wide.spots.stairs.x>normal.spots.stairs.x)
  assert.equal(wide.floorWidth,normal.floorWidth)
  for(const [x,z] of [[.225,0],[0,.225],[-.15,-.15]]) {
    const [a,b]=views.map(view=>view.stairPoint(x,z))
    assert.ok(Math.abs((a.x-normal.spots.stairs.x)-(b.x-wide.spots.stairs.x))<1e-8)
    assert.equal(a.y,b.y)
  }
})

test('without a cushion the cat walks to the boards beside the stairwell and back',()=>{
  const s=newGame(0)
  const world={w:370,h:290,lanternHorizon:130}
  const view=lanternCamera(world)
  const [x,z]=plan.stairs
  const frame={motion:true,light:{power:0},storm:0,thunderstorm:0}
  for(const [start,target] of [[70,plan.landing],[105,plan.pad]]) {
    for(let i=-1;i<=72;i++) {
      frame.time=start+i/24
      towerFigures({ctx:{}},world,frame,s,null,true,view,()=>{})
      const cat=world.towerCat
      assert.ok(Math.hypot(cat.x-x,cat.z-z)>.225+.13)
    }
    assert.deepEqual([world.towerCat.x,world.towerCat.z],target)
  }
})

test('the cat rounds the lens and clears the cushion or sailcloth on both trips to the stool',()=>{
  const s=newGame(0)
  s.task=null
  s.horizon.watch=null
  for(const [w,h] of [[284,570],[680,284]]) for(const [time,pad] of [[5,false],[42,false],[5,true]]) {
    const world={w,h,lanternHorizon:h*.46}
    const view=lanternCamera(world)
    s.workshop={pieces:{catPad:{shown:pad},paddedSeat:{shown:pad}}}
    const start=pad || time===42?plan.pad:plan.landing
    for(let i=0;i<=288;i++) {
      const read=i>0 && i<=144
      const frame={motion:true,time:time+i/24,light:{power:0},storm:0,thunderstorm:0}
      towerFigures({ctx:{}},world,frame,s,{room:'lantern',action:read?'read':'tea'},true,view,()=>{})
      const cat=world.towerCat
      if(Math.abs(cat.z)<.25) assert.ok(cat.x>=.5)
      if(cat.x>.55 && cat.z>.2 && cat.height>0) assert.ok(cat.z>=plan.pad[1])
      if(!cat.jump && !cat.support) assert.equal(cat.height,0)
      if(i%144===0) assert.deepEqual([cat.x,cat.z],read?plan.seat:start)
    }
  }
})

test('the keeper bends his elbow without stretching his arm at the lamp or telescope',()=>{
  for(const [sx,sy,x,y] of [[-5,-74,31,-79],[-9,-82,25,-89],[-9,-82,55,-78],[-9,-82,41,-113]]) {
    const {ex,ey,hx,hy}=workingArm(sx,sy,x,y)
    assert.ok(Math.abs(Math.hypot(ex-sx,ey-sy)-22)<1e-8)
    assert.ok(Math.abs(Math.hypot(hx-4-ex,hy-ey)-20)<1e-8)
    if(x<=31) {
      assert.ok(Math.hypot(hx-x,hy-y)<1e-8)
      assert.ok(ey>sy)
    }
  }
})

test('desk and tripod feet follow the planks at every depth and screen size',()=>{
  for(const [w,h] of [[284,570],[456,284],[680,284]]) {
    const view=lanternCamera({w,h,lanternHorizon:h*.46})
    const size=Math.min(1,view.w/435)
    for(const spot of [view.spots.desk,view.spots.scope]) {
      const point=view.local(spot,size)
      const scale=spot.zoom*size
      for(const [x,z] of [[-20,-12],[17,-10],[5,22]]) {
        const [u,v]=point(x,0,z)
        const floor=view.project(spot.side+x*size/(.445*view.w),spot.depth+z*size/(.445*view.w))
        assert.ok(Math.abs(spot.x+u*scale-floor.x)<1e-8)
        assert.ok(Math.abs(spot.y+v*scale-floor.y)<1e-8)
        const [topX,topY]=point(x,30,z)
        assert.equal(topX,u)
        assert.ok(topY<v)
      }
    }
  }
})

test('the four views sit under their compass labels and meet behind the lens',()=>{
  assert.deepEqual(windows.map(p=>p.direction),['west','north','east','south'])
  let edge=0
  for(const [i,pane] of windows.entries()) {
    const label=[.115,.33,.67,.885][i]
    assert.ok(pane.left<label && label<pane.left+pane.span)
    assert.equal(pane.skyLeft,edge)
    edge=pane.skyRight
  }
  assert.equal(edge,1)
})

test('both hands stay on the rail of the selected window throughout the watch',()=>{
  const s=lateWatch()
  s.task=null
  for(const [w,h] of [[284,570],[456,284],[680,284]]) {
    const view=lanternCamera({w,h,lanternHorizon:h*.46})
    for(const pane of windows) {
      assert.ok(observeWindow(s,pane.direction))
      for(const [shown,ms] of [[false,0],[true,11000]]) {
        s.elapsed=s.horizon.watch+ms
        s.workshop.pieces.scopeMount={shown,at:s.elapsed}
        const hands=[]
        // Record the local drawing origins that meet the horizontal rail.
        const ctx={save(){},restore(){},beginPath(){},ellipse(){},fill(){}}
        const p={ctx,rect(){},oval(){},line(){},poly(){}}
        const place=(spot,paint)=>{
          if(Object.values(view.spots).includes(spot) || spot.depth===-Infinity) return
          let scale=spot.zoom
          ctx.scale=(x,y)=>{scale*=y}
          ctx.translate=(x,y)=>{
            if(Math.abs(spot.y+y*scale-railTop)<.5) hands.push(spot.x+x*scale)
          }
          paint()
          assert.ok(pane.left*view.w<hands[0] && hands[0]<spot.x)
          assert.ok(spot.x<hands[1] && hands[1]<(pane.left+pane.span)*view.w)
        }
        const frame={time:0,light:{power:0},motion:shown}
        towerFigures(p,{},frame,s,{room:'lantern',action:'tea'},null,view,place)
        assert.equal(hands.length,2)
      }
    }
  }
})

test('the sun and its reflection share a bearing without changing the room lighting',()=>{
  const frame={sky:{sunAlpha:1,moonAlpha:0,moonlight:0},hour:19,light:{power:1}}
  assert.equal(panoramaSky(frame,'west').sky.sunAlpha,1)
  for(const dir of ['north','east','south']) assert.equal(panoramaSky(frame,dir).sky.sunAlpha,0)
  assert.equal(panoramaSky({...frame,hour:6},'east').sky.sunAlpha,1)
  assert.equal(frame.light.power,1)
  assert.equal(frame.sky.sunAlpha,1)
})

test('a rainbow appears only opposite the sun as it changes bearing',()=>{
  const rainbow={key:'rainbow',alpha:.8}
  const frame={sky:{sunAlpha:1},wonder:rainbow}
  for(const [hour,sun,bow] of [[8.99,'east','west'],[9,'south','north'],[14.99,'south','north'],[15,'west','east']]) {
    const view={...frame,hour}
    for(const dir of Object.keys(directions)) {
      assert.equal(panoramaSky(view,dir).sky.sunAlpha,dir===sun?1:0)
      assert.equal(panoramaWeather(view,dir).wonder,dir===bow?rainbow:undefined)
    }
    assert.equal(view.wonder,rainbow)
  }
  assert.equal(panoramaWeather({...frame,hour:22,sky:{sunAlpha:0}},'east').wonder,undefined)
  const aurora={key:'aurora'}
  assert.equal(panoramaWeather({...frame,wonder:aurora},'south').wonder,aurora)
})

test('each panorama keeps its own swells and ripples when revisiting a window',()=>{
  const crests=Array.from({length:6},(_,peak)=>({peak}))
  for(const [w,depth] of [[455,125],[276,240]]) {
    const sea=dir=>createWaves(w,depth,w/2,dir,crests)
    const north=sea('north'),south=sea('south'),east=sea('east'),west=sea('west')
    const views=[north,south,east,west]
    assert.equal(new Set(views.map(v=>v.swells[0].row)).size,4)
    assert.equal(new Set(views.map(v=>v.ripples[0].offset)).size,4)
    assert.equal(new Set(views.map(v=>v.speed)).size,4)
    assert.equal(new Set(views.map(v=>v.drift)).size,4)
    assert.ok(north.swells.length>east.swells.length)
    assert.ok(north.steepness>south.steepness)
    assert.deepEqual(sea('north'),north)
  }
})

test('gull flights keep one bearing and formation until they leave the sky clear',()=>{
  const views=new Set(),sizes=new Set(),courses=new Set()
  let last=null,clear=0,visible=0
  for(let second=0;second<3600;second++) {
    const flight=gullFlight(second*1000)
    if(!flight) clear++
    else {
      visible++
      if(last) {
        assert.equal(flight.direction,last.direction)
        assert.deepEqual(flight.formation,last.formation)
        assert.equal(flight.sign,last.sign)
        assert.ok(flight.progress>last.progress)
      } else {
        if(views.size) assert.ok(clear>=12)
        assert.equal(flight.progress,0)
        views.add(flight.direction)
        sizes.add(flight.formation.length)
        courses.add(flight.sign)
        clear=0
      }
    }
    last=flight
  }
  assert.ok(visible<1800)
  assert.deepEqual(views,new Set(Object.keys(directions)))
  assert.deepEqual(sizes,new Set([2,3,4,5,6]))
  assert.deepEqual(courses,new Set([-1,1]))
})

test('one brief eastbound crossing leaves long stretches of empty sea',()=>{
  const starts=[]
  let previous=null,visible=0
  for(let second=0;second<3600;second++) {
    const progress=easternPassage(second*1000)
    if(progress!==null) {
      visible++
      if(previous===null) starts.push(second)
      else assert.ok(progress>previous)
    }
    previous=progress
  }
  assert.equal(visible,360)
  assert.equal(starts.length,6)
  for(const [i,start] of starts.entries()) {
    assert.equal(easternPassage(start*1000+30000),.5)
    assert.equal(easternPassage(start*1000+60000),null)
    if(i) {
      const gap=start-starts[i-1]
      assert.ok(gap>=420 && gap<=780)
    }
  }
})

function lateWatch() {
  const s=afterMist()
  while(nextStep(s)) follow(s)
  s.journal.light=6000
  s.levels.lens=5
  s.autoSleep=false
  s.lantern=true
  s.savedAt=0
  return s
}

test('the first complete service unlocks a free camera stop and keeps its usual reward',()=>{
  const s=newGame(0)
  const camera=watchCamera('rare','coast',0,'coast',undefined,undefined,undefined,()=>lanternOpen(s))
  assert.equal(camera.manual(-1,0),'bedroom')
  assert.ok(selectTask(s,'light'))
  advance(s,5999)
  assert.equal(lanternOpen(s),false)
  advance(s,6000)
  assert.equal(s.light,100)
  assert.equal(lanternOpen(s),true)
  assert.equal(camera.manual(1,6000),'lantern')
  assert.equal(camera.step(486000,'lantern'),'coast')
  assert.equal(s.elapsed,6000)
  assert.ok(!hasBook(s))
  s.levels.lens=3
  assert.ok(hasBook(s))
  assert.ok(!canObserve(s))
  assert.equal(observeWindow(s,'west'),false)
  assert.equal(unavailable(s,'towerRead'),'')
  assert.ok(unavailable(s,'aimScope'))
})

test('old watches, including chapter X, gain access without losing their sketches or dates',()=>{
  const old=lateWatch()
  delete old.horizon
  delete old.lantern
  old.gameVersion='0.39.5'
  const s=restore(old)
  assert.ok(canObserve(s))
  assert.deepEqual(s.surveys,old.surveys)
  assert.equal(s.journal.twoCups,old.journal.twoCups)
  assert.ok(observeWindow(s,'west'))
  advance(s,11999)
  assert.deepEqual(s.horizon.pending,{})
  const copy=restore(s)
  advance(copy,12000)
  assert.equal(copy.horizon.pending.west.at,copy.elapsed)
  assert.equal(copy.horizon.notch.length,1)
  assert.ok(enterNote(copy,'west'))
  assert.ok(!enterNote(copy,'west'))
  assert.deepEqual(restore(copy).horizon,copy.horizon)
})

test('all twelve horizon hints remain visible when their names are revealed',()=>{
  const s=lateWatch()
  const before=horizonPage(s,()=> '')
  for(const key of Object.keys(sightings)) s.journal[key]=s.elapsed
  const after=horizonPage(s,()=> '')
  for(const [,name,hint] of Object.values(sightings)) {
    assert.ok(before.includes(hint) && !before.includes(name),name)
    assert.ok(after.includes(hint) && after.includes('✓ '+name),name)
  }
})

test('all twelve sightings have live opportunities, survive the journal and reject false bearings',()=>{
  const s=lateWatch()
  const start=s.elapsed
  for(const [key,[dir]] of Object.entries(sightings)) {
    let at=start+12000
    while(!matchesSight(s,key,at) && at<start+3*OFFLINE_LIMIT) at+=12000
    assert.ok(matchesSight(s,key,at),key)
    s.horizon.pending[dir]={key,at}
    s.elapsed=Math.max(s.elapsed,at)
    assert.ok(validHorizon(s),key)
    assert.ok(enterNote(s,dir))
  }
  const restored=restore(s)
  for(const key of Object.keys(sightings)) assert.equal(restored.journal[key],s.journal[key])
  s.horizon.pending.east={key:'unlitTower',at:s.elapsed}
  assert.equal(restore(s),null)
  s.horizon.pending.east={key:'unknown',at:s.elapsed}
  assert.equal(restore(s),null)
})

test('pinned windows keep one note each across a capped absence, pause and reload',()=>{
  const s=lateWatch()
  for(const dir of Object.keys(directions)) pinWindow(s,dir)
  s.paused=true
  prepareTime(s,DAY)
  advance(s,DAY)
  assert.deepEqual(s.horizon.pending,{})
  s.paused=false
  observeWindow(s,'west')
  const byDay=structuredClone(s)
  const from=s.elapsed
  advance(s,DAY+2*OFFLINE_LIMIT)
  assert.equal(s.elapsed,from+OFFLINE_LIMIT)
  for(let i=1;i<=20;i++) advance(byDay,DAY+i*DAY)
  assert.deepEqual(s.horizon,byDay.horizon)
  const copy=restore(s)
  assert.equal(Object.keys(copy.horizon.pending).length,4)
  advance(copy,copy.savedAt+OFFLINE_LIMIT)
  assert.deepEqual(copy.horizon.pending,s.horizon.pending)
  assert.equal(copy.horizon.notch.length,1)
  assert.ok(pinWindow(copy,'west'))
  assert.ok(enterNote(copy,'west'))
  assert.ok(observeWindow(copy,'west'))
  advance(copy,copy.savedAt+12000)
  assert.equal(copy.horizon.notch.length,2)
  assert.notEqual(calendar(copy.horizon.notch[0]).day,calendar(copy.horizon.notch[1]).day)
  const leisure=createLeisure(copy)
  assert.ok(leisure.start('polish'))
  advance(copy,copy.savedAt+12000)
  leisure.step(true)
  assert.equal(copy.horizon.notch.length,3)
  assert.deepEqual(restore(copy).horizon,copy.horizon)
  assert.equal(nextStep(copy),undefined)
})

test('the west frame recognises a salvaged key without requiring one',()=>{
  const s=lateWatch()
  const at=s.elapsed
  s.horizon.notch=[at-DAY,at-12000,at]
  const page=()=>horizonPage(s,()=> '')
  assert.match(page(),/Ruderboot/)
  s.journal.brassKey=at
  assert.match(page(),/Messingschlüssel/)
  assert.doesNotMatch(page(),/Ruderboot/)
})

test('the keeper shares the tower with the cat and has no extra income from polishing',()=>{
  const s=lateWatch()
  const cat=createCatLife(s,()=>.9)
  const scene={room:'lantern',action:'read',since:s.elapsed}
  cat.invite('tower',scene)
  s.elapsed+=12000
  cat.step(scene)
  assert.equal(s.journal.takenSeat,s.elapsed)
  const leisure=createLeisure(s)
  assert.ok(leisure.start('polish'))
  s.light=65
  const other=structuredClone(s)
  delete other.manualLeisure
  const gains=advance(s,s.savedAt+12000)
  leisure.step(true)
  assert.deepEqual(gains,advance(other,other.savedAt+12000))
  assert.equal(s.light,other.light)
  assert.equal(s.horizon.notch.length,0)
})

test('former lantern cabinets refund paid work once and release the bench',()=>{
  const s=lateWatch()
  s.gameVersion='0.40.11'
  s.workshop.pieces.smallShelf={at:s.elapsed,shown:false}
  s.workshop.pieces.toolChest={at:s.elapsed,shown:true}
  s.jobs.instrumentShelf=s.elapsed+240*60000
  const next=restore(s)
  assert.equal(next.wood,s.wood+42000)
  assert.equal(next.coins,s.coins+64000)
  for(const key of ['smallShelf','instrumentShelf','toolChest']) {
    assert.equal(next.workshop.pieces[key],undefined)
    assert.equal(next.jobs[key],undefined)
    assert.equal(craft(next,key),false)
  }
  const again=restore(next)
  assert.equal(again.wood,next.wood)
  assert.equal(again.coins,next.coins)
  assert.deepEqual(again.workshop,next.workshop)
  const queued=lateWatch()
  queued.queued='smallShelf'
  const cleared=restore(queued)
  assert.equal(cleared.queued,null)
  assert.equal(cleared.wood,queued.wood)
  assert.equal(cleared.coins,queued.coins)
})

test('all tower orders share the bench, cost the listed totals and can be put away for free',()=>{
  const s=lateWatch()
  Object.assign(s,{wood:70200,fish:17150,coins:175000,light:0,oil:0})
  const start=s.elapsed
  for(const key of lanternPieces) {
    assert.ok(craft(s,key),key)
    assert.ok(!craft(s,key))
    advance(s,s.savedAt+recipes[key].duration)
    assert.ok(s.workshop.pieces[key].shown)
    assert.ok(furnish(s,key))
    assert.ok(!s.workshop.pieces[key].shown)
  }
  assert.equal(s.elapsed-start,960*60000)
  assert.deepEqual([s.wood,s.fish,s.coins],[0,0,0])
  assert.deepEqual(restore(s).workshop.pieces,s.workshop.pieces)
})

test('accessories need a support and follow it into storage without losing their dates',()=>{
  const s=lateWatch()
  assert.equal(craft(s,'towerThrow'),false)
  for(const key of ['paddedSeat','towerChair','towerThrow']) {
    assert.ok(craft(s,key))
    advance(s,s.savedAt+recipes[key].duration)
  }
  const before=structuredClone(s.workshop.pieces)
  assert.ok(furnish(s,'paddedSeat'))
  const saved=restore(s)
  for(const key of ['paddedSeat','towerChair','towerThrow']) assert.equal(saved.workshop.pieces[key].shown,false)
  assert.ok(furnish(saved,'towerThrow'))
  assert.deepEqual(saved.workshop.pieces,before)
  assert.ok(furnish(saved,'towerThrow'))
  assert.ok(saved.workshop.pieces.towerChair.shown)
})
