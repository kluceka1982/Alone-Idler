import test from 'node:test'
import assert from 'node:assert/strict'
import { exportProgress, importProgress, newGame } from '../src/game/state.js'
import { advance, OFFLINE_LIMIT, selectTask } from '../src/game/rules.js'
import { HOUR, buildTime, occupied, projects, reserveBuild, startBuild } from '../src/game/construction.js'
import { craft, furnish, recipes } from '../src/game/workshop.js'
import { afterMist } from '../checks/yearsFixture.mjs'
import { calmAt } from '../src/game/bay.js'
import { DAY, DAYS_PER_YEAR } from '../src/game/calendar.js'
import { plates } from '../src/game/surveys.js'
import { sketch } from '../src/art/charts.js'
import { keeperPose } from '../src/art/keeper.js'
import { viewport } from '../src/sceneFrame.js'

const restore=s=>importProgress(exportProgress(s,false),false)
const stocked=()=>({...newGame(0),plot:2,store:5,light:0,wood:120000,fish:60000,coins:240000})
const minute=60000

test('site visits pass behind the upper lamp and in front of it on the lower flight',()=>{
  for(const key of ['pier','rack','nets','landing']) {
    const s={...stocked(),store:4,motion:true,autoLeisure:true}
    s.jobs={[key]:buildTime(s,key)}
    for(const {layout} of [viewport(320,482),viewport(1280,748)]) {
      const crossings=new Set()
      for(let elapsed=18000;elapsed<58000;elapsed+=50) {
        const p=keeperPose({...s,elapsed},layout,elapsed/1000)
        if(!p.stairs || Math.abs(p.x-15)>3) continue
        assert.equal(p.upperSteps,p.y<45)
        crossings.add([p.right,p.upperSteps].join())
      }
      assert.equal(crossings.size,4)
    }
  }
})

test('the keeper takes the forest path for the rack and chart room once the cliffs open',()=>{
  for(const key of ['rack','chartroom']) {
    const s={...stocked(),motion:true,autoLeisure:true,elapsed:35000}
    s.jobs={[key]:buildTime(s,key)}
    for(const {layout} of [viewport(320,482),viewport(1280,748)]) {
      const pose=keeperPose(s,layout,35)
      assert.ok(pose.forest && pose.right && !pose.onPier)
      assert.equal(pose.hit,0)
    }
  }
})

test('the idle keeper visits active sites without affecting work or deadlines',()=>{
  for(const key of ['pier','hut','shelter','barrel']) {
    const s={...stocked(),motion:true,autoLeisure:true,journal:{wood:0}}
    assert.ok(startBuild(s,key))
    for(const [w,h] of [[320,482],[1280,748]]) {
      const {layout}=viewport(w,h)
      const pose=(elapsed,overrides)=>keeperPose({...s,elapsed,...overrides},layout,elapsed/1000)
      assert.equal(pose(17000).x,layout.benchX)
      for(let ms=18000;ms<58000;ms+=250) {
        const p=pose(ms)
        assert.equal(p.action,'inspect')
        assert.ok(Number.isFinite(p.x+p.y+p.rise+p.legs[0].foot))
        assert.ok(p.legs.some(leg=>leg.y===0))
        if(p.rise<1) assert.deepEqual([p.x,p.y],[layout.benchX,19])
        if(p.onPier) assert.equal(p.y,86)
      }
      assert.equal(pose(58000).x,layout.benchX)
      assert.equal(pose(35000,{task:'wood'}).task,'wood')
      assert.equal(pose(35000,{sleepSince:0}).task,'sleep')
      assert.equal(pose(35000,{autoLeisure:false}).x,layout.benchX)
      assert.equal(pose(35000,{motion:false}).x,layout.benchX)
      assert.equal(s.jobs[key],buildTime(s,key))
    }
  }
})

test('the project catalogue follows the island calendar and the duration tables',()=>{
  assert.equal(DAY,24*minute)
  assert.equal(DAY*DAYS_PER_YEAR,8*HOUR)
  const minutes={shelter:6,rack:12,barrel:18,vane:24,lamps:36,hut:60,arbor:120,hive:180,herbs:240,
    wall:300,nets:360,smokehouse:480,landing:720,rowboat:960,depot:1440,boathouse:1920,
    fogBell:2880,observatory:3840,chartroom:4320,breakwater:5760}
  assert.deepEqual(Object.keys(projects).sort(),Object.keys(minutes).sort())
  for(const [key,n] of Object.entries({...minutes,garden:600,greenhouse:2400}))
    assert.equal(buildTime({},key),n*minute,key)
  for(const [key,times] of Object.entries({pier:[5,15,45,120,300],store:[10,30,60,180,480],lens:[5,15,45,120,240]}))
    times.forEach((n,i)=>assert.equal(buildTime({levels:{[key]:i},store:i},key),n*minute,key))
  for(const [key,item] of Object.entries(recipes)) if(key!=='binding')
    if(key==='brassRail') assert.equal(item.duration,3*HOUR)
    else assert.ok(item.duration>=5*minute && item.duration<=2*HOUR,key)
})

test('an old pier order keeps its deadline, a new one takes five hours',()=>{
  const s=stocked()
  s.levels.pier=4
  assert.ok(startBuild(s,'pier'))
  assert.equal(s.jobs.pier,5*HOUR)
  const old=restore({...s,gameVersion:'0.35.0',jobs:{pier:4*HOUR}})
  advance(old,4*HOUR)
  assert.equal(old.levels.pier,5)
  advance(s,4*HOUR)
  assert.equal(s.levels.pier,4)
})

test('the bench starts on a building site and then has one separate slot with a shared reservation',()=>{
  let s=stocked()
  assert.ok(startBuild(s,'hive'))
  assert.ok(startBuild(s,'wall'))
  assert.equal(craft(s,'bench'),false)
  assert.ok(reserveBuild(s,'bench'))
  assert.equal(occupied(s),2)
  advance(s,4*HOUR-1)
  assert.equal(s.workshop,null)
  assert.equal(craft(s,'lamp'),false)
  s=restore(s)
  advance(s,4*HOUR)
  assert.equal(s.workshop.built,4*HOUR)
  s.levels.pier=3
  assert.ok(startBuild(s,'smokehouse'))
  assert.ok(craft(s,'ship'))
  assert.equal(occupied(s),2)
  assert.equal(furnish(s,'ship'),false)
  assert.equal(craft(s,'lamp'),false)
  assert.equal(restore({...s,jobs:{...s.jobs,lamp:s.elapsed+recipes.lamp.duration}}),null)
  const before=s.coins
  assert.ok(reserveBuild(s,'lamp'))
  assert.equal(reserveBuild(s,'nets'),false)
  assert.equal(s.coins,before)
  assert.ok(reserveBuild(s,'lamp'))
  assert.equal(s.queued,null)
  assert.ok(reserveBuild(s,'lamp'))
  s=restore(s)
  const report={}
  advance(s,s.savedAt+12*HOUR,report)
  assert.equal(report.duration,OFFLINE_LIMIT)
  assert.equal(s.coins,before-recipes.lamp.price.coins)
  assert.deepEqual(s.workshop.pieces,{ship:{at:6*HOUR,shown:true},lamp:{at:6.5*HOUR,shown:false}})
  assert.equal(s.built.smokehouse,12*HOUR)
  assert.equal(s.queued,null)
  assert.deepEqual(restore(s),s)
})

test('a reserved piece starts on the exact paid round even with both building sites busy',()=>{
  const s=stocked()
  craft(s,'bench')
  advance(s,HOUR)
  startBuild(s,'wall')
  startBuild(s,'smokehouse')
  assert.ok(craft(s,'basket'))
  s.wood=recipes.picture.price.wood-1
  assert.ok(reserveBuild(s,'picture'))
  advance(s,HOUR+5*minute)
  assert.equal(s.queued,'picture')
  selectTask(s,'wood')
  advance(s,s.savedAt+minute)
  assert.equal(s.jobs.picture,HOUR+10*minute+5000)
  assert.equal(s.queued,null)
  assert.deepEqual(restore(s),s)
})

test('old short voyages remain readable and only discovered plates can hang beside annual sheets',()=>{
  const s=afterMist()
  s.gameVersion='0.35.0'
  const j=s.journal
  while(!calmAt(j.depart) || !calmAt(j.depart+15000)) j.depart+=10000
  j.islandView=j.depart+15000
  j.homecoming=j.islandView+15000
  s.wall=[0,...Object.keys(plates)]
  const old=restore(s)
  assert.deepEqual(old.journal,j)
  assert.deepEqual(old.wall,s.wall)
  for(const key of Object.keys(plates)) assert.match(sketch(key),/^<svg/)
  old.gameVersion='0.36.0'
  assert.deepEqual(restore(old),old)
  assert.equal(restore({...old,wall:['twoCups']}),null)
  const before=structuredClone(old)
  delete before.journal.mistShip
  delete before.journal.mistShipTrace
  assert.equal(restore(before),null)
  before.wall=['homecoming']
  assert.ok(restore(before))
})
