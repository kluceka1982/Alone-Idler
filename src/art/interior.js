import { random, surface } from './pixels.js'
import { createGlassRain, createWinterGlass } from './glass.js'
import { study } from './study.js'
import { drawCat } from './cat.js'
import { keepsakes } from './discoveries.js'

function glass(p,{width,height},{time,rain,sky,wind,particleStep=1},drawDrops) {
  const {ctx,rect,line}=p
  ctx.clearRect(0,0,width,height)
  rect(p.gradient(0,height,[[0,'#08162466'],[0.62,'#142d3e12'],[1,'#0c182b3d']]),0,0,width,height)
  for(let i=0;i<5;i++) {
    const x=(i+0.38)*width/5
    line('#d6edff19',x,0,x-16,38,2)
    line('#d6edff12',x+4,0,x-12,38)
  }
  ctx.globalAlpha=sky.daylight*0.085
  rect('#e6f4ff',0,0,width,height)
  ctx.globalAlpha=1
  if(rain) {
    const rand=random(149)
    ctx.globalAlpha=Math.min(0.38,Math.sqrt(rain)*0.5)
    for(let i=0;i<width*height/320/particleStep;i++) {
      const speed=rand(80,138), len=Math.max(1,Math.round(rand(4,12)*rain))
      const y=(rand(0,height)+time*speed)%(height+12)
      const slope=0.16+wind*0.3
      const x=(rand(0,width)+y*slope)%width
      line('#bed5e6',x,y,x-len*slope,y-len)
    }
    drawDrops(p,time,rain,particleStep)
  }
}

function steam(p,x,y,time,strength) {
  for(let i=0;i<16;i++) {
    const t=(i/16+time*0.37)%1
    const dx=Math.sin(t*7-time*2)*3*t+Math.cos(i)*t*2
    p.ctx.globalAlpha=(1-t)*strength
    p.rect('#fff1d4',x+dx,y-t*23,2+t*3,2)
  }
  p.ctx.globalAlpha=1
}

function fire(p,x,y,time) {
  const {rect,poly,oval,line}=p
  const flare=Math.sin(time*7)*0.08+Math.sin(time*13)*0.05
  p.ctx.save()
  p.ctx.translate(x,y)
  oval('#7f3015',0,-20,14,13)
  rect('#832613',-14,-20,29,19)
  for(let i=-11;i<14;i+=5) {
    const top=-20-6*Math.sin(i+time*6)-4*Math.cos(i*3+time*8)
    const tip=i+Math.round(Math.sin(time*3+i)*3)
    for(const [color,f] of [['#f65a18',1],['#ffb82b',0.76],['#fff691',0.46]]) {
      poly(color,i-4,-3,i-3,top*f*0.52,tip,top*f,i+4,-6,i+3,-2)
    }
  }
  for(const i of [-1,1]) {
    line('#391720',-12,-6+i*3,10,-6-i*3,3)
    line('#f88323',-12,-6+i*3,10,-6-i*3)
  }
  for(let i=0;i<10;i++) {
    const age=(i*0.31+time*0.75)%1
    rect('#fff4ab',10*Math.sin(i*3+age),-6-age*21)
  }
  for(const a of [-9,0,9]) {
    rect('#201620',a,-30,2,31)
    rect('#be6628',a+2,-25,1,25)
    for(const s of [-1,1]) line('#291b20',a,-28,a+4*s,-33,2)
  }
  rect('#241720',-15,-19,31,2)
  rect('#f89536',-15,-17,30)
  p.ctx.globalAlpha=0.82+flare
  p.glow(0,-11,49,'#ff751740')
  p.glow(0,-11,18,'#ffb1344e')
  for(let i=0;i<5;i++) {
    const age=(time*0.42+i*0.2)%1
    rect('#ffbf56',-11+5*i+Math.sin(i+time*3),-7-age*18)
  }
  p.ctx.translate(-2,38)
  p.ctx.scale(1,0.28)
  p.glow(0,0,63,'#ff9b398a')
  p.line('#ffe7a4',-9,-29,6,-29)
  p.ctx.restore()
}

function light(p,l,{time,sky,flash}) {
  const {rect,oval,poly,ctx}=p
  const {stove,floor,lamp,desk}=l
  // The pane remains transparent. Warm light falls only on the sill and room.
  ctx.clearRect(0,0,l.w,l.h)
  const day=sky.daylight*sky.direct
  ctx.globalAlpha=day
  const sunny=l.pane.x+l.pane.width*sky.sunX
  const slant=sky.shadowX*56
  poly('#fee9ac22',sunny-26,l.pane.bottom,sunny+20,l.pane.bottom,sunny+48+slant,l.h,sunny-50+slant,l.h)
  p.glow(sunny,desk,90,'#fff1c750')
  const span=l.pane.width/l.pane.cols
  for(let i=0;i<l.pane.cols;i++) {
    const a=l.pane.x+i*span+slant
    const b=a+span-4
    poly('#ffedb937',a,floor+1,b,floor+1,b+slant/3,l.h,a+slant/3,l.h)
  }
  if(flash) {
    ctx.globalAlpha=flash*0.55
    const {x,bottom,width}=l.pane
    poly('#c4dfff72',x,bottom,x+width,bottom,x+width+64,l.h,x+19,l.h)
    p.glow(x+width/2,bottom,104,'#b1ceffad')
  }
  ctx.globalAlpha=1
  fire(p,stove+6,floor-37,time)
  const y=desk-28
  const flicker=Math.round(Math.sin(time*4)+Math.sin(time*8))
  oval('#ff9522',lamp,y-3,4,6)
  poly('#ffb332',lamp-4,y,lamp+flicker,y-16,lamp+4,y)
  oval('#ffffbe',lamp,y-3,2,5)
  rect('#fff7cb',lamp,y-9,1,5)
  ctx.globalAlpha=0.87+0.06*flicker
  p.glow(lamp,y-4,89,'#ff9e3449')
  p.glow(lamp,y-4,22,'#ffb42987')
  ctx.save()
  ctx.translate(lamp,desk-4)
  ctx.scale(1,0.18)
  p.glow(-13,0,92,'#ffcf6742')
  ctx.restore()
  p.glow(l.book,desk-8,43,'#ffbc482e')
  oval('#fff9b4',lamp,y-4,2,5)
  rect('#ffe7a7',lamp-6,y+9,13)
  rect('#eeaa56',lamp-9,y+22,17)
  p.line('#fff5b4',lamp-8,y-7,lamp-4,y-15)
  rect('#fff6ba',lamp+7,y-6,1,6)
  rect('#fff4b7',lamp-4,y-20,8)
  rect('#fff4bb',lamp+4,y+11,2,4)
  rect('#fff2b3',stove+11,floor-105,1,4+flicker)
  ctx.globalAlpha=1
  steam(p,stove+25,floor-111,time*0.9,0.42)
  steam(p,l.tea,desk-17,time,0.7)
}

export function createInterior(layout,layer) {
  const {pane}=layout
  const window=surface(pane.width,pane.height)
  const drawDrops=createGlassRain(pane)
  const drawWinter=createWinterGlass(pane)
  const drops=layer('room',window,pane.x,pane.y)
  const walls=surface(layout.w,layout.h)
  const furniture=layer('room',walls)
  let previous
  const front=surface(layout.w,layout.h)
  const warmth=layer('room',front)
  return {
    layout,
    draw(frame,cat,second,journal,workshop) {
      const appearance=workshop ? [Object.values(workshop.pieces).map(p=>p.shown),workshop.bound.length,workshop.plans.length,workshop.active].join() : ''
      if(previous!==appearance) {
        study(layout,workshop,walls)
        furniture.texture.source.update()
        previous=appearance
      }
      glass(window,pane,frame,drawDrops)
      drawWinter(window,frame)
      drops.texture.source.update()
      light(front,layout,frame)
      keepsakes(front,layout,journal)
      if(second) {
        const {second:x,desk:y}=layout
        front.oval('#0e1725',x+8,y-7,5)
        front.oval('#9c6846',x+8,y-7,3)
        front.rect('#101727',x-7,y-14,15,14)
        front.rect('#243857',x-6,y-12,13,11)
        front.rect('#7493a5',x-5,y-12,2,10)
        front.oval('#ffe1a3',x,y-14,7,2)
        front.oval('#632e1d',x,y-14,5,1)
        steam(front,x,y-17,frame.time+0.7,0.82)
      }
      drawCat(front,cat,frame.time)
      warmth.texture.source.update()
    },
  }
}
