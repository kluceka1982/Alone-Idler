import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { breaks, createLeisure, retreatDelay } from '../src/game/leisure.js'
import { createCatLife } from '../src/game/catLife.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { leisurePose } from '../src/art/leisure.js'
import { cliffMeadow } from '../src/art/anchors.js'
import { drawOuting } from '../src/art/outings.js'
import { keeperPose, shelterPose } from '../src/art/keeper.js'
import { createTracks, winterCoat } from '../src/art/snowfall.js'
import { boatTrip, oarPose } from '../src/art/bay.js'
import { wildlifeAt } from '../src/art/wildlife.js'
import { lanternCamera } from '../src/art/lanternCamera.js'
import { towerFigures } from '../src/art/lanternKeeper.js'
import { gullFlight } from '../src/art/panorama.js'
import { drawSight } from '../src/art/horizon.js'

const world=viewport(1440,900,0)
const pose=(key,ms,motion=true)=>leisurePose({elapsed:5000+ms,motion},world.layout,
  {...breaks[key],since:0,badWeather:5000},0)

function outdoorWatch(elapsed) {
  const state={...newGame(0),elapsed,motion:true,autoSleep:false,autoLeisure:false}
  const leisure=createLeisure(state,()=>.9)
  const sample=at=>{
    state.elapsed=at
    leisure.step(false)
    return keeperPose(state,world.layout,0,null,false,leisure.scene)
  }
  return {state,leisure,sample}
}

test('a short winter squall turns the keeper round on the stairs, leaving only walked prints',()=>{
  const {state,leisure,sample}=outdoorWatch(52230000)
  assert.ok(leisure.start('jetty'))
  const tracks=createTracks()
  let last,turn
  for(let at=52260000;at<=52300000;at+=100) {
    const p=sample(at)
    const marks=tracks({elapsed:at,snowCover:1,snow:.6,wind:.6},world.layout,p,{})
    if(last) assert.ok(Math.hypot(p.x-last.x,p.y-last.y)<6)
    if(at===52276000) {
      assert.ok(marks.length>1)
      assert.ok(marks.every(m=>m.x<=p.x))
    }
    if(at===52280000) turn=p.x
    if(at===52285000) {
      assert.ok(p.x<turn && p.striding && !p.homeward)
      const saved=structuredClone({...state,paused:true,frozenScene:leisure.snapshot()})
      const restored=createLeisure(saved)
      restored.restore({})
      assert.deepEqual(keeperPose(saved,world.layout,0,null,false,restored.scene),p)
    }
    last=p
  }
  assert.ok(last.jetty)
  assert.equal(state.manualLeisure,'jetty')
  assert.equal(leisure.scene.since,52230000)
  assert.equal(leisure.scene.badWeather,undefined)
})

test('a walk turns home in the first rain and ends on the original deadline',()=>{
  const {leisure,sample}=outdoorWatch(59000)
  assert.ok(leisure.start('walk'))
  const start=sample(65000)
  const halfway=sample(75000)
  const end=sample(84999)
  assert.ok(!halfway.right && start.x>halfway.x && halfway.x>end.x)
  assert.equal(sample(85000).indoor.status,'Schutz am Fenster')
  for(const key of ['hammock','blossoms','carve','lookout','harmonica','stars']) {
    assert.ok(pose(key,19000).striding,key)
    assert.ok(!pose(key,19000,false).striding,key)
  }
})

test('the hammock follows the cliff trail through unlock, reload and the walk home',()=>{
  const {state,leisure,sample}=outdoorWatch(1330000)
  state.workshop={pieces:{hammock:{shown:true,at:0}}}
  assert.ok(leisure.start('hammock'))
  assert.equal(sample(state.elapsed).action,'hammock')
  state.store=5
  assert.equal(sample(state.elapsed).indoor.room,'cliffs')
  const resumed=createLeisure(state)
  resumed.restore({})
  assert.equal(resumed.scene.room,'cliffs')
  assert.equal(resumed.scene.action,'hammock')
  const {hammock}=cliffMeadow(world)
  const layout={hammock,hammockExit:[[hammock.x-30,hammock.y+18]]}
  state.elapsed=1350000
  resumed.step(false)
  state.elapsed+=15000
  resumed.step(false)
  const pose=leisurePose(state,layout,resumed.scene,0)
  assert.equal(pose.action,'walk')
  assert.ok(pose.x<hammock.x && pose.y>hammock.y)
  state.elapsed+=5000
  resumed.step(false)
  assert.equal(resumed.scene.status,'Am Fenster')
})

test('a fine evening ends the hammock break with a window view, not a storm warning',()=>{
  const {state,leisure,sample}=outdoorWatch(1330000)
  state.workshop={pieces:{hammock:{shown:true,at:0}}}
  assert.ok(leisure.start('hammock'))
  sample(1350000)
  assert.equal(sample(1369999).action,'walk')
  assert.equal(sample(1370000).indoor.status,'Am Fenster')
  assert.equal(state.manualLeisure,undefined)
})

test('a dry gale or heavy snow leaves the fire burning while the keeper watches from inside',()=>{
  for(const elapsed of [3374000,23224000]) {
    const {state}=outdoorWatch(elapsed)
    state.campfire=60000
    const frame=createSceneFrame().step(0,world,state)
    assert.ok(frame.fire)
    const before=structuredClone(state)
    assert.equal(keeperPose(state,world.layout,0,null,true).indoor.action,'watch')
    assert.deepEqual(state,before)
    assert.equal(keeperPose({...state,task:'fish'},world.layout,0,null,true).task,'fish')
  }
})

test('a roof keeps snow off the cap, breath drifts with the wind in either profile',()=>{
  const sample=(right,crosswind,sheltered=false)=>{
    const snow=[],breath=[]
    winterCoat({ctx:{save(){},restore(){}},line:()=>snow.push(1),oval:(_,x)=>breath.push(x)},
      0,0,{wind:1,crosswind,frost:1,snow:1,snowCover:1,time:1,motion:true},{right,sheltered})
    return {snow,breath:breath[0]}
  }
  assert.equal(sample(false,1,true).snow.length,0)
  assert.equal(sample(false,1).snow.length,2)
  assert.ok(sample(false,1).breath>sample(false,-1).breath)
  assert.ok(sample(true,1).breath<sample(true,-1).breath)
})

test('reading light, wind and sea affect posture without moving the seat or occupied hands',()=>{
  const frame=elapsed=>createSceneFrame().step(0,world,{...newGame(0),elapsed,motion:true})
  const reader={action:'read',sheltered:true,handX:-10,handY:-9}
  assert.equal(shelterPose(reader,frame(270000)).readLight,1)
  assert.ok(!shelterPose(reader,frame(990000)).readLight)
  const rough=frame(49146000)
  const seat={jetty:true,action:'sit',breath:0,swing:2,x:12,y:93}
  const high=shelterPose(seat,rough)
  const low=shelterPose(seat,{...rough,date:{...rough.date,drop:6}})
  assert.ok(high.tuck>low.tuck && high.swing<seat.swing && high.collar)
  assert.equal(high.y,seat.y)
  const working=shelterPose({...seat,jetty:false,task:'fish',handY:-9},rough)
  assert.ok(working.tilt && working.handY===-9)
})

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

test('the flower in hand closes with the bed at night and stays dry under glass',()=>{
  const sample=(elapsed,rain,glassBed)=>{
    const frame=createSceneFrame().step(0,world,{...newGame(0),elapsed,motion:true})
    let petals=0
    drawOuting({line(){},oval:c=>{if(c==='#ffdc62') petals++}},
      {...pose('blossoms',0),glassBed},{...frame,rain})
    return petals
  }
  assert.equal(sample(270000,0,true),1)
  assert.equal(sample(990000,1,false),1)
  assert.equal(sample(990000,1,true),5)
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
