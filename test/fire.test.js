import test from 'node:test'
import assert from 'node:assert/strict'
import { campLight, drawCamp } from '../src/art/campfire.js'
import { drawPastimeSmoke } from '../src/art/leisure.js'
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
  const stack=[]
  const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
    translate(){},scale(){},rotate(){},drawImage(){},clearRect(){}}
  const mark=(color,x,y)=>marks.push({color,x,y,alpha:ctx.globalAlpha})
  const p={ctx,rect:mark,line:mark,poly:mark,oval:mark,glow:(x,y,r,color)=>mark(color,x,y)}
  if(fine) p.fine=p
  draw(p)
  return marks
}

const view=viewport(1440,900)
const frame=createSceneFrame(4.3).step(0,view,{motion:true,elapsed:935000,light:90,levels:{lens:3}})
const world={...view,x:frame.x,y:frame.y,waves:{swells:[],ripples:[]}}
const shed={built:{smokehouse:0},jobs:{},smokeUntil:1000000}

const watch={motion:true,light:90,levels:{lens:3},campfire:30000}
const sceneAt=elapsed=>createSceneFrame(4.3).step(0,view,{...watch,elapsed})
const camp=(fine,f)=>paint(fine,p=>drawCamp(p,world,f))
const spark=m=>['#ffe57d','#ff952e','#ff77185e'].includes(m.color)
const smoke=m=>['#c5bfbd33','#d6dbed15'].includes(m.color)
const flame=m=>['#ff5219','#ff5b1d','#ff9222'].includes(m.color)
const vapour=(fine,f,action)=>paint(fine,p=>drawPastimeSmoke(p,{
  action,age:4.3,lift:0,look:0,breath:0,handX:-10,handY:-9,
},f))

test('the first shower returns to embers, steam and then a full fire on the island clock',()=>{
  const rain=sceneAt(209199),embers=sceneAt(209200),steam=sceneAt(211200),dry=sceneAt(215200)
  assert.equal(rain.fire,false)
  assert.ok(embers.fire && steam.fire && dry.fire)
  assert.equal(campLight(embers).heat,0)
  assert.equal(campLight(dry).heat,1)
  for(const fine of [false,true]) {
    const [wet,first,rising,full]=[rain,embers,steam,dry].map(f=>camp(fine,f))
    assert.ok(!wet.some(m=>m.color==='#ff4818' || flame(m) || spark(m) || smoke(m)))
    assert.ok(first.some(m=>m.color==='#ff4818') && !first.some(flame) && !first.some(spark))
    assert.ok(rising.some(m=>m.color==='#ecf5ff69' && m.alpha>0))
    assert.ok(rising.filter(flame).length<full.filter(flame).length)
    assert.ok(rising.filter(spark).length<full.filter(spark).length)
    assert.equal(full.filter(spark).length,8)
    assert.ok(!full.some(m=>m.color==='#ecf5ff69'))
    assert.deepEqual(rising,camp(fine,sceneAt(211200)))
    assert.ok(!camp(fine,{...dry,motion:false}).some(m=>spark(m)||smoke(m)))
  }
})

test('airborne sparks, smoke and steam keep their course when the wind turns',()=>{
  const scene=createSceneFrame(4.3)
  const before=scene.step(0,view,{...watch,elapsed:2841984})
  const after=scene.step(16,view,{...watch,elapsed:2842000})
  assert.ok(before.crosswind>0 && after.crosswind<0)
  for(const fine of [false,true]) {
    const paths=f=>{
      const marks=camp(fine,f)
      return [marks.filter(smoke)[0],marks.filter(spark)[2],
        vapour(fine,f,'pipe')[0],vapour(fine,f,'tea')[0]]
    }
    const next=paths(after)
    paths(before).forEach(({x},i)=>assert.ok(Math.abs(next[i].x-x)<1.5))
  }
})

test('gusts flatten flames and snow shortens the flight of sparks without stopping the fire',()=>{
  const calm={...sceneAt(23205400),wind:0,snow:0,storm:0}
  for(const fine of [false,true]) {
    const clear=camp(fine,calm),windy=camp(fine,{...calm,wind:1}),snow=camp(fine,{...calm,snow:1})
    const top=(marks,kind)=>Math.min(...marks.filter(kind).map(m=>m.y))
    assert.ok(top(windy,flame)>top(clear,flame))
    assert.ok(snow.some(flame) && snow.some(spark))
    assert.ok(snow.filter(spark).length<clear.filter(spark).length)
    assert.ok(top(snow,spark)>top(clear,spark))
    const seat=overrides=>camp(fine,{...calm,frost:0,snowCover:0,...overrides}).find(m=>m.x===19 && m.y===-5).color
    assert.notEqual(seat({}),seat({frost:1}))
    assert.notEqual(seat({snowCover:.1}),seat({snowCover:.25}))
    assert.notEqual(seat({snowCover:.5}),seat({snowCover:1}))
  }
})

test('the two outdoor fires cast more light at dusk and the smokehouse only glows during a batch',()=>{
  const f=sceneAt(935000)
  for(const fine of [false,true]) {
    function glow(daylight,direct) {
      const current={...f,sky:{...f.sky,daylight,direct}}
      const hut=paint(fine,p=>drawTerrace(p,shed,view.layout,current))
      return [camp(fine,current).find(m=>m.color==='#ff8a253e').alpha,
        hut.find(m=>m.color==='#ff912a88').alpha]
    }
    const day=glow(1,1),cloud=glow(1,.25),night=glow(0,1)
    day.forEach((value,i)=>assert.ok(value<cloud[i] && cloud[i]<night[i]))
    const idle=paint(fine,p=>drawTerrace(p,{...shed,smokeUntil:0},view.layout,f))
    assert.ok(!idle.some(m=>m.color==='#ede6cf' || m.color==='#ff912a88'))
    for(let time=0;time<5;time+=.25) {
      const active=paint(fine,p=>drawTerrace(p,shed,view.layout,{...f,time}))
      const trail=active.filter(m=>m.color==='#ede6cf')
      assert.equal(trail.length,7)
      assert.ok(trail.some(m=>m.y>13) && trail.some(m=>m.y<6))
    }
  }
})

test('clear winter air reveals more vapour, mist and precipitation soften it',()=>{
  const summer={...sceneAt(935000),date:{...frame.date,season:1},sky:{...frame.sky,daylight:1}}
  const winter={...summer,date:{...frame.date,season:3}}
  for(const fine of [false,true]) {
    const samples=f=>{
      const house=paint(fine,p=>animate(p,world,{width:1},f))
      const plume=house.filter(m=>m.y<world.y+chimney.y-5 && m.x<world.x && m.x>world.x-100)
      return [plume[0],vapour(fine,f,'pipe')[0],vapour(fine,f,'tea')[0]]
    }
    const warm=samples(summer),cold=samples(winter)
    assert.notEqual(warm[0].color,cold[0].color)
    cold.forEach((m,i)=>assert.ok(m.alpha>warm[i].alpha))
    for(const weather of [{rain:1},{snow:1},{fog:1}]) {
      samples({...winter,...weather}).forEach((m,i)=>assert.ok(m.alpha<cold[i].alpha))
    }
  }
})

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
