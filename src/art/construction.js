import { lightOn } from '../game/lights.js'
import { strata } from './ground.js'
import { barrelFull, buildTime } from '../game/construction.js'
import { capacity } from '../game/supplies.js'
import { cliffsOpen } from '../game/cliffs.js'
import { windBearing } from '../game/weather.js'
import { plantWind } from './wind.js'
import { windEnergy } from './sea.js'
import { weatherBuffer } from './weatherLayer.js'
import { snowTint, winterDepth } from './winter.js'
import { slingDrop } from './anchors.js'
import { coastShed } from './coastSheds.js'
import { ashlar, foundation } from './shoreStone.js'
import { brassVane, cliffSign, crateStack, rainCask } from './coastFittings.js'
import { boardStack, cord, shedSite, survey, upgradeSite, upright } from './buildSite.js'
import { rivet, timber as beam } from './architecture.js'
import { rackTimber } from './cliffBuildings.js'
import { stepLantern } from './pathLanterns.js'

const ink='#191b28', timber='#89462b', edge='#e6a959', dark='#492a28'
const brass='#e49739', slate='#384352', gleam='#ffe49d'

export function phase(s,key) {
  if (s.built[key] !== undefined) return 5
  if (!s.jobs[key]) return 0
  const duration=buildTime(s,key)
  const f=(duration-(s.jobs[key]-s.elapsed))/duration
  return f<.2?1:f<.45?2:f<.75?3:4
}

export function post(p,x,y,h) {
  p.rect(ink,x-1,y-h,3,h+1)
  p.rect(timber,x,y-h+1,1,h-1)
  p.line(edge,x-1,y-h+1,x+1,y-h+1)
  if (p.fine) p.fine.rect('#f3c079',x-.5,y-h+2,.5,h-3)
}

export function boards(p,x,y,w) {
  if(p.fine && p.ctx?.drawImage) return boardStack(p,x,y,w)
  for (let i=0;i<3;i++) {
    const a=x+i%2*2,b=y-i*2
    p.rect(ink,a-1,b-2,w+2,3)
    p.rect(timber,a,b-1,w,1)
    p.rect(edge,a,b-2,w-1,1)
    p.rect('#f7cb81',a,b-1,2,1)
  }
}

export function surveySite(p,x,y,w) {
  if(p.fine && p.ctx?.drawImage) return survey(p.fine,x,y,w)
  for(const a of [x-w,x+w]) post(p,a,y,9)
  p.line(gleam,x-w,y-7,x,y-5)
  p.line(gleam,x,y-5,x+w,y-7)
  boards(p,x-w+2,y,2*w-6)
  p.line(ink,x+1,y-4,x+5,y-12,2)
  p.line(edge,x+1,y-4,x+5,y-12)
  p.line(ink,x+3,y-13,x+9,y-10,3)
  p.line('#adb5ba',x+3,y-13,x+9,y-10)
}

export function outbuilding(p,x,y,h,stage,snow,logs,lit=true) {
  if (!stage) return
  if(stage<5 && p.fine && p.ctx?.drawImage) return shedSite(p,x,y,h,logs!==undefined,stage,snow)
  const {rect,poly,line,oval}=p
  oval('#15121b91',x,y,15,2)
  if (stage===1) return surveySite(p,x,y,11)
  const roof=y-h
  for (const a of [x-11,x+10]) post(p,a,y,h)
  line(ink,x-11,roof,x+10,roof,2)
  line(edge,x-11,roof,x+10,roof)
  if (stage===2) {
    line(timber,x-9,y-2,x+10,roof+2,2)
    return boards(p,x-7,y,12)
  }
  rect(ink,x-10,roof+2,20,h-2)
  for (let j=roof+3;j<y;j+=3) {
    rect(logs===undefined?'#83432c':'#422824',x-9,j,18,2)
    if (p.fine) p.fine.rect('#cc8048',x-9,j,18,.5)
  }
  if (logs===undefined) {
    rect(ink,x-8,y-14,10,14)
    if (stage===5) {
      for (let i=0;i<4;i++) rect(i%2?timber:'#ab5e32',x-7+2*i,y-13,2,12)
      for (const b of [y-12,y-4]) rect(dark,x-7,b,8,2)
      line(edge,x-7,y-3,x,y-11)
      rect(gleam,x,y-8,1,1)
      rect(ink,x+3,y-13,6,7)
      for (const a of [x+4,x+7]) rect(lit?'#ffc15b':'#47637b',a,y-12,1,5)
      rect(edge,x+3,y-6,6,1)
    }
  } else if (stage===5) {
    for(let i=0;i<logs;i++) {
      const a=x-7+i%4*4,b=y-2-Math.floor(i/4)*4
      oval(ink,a,b,2)
      oval(i%3?'#d18a43':'#f6c171',a,b,1)
      if (p.fine) p.fine.oval('#8d4a2d',a,b,.6)
    }
  }
  for(const sign of [-1,1]) {
    line(ink,x-1,roof-7,x+sign*13-1,roof+1,2)
    line(edge,x,roof-7,x+sign*13,roof+1)
  }
  if (stage>=4) {
    poly(ink,x-15,roof+2,x,roof-9,x+16,roof+2)
    const tile=snowTint('#788389','#e1eff0',Number(snow))
    for (let i=0;i<4;i++) {
      const w=2+3*i,b=roof-6+2*i
      rect(slate,x-w,b,2*w+1,2)
      rect(tile,x-w,b,2*w+1,1)
      for(let a=x-w+2;a<x+w;a+=5) rect(ink,a,b,1,2)
    }
    rect('#b8753c',x-13,roof+1,27,1)
    if(snow) {
      p.ctx.save()
      p.ctx.globalAlpha*=snow
      for(const sign of [-1,1]) line('#f4fbff',x,roof-9,x+sign*14,roof)
      p.ctx.restore()
    }
  }
  // Split boards, nails, slate edges and window bars use the finer brush.
  if (p.fine) {
    const f=p.fine
    for (const a of [x-11,x+10]) {
      f.rect('#331e20',a+.75,roof+2,.5,h-2)
      for (let b=roof+3;b<y;b+=5) f.rect('#edb165',a,b,.5,.5)
    }
    if (stage>=4) {
      f.line('#1e1f29',x,roof-9,x+15,roof+1,.75)
      f.line('#d3bc8c',x-14,roof,x,roof-9,.5)
      f.rect('#f4bf79',x-13,roof+1,27,.25)
      f.rect('#140f18a8',x-11,roof+2,22,1.25)
      for(let j=0;j<4;j++) {
        const w=2+3*j,b=roof-6+2*j
        for(let a=x-w+2;a<x+w;a+=5) f.rect('#b7c3ca',a-2,b,1.75,.25)
      }
    }
    if (stage===5 && logs===undefined) {
      for (let a=x-7;a<x+1;a+=2) {
        f.rect('#e1a465',a,y-13,.25,12)
        f.rect('#432124',a+1.5,y-13,.5,12)
      }
      f.rect('#6a3728',x+3,y-10.75,6,.5)
      f.rect('#f2b862',x+2.5,y-6,7,.5)
      f.rect(ink,x-9,y,13,.75)
      f.rect('#cea275',x-8,y-.5,11,.5)
      if(lit) f.glow(x+6,y-10,6,'#ffb32f55')
    }
  }
  if (stage===3) {
    post(p,x+13,y,h+4)
    line(ink,x+4,roof+6,x+14,roof+6,3)
    line(edge,x+4,roof+6,x+14,roof+6)
    line(timber,x+6,roof+8,x+13,y-1,2)
  }
  if (stage!==5) boards(p,x-6,y,13)
}

function trailSign(p,x,y,snow) {
  if(p.fine) return cliffSign(p.fine,x,y,snow)
  post(p,x,y,50)
  p.poly(ink,x-11,y-40,x-11,y-48,x-1,y-48,x-1,y-52,x+12,y-44,x-1,y-36,x-1,y-40)
  p.poly('#e6a650',x-10,y-41,x-10,y-47,x,y-47,x,y-50,x+10,y-44,x,y-38,x,y-41)
  p.poly('#412630',x-9,y-42,x-5,y-46,x-3,y-44,x,y-47,x+4,y-42)
  p.line('#fcdf96',x-11,y-48,x-2,y-48)
  p.line('#fff0b5',x,y-46,x+1,y-45)
  p.rect('#743923',x-10,y-41,10)
  for(const d of [-1,1]) p.line(dark,x+5,y-44+d*2,x+7,y-44)
  for(const b of [y-38,y-36]) p.rect(edge,x-1,b,3)
  if(snow) p.rect(snowTint('#fcdf96','#effaff',snow),x-10,y-48,9)
}

// Keep the sign and hammock supports behind the shelter and the moving axe.
export function woodShelter(layer,{clearing,sign,hammock}) {
  const left=hammock.x-hammock.width/2-3,top=Math.min(clearing.y-54,hammock.y-slingDrop-5)
  const w=sign.x+15-left,h=5-top
  const select=weatherBuffer(layer,'woodcutter',w,h)
  return (s,c,fine)=>{
    const {pixels:p,sprite}=select(fine)
    const stage=phase(s,'shelter')
    const arrow=cliffsOpen(s),sling=!arrow && !!s.workshop?.pieces?.hammock?.shown
    sprite.visible=!!stage || arrow || sling
    if(!sprite.visible) return
    sprite.position.set(c.x+left,c.y+top)
    const logs=stage?Math.ceil(12*s.wood/capacity(s,'wood')):0
    const {cover}=winterDepth(c)
    const id=[stage,logs,cover,arrow,sling].join()
    if (p.last===id) return
    p.last=id
    p.ctx.clearRect(0,0,w,h)
    p.ctx.save()
    p.ctx.translate(-left,-top)
    if(arrow) trailSign(p,sign.x,clearing.y,cover)
    if(sling) for(const side of [-1,1]) {
      const x=hammock.x+side*hammock.width/2
      // In portrait the near ring is fastened directly to the tower.
      if(x<25) continue
      const foot=Math.abs(x-clearing.x)<=21?clearing.y:0
      const ring=hammock.y-slingDrop
      p.oval('#14172388',x,foot,4,1)
      post(p,x,foot,foot-ring+4)
      p.rect(brass,x-2,ring-1,5,2)
    }
    if(stage===5) coastShed(p,'shelter',clearing.x-7,clearing.y+1,cover,Math.min(12,logs))
    else outbuilding(p,clearing.x-7,clearing.y+1,17,stage,cover,0)
    p.ctx.restore()
    sprite.texture.source.update()
  }
}

function rainBarrel(p,x,stage,s,c) {
  if (!stage) return
  if (stage===1) return boards(p,x-5,20,9)
  p.rect(ink,x-1,-21,3,28)
  p.rect('#c67537',x,-21,1,28)
  p.line(edge,x,6,x+4,6)
  x+=3
  if(p.fine && p.ctx.drawImage) {
    p.fine.line('#ffdc94',x-3.5,-21,x-3.5,6,.5)
    rainCask(p.fine,x,stage===5?s.rainWater/barrelFull:0,stage)
    if(stage===5 && c.rain) {
      const drop=6.75+Math.floor(c.time*12)%8*.25
      p.fine.oval('#caf5ff',x+.75,drop,.5,.75)
    }
    return
  }
  if(stage===2) return
  p.rect(ink,x-6,9,13,12)
  for (let i=-5;i<6;i+=2) p.rect(i<1?'#bd7136':timber,x+i,10,2,10)
  for (const y of [12,18]) p.rect(ink,x-6,y,13,1)
  p.oval(ink,x,9,6,2)
  p.oval(edge,x,9,5,1)
  p.oval(s.rainWater?'#5296ae':dark,x,9,4,1)
  if (stage===5 && s.rainWater) p.rect('#abe5f9',x-3,9,Math.ceil(6*s.rainWater/barrelFull),1)
  if (p.fine) {
    for(let i=-5;i<6;i+=2) {
      p.fine.rect('#592922',x+i,11,.5,9)
      p.fine.rect('#f1b56c',x+i+.5,11,.25,9)
    }
    for (const y of [12,18]) {
      p.fine.rect(ink,x-6,y,13,1)
      p.fine.rect('#94a4a8',x-5,y,8,.5)
      p.fine.rect('#ddc990',x+4,y+.25,.5,.5)
    }
    p.fine.line('#ffdc94',x-3.5,-21,x-3.5,6,.5)
    p.fine.line('#6e301d',x-2,-21,x-2,5,.5)
  }
  if (stage===5 && c.rain) p.rect('#caf5ff',x+1,7+Math.floor(c.time*6)%3,1,1)
}

function weatherVane(p,x,stage,bearing) {
  if (!stage) return
  const angle=bearing*Math.PI/4+Math.PI/2
  if(p.fine) return brassVane(p.fine,x,angle,()=>{
    if(stage===5) post(p,x,-49,22)
    else upright(p.fine,x,-49,stage===2?7:16)
  },stage)
  p.rect(ink,x-4,-49,9,3)
  p.rect(brass,x-3,-49,7,1)
  if (stage<2) return
  if (stage<4) {
    post(p,x,-49,stage===2?7:16)
    if(stage===3) p.rect(edge,x-6,-55,13,1)
    return
  }
  // Project the eight compass bearings onto the shallow plane of the roof.
  // Facing west, north lies to the right and east towards the viewer.
  const dx=Math.round(12*Math.sin(angle)),dy=-Math.round(5*Math.cos(angle))
  // Paint the receding half behind the spindle, including its highlights.
  function half(side) {
    const a=x+side*dx,b=-62+side*dy
    p.line(ink,x,-62,a,b,2)
    p.line(brass,x,-62,a,b)
    if(stage<5) return
    const fx=x+side*Math.round(dx*.52),fy=-62+side*Math.round(dy*.52)
    const w=Math.round(3*Math.cos(angle)),h=Math.round(4*Math.sin(angle))
    if(side===1) {
      p.poly(ink,a,b,fx+w,fy+h,fx-w,fy-h)
      p.poly('#ffc05a',a,b,fx+w,fy+h-1,fx-w,fy-h+1)
    } else {
      p.poly('#d86c34',fx+w,fy+h,a+w,b+h,a-w,b-h,fx-w,fy-h)
    }
  }
  const near=dy<0?-1:1
  if(dy) half(-near)
  post(p,x,-49,stage===5?22:16)
  p.rect(edge,x-6,-55,13,1)
  if(!dy) half(-near)
  half(near)
  if (stage===5) {
    p.oval(brass,x,-71,2)
    p.rect(gleam,x-1,-72,2,1)
  }
}

export function dryingRack(p,stage,c) {
  if (stage===1) return boards(p,-10,-3,15)
  if(stage<5 && p.fine && p.ctx.drawImage) {
    if(stage===2) for(const x of [-11,11]) upright(p.fine,x,0,11)
    if(stage===4) for(let x=-8;x<=8;x+=4) {
      cord(p.fine,x,-23,x,-18+x%3)
      rivet(p.fine,x,-18+x%3)
    }
    if(stage>=3) rackTimber(p,stage,winterDepth(c).cover)
    return
  }
  for (const a of [-11,11]) post(p,a,0,stage===2?11:24)
  if (stage<3) return
  p.rect(ink,-13,-25,27,3)
  p.rect(edge,-12,-24,25,1)
  // The shore faces west. A breeze from the land turns the whole row.
  const land=Math.max(0,-c.eastWind)*c.wind*windEnergy(c)
  const silver=land*(c.motion?1+.3*Math.sin(c.time*3):1)>.09
  const sway=c.motion ? plantWind(c)*(1.2+.65*Math.sin(c.time*3)) : 0
  if (stage>=4) for (let i=-8;i<=8;i+=4) {
    const dx=stage===5 ? Math.round(sway*(1+i%3*.08)) : 0
    const a=i+dx,y=-18+i%3
    p.line('#b4956f',i,-23,a,y)
    if (stage===5) {
      p.poly('#7699a5',a-2,y-1,a+2,y-1,a,y+3)
      p.oval(ink,a,y+5,silver?2:1.5,4)
      p.oval(silver?'#c5dee4':i%3?'#90b2bf':'#8ca49d',a,y+5,1,3)
      p.rect(silver?'#fffcef':'#f4dfa5',a-1,y+4,silver?2:1,3)
      p.rect(ink,a,y+7,1,1)
      if (p.fine) {
        const q=p.fine
        q.line('#dbb26e',i+.5,-23,a+.5,y,.5)
        q.poly('#203243',a-1.75,y-1.5,a,y-.5,a+1.75,y-1.5,a+.5,y+2,a-.5,y+2)
        for(const d of [-1,1]) q.line('#9bced0',a,y+1,a+1.25*d,y-.75,.5)
        q.rect(gleam,a-1,y+.5,2,.5)
        q.line(silver?'#ffffff':'#e2e8de',a-.75,y+3,a-.5,y+7,.5)
        q.rect('#435672',a+.75,y+3,.5,4)
        for(let j=0;j<4;j++) q.line('#47717c',a+.5,y+3+j*.75,a,y+3.5+j*.75,.25)
        q.line('#bb6340',a-1,y+6,a+.75,y+6.5,.5)
        q.oval(gleam,a,y+7.25,.75)
        q.oval(ink,a+.25,y+7.25,.5)
        q.rect('#fffefa',a,y+7,.25,.25)
      }
    }
  }
}

function lamps(p,stage,darkness,lights) {
  if (!stage) return
  for (const [x,y,key] of [[-5,28,'stepTop'],[35,54,'stepMiddle'],[9,70,'stepBottom']]) {
    if(p.fine && stage<5) {
      upright(p.fine,x+.5,y,stage===1?4:stage===2?6:9)
      if(stage>=3) {
        beam(p.fine,x-1,y-9,x+2,y-9,.75)
        rivet(p.fine,x+.5,y-8.5)
      }
    } else post(p,x,y,stage<3?4:9)
    if (stage<4) continue
    const on=stage===5 && lightOn(lights,key) ? (lights ? 1 : darkness) : 0
    if (on) {
      p.ctx.globalAlpha=on
      p.glow(x,y-9,15,'#ff912dbb')
      p.ctx.globalAlpha=1
    }
    if(p.fine && p.ctx.drawImage) stepLantern(p,x,y,on)
    else {
      p.rect(ink,x-2,y-12,5,6)
      p.rect('#608087',x-1,y-11,3,4)
      p.rect('#a4c5bd',x-1,y-11,1,3)
      if(on) {
        p.ctx.globalAlpha=on
        p.rect(gleam,x-1,y-11,3,4)
        p.ctx.globalAlpha=1
      }
      p.rect(ink,x-1,y-15,3,3)
      p.rect('#b45d30',x-2,y-14,5,2)
      p.rect(edge,x-3,y-13,7)
      p.rect('#b56837',x-2,y-7,5)
    }
    if (on) {
      p.ctx.globalAlpha=on
      p.glow(x,y-9,5,p.fine?'#ffea8f60':'#ffea8fc9')
      p.oval('#ffbb552e',x+3,y,7,2)
      p.ctx.globalAlpha=1
    }
  }
}

// Two staggered courses tie the sill into the rock beneath it.
function stoneFooting(p,x,y,width,snow) {
  if(p.fine && p.ctx.drawImage) {
    p.ctx.drawImage(foundation(width),x,y,44,11)
    if(snow) for(const a of [x+1,x+width-5]) p.fine.rect(snowTint('#9ca858','#ecf6ff',snow),a,y+5.5,2,.5)
    return
  }
  p.rect(ink,x,y,width,8)
  for(let row=0;row<2;row++) {
    const b=y+4*row
    for(let i=-4*row;i<width;i+=9) {
      const start=Math.max(i,0),a=x+start,w=Math.min(i+9,width)-start-1
      if(w<1) continue
      p.rect(row?'#494750':'#625c5a',a+1,b,w,3)
      p.rect(row?'#736e68':'#998976',a+1,b,w-1)
    }
  }
  p.rect('#120f20a8',x+1,y,width-2,2)
  for(const a of [x+1,x+width-6]) {
    p.rect('#283638',a,y+5,5,3)
    p.rect(snowTint('#818349','#ccdbe1',snow),a+1,y+5,3)
    p.rect('#505930',a+2,y+6,2,3)
  }
}

export function storageHut(p,x,y,stage,snow,lit=true) {
  stoneFooting(p,x-13,y,26,snow)
  outbuilding(p,x,y,19,stage,snow,undefined,lit)
  if(stage>=3) for(let i=0;i<2;i++) {
    const a=x-9-i,b=y+3*i
    if(stage<5 && p.fine) {
      ashlar(p.fine,a,b,12+2*i,4,91+i)
      p.fine.rect(snowTint('#d3ad79','#e1eff0',snow),a+.5,b,11+2*i,.5)
      continue
    }
    p.rect(ink,a,b,12+2*i,4)
    p.rect('#675f58',a+1,b,10+2*i,3)
    p.rect(snowTint('#b09a7d','#e1eff0',snow),a+1,b,10+2*i)
  }
}

// The rack and path lights stand in front of the winter verge and treads.
export function drawFixtures(p,s,layout,c) {
  p.ctx.save()
  p.ctx.translate(c.x,c.y)
  const stage=phase(s,'rack')
  if(stage && !cliffsOpen(s)) {
    p.ctx.save()
    p.ctx.translate(layout.rack.x,79)
    p.ctx.scale(layout.rack.scale,1)
    dryingRack(p,stage,c)
    p.ctx.restore()
  }
  lamps(p,phase(s,'lamps'),1-c.sky.daylight,c.fixtureLights)
  p.ctx.restore()
}

export function drawSites(p,s,layout,c) {
  const {compact,end}=layout
  p.ctx.save()
  p.ctx.translate(c.x,c.y)
  const hut=phase(s,'hut'),{cover:snow}=winterDepth(c)
  if(hut && !cliffsOpen(s)) storageHut(p,43,11,hut,snow,lightOn(c.fixtureLights,'hut'))
  const addition=phase(s,'chartroom')
  if(addition && !cliffsOpen(s)) {
    p.ctx.save()
    const {x,y,scale}=layout.chartroom
    p.ctx.translate(x,y)
    p.ctx.scale(scale,scale)
    const lit=lightOn(c.fixtureLights,'chartroom')
    outbuilding(p,0,0,16,addition,snow,undefined,lit)
    if(addition===5) {
      p.rect(ink,-7,-12,15,9)
      for(const a of [-6,-2,2]) p.rect(lit?gleam:'#47637b',a,-11,3,6)
    }
    p.ctx.restore()
  }
  rainBarrel(p,compact?-33:-39,phase(s,'barrel'),s,c)
  weatherVane(p,compact?-66:-86,phase(s,'vane'),c.vane??windBearing(s.elapsed))
  // The rock shelf behind the drying rack carries the arbor and joins
  // the garden wall. Its boards and posts are drawn with the terrace.
  if(phase(s,'arbor')) {
    const {x,y}=layout.arbor
    p.poly(ink,x-18,y+4,x+26,y,x+30,y+14,x+11,y+19,x-8,y+16,x-18,y+12)
    p.poly('#364052',x-16,y+8,x+26,y+4,x+27,y+13,x+9,y+19,x-2,y+15,x-12,y+15)
    p.poly('#505864',x-14,y+10,x+6,y+9,x-3,y+14,x-15,y+13)
    p.poly('#242939',x+8,y+10,x+20,y+8,x+13,y+16,x+4,y+18)
    if(p.fine) {
      strata(p.fine,x-12,y+9,x+5,y+8,-2,5,111)
      strata(p.fine,x+7,y+10,x+23,y+8,-3,6,112)
    }
    stoneFooting(p,x-19,y+3,43,snow)
  }
  for(let i=0;i<s.levels.lens;i++) p.rect(gleam,-10+4*i,-99,3,1)
  for(const [key,x,y] of [['pier',end+10,81],['store',-58,65-Math.ceil(s.store/3)*7],['lens',-14,-98],
      ['garden',layout.garden.x-10,18],['greenhouse',layout.garden.x-10,18]]) {
    const n=phase(s,key)
    if (!n) continue
    if(p.fine && p.ctx.drawImage) {
      upgradeSite(p,key,x,y,n)
      continue
    }
    boards(p,x,y,14)
    if (n>=2) post(p,x,y,6+n*2)
    if (n>=3) post(p,x+14,y,6+n*2)
    if (n===4) p.line(edge,x,y-13,x+14,y-13)
  }
  p.ctx.restore()
}

// Each pier upgrade adds a band to a post on the near side.
export function pierBands(p,end,y,level) {
  for(let i=0;i<level;i++) p.rect(edge,end+28*i,y+75,5,1)
}

// Draw on the retaining wall, in front of the seasonal verge.
export function storeCrates(p,count,snow=0) {
  if(!count) return
  if(p.fine && p.ctx?.drawImage) {
    p.ctx.drawImage(crateStack(count,snow),-57,49,25,17)
    return
  }
  for(let i=0;i<count;i++) {
    const x=-57+i%3*8,y=65-Math.floor(i/3)*7
    p.rect(ink,x,y-7,9,8)
    p.rect(timber,x+1,y-6,7,6)
    for(let j=1;j<6;j+=2) p.rect(dark,x+1,y-j,7)
    if(i===1 || i===3) {
      for(const a of [x+2,x+6]) p.rect('#498079',a,y-5,1,5)
      if(i===3) p.rect(edge,x+1,y-3,7)
      else p.rect(gleam,x+4,y-5,1,2)
    } else p.line(edge,x+1,i===2?y-6:y-1,x+6,i===2?y-1:y-6)
    p.rect(snowTint('#da9d60','#effaff',i+3>=count?snow:0),x+1,y-6,7)
  }
}
