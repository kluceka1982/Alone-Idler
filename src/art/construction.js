import { barrelFull, buildTime } from '../game/construction.js'
import { capacity } from '../game/supplies.js'
import { windBearing } from '../game/weather.js'
import { weatherBuffer } from './weatherLayer.js'

const ink='#191b28', timber='#89462b', edge='#e6a959', dark='#492a28'
const brass='#e49739', slate='#384352', gleam='#ffe49d'

function phase(s,key) {
  if (s.built[key] !== undefined) return 5
  if (!s.jobs[key]) return 0
  const f=1-(s.jobs[key]-s.elapsed)/buildTime(s,key)
  return f<.2?1:f<.45?2:f<.75?3:4
}

function post(p,x,y,h) {
  p.rect(ink,x-1,y-h,3,h+1)
  p.rect(timber,x,y-h+1,1,h-1)
  p.line(edge,x-1,y-h+1,x+1,y-h+1)
  if (p.fine) p.fine.rect('#f3c079',x-.5,y-h+2,.5,h-3)
}

function boards(p,x,y,w) {
  for (let i=0;i<3;i++) {
    const a=x+i%2*2,b=y-i*2
    p.rect(ink,a-1,b-2,w+2,3)
    p.rect(timber,a,b-1,w,1)
    p.rect(edge,a,b-2,w-1,1)
    p.rect('#f7cb81',a,b-1,2,1)
  }
}

function outbuilding(p,x,y,h,stage,snow,logs) {
  if (!stage) return
  const {rect,poly,line,oval}=p
  oval('#15121b91',x,y,15,2)
  if (stage===1) return boards(p,x-9,y,15)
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
      for (const a of [x+4,x+7]) rect('#ffc15b',a,y-12,1,5)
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
    for (let i=0;i<4;i++) {
      const w=2+3*i,b=roof-6+2*i
      rect(slate,x-w,b,2*w+1,2)
      rect(snow?'#e1eff0':'#788389',x-w,b,2*w+1,1)
      for(let a=x-w+2;a<x+w;a+=5) rect(ink,a,b,1,2)
    }
    rect('#b8753c',x-13,roof+1,27,1)
    if (snow) for(const sign of [-1,1]) line('#f4fbff',x,roof-9,x+sign*14,roof)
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
      f.glow(x+6,y-10,6,'#ffb32f55')
    }
  }
  if (stage!==5) boards(p,x-6,y,13)
}

// The woodcutter swings in front of this roof. Keep it on his plane,
// immediately behind his sprite, and leave the chopping block exposed.
export function woodShelter(layer,{clearing}) {
  const select=weatherBuffer(layer,'woodcutter',34,32)
  return (s,c,fine)=>{
    const {pixels:p,sprite}=select(fine)
    const stage=phase(s,'shelter')
    sprite.visible=!!stage
    if (!stage) return
    sprite.position.set(c.x+clearing.x-24,c.y+clearing.y-28)
    const logs=Math.ceil(12*s.wood/capacity(s,'wood'))
    const snowy=c.snowCover>.12
    const id=[stage,logs,snowy].join()
    if (p.last===id) return
    p.last=id
    p.ctx.clearRect(0,0,34,32)
    outbuilding(p,17,29,17,stage,snowy,Math.min(12,logs))
    sprite.texture.source.update()
  }
}

function rainBarrel(p,x,stage,s,c) {
  if (!stage) return
  if (stage===1) return boards(p,x-5,20,9)
  p.rect(ink,x-1,-21,3,28)
  p.rect('#c67537',x,-21,1,28)
  p.line(edge,x,6,x+4,6)
  if (stage===2) return
  x+=3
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

function weatherVane(p,x,stage,elapsed) {
  if (!stage) return
  p.rect(ink,x-4,-49,9,3)
  p.rect(brass,x-3,-49,7,1)
  if (stage<2) return
  post(p,x,-49,stage===2?7:16)
  if (stage<3) return
  p.rect(edge,x-6,-55,13,1)
  if (stage<4) return
  // Project the eight compass bearings onto the shallow plane of the roof.
  const angle=windBearing(elapsed)*Math.PI/4
  const dx=Math.round(12*Math.sin(angle)),dy=-Math.round(5*Math.cos(angle))
  const a=x+dx,b=-62+dy,u=x-dx,v=-62-dy
  p.line(ink,u,v,a,b,2)
  p.line(brass,u,v,a,b)
  if (stage===5) {
    const fx=Math.round(dx*.52),fy=Math.round(dy*.52)
    const w=Math.round(3*Math.cos(angle)),h=Math.round(4*Math.sin(angle))
    p.poly(ink,a,b,x+fx+w,-62+fy+h,x+fx-w,-62+fy-h)
    p.poly('#ffc05a',a,b,x+fx+w,-62+fy+h-1,x+fx-w,-62+fy-h+1)
    p.poly('#d86c34',x-fx+w,-62-fy+h,u+w,v+h,u-w,v-h,x-fx-w,-62-fy-h)
    if (p.fine) {
      p.fine.line('#ffec98',u,v,a,b,.5)
      p.fine.line('#ffd76c',x+fx-w,-62+fy-h,a,b,.5)
      p.fine.line('#963e24',x-6,-54,x+6,-54,.5)
      p.fine.line('#ffc874',u-w,v-h,x-fx-w,-62-fy-h,.5)
    }
    p.oval(brass,x,-67,2)
    p.rect(gleam,x-1,-68,2,1)
  }
}

function dryingRack(p,x,stage) {
  if (!stage) return
  if (stage===1) return boards(p,x-10,76,15)
  for (const a of [x-11,x+11]) post(p,a,79,stage===2?11:24)
  if (stage<3) return
  p.rect(ink,x-13,54,27,3)
  p.rect(edge,x-12,55,25,1)
  if (stage>=4) for (let i=-8;i<=8;i+=4) {
    const y=61+i%3
    p.rect('#b4956f',x+i,56,1,y-55)
    if (stage===5) {
      p.poly('#7699a5',x+i-2,y-1,x+i+2,y-1,x+i,y+3)
      p.oval(ink,x+i,y+5,2,4)
      p.oval(i%3?'#90b2bf':'#8ca49d',x+i,y+5,1,3)
      p.rect('#f4dfa5',x+i-1,y+4,1,3)
      p.rect(ink,x+i,y+7,1,1)
      if (p.fine) {
        p.fine.line('#dbb26e',x+i+.5,56,x+i+.5,y,.5)
        p.fine.line('#e2e8de',x+i-.75,y+3,x+i-.25,y+7,.5)
        p.fine.rect('#435672',x+i+.75,y+3,.5,4)
        p.fine.rect('#dae3dd',x+i,y+6.5,.75,.5)
      }
    }
  }
}

function lamps(p,stage,night) {
  if (!stage) return
  for (const [x,y] of [[-5,28],[35,54],[9,70]]) {
    post(p,x,y,stage<3?4:9)
    if (stage<4) continue
    const on=stage===5 && night
    p.rect(ink,x-2,y-12,5,6)
    p.rect(on?gleam:'#b07744',x-1,y-11,3,4)
    p.rect(edge,x-3,y-13,7,1)
    if (p.fine) {
      p.fine.poly(ink,x-3,y-13,x,y-15,x+4,y-13)
      p.fine.rect('#efc171',x-2,y-13,5,.5)
      p.fine.rect('#78451a',x+.25,y-11,.5,4)
    }
    if (on) {
      p.glow(x,y-9,15,'#ff912dbb')
      p.glow(x,y-9,5,'#ffea8fc9')
      p.oval('#ffbb552e',x+3,y,7,2)
    }
  }
}

export function drawSites(p,s,layout,c) {
  const {compact,lampPost,end}=layout
  p.ctx.save()
  p.ctx.translate(c.x,c.y)
  outbuilding(p,43,11,19,phase(s,'hut'),c.snowCover>.12)
  rainBarrel(p,compact?-33:-39,phase(s,'barrel'),s,c)
  weatherVane(p,compact?-66:-86,phase(s,'vane'),s.elapsed)
  dryingRack(p,lampPost+18,phase(s,'rack'))
  lamps(p,phase(s,'lamps'),c.date.night)
  // Extra crates, brass collars and mooring bands mark permanent levels.
  for(let i=0;i<s.store;i++) {
    const x=-57+i%3*8,y=65-Math.floor(i/3)*7
    p.rect(ink,x,y-7,9,8)
    p.rect(timber,x+1,y-6,7,6)
    p.line(edge,x+1,y-1,x+6,y-6)
    p.rect('#da9d60',x+1,y-6,7,1)
    if (p.fine) {
      for(let j=1;j<6;j+=2) p.fine.rect(dark,x+1,y-j,7,.5)
      p.fine.line('#efbd7c',x+1,y-1,x+6,y-6,.5)
      p.fine.rect('#b67542',x+.5,y-6,.5,6)
    }
  }
  for(let i=0;i<s.levels.pier;i++) p.rect(edge,end+28*i,75,5,1)
  for(let i=0;i<s.levels.lens;i++) p.rect(gleam,-10+4*i,-99,3,1)
  for(const [key,x,y] of [['pier',end+10,81],['store',-58,65-Math.ceil(s.store/3)*7],['lens',-14,-98],
      ['garden',layout.garden.x-10,18],['greenhouse',layout.garden.x-10,18]]) {
    const n=phase(s,key)
    if (!n) continue
    boards(p,x,y,14)
    if (n>=2) post(p,x,y,6+n*2)
    if (n>=3) post(p,x+14,y,6+n*2)
    if (n===4) p.line(edge,x,y-13,x+14,y-13)
  }
  p.ctx.restore()
}
