import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drawKeeper, drawWoodcutter, keeperPose } from '../src/art/keeper.js'
import { drawCat, drawCoastCat, dozingCat } from '../src/art/cat.js'
import { arm, boot, hand, jersey, portrait } from '../src/art/roomKeeper.js'
import { feedingAt } from '../src/art/gulls.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { tasks } from '../src/game/rules.js'

// The actors share a canvas with rain, fireflies and spray. Check every
// coordinate and make sure no transform or transparency escapes the drawing.
function brush() {
  const stack=[]
  const finite=(...args)=>assert.ok(args.every(Number.isFinite))
  const paint=(color,...args)=>finite(...args)
  const ctx={
    globalAlpha:1,translate:finite,scale:finite,rotate:finite,
    save(){ stack.push(this.globalAlpha) },
    restore(){ this.globalAlpha=stack.pop() },
  }
  const fine={ctx,rect:paint,oval:paint,poly:paint,line:paint,glow:(x,y,r)=>finite(x,y,r)}
  return {...fine,fine,check(){
    assert.equal(stack.length,0)
    assert.equal(ctx.globalAlpha,1)
  }}
}

test('4× work strokes and overlapping throws leave the foreground ready for weather',()=>{
  const world=viewport(390,844,1)
  const scene=createSceneFrame()
  const p=brush()
  for(const task of ['wood','light','fish','feed']) {
    const seconds=tasks[task]?.seconds??10
    for(let i=0;i<seconds*24;i++) {
      const t=i/24
      const state={task:task==='feed'?null:task,progress:1000*t,motion:true,elapsed:90000,light:84,levels:{lens:2}}
      const frame=scene.step(1000/24,world,state)
      const pose=Object.freeze(keeperPose(state,world.layout,t,task==='feed' && feedingAt(t,50)))
      if(task==='wood') drawWoodcutter(p,pose,frame)
      else drawKeeper(p,frame,frame,pose)
      p.check()
    }
  }
})

test('the hammer stays in the grip throughout the swing on both grids',()=>{
  const world=viewport(390,844,1)
  const frame=createSceneFrame().step(0,world,{elapsed:90000,light:84,levels:{lens:2}})
  for(const fine of [false,true]) for(const hit of [0,.5,1]) {
    const p=brush(),order=[]
    if(!fine) delete p.fine
    const pen=p.fine??p
    const pose={action:'inspect',breath:0,handX:-10,handY:-10-Math.round(6*hit),hit,x:0,y:0}
    pen.line=(colour,x,y)=>{
      if(colour==='#ffbe56') {
        assert.deepEqual([x,y],[pose.handX,pose.handY])
        order.push('shaft')
      }
    }
    pen[fine?'oval':'rect']=colour=>{
      if(colour===(fine?'#e3a167':'#d59c6d')) order.push('fingers')
    }
    drawKeeper(p,frame,frame,pose)
    assert.deepEqual(order,['shaft','fingers'])
    p.check()
  }
})

test('the line and float follow the crosswind from the pier and the boat',()=>{
  const world=viewport(390,844,1)
  const state={task:'fish',progress:500*tasks.fish.seconds,motion:true,elapsed:90000,light:84,levels:{lens:2}}
  const frame=createSceneFrame().step(0,world,state)
  for(const fine of [false,true]) for(const waterY of [undefined,7]) {
    const pose={...keeperPose(state,world.layout,0),waterY}
    function cast(crosswind,wind=1) {
      const p=brush(),points=[]
      if(!fine) delete p.fine
      const pen=p.fine??p
      pen.line=(colour,x,y,a,b)=>{
        if(colour.startsWith('#fff0bc')) points.push([a,b])
      }
      drawKeeper(p,frame,{...frame,crosswind,wind},pose)
      assert.equal(points.length,2)
      return points
    }
    const still=cast(0),left=cast(-1),right=cast(1)
    assert.deepEqual(still,cast(1,0))
    for(let i=0;i<2;i++) {
      assert.ok(left[i][0]<still[i][0] && still[i][0]<right[i][0])
      assert.equal(left[i][1],right[i][1])
    }
  }
})

test('the tower and rooms paint the same fine features in their own coordinate systems',()=>{
  function strokes(draw,grid) {
    const p=brush(),marks=[],moves=[]
    if(grid!=='tower') delete p.fine
    if(grid==='room') p.density=4
    p.gradient=()=> 'shade'
    p.ctx.translate=(x,y)=>moves.push([x/(p.density??1),y/(p.density??1)])
    for(const key of ['rect','line','poly','oval']) p[key]=(...args)=>marks.push([key,...args])
    draw(p)
    p.check()
    return {marks,moves}
  }
  for(const draw of [
    p=>portrait(p,{head:.4,brim:.25,action:'listen'}),
    p=>{boot(p,6,9);arm(p,jersey,0,0,5,12,16,14);hand(p,16,14)},
    ...['sleep','walk','gaze','jump','startle','tail'].map(action=>
      p=>drawCat(p,{x:7,y:12,dir:-1,action,focus:.5},2)),
  ]) {
    const room=strokes(draw,'room')
    assert.deepEqual(strokes(draw,'tower'),room)
    assert.notDeepEqual(strokes(draw,'classic').marks,room.marks)
  }
})

test('looking back mirrors just the head, even when the cat is small and tucked in',()=>{
  for(const scale of [.65,1]) {
    const p=brush(),moves=[]
    let facing=1
    const stack=[]
    p.ctx.save=()=>stack.push(facing)
    p.ctx.restore=()=>{facing=stack.pop()}
    p.ctx.translate=x=>moves.push(x)
    p.ctx.scale=x=>{facing*=x}
    let tail
    p.line=()=>{tail=facing}
    drawCoastCat(p,{x:0,y:0},{action:'sleep',x:10,y:15,dir:1,tucked:true,lookBack:1,scale},0)
    assert.deepEqual(moves,[10,4*scale])
    assert.equal(tail,1)
    assert.equal(stack.length,0)
  }
})

test('4× cat drawing preserves each resting, travel and thunder pose',()=>{
  const p=brush()
  const room={...p.fine,density:4}
  for(const action of ['watch','sit','walk','jump','wash','gaze','sleep','stretch','startle','tail','stalk']) {
    for(const dir of [-1,1]) for(const focus of [0,.5,.9,1]) {
      const cat=Object.freeze({x:20,y:32,dir,action,focus})
      drawCat(room,cat,focus*4.6)
      if(['sit','walk','sleep','jump','stalk'].includes(action)) {
        drawCoastCat(p,{x:10,y:15},{...cat,flight:focus,paw:action==='sit',press:focus},focus)
      }
      if(action==='sleep') {
        dozingCat(room,focus)
        const rolling={...cat,roll:focus,stone:{x:cat.x,y:cat.y+2}}
        for(const brush of [p,p.fine]) drawCoastCat(brush,{x:10,y:15},rolling,focus)
      }
      p.check()
    }
  }
})
