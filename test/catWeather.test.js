import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { createIslandCat } from '../src/art/catPaths.js'
import { drawCoastCat } from '../src/art/cat.js'
import { roomLayout } from '../src/art/study.js'
import { bedroomLayout } from '../src/art/bedroom.js'
import { lanternCamera } from '../src/art/lanternCamera.js'
import { towerFigures } from '../src/art/lanternKeeper.js'
import { beePosition } from '../src/art/terrace.js'
import { newGame } from '../src/game/state.js'
import { createCatLife } from '../src/game/catLife.js'

const view=viewport(390,844,1)
const world={...view,roomLayout:roomLayout(view.w,view.h),bedLayout:bedroomLayout(view.w,view.h)}
const frame=elapsed=>createSceneFrame(4.3).step(0,world,{motion:true,elapsed,light:90,levels:{lens:3}})
const dry=frame(990000)
const pose=(place,age,f=dry)=>createIslandCat(2)(f,world,{},{place,since:f.elapsed-age*1000},{})

test('a shadow crosses the meadow during a roll without removing the stone under the cat',()=>{
  const draw=createIslandCat(2),visit={place:'meadow',since:1326000}
  const at=t=>draw(frame(t),world,{},visit,{})
  const sun=at(1347000),shade=at(1348000)
  assert.equal(sun.roll,1)
  assert.equal(shade.roll,1)
  assert.deepEqual(sun.stone,shade.stone)
  assert.equal(sun.x,shade.x)
  assert.equal(at(1360000).action,'walk')
  assert.ok(at(1362000).x<shade.x)
})

test('snow, a wet threshold and high surf change the resting pose on the same supports',()=>{
  const warm=pose('bench',25),cold=pose('bench',25,frame(23284000))
  assert.ok(!warm.tucked && cold.tucked && cold.y===warm.y)
  const open=pose('dock',25),shelter=pose('dock',25,frame(20106000))
  assert.ok(shelter.tucked && shelter.x<open.x && shelter.y===open.y)
  assert.equal(shelter.action,'sit')
  const high=frame(49146000)
  const spray=pose('pier',30,high)
  const low=pose('pier',30,{...high,date:{...high.date,hours:10}})
  assert.ok(spray.x>low.x && spray.x<world.layout.lampPost && spray.tucked)
  assert.ok(pose('pier',3,{...high,wind:0,surf:0}).gaze>0)
})

test('the same dry leaf follows the wind, wet paws shake only in the shelter',()=>{
  const leaf=(crosswind,wet=0)=>pose('door',2,{...dry,crosswind,wind:.5,wet})
  assert.ok(leaf(-1).leafDrift<0 && leaf(1).leafDrift>0)
  assert.ok(leaf(1).paw && !leaf(1,1).paw)
  assert.ok(!pose('door',2,frame(3374000)).leaf)
  assert.ok(!pose('arbor',1.6).paw)
  assert.ok(pose('arbor',1.6,{...dry,rain:.45}).paw)
})

test('the eyes follow the bee on its way from the hive to the herbs',()=>{
  const f=frame(6450000),s={plot:2,built:{herbs:0},jobs:{}}
  for(const time of [0,2,4.9]) {
    const current={...f,time}
    const bee=beePosition(s,world.layout,current)
    const cat=createIslandCat(6)(current,world,{},{place:'bees',since:f.elapsed-5000},{},false,false,s)
    assert.equal(cat.dir,Math.sign(bee.x-cat.x))
    assert.ok(Number.isFinite(cat.gaze))
  }
})

test('weather detours keep the visit, outstanding call, fuel and discoveries intact',()=>{
  for(const [place,t] of [['bees',7973000],['camp',23224000]]) {
    const s={...newGame(0),motion:true,elapsed:t,built:{hive:0},campfire:place==='camp'?60000:0}
    const life=createCatLife(s,()=>.9)
    life.restore({visit:{place,since:t-23000,until:t+90000},nextCall:t+60000})
    const visit=life.step(null,frame(t))
    assert.equal(visit.place,place)
    const before=structuredClone([s,life.snapshot()])
    const draw=createIslandCat(7)
    const at=(age,weather)=>draw({...weather,elapsed:t+age},world,{},visit,{},false,false,s)
    assert.equal(at(0,dry).place,place)
    const front=frame(t)
    at(100,front)
    assert.equal(at(600,front).action,'walk')
    assert.equal(at(7000,front).place,'door')
    at(7100,dry)
    assert.equal(at(14000,dry).place,place)
    assert.deepEqual([s,life.snapshot()],before)
  }
})

test('one delayed thunderclap reaches invited cats across rooms without replaying on redraw',()=>{
  const f=frame(3750000)
  assert.ok(f.thunder!=null)
  for(const place of ['window','chair','nap','door','tower']) {
    const visit={place,since:f.elapsed-40000},draw=createIslandCat(4)
    const at=(dt,thunder,motion=true)=>draw({...f,elapsed:f.elapsed+dt,thunder,motion},world,{},visit,{})
    assert.notEqual(at(-3000,null).action,'startle')
    assert.equal(at(0,f.thunder).action,'startle')
    assert.equal(at(300,f.thunder).focus,.125)
    assert.notEqual(at(2500,null).action,'startle')
    assert.notEqual(at(3000,f.thunder+20,false).action,'startle')
  }
})

test('the tower reports the painted action for purring, including the first chase',()=>{
  const s={...newGame(0),journal:{light:0},elapsed:990000}
  const camera=lanternCamera(world)
  const action=(power,birds,cat={place:'tower',action:'curl'})=>towerFigures({ctx:{}},{...world},
    {...dry,light:{...dry.light,power}},s,null,cat,camera,()=>{},null,birds)
  assert.equal(action(0,false),'sleep')
  assert.equal(action(1,false),'walk')
  assert.equal(action(0,true),'gaze')
  assert.equal(action(0,false,{place:'tower',action:'startle'}),'startle')
})

test('coat and whiskers respond to ambient light and fog on both pixel grids',()=>{
  for(const fine of [false,true]) {
    function colours(daylight,moonlight,fog) {
      const cat=pose('bench',25,{...dry,sky:{daylight,moonlight,direct:1},fog})
      const marks=[],mark=(c,...points)=>{assert.ok(points.every(Number.isFinite));marks.push(c)}
      const p={ctx:{save(){},restore(){},translate(){},scale(){}},rect:mark,poly:mark,line:mark,oval:mark}
      if(fine) p.fine=p
      drawCoastCat(p,{x:0,y:0},cat,4)
      return marks
    }
    const night=colours(0,0,0)
    assert.notDeepEqual(night,colours(1,0,0))
    assert.notDeepEqual(night,colours(0,1,0))
    assert.notDeepEqual(night,colours(0,0,1))
  }
})
