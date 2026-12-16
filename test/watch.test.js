import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame,load,save } from '../src/game/state.js'
import { advance,selectTask } from '../src/game/rules.js'
import { observe,highWater,signals,nextClue,restoreJournal } from '../src/game/watch.js'
import { signalLayout,windowScale } from '../src/art/anchors.js'
import { roomLayout } from '../src/art/study.js'
import { viewport } from '../src/sceneFrame.js'

test('the discrepancy needs a saved sketch and the following high tide',()=>{
  const s=newGame(0)
  assert.equal(signals(s,false),0)
  assert.equal(observe(s,'map',false),false)
  assert.ok(observe(s,'map',true))
  advance(s,150000)
  assert.equal(signals(s,true),3)
  assert.equal(observe(s,'glass',true),false)
  assert.equal(observe(s,'three',true),false)
  assert.ok(observe(s,'three',false))
  assert.equal(highWater(s.elapsed),1590000)
  advance(s,1589999)
  assert.equal(signals(s,true),3)
  advance(s,1590000)
  assert.equal(signals(s,true),2)
  assert.equal(signals(s,false),3)
  advance(s,1590000+18000000)
  assert.equal(signals(s,true),2)
  assert.equal(s.journal.tide,1590000)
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
  selectTask(state,'fish')
  for(const key of ['map','three','glass','shore','cat','return','cup']) {
    if(key==='glass') advance(state,500000)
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
  assert.equal(state.journal.fish,8000)
  assert.equal(state.journal.tide,150000)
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
