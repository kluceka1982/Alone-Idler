import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createGlassRain, dropsAt } from '../src/art/glass.js'
import { roomLayout } from '../src/art/study.js'

test('beads collect, join on contact, accelerate and leave a short trail at the frame',()=>{
  const run={start:5,lower:24,bottom:45,period:6,offset:0}
  const early=dropsAt(run,0.5), full=dropsAt(run,2.7)
  assert.equal(early.y,full.y)
  assert.ok(early.mass<full.mass && full.satellite>0)
  const before=dropsAt(run,3.81), after=dropsAt(run,3.83)
  assert.equal(before.mass+before.satellite,after.mass)
  assert.equal(after.satellite,0)
  assert.ok(before.y<run.lower && after.y>=run.lower)
  const later=dropsAt(run,4.03)
  assert.ok(later.y-after.y>after.y-dropsAt(run,3.63).y)
  const edge=dropsAt(run,4.3)
  assert.equal(edge.end,run.bottom)
  assert.ok(edge.end>edge.trail && edge.end-edge.trail<=12)
  assert.ok(dropsAt(run,5).trail>run.bottom)
})

test('the same animation time restores every bead without crossing wooden bars',()=>{
  for(const {pane} of [roomLayout(484,284),roomLayout(276,529)]) {
    const rain=createGlassRain(pane)
    const {width,height,rows,cols}=pane
    function render(draw,time) {
      const pixels=[]
      const ctx={globalAlpha:1}
      draw({ctx,rect(color,x,y,w=1,h=1) {
        pixels.push([color,x,y,w,h,ctx.globalAlpha])
        const top=Math.round(y), end=top+Math.round(h)
        assert.ok(x>=0 && x+w<=width && top>=0 && end<=height)
        for(let i=1;i<rows;i++) {
          const bar=Math.round(i*height/rows)
          assert.ok(end<=bar || top>=bar+3)
        }
        for(let i=1;i<cols;i++) {
          const bar=Math.round(i*width/cols)
          assert.ok(x+w<=bar-2 || x>=bar+(i%3===0?3:1))
        }
      }},time,1)
      assert.equal(ctx.globalAlpha,1)
      return pixels
    }
    const still=render(rain,0)
    assert.ok(still.length>0)
    for(let i=1;i<=240;i++) render(rain,i/24)
    assert.deepEqual(render(createGlassRain(pane),0),still)
  }
})
