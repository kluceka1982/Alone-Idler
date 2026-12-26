import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { breaks, createLeisure, retreatDelay } from '../src/game/leisure.js'
import { createCatLife } from '../src/game/catLife.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { leisurePose } from '../src/art/leisure.js'
import { drawOuting } from '../src/art/outings.js'
import { shelterPose } from '../src/art/keeper.js'
import { boatTrip, oarPose } from '../src/art/bay.js'
import { wildlifeAt } from '../src/art/wildlife.js'
import { lanternCamera } from '../src/art/lanternCamera.js'
import { towerFigures } from '../src/art/lanternKeeper.js'
import { gullFlight } from '../src/art/panorama.js'
import { drawSight } from '../src/art/horizon.js'

const world=viewport(1440,900,0)
const pose=(key,ms,motion=true)=>leisurePose({elapsed:5000+ms,motion},world.layout,
  {...breaks[key],since:0,badWeather:5000},0)

test('the last gesture winds down once and stays down until shelter',()=>{
  for(const [key,field] of [['harmonica','play'],['binoculars','glass'],['stars','tilt'],['blossoms','reach'],['shower','reach']]) {
    assert.ok(pose(key,0)[field]>pose(key,800)[field])
    assert.equal(pose(key,18000)[field],0)
    assert.equal(pose(key,0,false)[field],0)
  }
  assert.equal(pose('binoculars',18000).passage,undefined)
  assert.equal(pose('read',2000).close,1)
  assert.equal(pose('read',4100).action,'sit')
  assert.equal(pose('hammock',2000).sitUp,1)
  assert.equal(pose('hammock',4000).rise,1)
  assert.equal(pose('hammock',0,false).rise,1)
})

test('the return stroke fits inside the original twenty seconds and leaves fishing alone',()=>{
  const s={...newGame(0),autoSleep:false,autoLeisure:false,elapsed:430000}
  s.built.rowboat=0
  s.built.landing=0
  const leisure=createLeisure(s,()=>.9)
  assert.ok(leisure.start('drift'))
  const at=452800
  const step=ms=>{
    s.elapsed=at+ms
    leisure.step(false)
    return boatTrip(s,leisure.scene,true)
  }
  assert.equal(step(-100).returning,false)
  assert.equal(step(0).distance,1)
  assert.equal(leisure.current.badWeather,at)
  assert.equal(step(9000).distance,.5)
  assert.equal(oarPose(1,true,true).dx+oarPose(1,true).dx,32)
  assert.equal(boatTrip(s,leisure.scene,false).distance,0)
  assert.equal(boatTrip({...s,boatFishing:true},null,true).distance,1)
  assert.equal(step(19999).distance,0)
  assert.equal(leisure.current.key,'drift')
  assert.equal(retreatDelay,20000)
  step(20000)
  assert.equal(leisure.scene.key,'shelter')
})

test('the keeper examines the seasonal flower in the garden',()=>{
  for(const [season,colour] of ['#ffdc62','#ff8790','#bb9cf5','#f1f8ff'].entries()) {
    const petals=[]
    drawOuting({line(){},oval:c=>petals.push(c)},pose('blossoms',0),{date:{season},wind:0})
    assert.ok(petals.filter(c=>c===colour).length>=5)
  }
})

test('snow and squalls quiet the wildlife and the keeper protects his cap with a free hand',()=>{
  const life=(weather,season=1,daylight=1)=>wildlifeAt({season,hours:11},{daylight},
    {rain:0,snow:0,storm:0,thunderstorm:0,meanWind:.2,fog:0,...weather},5,true)
  assert.equal(life({},3).feeder,5)
  assert.equal(life({},3,0).feeder,null)
  assert.ok(life({}).bees)
  assert.equal(life({thunderstorm:.1}).bees,false)
  assert.equal(life({fog:.85}).pierGull,false)
  assert.ok(life({fog:.85}).fireflies<.05)
  for(const weather of [{snow:1},{storm:1},{thunderstorm:1}]) {
    const wildlife=life(weather,3)
    assert.equal(wildlife.feeder,null)
    assert.equal(wildlife.gulls,0)
    assert.equal(life(weather).fireflies,0)
    const frame={wildlife,motion:false}
    const seat={action:'sit',breath:0,swing:2,jetty:true}
    const braced=shelterPose(seat,frame)
    assert.equal(braced.swing,0)
    assert.ok(braced.handY<-16 && braced.look<0)
    const angler={task:'fish'}
    assert.equal(shelterPose(angler,frame),angler)
  }
})

test('a passing flock cannot hide the first chase or change its journal time',()=>{
  const s={...newGame(0),elapsed:809000,light:80,motion:true,journal:{light:0}}
  const life=createCatLife(s,()=>.9),frame=createSceneFrame(5)
  const room={...world},view=lanternCamera(room)
  life.invite('tower')
  for(const age of [0,14000,27999,28000]) {
    s.elapsed=809000+age
    const f=frame.step(age===14000?14000:0,world,s)
    const cat=life.step(null,f)
    assert.ok(gullFlight(s.elapsed) && f.wildlife.gulls)
    assert.equal(s.journal.chaseSpark,age<28000?undefined:837000)
    towerFigures({ctx:{}},room,f,s,null,cat,view,()=>{},null,true)
    assert.equal(room.towerCat.x,f.light.dx*.38)
  }
})

test('the southern gulls circle while geese keep their formation',()=>{
  function positions(key,t) {
    const x=[]
    const noop=()=>{}
    drawSight({save:noop,restore:noop,translate:noop,scale:noop,beginPath:noop,
      moveTo:a=>x.push(a),lineTo:noop,stroke:noop},key,0,0,1,t)
    return x
  }
  assert.notDeepEqual(positions('circlingGulls',0),positions('circlingGulls',2))
  assert.deepEqual(positions('wildGeese',0),positions('wildGeese',2))
})
