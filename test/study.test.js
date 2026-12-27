import { test } from 'node:test'
import assert from 'node:assert/strict'
import { roomLayout } from '../src/art/study.js'
import { createCat } from '../src/art/cat.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { roomLight } from '../src/art/studyLight.js'
import { roomSounds } from '../src/audio.js'

const desktop=roomLayout(484,284)
const phone=roomLayout(276,529)
const evening=time=>({time,rain:1,sky:{daylight:0}})

function weather(elapsed,motion=true,lightning=true) {
  return createSceneFrame().step(0,viewport(1440,900),{elapsed,motion,lightning,light:90,levels:{lens:2}})
}

test('lamplight stands out in rough weather and sunlight returns across the desk',()=>{
  const clear=roomLight(weather(990000))
  const dark=roomLight(weather(3746840))
  const clearing=roomLight(weather(3845000))
  const snow=roomLight(weather(26550000))
  assert.ok(dark.shade>clear.shade && dark.warmth>clear.warmth)
  assert.ok(snow.warmth>clear.warmth && snow.silver>clear.silver)
  assert.equal(dark.glint,0)
  assert.ok(clearing.glint>0 && clear.sun>clearing.sun)
  assert.deepEqual(roomLight(weather(3845000,false)),clearing)
})

test('a windward pane, steady roof rain and dripping eaves have different mixes',()=>{
  const soft=roomSounds({wind:0.1,rain:0.36})
  const rain=roomSounds({wind:0.1,rain:1})
  const gale=roomSounds({wind:0.95,rain:1,storm:1,drips:1})
  const after=roomSounds(weather(220000))
  assert.ok(soft.glass>0 && soft.spatter<rain.spatter && soft.roof<rain.roof)
  assert.ok(gale.glass>rain.glass && gale.spatter>rain.spatter && gale.roof>rain.roof)
  assert.equal(gale.lull,0)
  assert.ok(after.lull>0 && after.glass+after.roof+after.spatter===0)
  assert.equal(roomSounds(weather(26550000)).glass,0)
})

test('the cat reacts once to arriving thunder, not to the flash, then curls up on the same spot',()=>{
  for(const lightning of [true,false]) {
    const cat=createCat()
    const step=(at,time,layout=desktop)=>cat({...weather(at,true,lightning),time},layout)
    const waiting=step(3746840,1)
    assert.equal(waiting.action,'watch')
    const first=step(3749800,4)
    assert.equal(first.action,'startle')
    assert.equal(first.focus,0)
    const alert=step(3750000,4.2)
    assert.ok(alert.focus>0)
    assert.equal(step(3750000,4.2,phone).focus,alert.focus)
    assert.deepEqual(step(3750000,4.2),alert)
    const curled=step(3752300,6.5)
    assert.equal(curled.action,'sleep')
    for(const key of ['place','x','y']) assert.equal(curled[key],waiting[key])
  }
})

test('thunder leaves a frozen pose alone and does not interrupt a jump',()=>{
  const still=createCat()
  const pose=still(weather(3746840,false),desktop)
  assert.deepEqual(still(weather(3750000,false),desktop),pose)
  assert.deepEqual(still(weather(3750000,true),desktop),pose)
  const cat=createCat()
  const airborne=cat({...evening(10.3),thunder:42},desktop)
  assert.equal(airborne.action,'jump')
  const landed=cat(evening(10.8),desktop)
  assert.equal(landed.action,'startle')
  assert.equal(landed.place,'desk')
  const nap=cat(evening(14),desktop)
  assert.equal(nap.action,'sleep')
  assert.equal(nap.place,landed.place)
})

test('the sill, tea, book, lantern and hearth fit tall and wide rooms',()=>{
  for(const [width,height] of [[320,472],[390,748],[844,342],[900,672],[1440,846],[3440,1350]]) {
    const {w,h}=viewport(width,height)
    const {pane,book,desk,tea,lamp,stove,scope,right}=roomLayout(w,h)
    assert.ok(pane.width>150 && pane.height>=120)
    assert.ok(pane.bottom<desk && pane.x+pane.width<w)
    assert.ok(scope-20>pane.x && scope+22<pane.x+pane.width)
    assert.ok(stove>30 && stove+34<tea && tea<book-26 && book+27<lamp && lamp<right)
  }
})

test('the easel stays off the stairs and the desk has room for both keepsakes and tea',()=>{
  for(const w of [276,320,409,410,484,900]) for(const h of [284,349,350,369,370,529]) {
    const {narrow,easelX,easelY,station,playerY,book,lamp,second,right,floor}=roomLayout(w,h)
    if(narrow) {
      assert.ok(easelY>=34 && easelY<=playerY-36)
      assert.ok(easelX+15<=44)
    } else {
      assert.equal(easelY,floor)
      assert.ok(easelX+20<station.x-31)
    }
    assert.ok(book+51<=lamp)
    assert.ok(lamp+(narrow?15:41)<right-28)
    assert.ok(right-18<second-7)
  }
})

test('the cat traverses the sill, chair and rug before sleeping by the fire',()=>{
  const step=createCat()
  const actions=new Set()
  const beds=new Set()
  let previous
  for(let i=0;i<24*95;i++) {
    const pose=step(evening(i/24),desktop)
    actions.add(pose.action)
    if(pose.action==='sleep') beds.add(pose.y)
    if(previous) assert.ok(Math.hypot(previous.x-pose.x,previous.y-pose.y)<10)
    previous=pose
  }
  for(const action of ['walk','jump','watch','stretch','wash','sit','sleep']) assert.ok(actions.has(action))
  assert.deepEqual(beds,new Set([desktop.desk+43,desktop.floor+11]))
})

test('the sill cat makes room gradually and never freezes mid-leap with motion disabled',()=>{
  const step=createCat()
  const sample=(time,occupied,motion=true)=>step({...evening(time),motion},desktop,false,{occupied})
  const start=sample(1,false)
  assert.equal(sample(2,true).x,start.x)
  const middle=sample(2.4,true)
  assert.equal(middle.action,'walk')
  assert.ok(start.x<middle.x && middle.x<sample(3,true).x)
  assert.equal(sample(10.3,true).action,'jump')
  assert.notEqual(sample(10.3,true,false).action,'jump')
})

test('resize and a frozen animation clock preserve the current route',()=>{
  const step=createCat()
  for(const time of [0,10.3,17,25,46,99]) {
    const pose=step(evening(time),desktop)
    assert.equal(step(evening(time),phone).action,pose.action)
    assert.deepEqual(step(evening(time),desktop),pose)
  }
})

test('weather, daylight, winter and the woven rug influence the choice of bed',()=>{
  function naps({rain=0,daylight=1,season=1,woven=false}={}) {
    const step=createCat()
    const beds={hearth:0,rug:0,sill:0,chair:0}
    let last
    for(let time=0;time<3600;time+=0.5) {
      const {place,action}=step({time,rain,sky:{daylight},date:{season}},desktop,woven)
      if(action==='sleep' && last!==action) beds[place]++
      last=action
    }
    return beds
  }
  const sunny=naps()
  for(const n of Object.values(sunny)) assert.ok(n>0)
  for(const weather of [{rain:1},{daylight:0},{season:3}]) {
    assert.ok(naps(weather).hearth>sunny.hearth)
  }
  assert.equal(naps({rain:1}).sill,0)
  assert.ok(naps({woven:true}).rug>sunny.rug)
})

test('the occasional gaze follows a point without moving the paws or depending on frame rate',()=>{
  const fine=createCat(), coarse=createCat()
  const focus=new Set()
  let last
  for(let i=0;i<240*24;i++) {
    const frame=evening(i/24)
    const pose=fine(frame,desktop)
    if(i%24===0) assert.deepEqual(coarse(frame,desktop),pose)
    if(pose.action==='gaze') {
      focus.add(pose.focus)
      if(last.action==='gaze') {
        assert.deepEqual([pose.x,pose.y],[last.x,last.y])
        assert.ok(pose.focus>last.focus)
      }
    }
    last=pose
  }
  assert.ok(focus.size>24 && focus.size<24*30)
})
