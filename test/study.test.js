import { test } from 'node:test'
import assert from 'node:assert/strict'
import { roomLayout } from '../src/art/study.js'
import { createCat } from '../src/art/cat.js'
import { viewport } from '../src/sceneFrame.js'

const desktop=roomLayout(484,284)
const phone=roomLayout(276,529)
const evening=time=>({time,rain:1,sky:{daylight:0}})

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
