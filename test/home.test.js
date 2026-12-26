import test from 'node:test'
import assert from 'node:assert/strict'
import { newGame, exportProgress, importProgress } from '../src/game/state.js'
import { craft, furnish, outdoor, bedroomPieces, furniture } from '../src/game/workshop.js'
import { breaks, builtForBreak, createLeisure, unavailable } from '../src/game/leisure.js'
import { createCatLife, invitations } from '../src/game/catLife.js'
import { createTraces } from '../src/art/traces.js'
import { DAY } from '../src/game/calendar.js'
import { advance, selectTask } from '../src/game/rules.js'

function house(elapsed=990000) {
  const state={...newGame(0),elapsed,autoSleep:false,plot:2,store:5,wood:120000,fish:60000,coins:240000}
  // A fully furnished pre-0.36 home keeps its placement and its original dates.
  const pieces=Object.fromEntries([...furniture,...outdoor,...bedroomPieces].map(key=>[key,{at:0,shown:true}]))
  state.workshop={built:0,pieces,years:{},bound:[],plans:[],active:null}
  return state
}

test('the furnished house survives a backup and every optional break needs its own piece',()=>{
  const state=house()
  assert.deepEqual(importProgress(exportProgress(state,false),false),state)
  assert.equal(craft(state,'hammock'),false)
  const plain=newGame(0)
  assert.equal(Object.values(breaks).filter(item=>!item.piece && builtForBreak(plain,item)).length,23)
  state.journal={light:0}
  state.workshop.pieces.scopeMount={at:0,shown:true}
  const leisure=createLeisure(state)
  const before=structuredClone(state)
  for(const [key,item] of Object.entries(breaks)) {
    if(!item.piece) continue
    state.elapsed=key==='lamplight'?DAY:990000
    assert.ok(unavailable(plain,key))
    assert.ok(leisure.start(key),key)
    furnish(state,item.piece)
    leisure.step(true)
    assert.equal(leisure.current.key,item.fallback)
    assert.equal(state.manualLeisure,item.fallback)
    assert.equal(leisure.start(key),false)
    furnish(state,item.piece)
    leisure.stop()
  }
  assert.deepEqual(state,before)
})

test('warm dry hours and evening light gate the two seasonal or timed choices',()=>{
  const state=house()
  assert.equal(unavailable(state,'hammock'),'')
  assert.ok(unavailable(state,'lamplight'))
  for(const weather of [{rain:.02},{snow:.01},{storm:1},{fog:.6},{wet:1}]) {
    assert.ok(unavailable(state,'hammock',weather))
  }
  state.elapsed+=15*DAY
  assert.ok(unavailable(state,'hammock',{}))
  state.elapsed=DAY
  assert.equal(unavailable(state,'lamplight'),'')
  assert.ok(unavailable(state,'hammock',{}))
  const leisure=createLeisure(state)
  leisure.start('lamplight')
  assert.ok(leisure.current.bedside)
  state.task='fish'
  leisure.step(false)
  assert.equal(leisure.current,null)
  assert.equal(state.manualLeisure,undefined)
})

test('automatic leisure uses a placed rocker and leaves it for a free seat when stowed',()=>{
  const state=house()
  const leisure=createLeisure(state,()=>.999)
  state.elapsed+=181000
  leisure.step(false,{},'bedroom')
  assert.equal(leisure.current.key,'rock')
  assert.equal(leisure.current.manual,false)
  furnish(state,'rocker')
  leisure.step(true)
  assert.equal(leisure.current.key,'doze')
  assert.equal(state.manualLeisure,undefined)
})

test('with identical work orders, a furnished day costs exactly the same as an empty one',()=>{
  const furnished=house()
  furnished.autoSleep=true
  furnished.oil=1
  const plain=structuredClone(furnished)
  plain.workshop.pieces={}
  const idle=createLeisure(furnished,()=>.92)
  const breaksSeen=new Set()
  for(let now=0;now<=DAY;now+=5000) {
    if(now===360000 || now===420000) {
      selectTask(furnished,'fish')
      selectTask(plain,'fish')
    }
    const report={}
    advance(furnished,now,report)
    advance(plain,now)
    idle.step(false,report,now<DAY/2?'study':'bedroom')
    if(idle.current) breaksSeen.add(idle.current.key)
    const copy=structuredClone(furnished)
    copy.workshop.pieces={}
    assert.deepEqual(copy,plain)
  }
  assert.ok(breaksSeen.has('paint') && breaksSeen.has('rock'),[...breaksSeen].join(', '))
})

test('the cat follows the model or the birds, leaves stored pieces and forgets delayed invitations',()=>{
  for(const [key,{piece}] of Object.entries(invitations)) {
    if(!piece) continue
    const state=house()
    if(key==='feeder') state.elapsed+=15*DAY
    const before=structuredClone(state)
    const cat=createCatLife(state,()=>.9)
    cat.invite(key)
    assert.equal(cat.visit.place,key)
    furnish(state,piece)
    const next=cat.step()
    assert.ok(['quilt','window'].includes(next.place))
    assert.equal(next.from,null)
    furnish(state,piece)
    assert.deepEqual(state,before)
  }
  const state=house()
  const cat=createCatLife(state,()=>.25)
  assert.match(cat.invite('feeder'),/Winter/)
  assert.match(cat.invite('basket'),/Vielleicht/)
  furnish(state,'basket')
  cat.step()
  furnish(state,'basket')
  state.elapsed+=35000
  assert.notEqual(cat.step().place,'basket')
  const leisure=createLeisure(state)
  leisure.start('rigging')
  assert.equal(leisure.cat.visit.place,'sails')
  furnish(state,'ship')
  leisure.step(true)
  assert.equal(leisure.cat.visit.place,'window')
})

test('cup rings, loose thread, the open book and chips fade without generating objects after absence',()=>{
  const step=createTraces()
  const pieces={rug:{shown:true}}
  const sample=(elapsed,key,place,weather={})=>step({elapsed,...weather},key==='wood'?{task:key}:{indoor:{key}},{place},pieces)
  sample(0,'deskTea','rug')
  assert.deepEqual(sample(1000,'book','window'),{ring:1,rug:1})
  pieces.rug.shown=false
  assert.deepEqual(sample(2000,'wood'),{ring:1,book:1})
  assert.equal(sample(3000).chips,1)
  assert.equal(sample(4000,null,null,{snow:.2}).chips,undefined)
  for(let i=5;i<=95;i++) sample(i*1000)
  assert.ok(sample(96000).ring<1)
  assert.deepEqual(sample(200000,'book'),{})
  assert.deepEqual(sample(800000),{})
  step({elapsed:801000},{action:'carve'},{},pieces)
  assert.equal(sample(802000).chips,1)
  assert.equal(sample(803000,null,null,{wind:.8}).chips,undefined)
})
