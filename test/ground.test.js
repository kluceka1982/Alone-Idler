import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chip, flagstone, knot, strata } from '../src/art/ground.js'
import { quarterGrid } from '../src/art/pixels.js'

function strokes(paint) {
  const marks=[]
  const raster={}
  for(const name of ['poly','line','rect','oval']) raster[name]=(colour,...coords)=>{
    assert.ok(coords.every(Number.isFinite))
    marks.push([name,colour,...coords])
  }
  paint(quarterGrid(raster))
  return marks
}

test('rock seams keep their coordinates when the tide wets the face',()=>{
  const face=(seed,wet)=>strokes(p=>strata(p,-18,-3,4,-4,-7,42,seed,wet))
  const dry=face(851,false),wet=face(851,true)
  const geometry=marks=>marks.map(([kind,,...points])=>[kind,...points])
  assert.notDeepEqual(dry,wet)
  assert.deepEqual(geometry(dry),geometry(wet))
  assert.notDeepEqual(geometry(dry),geometry(face(852,false)))
  assert.deepEqual(dry,face(851,false))
  assert.ok(dry.some(([kind,,...points])=>kind==='line' && points.at(-1)===1))
})

test('the smallest stone faces omit seams while paving and wood retain single pixel edges',()=>{
  assert.deepEqual(strokes(p=>strata(p,0,0,1,1,-1,2,34)),[])
  for(const paint of [
    p=>chip(p,1,2,.75,.5,'#675445','#ddbc8b'),
    p=>flagstone(p,-3,6,2.75,4,0),
    p=>knot(p,14,9,1.25),
  ]) {
    const marks=strokes(paint)
    assert.ok(marks.some(([kind,,...points])=>kind==='line' && points.at(-1)===1))
    assert.ok(marks.every(([kind,,...points])=>kind!=='rect' || points.slice(-2).every(n=>n>0)))
  }
})
