import test from 'node:test'
import assert from 'node:assert/strict'
import { drawCamp } from '../src/art/campfire.js'
import { firelight } from '../src/art/hearth.js'
import { fire } from '../src/art/interior.js'
import { drawKeeper } from '../src/art/keeper.js'
import { drawTerrace } from '../src/art/terrace.js'
import { animate } from '../src/art/motion.js'
import { createSceneFrame, viewport } from '../src/sceneFrame.js'
import { chimney } from '../src/art/anchors.js'

// Record both brushes in logical coordinates, before rasterisation.
function paint(fine,draw) {
  const marks=[]
  const mark=(color,x,y)=>marks.push({color,x,y})
  const ctx={save(){},restore(){},translate(){},scale(){},rotate(){},drawImage(){},clearRect(){}}
  const p={ctx,rect:mark,line:mark,poly:mark,oval:mark,glow(){}}
  if(fine) p.fine=p
  draw(p)
  return marks
}

const view=viewport(1440,900)
const frame=createSceneFrame(4.3).step(0,view,{motion:true,elapsed:935000,light:90,levels:{lens:3}})
const world={...view,x:frame.x,y:frame.y,waves:{swells:[],ripples:[]}}
const shed={built:{smokehouse:0},jobs:{},smokeUntil:1000000}

test('grates, the front stones and the chimney lip stay above the fire and smoke',()=>{
  function behind(marks,back,front) {
    const last=marks.findLastIndex(m=>m.color===back)
    assert.ok(last>=0 && last<marks.findIndex(m=>m.color===front),back+' behind '+front)
  }
  for(const fine of [false,true]) {
    behind(paint(fine,p=>fire(p,0,0,1.67)),'#ffbf56','#201620')
    behind(paint(fine,p=>firelight(p,{stove:0,floor:35},1)),'#fc7521','#100e1d')
    const camp=paint(fine,p=>drawCamp(p,world,{...frame,fire:true}))
    const front=camp.findIndex(m=>m.x===-8 && m.y===2 && m.color===(fine?'#171925':'#11192a'))
    const log=camp.findLastIndex(m=>m.color===(fine?'#f28937':'#e78a3e'))
    assert.ok(log>=0 && front>log)
    behind(paint(fine,p=>drawTerrace(p,shed,view.layout,frame)),'#ede6cf','#cea57b')
  }
})

test('reversing the crosswind moves flames, sparks and smoke to the other side',()=>{
  for(const fine of [false,true]) {
    const samples=[-1,0,1].map(crosswind=>{
      const f={...frame,fire:true,wind:1,crosswind,storm:1}
      const camp=paint(fine,p=>drawCamp(p,world,f))
      const hut=paint(fine,p=>drawTerrace(p,shed,view.layout,f))
      const pipe=paint(fine,p=>drawKeeper(p,world,f,{
        action:'pipe',x:0,y:0,age:4.3,look:0,breath:0,lift:0,handX:-10,handY:-9,
      }))
      const smoke=m=>m.color.startsWith('#e2e4ea')
      assert.ok(pipe.findLastIndex(smoke)<pipe.findIndex(m=>!smoke(m)))
      const sea=paint(fine,p=>animate(p,world,{width:1},f))
      const house=sea.filter(m=>m.color===(fine?'#ddc4c9ba':'#eecbce'))
      assert.equal(house.length,8)
      assert.ok(house.every(m=>m.y<world.y+chimney.y-5))
      return [
        camp.filter(m=>m.color===(fine?'#ff5219':'#ff9222')),
        camp.filter(m=>m.color==='#ff952e'),
        camp.filter(m=>m.color==='#c5bfbd33'),
        hut.filter(m=>m.color==='#ede6cf'),
        pipe.filter(smoke),
        house,
      ].map(marks=>{
        assert.ok(marks.length)
        return marks.reduce((sum,m)=>sum+m.x,0)/marks.length
      })
    })
    const [left,still,right]=samples
    still.forEach((x,i)=>assert.ok(left[i]<x && x<right[i]))
  }
})
