import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { moisture, paneMoisture, puddles } from '../src/art/moisture.js'
import { flowerPose } from '../src/art/garden.js'
import { wetShore } from '../src/art/squall.js'
import { drawLanding } from '../src/art/bay.js'
import { createGlassRain } from '../src/art/glass.js'
import { glass } from '../src/art/interior.js'
import { winterShore } from '../src/art/snowfall.js'
import { yearEnd } from '../src/game/calendar.js'

const view=viewport(1440,900,1)
const at=elapsed=>createSceneFrame(4.3).step(0,view,{motion:true,elapsed,light:90,levels:{lens:3}})
const pools=f=>puddles(view.layout,f,moisture(f).damp)

function paint(fine,draw) {
  const marks=[],stack=[]
  const ctx={globalAlpha:1,translate(){},clearRect(){},
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
  const mark=(color,x,y,w)=>marks.push({color,x,y,w,alpha:ctx.globalAlpha})
  const p={ctx,rect:mark,line:mark,poly:mark,oval:mark,gradient:()=>'glass'}
  if(fine) p.fine=p
  draw(p)
  assert.equal(ctx.globalAlpha,1)
  assert.ok(marks.every(m=>Number.isFinite(m.x+m.y+m.alpha) && m.alpha>=0 && m.alpha<=1))
  return color=>marks.filter(m=>m.color===color && m.alpha>0)
}

test('dawn dew and fog settle outdoors without changing weather or filling puddles',()=>{
  const dawn=at(10606000),fog=at(502000)
  assert.ok(moisture(dawn).dew>moisture(at(10630000)).dew)
  assert.equal(moisture(at(10770000)).dew,0)
  assert.equal(moisture({...dawn,meanWind:.8}).dew,0)
  assert.equal(moisture({...dawn,frost:.6}).beads,0)
  assert.ok(moisture(fog).mist>.5)
  for(const f of [dawn,fog]) {
    const before=structuredClone(f)
    assert.ok(flowerPose(f).beads>0)
    assert.equal(flowerPose(f,true).beads,0)
    assert.deepEqual(pools(f),[])
    assert.equal(paneMoisture(f),0)
    const marks=paint(false,p=>wetShore(p,view.layout,f))
    assert.ok(marks('#162b42').length)
    assert.equal(marks('#c4e6f4').length,0)
    assert.equal(f.rain+f.wet+f.drips,0)
    assert.deepEqual(f,before)
  }
})

test('the first shower fills different hollows and sunlight and wind dry exposed wood',()=>{
  const first=pools(at(67000)),full=pools(at(150000)),later=pools(at(270000))
  assert.ok(first.length>0 && first.length<full.length)
  assert.ok(full[0].radius>pools(at(90000))[0].radius)
  assert.ok(later[0].radius<full[0].radius)
  assert.deepEqual(pools(at(315000)),[])
  const cool={...at(270000),meanWind:0}
  const sunny={...cool,sky:{daylight:1,direct:1}}
  const summer={...sunny,date:{...sunny.date,season:1}}
  assert.ok(moisture(cool).damp>moisture(sunny).damp)
  assert.ok(moisture(sunny).damp>moisture(summer).damp)
  assert.ok(moisture({...summer,meanWind:1}).damp<moisture(summer).damp)
})

test('all four hollows catch rain in spring, summer and autumn in both resolutions',()=>{
  for(const elapsed of [90000,8030000,16716000]) for(const fine of [false,true]) {
    const f=at(elapsed)
    const marks=paint(fine,p=>wetShore(p,view.layout,f))
    assert.equal(marks('#1b344c').length,4)
    assert.equal(marks('#dcfaff').length,8)
  }
  assert.equal(paint(true,p=>wetShore(p,view.layout,at(220000)))('#dcfaff').length,0)
})

test('outer puddles remain separate and on the boards with and without a pier extension',()=>{
  for(const [w,h] of [[390,844],[1024,768],[1440,900]]) for(const pier of [0,1]) {
    const {layout}=viewport(w,h,pier)
    const [lamp,,,outer]=puddles(layout,at(150000),1)
    assert.ok(outer.x-outer.radius>=layout.end)
    assert.ok(outer.x+outer.radius<lamp.x-lamp.radius)
  }
})

test('moon, fog, lightning and wind affect reflected light over the same water',()=>{
  const f={...at(150000),wind:0,sky:{daylight:0,sunAlpha:0,direct:1,moonlight:0}}
  const glint=frame=>paint(true,p=>wetShore(p,view.layout,frame))('#98bdcf').at(-1)
  const moon={...f,sky:{...f.sky,moonlight:1}}
  assert.ok(glint(moon).alpha>glint(f).alpha)
  assert.ok(glint({...moon,fog:1}).alpha<glint(moon).alpha)
  assert.ok(glint({...f,flash:1}).alpha>glint(f).alpha)
  assert.ok(glint({...f,wind:1}).w<glint(f).w)
})

test('the autumn shower freezes at the winter boundary and thaw water dries after midnight',()=>{
  const shore=t=>paint(false,p=>wetShore(p,view.layout,at(t)))
  assert.equal(shore(49230000)('#99b7c9').length,0)
  assert.ok(shore(49290000)('#99b7c9').length>0)
  const thaw=t=>paint(true,p=>winterShore(p,{...view,x:0,y:0},at(t),[]))
  assert.ok(thaw(yearEnd(1))('#1b344c').length>0)
  assert.equal(thaw(yearEnd(1)+90000)('#1b344c').length,0)
})

test('the landing stays damp and the last beads on the pane fade without falling again',()=>{
  const pane={width:120,height:96,cols:3,rows:2}
  const draw=createGlassRain(pane)
  for(const fine of [false,true]) {
    const beads=f=>paint(fine,p=>glass(p,pane,f,draw))('#cfefff')
    const early=at(220000),late=at(270000)
    assert.deepEqual(beads(early),beads({...early,time:31}))
    assert.ok(beads(early)[0].alpha>beads(late)[0].alpha)
    assert.equal(beads(at(315000)).length,0)
    const boards=f=>paint(fine,p=>drawLanding(p,{built:{landing:0},jobs:{}},view.layout,f))('#203950')
    assert.ok(boards(early)[0].alpha>boards(late)[0].alpha)
  }
})
