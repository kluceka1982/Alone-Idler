import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newGame } from '../src/game/state.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { feedingAt } from '../src/art/gulls.js'
import { gullVisit, gullLayer, gullKeeper, drawVisit, drawCatGull, beachGulls } from '../src/art/gullFlight.js'
import { gullSize, SILVER, JUVENILE, BLACK_BACK } from '../src/art/gullPlumage.js'

const state={...newGame(0),motion:true,elapsed:990000}
const world=viewport(1440,900,1)
const calm=createSceneFrame().step(0,world,state)
const bench=Object.freeze({x:world.layout.benchX,y:19,breath:0})
const cast=Object.freeze({task:'fish',onPier:true,phase:.6,fish:0,x:world.layout.end+18,y:85})
const visit=(time,keeper=bench,cat=null,overrides={})=>
  gullVisit({...calm,time,...overrides},keeper,cat,state)

test('three coastal gulls at 80% share ten encounters without adding a second flock',()=>{
  assert.deepEqual([SILVER,JUVENILE,BLACK_BACK].map(id=>Math.round(gullSize(id)*1000)),[800,688,896])
  const cat={onPier:true,gull:{age:6}}
  const dusk={date:{...calm.date,hours:18}}
  const feeding={feeding:feedingAt(1.4,1)}
  const scenes=[
    [visit(1,feeding),'feed',[BLACK_BACK]],
    [visit(1,bench,cat),'cat',[SILVER,BLACK_BACK]],
    [visit(3,cast),'angler',[SILVER,JUVENILE]],
    [visit(4),'post',[JUVENILE,BLACK_BACK]],
    [visit(18),'bath',[JUVENILE,BLACK_BACK]],
    [visit(26,bench,null,{wind:.5}),'wind',[SILVER,JUVENILE]],
    [visit(34),'tower',[JUVENILE,BLACK_BACK]],
    [visit(48),'shell',[SILVER,BLACK_BACK]],
    [visit(7,bench,null,dusk),'evening',[JUVENILE]],
    [visit(87),'guest',[SILVER,BLACK_BACK]]
  ]
  for(const [v,key,distant] of scenes) {
    assert.equal(v.key,key)
    assert.deepEqual(v.distant,distant,key)
    assert.ok(v.alpha>0)
  }
  assert.deepEqual(visit(1,{feeding:feedingAt(1.7,10)}).distant,[])
  assert.deepEqual(visit(13).distant,[SILVER,JUVENILE,BLACK_BACK])
})

test('visits respect fixed motion, the occupied bench, weather, the tide and the gallery',()=>{
  assert.deepEqual(visit(87,bench,null,{motion:false}),visit(23,bench,null,{motion:false}))
  assert.notEqual(visit(87,bench,{place:'bench'}).key,'guest')
  assert.notEqual(visit(4,bench,{onPier:true}).key,'post')
  assert.notEqual(visit(48,bench,null,{date:{...calm.date,tide:0}}).key,'shell')
  assert.notEqual(visit(34,{task:'light'}).key,'tower')
  assert.equal(visit(18,bench,null,{wildlife:{pierGull:false,gulls:0}}).alpha,0)
  assert.equal(gullLayer(visit(29)),'sea')
  assert.equal(gullLayer(visit(34)),'front')
  assert.equal(gullLayer(visit(3,cast)),'pier')
  assert.ok(gullKeeper(bench,visit(87)).x>bench.x)
  assert.equal(gullKeeper(bench,visit(4)),bench)
})

test('gull poses leave weather and lighting brushes balanced at both resolutions',()=>{
  const stack=[]
  const check=(...args)=>{if(!args.every(Number.isFinite)) assert.fail('invalid gull coordinates')}
  const mark=(color,...args)=>check(...args)
  const ctx={globalAlpha:.7,translate:check,scale:check,rotate:check,beginPath(){},clip(){},rect:check,
    save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()}}
  const brush={ctx,line:mark,rect:mark,oval:mark,poly:mark}
  const coast={...world,x:calm.x,y:calm.y}
  for(const fine of [undefined,brush]) {
    const p={...brush,fine}
    for(let time=0;time<94;time+=.5) {
      const frame={...calm,time,wind:.4}
      const v=visit(time,bench,null,frame)
      drawVisit(p,coast,frame,gullKeeper(bench,v),v)
      if(time<12) {
        drawVisit(p,coast,frame,cast,visit(time,cast))
        drawVisit(p,coast,frame,bench,visit(time,bench,null,{date:{...calm.date,hours:18}}))
        drawCatGull(p,coast,{x:0,y:85,age:time,landing:time<2,flight:0})
        beachGulls(p,coast,frame)
      }
      assert.equal(stack.length,0)
      assert.equal(ctx.globalAlpha,.7)
    }
  }
})
