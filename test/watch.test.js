import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame,load,save } from '../src/game/state.js'
import { advance,selectTask } from '../src/game/rules.js'
import { observe,clueAt,readyClue,highWater,secondCupVisible,signals,nextClue,restoreJournal } from '../src/game/watch.js'
import { catAtWindow } from '../src/game/catLife.js'
import { signalLayout,windowScale } from '../src/art/anchors.js'
import { roomLayout } from '../src/art/study.js'
import { viewport } from '../src/sceneFrame.js'

const at=(day,hour)=>((day-1)*24+hour-19.5)*60000

test('each of the three duties is required and a missed third evening remains available',()=>{
  for (const missing of ['wood','fish','light']) {
    const s=newGame(0)
    s.journal={wood:5000,fish:8000,light:6000}
    delete s.journal[missing]
    advance(s,at(4,8))
    assert.equal(observe(s,'map',true),false)
    s.journal[missing]=s.elapsed
    assert.equal(clueAt(s),at(4,19))
    advance(s,at(5,12))
    assert.equal(readyClue(s),'map')
    assert.ok(observe(s,'map',true))
    assert.equal(readyClue(s),undefined)
  }
})

test('the cat watches the chart for one island hour and the clue remains after she leaves',()=>{
  const s=newGame(0)
  s.journal={wood:5000,fish:8000,light:6000}
  advance(s,at(3,19)-1)
  assert.equal(catAtWindow(s),false)
  advance(s,at(3,19))
  assert.equal(catAtWindow(s),true)
  advance(s,at(3,20))
  assert.equal(catAtWindow(s),false)
  assert.equal(readyClue(s),'map')
})

test('the first week reveals only one observation at a time and the lights change on night six',()=>{
  const s=newGame(0)
  s.journal={wood:5000,fish:8000,light:6000}
  assert.equal(clueAt(s),2850000)
  for(const [key,day,h] of [['map',3,19],['three',4,19],['tide',5,22],['glass',6,21],
      ['shore',7,19],['cat',8,7],['return',9,7],['cup',9,13]]) {
    const time=at(day,h)
    const inside=!['three','shore'].includes(key)
    assert.equal(clueAt(s),time)
    advance(s,time-1)
    assert.equal(readyClue(s),undefined)
    assert.equal(secondCupVisible(s),false)
    assert.equal(observe(s,key,inside),false)
    if (key==='three') assert.equal(signals(s,false),0)
    if (key==='glass') assert.equal(signals(s,true),3)
    advance(s,time)
    if (key==='tide') {
      assert.equal(highWater(s.journal.three),time)
      assert.equal(s.journal.tide,time)
      assert.equal(signals(s,true),3)
      continue
    }
    assert.equal(readyClue(s),key)
    assert.equal(secondCupVisible(s),key==='cup')
    if (key==='glass') {
      assert.equal(signals(s,true),2)
      assert.equal(signals(s,false),3)
    }
    assert.equal(observe(s,key,!inside),false)
    assert.ok(observe(s,key,inside))
    assert.equal(readyClue(s),undefined)
  }
  assert.equal(signals(s,true),3)
  assert.ok(secondCupVisible(s))
  s.journal.cleared=true
  assert.equal(secondCupVisible(s),false)
})

test('normal and trial watch remain independent and survive reload at every step',t=>{
  const storage=new Map()
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),
  }})
  t.after(()=>descriptor?Object.defineProperty(globalThis,'localStorage',descriptor):delete globalThis.localStorage)
  let state=newGame(0)
  state.motion=false
  selectTask(state,'wood')
  advance(state,5000)
  selectTask(state,'light')
  advance(state,11000)
  selectTask(state,'fish')
  advance(state,19000)
  for(const key of ['map','three','glass','shore','cat','return','cup']) {
    if(key==='glass') advance(state,clueAt(state))
    advance(state,clueAt(state))
    assert.equal(nextClue(state),key)
    const inside=key!=='three' && key!=='shore'
    assert.equal(observe(state,key,!inside),false)
    assert.ok(observe(state,key,inside))
    state.journal.inside=inside
    assert.equal(observe(state,key,inside),false)
    assert.ok(save(state))
    const restored=load(500000)
    assert.deepEqual(restored,state)
    state=restored
    if(key==='glass') {
      const trial=load(50,true)
      assert.equal(nextClue(trial),'glass')
      assert.equal(signals(trial,true),2)
      assert.ok(save(trial,true))
    }
  }
  assert.equal(state.journal.fish,19000)
  assert.equal(state.journal.tide,at(5,22))
  assert.equal(nextClue(state),undefined)
  assert.equal(signals(state,true),3)
  assert.equal(nextClue(load(50,true)),'glass')
  assert.deepEqual(load(500000),state)
})

test('an incomplete journal retains valid memories without unlocking later clues',()=>{
  const state=newGame(0)
  state.elapsed=160000
  state.journal={map:4000,three:15000,tide:30000,cup:40000,fish:18000}
  restoreJournal(state)
  assert.equal(nextClue(state),'tide')
  assert.equal(state.journal.fish,18000)
  assert.equal(state.journal.cup,undefined)
  assert.equal(signals(state,true),3)
})

test('the light centres remain distinct and clear of window bars',()=>{
  for(const [w,h] of [[320,472],[390,748],[844,342],[900,672],[1440,846],[3440,1350]]) {
    const view=viewport(w,h)
    const {pane}=roomLayout(view.w,view.h)
    const s=windowScale(view,pane)
    const {x,rows}=signalLayout(view,pane)
    assert.ok(rows[0]>rows[1] && rows[1]>rows[2])
    for(let i=1;i<pane.cols;i++) assert.ok(Math.abs(x*s-pane.width*i/pane.cols)>3)
    for(const row of rows) for(let j=1;j<pane.rows;j++) {
      const top=pane.height*0.72-row*s
      assert.ok(top>0 && top<pane.height && Math.abs(top-pane.height*j/pane.rows)>3)
    }
  }
})
