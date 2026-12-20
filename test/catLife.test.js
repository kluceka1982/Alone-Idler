import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { advance, selectTask } from '../src/game/rules.js'
import { createLeisure } from '../src/game/leisure.js'
import { createCatLife, catRestriction, catRoom, invitations } from '../src/game/catLife.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'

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

function island(w,h) {
  const view=viewport(w,h)
  return {...view,roomLayout:roomLayout(view.w,view.h),bedLayout:bedroomLayout(view.w,view.h)}
}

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
  const pose=season=>draw({...frame.step(0,world,s),date:{season}},world,{},visit,{})
  assert.ok(pose(2).leaf)
  assert.ok(pose(3).track)
  assert.equal(pose(3).leaf,false)
  s.elapsed+=12000
  assert.equal(pose(3).track,false)
})

test('one continuous route per invitation at both scales, no trip on changing views',()=>{
  for(const world of [island(320,480),island(1440,845)]) {
    for(const place of Object.keys(invitations)) {
      const s=noon()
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
