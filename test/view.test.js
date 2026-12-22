import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampPan } from '../src/view.js'
import { viewport } from '../src/sceneFrame.js'
import { skyLayout } from '../src/art/cliffs.js'
import { constellations } from '../src/game/cliffs.js'
import { bayLayout, oarPose } from '../src/art/bay.js'
import { chartLayout } from '../src/art/chartroom.js'
import { discoveryGlints, strand, west } from '../src/art/discoveries.js'
import { terraceDiscoveries } from '../src/art/terrace.js'
import { calendar, DAY } from '../src/game/calendar.js'
import { collectFind } from '../src/game/collections.js'
import { investigate } from '../src/game/chapters.js'

function terraceSpots(s) {
  const {layout,horizon}=viewport(320,482,1)
  const spots=new Map()
  terraceDiscoveries(s,layout,{x:layout.centre,y:horizon,date:calendar(s.elapsed)},spots)
  return spots
}

test('garden discoveries respect chapter III, its pressed flower and the current flood tide',()=>{
  const s={plot:1,built:{},journal:{cup:0,bottle:0,shell:0},elapsed:DAY}
  assert.equal(terraceSpots(s).size,0)
  s.trial=true
  assert.deepEqual([...terraceSpots(s).keys()],['herb'])
  assert.ok(investigate(s,'herb',false))
  s.elapsed=2*DAY-6*60000 // Spring, 13:30
  assert.equal(terraceSpots(s).size,0)
  s.plot=2
  s.elapsed=5*DAY-6.5*60000 // Summer, 13:00
  assert.equal(terraceSpots({...s,elapsed:s.elapsed-1}).size,0)
  assert.deepEqual([...terraceSpots(s).keys()],['bloom1'])
  assert.equal(terraceSpots({...s,elapsed:s.elapsed+6*60000}).size,0)
  assert.ok(collectFind(s,'bloom1',false))
  assert.equal(terraceSpots(s).size,0)
})

test('only a finished hive offers a daytime observation, once per season including winter',()=>{
  const s={plot:1,built:{},jobs:{hive:2*DAY},elapsed:DAY-5*60000}
  assert.equal(terraceSpots(s).size,0)
  s.built.hive=2*DAY
  for(let season=0;season<4;season++) {
    s.elapsed=(3+season*5)*DAY-12.5*60000 // 07:00
    const key='bee'+season
    assert.equal(terraceSpots({...s,elapsed:s.elapsed-1}).size,0)
    assert.deepEqual([...terraceSpots(s).keys()],[key])
    assert.equal(terraceSpots({...s,elapsed:s.elapsed+12*60000}).size,0)
    assert.ok(collectFind(s,key,false))
    assert.equal(terraceSpots(s).size,0)
  }
})

function coastSpots(journal,date,time=0) {
  const view=viewport(320,482,1)
  const world={...view,x:view.layout.centre,y:view.horizon}
  const pixels={rect(){},oval(){},line(){},glow(){},poly(){}}
  const spots=new Map()
  west(pixels,world,{date},journal,spots)
  strand(pixels,world,{date,time},journal,spots)
  return spots
}

test('shell glints pulse independently, stay still without motion and leave with the find',()=>{
  const low={tide:2,season:0,phase:3}
  const j={bottle:0,beach0:0}
  function glints(time,motion) {
    const lights=[]
    const ctx={save(){},restore(){}}
    const pixels={ctx,rect(){},glow(x,y){lights.push({x,y,alpha:ctx.globalAlpha})}}
    discoveryGlints(pixels,coastSpots(j,low),{time,motion})
    return lights
  }
  const [white,rare]=glints(0,true)
  assert.notEqual(white.alpha,rare.alpha)
  assert.notDeepEqual(glints(0,true),glints(1,true))
  assert.deepEqual(glints(0,false),glints(1,false))
  j.shell=1
  assert.deepEqual(glints(0,true),[rare])
  j.rare0=2
  assert.deepEqual(glints(0,true),[])
})

test('the floating target follows the cork and disappears with the tide',()=>{
  const j={cup:0}
  const high={season:2,tide:0}
  const first=coastSpots(j,high).get('bottle')
  assert.equal(coastSpots(j,high,Math.PI/4).get('bottle').y,first.y+1)
  assert.equal(coastSpots(j,{...high,tide:1}).size,0)
  j.bottle=1
  assert.deepEqual([...coastSpots(j,high).keys()],['post2'])
  j.post2=2
  assert.equal(coastSpots(j,high).size,0)
})

test('the rare shell stays separately reachable through both steps of the investigation',()=>{
  const j={copies:0,shell:0,beach1:0}
  const low={tide:2,season:1,phase:3}
  for(const key of ['steps','rubbing']) {
    const spots=coastSpots(j,low)
    const stairs=spots.get(key), shell=spots.get('rare1')
    assert.ok(stairs.x+stairs.width/2<shell.x-shell.width/2)
    j[key]=1
  }
  assert.deepEqual([...coastSpots(j,low).keys()],['rare1'])
})

test('only outstanding night observations and the unsolved low-tide gate are interactive',()=>{
  const j={scope:0}
  const night={night:true,tide:0,season:3}
  assert.equal(coastSpots(j,{...night,phase:3}).size,0)
  for(const [phase,key] of [[1,'ladder'],[2,'sky3'],[3,'keel']]) {
    assert.deepEqual([...coastSpots(j,{...night,phase}).keys()],[key])
    j[key]=1
    assert.equal(coastSpots(j,{...night,phase}).size,0)
  }
  j.echo=2
  assert.deepEqual([...coastSpots(j,{tide:2,drop:6}).keys()],['ruins'])
  j.ruins=3
  assert.equal(coastSpots(j,{tide:2,drop:6}).size,0)
})

test('the hand stays on the inboard shaft throughout the stroke', () => {
  for(let i=0;i<48;i++) {
    const {dx,dy,handX,handY}=oarPose(i*Math.PI/24/2.4,true)
    // The rowlock is one pixel to the left and two above the keeper's origin.
    assert.ok(Math.abs((handX+1)*dy-(handY+2)*dx)<1e-8)
    assert.ok(handX< -1 && handY< -2 && dx>0 && dy>0)
  }
})

test('the approach leaves room for the oar at the light and for a cast off the beach', () => {
  for(const [width,height] of [[320,482],[360,305],[480,186],[568,224],[844,294],[1280,748]]) {
    const view=viewport(width,height)
    const {anchorage,tip,base,y}=bayLayout(view)
    // Five pixels of drift, 28 from the oar, plus the rim of the lantern.
    assert.ok(anchorage+5+28+4<tip)
    assert.ok(anchorage-5-51>49)
    assert.ok(base>y+35+6 && base<view.h)
  }
})

test('the seat follows the third breakwater rock and leaves the boots clear of the lamp', () => {
  for(const [width,height] of [[320,482],[390,758],[568,224],[1280,748],[1920,748]]) {
    const view=viewport(width,height)
    const {seat,tip,base}=bayLayout(view)
    const rocks=Math.ceil((view.w-tip)/14)
    const third=base+Math.round(44/rocks)
    assert.ok(seat.x-19>tip+3)
    assert.equal(seat.x,tip+28)
    assert.equal(seat.y+5,third)
  }
})

test('the lower pair of frames clears the lamp and the chart table stays on the desk', () => {
  for(const [width,height,header] of [[320,482,82],[360,305,0],[480,186,0],[568,178,0],[844,248,0],[1280,748,104],[480,420,102]]) {
    const view=viewport(width,height)
    const skyInset=Math.ceil(header*view.h/height)
    const {x,y,pane,wallTop,wallScale,table}=chartLayout({...view,skyInset})
    assert.ok(wallTop-2>=skyInset && wallTop+64*wallScale<y-51)
    assert.ok(pane.x+pane.width<x-66*wallScale)
    assert.ok(table.x===x && table.y>=y-30 && table.y<=y+12)
    assert.ok(table.x+table.width/2<view.w && table.x-table.width/2>0)
  }
})

test('the chart cabinet and the roll basket stay beside the desk at either side of the narrow layout', () => {
  for(let w=276;w<=550;w++) {
    const {x,shelfX,shelfScale,rollsX}=chartLayout({w,h:284})
    assert.ok(shelfX>x+93 && shelfX+70*shelfScale<=w-3)
    assert.ok(rollsX+13>=0 && rollsX+45<x-93)
  }
})

test('all constellations and the optional star chart clear the clock and each other', () => {
  for(const [width,height,header] of [[568,224,0],[844,294,0],[320,484,82],[390,760,82],[1280,748,104]]) {
    const view=viewport(width,height)
    const skyInset=Math.ceil(header*view.h/height)
    for(const {points} of Object.values(constellations)) {
      const {x,y,scale,chartX,chartY}=skyLayout({...view,skyInset},points)
      assert.ok(chartY-6>=skyInset && chartX+38<=view.w)
      for(const [a,b] of points) {
        const px=Math.round(x+a*3*scale), py=Math.round(y+b*2.7*scale)
        assert.ok(py-7>=skyInset && py+7<view.horizon-56)
        assert.ok(px>=7 && px+7<chartX-37)
      }
    }
  }
})

test('panning stops at both edges and resets at native zoom', () => {
  for(const size of [320,390,844,1920,3440]) {
    for(const zoom of [1,1.25,1.5]) {
      const travel=size*(zoom-1)/2
      assert.equal(clampPan(9999,size,zoom),travel)
      assert.equal(Math.abs(clampPan(-9999,size,zoom)),travel)
      assert.equal(clampPan(travel/2,size,zoom),travel/2)
    }
  }
})

test('coast reaches beyond the frame while the pier and light fit at 100%', () => {
  for(const [width,height] of [[320,472],[390,748],[844,342],[1440,846],[3440,1350]]) {
    for(const pier of [0,1,5]) {
      const { w,h,layout,horizon }=viewport(width,height,pier)
      assert.ok(layout.centre>w/2)
      assert.ok(layout.centre+layout.end>7)
      assert.ok(layout.centre+layout.width-layout.originX>w+7)
      assert.ok(layout.height-layout.originY+horizon>h+3)
      assert.ok(horizon>153 && horizon+layout.waterline+3<h)
    }
  }
})
