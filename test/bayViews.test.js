import { test } from 'node:test'
import assert from 'node:assert/strict'
import { eveningGlint, mooredBob, pierReflection } from '../src/art/bay.js'
import { seaState, waterLight } from '../src/art/sea.js'
import { sunset } from '../src/game/bay.js'

test('the moored boat moves on both grids without changing the mean waterline',()=>{
  const sea=seaState({wind:.25,surf:.2})
  for(const fine of [false,true]) {
    const height=(time,motion=true)=>mooredBob({time,motion},sea,fine)
    const up=height(Math.PI/3.2)
    assert.ok(up>0 && up<=1)
    assert.equal(height(3*Math.PI/3.2),-up)
    assert.equal(height(1,false),0)
    if(fine) assert.ok(up<1 && Number.isInteger(up*4))
  }
})

test('the breakwater shelters the inner lamp while the outer lamp follows the swell',()=>{
  const c={wind:.8,crosswind:-1,surf:.85,sky:{daylight:0}}
  const sea=Object.freeze(seaState(c)),open=waterLight(c,sea)
  const inner=pierReflection(c,sea,300,180,true)
  assert.ok(inner.ripple<open.ripple && Math.abs(inner.drift)<Math.abs(open.drift))
  assert.equal(inner.lamp,open.lamp)
  assert.deepEqual(pierReflection(c,sea,104,180,true),open)
  assert.deepEqual(pierReflection(c,sea,300,180,false),open)
})

test('the warm glint follows seasonal sunset and fades in cloud and lightning',()=>{
  for(const extension of [0,1.5,-1.5]) {
    const end=19+extension
    const light=(hours,direct=1,flash=0)=>eveningGlint({date:{hours,extension},sky:{direct},flash})
    for(let hours=0;hours<24;hours+=.25) {
      if(!sunset({hours,extension})) assert.equal(light(hours),0)
    }
    assert.ok(light(end)>light(end,.3))
    assert.equal(light(end,0),0)
    assert.equal(light(end,1,1),0)
  }
})
