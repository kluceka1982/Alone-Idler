import test from 'node:test'
import assert from 'node:assert/strict'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { yearEnd } from '../src/game/calendar.js'
import { roofMelt, snowRetreat } from '../src/art/thaw.js'
import { winterShore } from '../src/art/snowfall.js'
import { drawArbor, drawTerrace } from '../src/art/terrace.js'
import { drawSites } from '../src/art/construction.js'
import { hutSites } from '../src/art/cliffTerrain.js'
import { cliffMeadow } from '../src/art/anchors.js'
import { snowTint, winterDepth } from '../src/art/winter.js'

const view=viewport(1440,900,1)
const at=elapsed=>createSceneFrame(4.3).step(0,view,{motion:true,elapsed,light:90,levels:{lens:3}})
const dawn=at(23670000),noon=at(24030000),blizzard=at(24076000)

function paint(fine,draw) {
  const marks=[],stack=[]
  const ctx={globalAlpha:1,translate(){},scale(){},
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
  const record=(color,x,y,a,b)=>marks.push({color,x,y,a,b,alpha:ctx.globalAlpha})
  const p={ctx,rect:record,line:record,oval:record,poly:record,glow(){}}
  if(fine) p.fine=p
  draw(p)
  assert.equal(ctx.globalAlpha,1)
  assert.ok(marks.every(m=>m.alpha>=0 && m.alpha<=1))
  return marks
}

const shore=(f,fine=false)=>paint(fine,p=>winterShore(p,{...view,x:0,y:0},f,[]))
const ice=f=>shore(f).filter(m=>m.color==='#92b7cd').map(m=>m.b-m.y)
const drops=(f,fine)=>shore(f,fine).filter(m=>m.color==='#e4faff' && m.alpha>0)

test('ice shrinks as frost recedes on day 18, independently of illumination',()=>{
  assert.equal(dawn.snowCover,noon.snowCover)
  assert.equal(ice(dawn).length,6)
  assert.ok(ice(dawn).every((length,i)=>length>ice(noon)[i]))
  assert.deepEqual(ice({...noon,sky:dawn.sky}),ice(noon))
  assert.deepEqual(ice({...noon,frost:0}),[])
  assert.deepEqual(ice({...dawn,snowCover:0}),[])
})

test('eaves run more slowly under clouds and during a snowstorm',()=>{
  assert.equal(roofMelt(dawn),0)
  assert.equal(roofMelt({...noon,snowCover:0}),0)
  assert.equal(roofMelt({...noon,frost:1}),0)
  assert.equal(roofMelt({...noon,snow:1}),0)
  assert.ok(roofMelt(blizzard)<roofMelt(noon)/5)
  assert.ok(roofMelt({...noon,sky:{...noon.sky,direct:0}})<roofMelt(noon))
  const count=f=>Array.from({length:48},(_,i)=>drops({...f,time:i*.5},false).length)
    .reduce((a,b)=>a+b,0)
  assert.ok(count(noon)>count(blizzard) && count(blizzard)>0)
  assert.equal(count(dawn),0)
})

test('only falling drops drift with the crosswind, leaving the ice in place',()=>{
  const warm={...noon,wind:1,frost:.1,sky:{daylight:1,direct:1},time:1.75}
  for(const fine of [false,true]) {
    const sample=crosswind=>drops({...warm,crosswind},fine)
    const left=sample(-1),still=sample(0),right=sample(1)
    assert.ok(left.some((m,i)=>m.x<still[i].x && still[i].x<right[i].x))
    assert.ok(left.every((m,i)=>m.y===right[i].y))
    assert.deepEqual(drops({...warm,motion:false,crosswind:-1},fine),
      drops({...warm,motion:false,crosswind:1},fine))
    assert.ok(shore(warm,fine).some(m=>m.color==='#b4d7e3' && m.y===85))
  }
})

test('damp stone outlasts the last snow without making rain, frost or night drips',()=>{
  const spring=yearEnd(1)
  const winter=at(spring-90000),midnight=at(spring),later=at(spring+45000)
  assert.ok(snowRetreat(winter)>0 && snowRetreat(midnight)>snowRetreat(later))
  for(const f of [winter,midnight,later]) {
    const original=structuredClone(f)
    assert.equal(f.wet+f.rain+f.drips+roofMelt(f),0)
    assert.ok(shore(f).some(m=>m.color==='#243e52' && m.alpha>0))
    assert.deepEqual(f,original)
  }
  assert.deepEqual(ice(midnight),[])
  assert.deepEqual(shore(at(spring+90000)),[])
})

test('both huts leave the shore only when the cliff path opens, including work in progress',()=>{
  const state={built:{hut:0,smokehouse:0},jobs:{},levels:{lens:0},store:3}
  const bx=Math.round(view.w*.33)
  const roofs=s=>paint(true,p=>{
    drawSites(p,s,view.layout,noon)
    drawTerrace(p,s,view.layout,noon)
  }).filter(m=>m.color===snowTint('#788389','#e1eff0',winterDepth(noon).cover) && m.a===5)
  assert.equal(roofs(state).length,2)
  assert.deepEqual(hutSites(view,bx,state),[])
  for(const s of [{...state,store:5},{...state,journal:{scope:0}}]) {
    assert.equal(roofs(s).length,0)
    assert.deepEqual(hutSites(view,bx,s).map(site=>[site.key,site.stage]),[['smokehouse',5],['hut',5]])
    assert.deepEqual(hutSites(view,bx,{...s,built:{}}),[])
    const building={...s,built:{},elapsed:0,jobs:{hut:3600000}}
    assert.deepEqual(hutSites(view,bx,building).map(site=>[site.key,site.stage]),[['hut',1]])
  }
})

test('cliff roofs and steps stay on opposite sides of the path in portrait and landscape',()=>{
  const s={built:{hut:0,smokehouse:0,rack:0,chartroom:0},store:5}
  for(const [width,height] of [[276,284],[320,568],[390,844],[1440,900],[844,390],[1920,500]]) {
    const world=viewport(width,height)
    const [left,right,rack,charts]=hutSites(world,Math.round(world.w*.33),s)
    const {hammock}=cliffMeadow(world)
    assert.ok(hammock.x-hammock.width/2>right.path+14)
    assert.ok(hammock.x+hammock.width/2+11<right.x-16*right.scale)
    assert.ok(hammock.y+14<right.base)
    assert.ok(rack.x-13>left.x+16*left.scale && rack.x+14<left.path-13)
    assert.ok(charts.x+19*charts.scale<world.w)
    assert.ok(charts.x-18*charts.scale>Math.round(world.w*.78)+36 ||
      charts.y-31*charts.scale>world.horizon+38)
    assert.ok(charts.x-18*charts.scale>right.x+16*right.scale || charts.base<right.y-30*right.scale)
    assert.ok(left.x+16*left.scale<left.path-19)
    assert.ok(right.x-16*right.scale>right.path+19)
    for(const {x,y,scale,base} of [left,right]) {
      assert.ok(x>16*scale && x+16*scale<world.w)
      assert.ok(y-30*scale>world.horizon+40 && base+12<world.h)
    }
  }
})

test('hut, annex, arbor, hive, smokehouse and net shed share the changing snow line',()=>{
  const s={built:{hut:0,chartroom:0,arbor:0,hive:0,nets:0,smokehouse:0},jobs:{},levels:{lens:0}}
  for(const fine of [false,true]) {
    const shades=new Set()
    for(const snowCover of [0,.05,.12,.13,.5,1]) {
      const f={...noon,snowCover}
      const {cover}=winterDepth(f)
      const marks=paint(fine,p=>{
        drawSites(p,s,view.layout,f)
        drawArbor(p,s,view.layout,f)
        drawTerrace(p,s,view.layout,f)
      })
      const roof=snowTint('#788389','#e1eff0',cover)
      shades.add(roof)
      assert.equal(marks.filter(m=>m.color===roof && m.a===5).length,4)
      assert.ok(marks.some(m=>m.color===snowTint('#415448','#b0c9d4',cover)))
      assert.ok(marks.some(m=>m.color===snowTint('#507982','#edfaff',cover)))
      if(fine) assert.ok(marks.some(m=>m.color===snowTint('#344d60','#b5cbe1',cover)))
    }
    assert.equal(shades.size,6)
  }
})
