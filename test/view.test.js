import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampPan } from '../src/view.js'
import { viewport } from '../src/sceneFrame.js'
import { skyLayout } from '../src/art/cliffs.js'
import { constellations } from '../src/game/cliffs.js'
import { bayLayout, oarPose } from '../src/art/bay.js'
import { chartLayout } from '../src/art/chartroom.js'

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
