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

test('the cat lingers near the stove longer on a wet night',()=>{
  const dry=createCat(), wet=createCat()
  let sunnySleep=0, rainySleep=0
  for(let i=0;i<600;i++) {
    const a=wet(evening(i/10),desktop)
    const b=dry({time:i/10,rain:0,sky:{daylight:1}},desktop)
    if(a.action==='sleep' && a.y>desktop.floor) rainySleep++
    if(b.action==='sleep' && b.y>desktop.floor) sunnySleep++
  }
  assert.ok(rainySleep>sunnySleep && sunnySleep>0)
})
