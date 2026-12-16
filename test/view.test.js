import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clampPan } from '../src/view.js'
import { viewport } from '../src/sceneFrame.js'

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

test('coast reaches beyond the frame while the pier, sail and light fit at 100%', () => {
  for(const [width,height] of [[320,472],[390,748],[844,342],[1440,846],[3440,1350]]) {
    for(const pier of [0,1,5]) {
      const { w,h,layout,horizon }=viewport(width,height,pier)
      assert.ok(layout.centre>w/2)
      assert.ok(layout.centre+layout.end>7)
      assert.ok(layout.centre+layout.boatX>19)
      assert.ok(layout.centre+layout.width-layout.originX>w+7)
      assert.ok(layout.height-layout.originY+horizon>h+3)
      assert.ok(horizon>153 && horizon+layout.waterline+3<h)
    }
  }
})
