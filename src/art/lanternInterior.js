import { lightOn } from '../game/lights.js'
import { brushes } from './lanternProps.js'
import { drawDetail } from './lanternDecor.js'
import { boardUnit as unit } from './lanternCamera.js'
import { halo } from './fresnel.js'
import { random } from '../random.js'

// Recesses in the ceiling follow the window posts. The floor stays on the
// perspective grid, even when a tall phone shows a lot more of the ceiling.
export const furnitureScale=w=>Math.min(w/800,.78)
export const chairSpot=w=>({x:w*594/800,y:127*unit,zoom:1,depth:.11})

function group(c,w,x,y,draw,scale=furnitureScale(w)) {
  c.save()
  c.translate(w*x/800,(y-195)*unit)
  c.scale(scale,scale)
  c.translate(-x,-y)
  draw()
  c.restore()
}

export function grain(c,{w,bottom,floorWidth},shown) {
  c.save()
  c.scale(w/800,unit)
  c.translate(0,-195)
  for(let y=0;y<bottom/unit-65;y+=165){
    c.save()
    c.translate(0,y)
    drawDetail(c,'grain')
    c.restore()
  }
  c.restore()
  if(shown('wovenMat')) {
    c.save()
    c.translate((w-floorWidth)/2,0)
    c.scale(floorWidth/800,unit)
    c.translate(0,-195)
    drawDetail(c,'wovenMat')
    c.restore()
  }
}

export function trim(c,{w,top},f,shown) {
  c.save()
  c.scale(w/800,1)
  // Divide at the horizon to keep the rail at the height of the hands.
  for(const upper of [true,false]){
    c.save()
    c.beginPath()
    c.rect(0,upper?-top:0,800,upper?top:67)
    c.clip()
    c.scale(1,upper?top/195:unit)
    c.translate(0,-195)
    drawDetail(c,'frame')
    if(upper && shown('towerChains')){
      drawDetail(c,'towerChains')
      c.translate(800,0)
      c.scale(-1,1)
      drawDetail(c,'towerChains')
    }
    c.restore()
  }
  c.restore()
  const scale=Math.min(furnitureScale(w),top/150)
  function hang(key,x,y,mirror=false) {
    if(!shown(key)) return
    c.save()
    c.translate((mirror?800-x:x)*w/800,(y-195)*top/195)
    c.scale(mirror?-scale:scale,scale)
    c.translate(-x,-y)
    drawDetail(c,key)
    if(key==='towerClock') {
      const {path,oval}=brushes(c)
      for(const [a,r] of [[f.hour*Math.PI/6,6],[f.hour*Math.PI*2,9]])
        path('#351c27',1.48,x-Math.sin(a)*2,y+Math.cos(a)*2,x+Math.sin(a)*r,y-Math.cos(a)*r)
      oval('#ffc967',x,y,1.1)
    }
    c.restore()
  }
  for(const mirror of [false,true]){
    hang('towerWeights',42,72,mirror)
    hang('towerIvy',4,74,mirror)
  }
  hang('towerHerbs',739,69)
  hang('towerHat',64,76)
  hang('barometer',175,106)
  hang('towerClock',625,106)
  c.save()
  c.scale(w/800,unit)
  c.translate(0,-195)
  const {path,box}=brushes(c)
  const rand=random(847)
  c.globalAlpha=f.sky.daylight
  const beam=c.createLinearGradient(0,75,0,346)
  beam.addColorStop(0,'#fff3b617')
  beam.addColorStop(.5,'#ffc76c32')
  beam.addColorStop(1,'#fff7cd03')
  path(beam,0,487,55,602,61,456,369,297,355)
  path('#fff9b913',0,682,93,708,111,526,375,503,376)
  c.globalAlpha=.35+.65*f.sky.daylight
  const t=f.motion?f.time:0
  for(let j=0;j<135;j++){
    const x=rand(70,730),y=rand(70,310)+Math.sin(j+t*.5)*3
    box(j%4?'#ffe9a474':'#fff7c5ad',x+Math.cos(j+t*.2)*4,y,rand(4,12)*.1,.85)
  }
  c.restore()
}

export function fitRoom(c,{w},f,shown,queue,scene) {
  // The furniture and everything resting on it scale about the same foot.
  const draw=key=>{if(shown(key)) drawDetail(c,key)}
  const lamp=key=>{if(shown(key)) drawDetail(c,key,lightOn(f.fixtureLights,key))}
  const layer=(depth,x,y,paint)=>queue.push({depth,draw:()=>group(c,w,x,y,paint)})
  if(shown('chartDesk') || shown('chartCase')) layer(.02,92,317,()=>{
    draw('chartDesk')
    draw('deskChart')
    if(scene?.room!=='lantern' || scene.action!=='write') draw('deskJournal')
    lamp('deskLamp')
    draw('deskCompass')
    draw('deskQuill')
    draw('chartCase')
  })
  if(shown('towerShelf')) layer(-.12,753,305,()=>{
    draw('towerShelf')
    draw('towerShip')
    draw('towerPhoto')
    draw('towerJug')
  })
  if(shown('towerRug') || shown('towerChair')) layer(.04,594,317,()=>{
    draw('towerRug')
    draw('towerChair')
    draw('towerThrow')
  })
  if(shown('teaTable')) layer(.13,680,319,()=>{
    draw('teaTable')
    draw('towerBooks')
    lamp('teaLight')
    if(!shown('towerCup') || scene?.room==='lantern' && scene.action==='tea') return
    draw('towerCup')
    const t=f.motion?f.time:0
    const {box}=brushes(c)
    for(let j=0;j<3;j++)for(let i=0;i<27;i++){
      const x=664+j*2+Math.sin(i*.28+j+t)*2
      box('#ffefcb6c',x,256-i*.72,1.45,1.15)
    }
  })
  if(shown('towerBasket')) layer(.38,718,368,()=>{
    draw('towerBasket')
  })
  if(shown('towerYarn')) layer(.72,718,368,()=>draw('towerYarn'))
  if(shown('slippers')) layer(.48,580,350,()=>draw('slippers'))
  if(shown('polishingRoll')) layer(.01,509,305,()=>draw('polishingRoll'))
  if(shown('towerTools') || shown('coil')) layer(.86,46,375,()=>{
    c.translate(5,32)
    c.scale(.88,.938)
    draw('towerTools')
    draw('coil')
  })
  if(shown('stairLight')) layer(.7,166,370,()=>lamp('stairLight'))
}

export function localLights(c,{w},f,shown){
  const night=1-f.sky.daylight
  c.save()
  c.globalCompositeOperation='screen'
  function glow(key,ax,ay,x,y,r) {
    if(!shown(key) || !lightOn(f.fixtureLights,key)) return
    group(c,w,ax,ay,()=>{
      c.globalAlpha=.22+night*.67
      halo(c,x,y,r,'#ff7b206b')
      halo(c,x,y,r*.54,'#ffb73a74')
      halo(c,x,y,18,'#ffba3f8e')
      c.globalAlpha=.6*night
      c.translate(x,y+30)
      c.scale(1,.32)
      halo(c,0,0,r,'#ff912676')
    })
  }
  glow('deskLamp',92,317,34,215,82)
  glow('teaLight',680,319,690,255,86)
  glow('stairLight',166,370,161,369,46)
  c.restore()
}
