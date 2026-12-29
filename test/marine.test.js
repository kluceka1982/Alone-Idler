import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { calendar, DAY } from '../src/game/calendar.js'
import { advance, selectTask } from '../src/game/rules.js'
import { newGame } from '../src/game/state.js'
import { album } from '../src/game/collections.js'
import { archiveMatcher } from '../src/archive.js'
import { keeperPose } from '../src/art/keeper.js'
import { corkDip, landedFish } from '../src/art/fishing.js'
import { boatTrip } from '../src/art/bay.js'
import { baskingSeal } from '../src/art/seasons.js'
import { drawWonder } from '../src/art/wonders.js'
import { drawWhaleBack } from '../src/art/horizon.js'
import { panoramaSky } from '../src/art/panorama.js'

const view=viewport(390,844,1)
const frame=elapsed=>createSceneFrame(4.3).step(0,view,{motion:true,elapsed,light:90,levels:{lens:3}})

function paint(draw,fine=false) {
  const marks=[],stack=[]
  const mark=(...args)=>marks.push(args)
  const ctx={globalAlpha:1,translate(){},scale(){},clip(){},beginPath(){},rect(){},
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
    stroke(){mark(this.strokeStyle,this.globalAlpha)},fill(){mark(this.fillStyle,this.globalAlpha)},
    moveTo(){},lineTo(){},ellipse(){mark('ring')},fillRect:mark}
  const p={ctx,rect:mark,line:mark,oval:mark,poly:mark}
  if(fine) p.fine=p
  const present=draw(p)
  assert.equal(stack.length,0)
  assert.ok(marks.flat().every(v=>typeof v==='string' || Number.isFinite(v)))
  return {marks,present,has:colour=>marks.some(m=>m[0]===colour)}
}

test('the fish on the line matches the catch at a new tide or season',()=>{
  for(const end of [330000,1050000,5*DAY-1170000]) {
    const s={...newGame(0),motion:true,elapsed:end-8000,autoSleep:false}
    selectTask(s,'fish')
    advance(s,7500)
    const pose=keeperPose(s,view.layout,0)
    assert.notEqual(pose.fish,calendar(s.elapsed).fish)
    assert.equal(pose.fish,calendar(end).fish)
    advance(s,8000)
    assert.equal(s.journal['catch'+pose.fish],end)
  }
})

test('all eight catches differ on both grids and the cork follows the species',()=>{
  const f=frame(990000)
  for(const fine of [false,true]) {
    const shapes=Array.from({length:8},(_,id)=>paint(p=>landedFish(p,f,id,.7,0,0,21),fine).marks)
    assert.equal(new Set(shapes.map(m=>JSON.stringify(m))).size,8)
  }
  assert.deepEqual([.56,.59,.62,.65,.68].map(t=>corkDip(6,t)),[3,0,3,0,3])
  assert.ok(corkDip(1,.72)>0)
  assert.equal(corkDip(1,.8),0)
})

test('either fishing location finds the same first catch in the archive',()=>{
  for(const place of ['Fischersteg','Ruderboot','Watt']) {
    const match=archiveMatcher({filters:{place,query:'',category:'Fische'}})
    const f=album({},1)[1]
    assert.equal(match(f.key,f.kind,f.place,6094000,f.name),place!=='Watt')
  }
})

test('a final catch precedes the oar and no cast sounds during the return stroke',()=>{
  const s={...newGame(0),elapsed:1080090000,motion:true,autoSleep:false}
  s.built.rowboat=0
  assert.ok(selectTask(s,'fish',true))
  const control=structuredClone(s)
  advance(s,7000)
  assert.ok(boatTrip(s,null,true).returning)
  assert.equal(boatTrip(s,null,true).rowing,false)
  assert.equal(keeperPose(s,view.layout,0).boatPhase,.875)
  advance(s,9500)
  assert.ok(boatTrip(s,null,true).rowing)
  assert.equal(keeperPose(s,view.layout,0).boatPhase,undefined)
  assert.equal(s.journal.catch4,1080098000)
  advance(s,10000)
  advance(control,10000)
  assert.deepEqual(s,control)
  assert.equal(s.boatFishing,false)
  assert.equal(s.progress,2000)
})

test('the ledge remains at both tides and the seal leaves a wake inside its evening visit',()=>{
  const f=frame(7133000)
  for(const fine of [false,true]) {
    const seal=changes=>paint(p=>baskingSeal(p,view,{...f,...changes}),fine)
    const rock=hours=>seal({hour:hours,date:{...f.date,hours},motion:false})
    assert.ok(!rock(10).present && !rock(22).present)
    assert.equal(rock(10).marks[0][2]-rock(22).marks[0][2],6)
    assert.ok(seal({}).present)
    assert.ok(!seal({seasonal:{crickets:.11}}).present)
    assert.ok(!seal({date:{...f.date,day:7}}).present)
    assert.ok(seal({hour:20.95}).has('#dcf4ff'))
    assert.ok(!seal({hour:20.95,motion:false}).has('#dcf4ff'))
    assert.ok(!seal({hour:21}).present)
    assert.notDeepEqual(seal({}).marks,seal({sky:{daylight:0,moonlight:0}}).marks)
  }
})

test('spout, back, flukes and wake appear in order without changing the sight mask',()=>{
  const f=frame(14172000)
  for(const fine of [false,true]) {
    const whale=(progress,mask=false)=>paint(p=>drawWonder(p,view,
      {...f,wonder:{key:'whale',progress,alpha:1,age:30*progress}},mask),fine)
    assert.ok(whale(.15).has('#def5f4') && !whale(.15).has('#182e43'))
    assert.ok(whale(.15,true).has('#182e43'))
    assert.ok(whale(.45).has('#527085') && !whale(.45).has('#71889c'))
    assert.ok(whale(.75).has('#71889c'))
    assert.ok(whale(.95).has('#96c7da') && !whale(.95).has('#182e43'))
    assert.ok(!whale(.95,true).has('#96c7da'))
  }
})

test('the north window keeps ambient moonlight and a single passing whale',()=>{
  const f=frame(270000)
  const north=(age,moonlight=0,motion=true)=>paint(({ctx})=>drawWhaleBack(ctx,0,0,1,
    panoramaSky({...f,motion,date:{...f.date,phase:moonlight?3:1},elapsed:f.elapsed+age,
      sky:{...f.sky,daylight:0,direct:1,moonlight}},'north'),f.elapsed))
  assert.notDeepEqual(north(8000).marks,north(8000,1).marks)
  assert.ok(north(21000).has('ring'))
  assert.equal(north(27000).marks.length,0)
  assert.deepEqual(north(0,1,false).marks,north(27000,1,false).marks)
})
