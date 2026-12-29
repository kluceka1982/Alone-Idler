import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { advance, selectTask } from '../src/game/rules.js'
import { createLeisure } from '../src/game/leisure.js'
import { createCatLife, catRestriction, catRoom, invitations } from '../src/game/catLife.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { pierLamp, pierWalkY, stairLamp } from '../src/art/anchors.js'
import { accompany } from '../src/art/companions.js'
import { keeperPose } from '../src/art/keeper.js'
import { createTracks } from '../src/art/snowfall.js'
import { mothAt } from '../src/art/seasons.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'
import { bayLayout } from '../src/art/bay.js'

const noon=()=>({...newGame(0),elapsed:990000,autoSleep:false,autoLeisure:false,motion:true})
const dry={storm:0,rain:0,snow:0,thunderstorm:0}
const rolls=(...values)=>()=>values.shift()??.8

test('a late answer is decided once, even across clicks on other objects',()=>{
  const s=noon(),cat=createCatLife(s,rolls(.9,.2,.5))
  assert.match(cat.invite('yarn'),/Vielleicht/)
  s.elapsed+=21000
  assert.match(cat.invite('window'),/genügt/)
  assert.equal(cat.step().place,'study')
  s.elapsed+=1000
  assert.equal(cat.step().place,'yarn')
  const visit=cat.visit
  cat.invite('yarn')
  assert.equal(cat.visit,visit)
  s.elapsed+=3600000
  assert.equal(cat.step().invited,false)
  assert.equal(cat.visit.from,null)
})

test('a cat can sleep through the call, leave on her own or yield to a clue',()=>{
  const s={...noon(),elapsed:719000}
  const nap=createCatLife(s,rolls(.9,.2))
  assert.match(nap.invite('window'),/schläft weiter/)
  assert.ok(nap.chairTaken)
  const later=createCatLife(s,rolls(.9,.6,.7))
  later.invite('yarn')
  s.elapsed+=2000
  later.step()
  s.elapsed+=35000
  assert.equal(later.step().invited,false)
  s.journal={map:1,three:2,tide:150000}
  assert.equal(later.step().place,'clue')
  assert.match(later.invite('pier'),/Stubenfenster/)
  s.sleepSince=s.elapsed
  assert.equal(later.step().room,'bedroom')
  s.sleepSince=null
  assert.equal(later.step().place,'clue')
  s.journal.cat=s.elapsed
  assert.notEqual(later.step().place,'clue')
})

test('a day of invitations never changes the working or sleeping simulation',()=>{
  const s={...noon(),autoSleep:true},control=structuredClone(s)
  const leisure=createLeisure(s)
  for(let second=0;second<1440;second++) {
    if(second%120===0) {
      for(const state of [s,control]) selectTask(state,['fish','wood','light'][second/120%3])
    }
    const report={}
    advance(s,1000*second,report)
    advance(control,1000*second)
    leisure.step(false,report)
    if(second%5===0) leisure.cat.invite(second%10?'pier':'yarn',leisure.current)
    assert.deepEqual(s,control)
  }
})

test('grass needs daylight in spring or summer and heavy rain sends the cat home',()=>{
  for(const season of [0,1,2,3]) {
    assert.equal(!catRestriction('meadow',{season},dry),season<2)
    assert.ok(catRestriction('meadow',{season,night:true},dry))
  }
  const s=noon(),cat=createCatLife(s,()=>.9)
  cat.invite('pier')
  assert.equal(cat.visit.place,'pier')
  assert.equal(cat.step(null,{...dry,rain:.6}).place,'door')
  assert.equal(cat.step(null,dry).place,'door')
})

function island(w,h,pier=0) {
  const view=viewport(w,h,pier)
  return {...view,roomLayout:roomLayout(view.w,view.h),bedLayout:bedroomLayout(view.w,view.h)}
}

test('a change of destination turns the cat around where she actually is',()=>{
  const world=island(390,758),s=noon(),frame=createSceneFrame()
  for(const ms of [220,820,1700,2900]) {
    const draw=createIslandCat(1)
    const sample=visit=>draw(frame.step(0,world,s),world,{},visit,{})
    const pier={from:'door',place:'pier',since:s.elapsed}
    sample(pier)
    s.elapsed+=ms
    const before=sample(pier)
    const door={from:'pier',place:'door',since:s.elapsed}
    const turn=sample(door)
    assert.deepEqual([turn.x,turn.y],[before.x,before.y])
    s.elapsed+=ms+100
    assert.equal(sample(door).place,'door')
  }
})

test('indoor jumps avoid the reader and pass behind the easel without a detour outdoors',()=>{
  for(const world of [island(320,482),island(844,294),island(1280,748)]) {
    const {chair,scale}=world.bedLayout
    for(const [from,place,room] of [['chair','window','study'],['knee','drapes','bedroom']]) {
      const s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
      const visit={from,place,since:s.elapsed}
      let jumped=false
      for(let ms=0;ms<=6000;ms+=40) {
        s.elapsed=visit.since+ms
        const cat=draw(frame.step(40,world,s),world,{indoor:{room}},visit,{})
        assert.ok(cat.x>0 && cat.x<world.w)
        if(cat.action==='jump') {
          jumped=true
          if(room==='bedroom') assert.ok(cat.x<chair-44*scale)
          else assert.equal(cat.behindDesk,true)
        }
        if(ms===6000) assert.equal(cat.place,place)
      }
      assert.ok(jumped)
    }
  }
})

test('the cat crosses both basket rims in midair and walks on top of the letter',()=>{
  for(const world of [island(320,482),island(1440,900)]) {
    function trip(from,place,duration=6000) {
      const s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
      const visit={from,place,since:s.elapsed},poses=[]
      for(let ms=0;ms<=duration;ms+=40) {
        s.elapsed=visit.since+ms
        poses.push(draw(frame.step(40,world,s),world,{indoor:{action:'write'}},visit,{},true))
      }
      return poses
    }
    for(const entering of [true,false]) {
      const path=entering?trip('runner','basket'):trip('basket','runner')
      const leap=path.filter(cat=>cat.action==='jump')
      assert.ok(leap.length>8)
      for(const cat of leap) assert.equal(!!cat.inBasket,entering?cat.flight>=.5:cat.flight<.5)
      assert.equal(!!path.at(-1).inBasket,entering)
    }
    const wool=trip('knee','yarn',32000)
    const wash=wool.findIndex(c=>c.action==='wash')
    assert.ok(wool[wash].basket)
    for(const entering of [true,false]) {
      const segment=entering?wool.slice(0,wash):wool.slice(wash)
      const leap=segment.filter(c=>c.place==='yarn' && c.action==='jump')
      assert.ok(leap.length>15)
      for(const cat of leap) assert.equal(cat.basket,entering?cat.flight>=.5:cat.flight<=.5)
    }
    for(const [from,place] of [['rug','paper'],['paper','rug'],['window','paper'],['paper','window']]) {
      const steps=trip(from,place).filter(c=>c.action==='walk' && c.y<=world.roomLayout.desk)
      assert.ok(steps.length)
      for(const cat of steps) assert.ok(cat.onPaper && !cat.behindDesk)
    }
  }
})

test('the quilt cat walks aside for a reader and stays clear of the rocker',()=>{
  const world=island(390,758),s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
  const {bed,scale,rockX}=world.bedLayout
  const visit={place:'quilt',since:s.elapsed}
  const sample=indoor=>draw(frame.step(0,world,s),world,{indoor},visit,{})
  const start=sample()
  for(const [key,x] of [['book',72],['lamplight',21]]) {
    const reader={room:'bedroom',bedside:true,key}
    const step=sample(reader)
    if(key==='book') assert.equal(step.x,start.x)
    assert.equal(step.action,'walk')
    s.elapsed+=1000
    const cat=sample(reader)
    assert.ok(cat.onBed && cat.x<rockX-36*scale)
    assert.ok(Math.abs(cat.x-(bed+x*scale))>40*scale)
  }
})

test('the dock has one continuous path on the boards',()=>{
  const world=island(390,758),s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
  const {x,y}=bayLayout(world)
  const visit={from:'door',place:'dock',since:s.elapsed}
  const sample=visit=>draw(frame.step(0,world,s),world,{},visit,{})
  let prior=Infinity
  for(let ms=350;ms<=4000;ms+=50) {
    s.elapsed=visit.since+ms
    const cat=sample(visit)
    assert.equal(cat.room,'bay')
    assert.equal(cat.y,y+2)
    assert.ok(cat.x<=prior && cat.x>=x+33)
    if(ms===350) assert.ok(cat.x>world.w)
    prior=cat.x
  }
  assert.equal(sample(visit).action,'sleep')
})

test('the meadow jump clears the rail, stays in view and leaves the shadow on the ground',()=>{
  for(const world of [island(320,482),island(1280,748)]) {
    const s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
    const visit={place:'meadow',since:s.elapsed}
    for(let ms=0;ms<5000;ms+=40) {
      s.elapsed=visit.since+ms
      const cat=draw(frame.step(40,world,s),world,{},visit,{})
      assert.ok(cat.x>52 && world.layout.centre+cat.x+10<world.w)
      if(cat.action==='jump') assert.ok(cat.y+cat.shadowY>=47)
    }
    s.motion=false
    const still=draw(frame.step(0,world,s),world,{},visit,{})
    assert.equal(still.y,Math.round(64-.17*still.x))
    assert.notEqual(still.action,'jump')
  }
})

test('the bench supports the cat sitting and asleep, alone and beside the keeper',()=>{
  for(const world of [island(320,568),island(1440,900)]) {
    const {layout}=world
    const state=noon(),frame=createSceneFrame(),draw=createIslandCat(1),tracks=createTracks()
    const visit={from:'door',place:'bench',since:state.elapsed}
    const scale=layout.compact?.78:1
    let shifted=false
    for(const ms of [0,600,800,1000,1200,2000,17000,18000]) {
      state.elapsed=visit.since+ms
      if(ms===18000) state.task='fish'
      const keeper=keeperPose(state,layout,0)
      const current=frame.step(0,world,state)
      const cat=draw(current,world,keeper,visit,{})
      accompany(keeper,cat,current)
      if(ms<=2000) {
        const marks=tracks({...current,snowCover:1},layout,keeper,cat)
        assert.ok(!marks.some(mark=>!mark.small),'sliding over should not leave boot prints')
      }
      if(cat.action==='jump' && keeper.x<layout.benchX) shifted=true
      if(ms<2000) continue
      assert.equal(cat.action,ms===2000?'sit':'sleep')
      assert.equal(cat.y,14)
      assert.ok(cat.x-9>=-87*scale && cat.x+9<=-56*scale)
      if(state.task) assert.equal(keeper.x,layout.end+18)
      else assert.ok(keeper.x>=-87*scale && keeper.x<=cat.x-10)
    }
    assert.ok(shifted)
  }
})

test('the cat fits on the folded blanket and keeps her size through both jumps',()=>{
  for(const world of [island(320,568),island(1440,900)]) {
    const {arbor}=world.layout
    const s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
    const visit={from:'door',place:'arbor',since:s.elapsed}
    function at(trip,ms) {
      s.elapsed=trip.since+ms
      return draw(frame.step(0,world,s),world,arbor,trip,{})
    }
    const up=at(visit,1850)
    assert.equal(up.action,'jump')
    const arrival=at(visit,3000)
    assert.equal(arrival.action,'sit')
    assert.equal(up.scale,arrival.scale)
    const nap=at(visit,20000)
    assert.equal(nap.action,'sleep')
    for(const cat of [arrival,nap]) {
      assert.equal(cat.y,arbor.y-9)
      assert.ok(cat.x-8*cat.scale>=arbor.x+5 && cat.x+8*cat.scale<=arbor.x+15)
    }
    const back={from:'arbor',place:'door',since:s.elapsed}
    const leap=at(back,250)
    assert.equal(leap.action,'jump')
    assert.equal(leap.scale,arrival.scale)
    assert.equal(at(back,3000).scale??1,1)
  }
})

test('the keeper and cat pass behind the ropes and in front of gear on short and long piers',()=>{
  for(const [w,h] of [[320,568],[1440,900]]) for(const pier of [0,1]) {
    const world=island(w,h,pier),{layout}=world
    const state=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
    assert.ok(layout.lampPost-layout.pierCatX>=6)
    assert.ok(layout.pierCatX>=layout.end+33)
    assert.ok(pierWalkY>84 && pierWalkY<87)
    for(const [from,place] of [['door','pier'],['pier','door']]) {
      const visit={from,place,since:state.elapsed}
      const retreat={action:'sit',place:'steg',since:state.elapsed,badWeather:state.elapsed-12000}
      let passedLamp=false
      for(let ms=0;ms<6000;ms+=50) {
        state.elapsed=visit.since+ms
        const keeper=keeperPose(state,layout,0,null,false,retreat)
        const cat=draw(frame.step(0,world,state),world,keeper,visit,{})
        for(const actor of [keeper,cat]) {
          if(actor.place!=='door' && actor.x<pierLamp[0]) {
            assert.equal(actor.y,pierWalkY)
            assert.ok(actor.onPier)
          }
          if(actor.stairs || actor.upperSteps || actor.place==='door') assert.ok(!actor.onPier)
        }
        if(Math.abs(cat.x-layout.lampPost)<=2) passedLamp=true
      }
      assert.ok(passedLamp)
    }
  }
})

test('the cat passes behind the stair rail in both directions, but not on the pier or meadow path',()=>{
  for(const world of [island(320,568),island(1440,900)]) {
    const state=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
    for(const [from,place,dir] of [['door','pier',-1],['pier','door',1],['door','meadow',1]]) {
      const visit={from,place,since:state.elapsed}
      let crossed=false
      for(let ms=0;ms<=7000;ms+=100) {
        state.elapsed=visit.since+ms
        const cat=draw(frame.step(0,world,state),world,{},visit,{})
        if(place==='meadow' || cat.x < -19 || cat.y<36) assert.ok(!cat.stairs)
        else if(cat.y>52 && cat.y<80) {
          assert.ok(cat.stairs)
          assert.equal(cat.dir,dir)
          crossed=true
        }
      }
      assert.equal(crossed,place!=='meadow')
    }
  }
})

test('both directions take the cat behind the landing lamp and in front of the pier lamp',()=>{
  const world=island(1440,900),state=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
  for(const [from,place] of [['door','pier'],['pier','door']]) {
    const visit={from,place,since:state.elapsed}
    let upper=false,lower=false
    for(let ms=0;ms<=6000;ms+=50) {
      state.elapsed=visit.since+ms
      const cat=draw(frame.step(0,world,state),world,{},visit,{})
      if(Math.abs(cat.x-stairLamp[0])<=3) {
        assert.equal(!!cat.upperSteps,cat.y<stairLamp[1])
        if(cat.y<stairLamp[1]) upper=true
      }
      if(Math.abs(cat.x-pierLamp[0])<=3) {
        assert.ok(cat.y>pierLamp[1] && !cat.upperSteps)
        lower=true
      }
    }
    assert.ok(upper && lower)
  }
})

test('a visit to the fire ends at the porch in rain and never spends firewood',()=>{
  const s=noon(),cat=createCatLife(s,()=>.8)
  const world=island(1440,845),frame=createSceneFrame(),draw=createIslandCat(1)
  const sample=weather=>draw(frame.step(0,world,s),world,{},cat.step(null,weather),{})
  sample(dry)
  s.campfire=60000
  const before=structuredClone(s)
  sample(dry)
  s.elapsed+=15000
  assert.equal(sample(dry).place,'camp')
  assert.equal(sample(dry).action,'sleep')
  const wet={...dry,rain:1}
  assert.equal(sample(wet).action,'walk')
  s.elapsed+=5000
  assert.equal(sample(wet).place,'door')
  assert.deepEqual(s,{...before,elapsed:before.elapsed+20000})
})

test('a nap never displaces a reader and an occupied window can still carry the clue',()=>{
  const s=noon(),cat=createCatLife(s,()=>.8)
  const read={room:'bedroom',place:'sessel',action:'read',bedside:false}
  s.elapsed=1345000
  assert.equal(cat.step(read).place,'quilt')
  assert.ok(!cat.chairTaken)
  cat.invite('yarn',read)
  s.journal={map:1,three:2,tide:150000,glass:155000,shore:160000}
  const world=island(320,480),frame=createSceneFrame(),draw=createIslandCat(1)
  const pose=draw(frame.step(0,world,s),world,{indoor:read},cat.step(read),s.journal)
  const {pane}=world.roomLayout
  assert.equal(pose.room,'study')
  assert.equal(pose.x,pane.x+Math.round(.72*pane.width))
  assert.equal(pose.y,pane.bottom)
  assert.equal(pose.dir,1)
})

test('winter footsteps replace the autumn leaf on the doorstep',()=>{
  const s=noon(),world=island(1440,845),frame=createSceneFrame(),draw=createIslandCat(1)
  const visit={place:'door',since:s.elapsed-3200}
  const pose=(season,snowCover=0)=>draw({...frame.step(0,world,s),date:{season},snowCover},world,{task:'fish'},visit,{})
  assert.ok(pose(2).leaf)
  assert.ok(pose(3,1).track)
  assert.equal(pose(3).track,false)
  assert.equal(pose(3).snow,false)
  assert.equal(pose(3).shake,0)
  assert.equal(pose(3).leaf,false)
  s.elapsed+=12000
  assert.equal(pose(3,1).track,false)
})

test('the cat watches only visible visitors, even when the invitation is still allowed',()=>{
  const world=island(1440,845),s=noon(),frame=createSceneFrame(5)
  s.built.hive=0
  s.workshop={pieces:{feeder:{shown:true}}}
  function visit(place,elapsed) {
    s.elapsed=elapsed
    const f=frame.step(0,world,s)
    assert.equal(catRestriction(place,f.date,f,s),'')
    return createIslandCat(1)(f,world,{},{place,since:elapsed-6000},{})
  }
  assert.ok(visit('pier',990000).gull)
  assert.ok(visit('meadow',990000).butterfly)
  assert.equal(visit('pier',6000).gull,undefined)
  assert.equal(visit('meadow',6000).action,'sleep')
  assert.equal(visit('bees',7956000).action,'sit')
  assert.equal(visit('feeder',23203000).action,'sleep')
  assert.equal(visit('camp',23203000).tucked,true)
})

test('one paw print in new snow, then back to the bench without interrupting duties',()=>{
  const state={...noon(),elapsed:20980000}
  const world=island(320,568),frame=createSceneFrame(),draw=createIslandCat(16),tracks=createTracks()
  const visit={place:'door',since:state.elapsed}
  function sample(ms,scene) {
    state.elapsed=visit.since+ms
    const f=frame.step(0,world,state)
    const keeper=keeperPose(state,world.layout,0,null,false,scene)
    const cat=draw(f,world,keeper,visit,{})
    accompany(keeper,cat,f)
    const prints=tracks(f,world.layout,keeper,cat).filter(mark=>mark.small)
    return {keeper,cat,prints}
  }
  assert.equal(sample(0).keeper.x,world.layout.benchX)
  const hand=sample(5000)
  assert.ok(hand.keeper.right && hand.keeper.handX<-15 && !hand.cat.paw)
  const touch=sample(6100)
  assert.equal(touch.cat.press,1)
  assert.equal(touch.prints[0].x,touch.cat.x+8)
  const snow=sample(7200)
  assert.ok(snow.cat.snow && snow.cat.paw && snow.cat.shake)
  assert.equal(snow.prints.length,1)
  assert.equal(sample(9000).cat.dir,-1)
  sample(12000)
  const rest=sample(17000)
  assert.equal(rest.keeper.x,world.layout.benchX)
  assert.equal(rest.prints.length,1)
  for(const task of ['wood','light','fish']) {
    state.task=task
    const {cat,keeper}=sample(6000)
    assert.equal(cat.firstSnow,undefined)
    assert.equal(keeper.task,task)
  }
  state.task=null
  const read=sample(6000,{place:'bank',action:'read',since:visit.since})
  assert.equal(read.cat.firstSnow,undefined)
  assert.equal(read.keeper.action,'read')
})

test('the first drops send the cat ahead, but she waits for the keeper and yields to a clue',()=>{
  for(const [key,place] of [['jetty','pier'],['bench','bench']]) {
    const state={...noon(),elapsed:40000},leisure=createLeisure(state)
    leisure.start(key)
    leisure.cat.restore({visit:{place,since:20000,until:220000}})
    const visit=t=>{
      state.elapsed=t
      leisure.step(true)
      return leisure.cat.step(leisure.scene)
    }
    assert.equal(visit(62000).place,'door')
    assert.equal(visit(65000).from,place)
    assert.equal(visit(83500).place,'door')
    assert.equal(leisure.current.key,key)
    assert.equal(visit(85000).place,'door')
    assert.equal(leisure.scene.key,'shelter')
    assert.equal(visit(87000).place,'window')
    state.journal={map:1,three:2,tide:150000}
    state.elapsed=990000
    assert.equal(leisure.cat.step(leisure.scene).place,'clue')
  }
})

test('a gust reaches the ears, gaze, hand and reflected light in that order',()=>{
  const state=noon(),world=island(1440,900),frame=createSceneFrame(),draw=createIslandCat(1)
  const visit={place:'window',since:40000}
  const keeper={indoor:{action:'watch'}}
  function sample(t) {
    state.elapsed=t
    return draw(frame.step(0,world,state),world,keeper,visit,{})
  }
  const first=sample(50500)
  assert.ok(first.ears>first.window.gaze && first.window.gaze>first.window.hand)
  assert.ok(sample(51850).window.hand>.95)
  const last=sample(52700)
  assert.ok(last.window.light>.95 && last.ears<.3)
  state.motion=false
  assert.deepEqual(sample(50500),sample(52700))
})

test('the boot pauses above the sleeping cat and a summer moth settles for a few seconds',()=>{
  const frame={motion:true}
  const sample=(rest,atFire=true)=>{
    const pose={atFire}
    accompany(pose,{place:'camp',rest},frame)
    return pose
  }
  assert.ok(sample(3).stretch<1)
  assert.equal(sample(4).stretch,1)
  assert.deepEqual(sample(4),sample(5))
  assert.equal(sample(8).stretch,undefined)
  assert.equal(sample(4,false).stretch,undefined)
  const state=noon(),world=island(390,844),sky=createSceneFrame()
  const moth=elapsed=>mothAt(sky.step(0,world,{...state,elapsed}))
  assert.equal(moth(7184000).flight,0)
  assert.equal(moth(7196000),undefined)
  assert.equal(moth(990000),undefined)
})

test('one continuous route per invitation at both scales, no trip on changing views',()=>{
  for(const world of [island(320,480),island(1440,845)]) {
    for(const place of Object.keys(invitations)) {
      const s=noon()
      if(place==='tower') s.journal={light:0}
      if(place==='feeder') s.elapsed=22590000
      if(invitations[place].piece) s.workshop={pieces:{[place]:{shown:true}}}
      const cat=createCatLife(s,()=>.8)
      const frame=createSceneFrame(),draw=createIslandCat(1)
      const keeper={task:'fish',reel:0}
      const sample=()=>draw(frame.step(0,world,s),world,keeper,cat.visit,{})
      let prior=sample()
      cat.invite(place)
      for(let ms=0;ms<16000;ms+=100) {
        s.elapsed+=100
        const pose=sample()
        assert.deepEqual(sample(),pose)
        assert.ok(Number.isFinite(pose.x+pose.y))
        if(pose.room===prior.room) assert.ok(Math.hypot(pose.x-prior.x,pose.y-prior.y)<24,place+' at '+ms)
        prior=pose
      }
      assert.equal(prior.place,place)
      assert.equal(prior.room,catRoom(place))
    }
  }
})

test('reading, fishing, writing and watching have matching cat gestures',()=>{
  const world=island(1440,845),s=noon(),frame=createSceneFrame(),draw=createIslandCat(1)
  function pose(place,keeper,t) {
    return draw(frame.step(0,world,s),world,keeper,{place,since:s.elapsed-t*1000},{})
  }
  const read={indoor:{action:'read'}}
  assert.ok(pose('yarn',read,4.1).travel>0)
  assert.equal(pose('yarn',read,4.1).kick,1)
  assert.equal(pose('yarn',read,7).travel,0)
  assert.equal(pose('yarn',{},4.1).kick,0)
  assert.ok(pose('pier',{task:'fish',reel:.3},1).paw)
  assert.equal(pose('paper',{indoor:{action:'write'}},3).letter,3)
  assert.ok(pose('meadow',{},2).butterfly)
  assert.equal(pose('window',{},1).action,'gaze')
  s.motion=false
  for(const place of [...Object.keys(invitations),'quilt','paper','nap']) {
    assert.deepEqual(pose(place,read,1),pose(place,read,8))
  }
})
