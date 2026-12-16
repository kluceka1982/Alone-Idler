import { random, surface } from './pixels.js'

export function beam(length) {
  const p = surface(length, 128)
  const gradient = p.ctx.createLinearGradient(0,0,length,0)
  gradient.addColorStop(0, '#fff499e0')
  gradient.addColorStop(0.38, '#ffdc7880')
  gradient.addColorStop(1, '#ffcb6600')
  p.poly(gradient,0,60,length,1,length,127,0,68)
  p.poly(gradient,0,62,length,32,length,96,0,66)
  return p
}

function boat(p,x,y) {
  p.ctx.save()
  p.ctx.translate(x,y)
  p.line('#242241',-2,-14,-2,0)
  p.poly('#e69a72',-1,-13,0,-12,7,-4,-1,-4)
  p.poly('#ffdd9b',-1,-11,5,-5,-1,-5)
  p.poly('#eee4b3',-4,-10,-4,-4,-9,-4)
  p.poly('#171c39',-12,-3,11,-3,7,1,-7,1)
  p.rect('#d95c42',-9,-2,17)
  p.rect('#ffc974',-5,2,6)
  p.ctx.restore()
}

export function animate(p, world, shore, t, daylight) {
  const { w, h, x, y } = world
  const { rect, ctx, line } = p
  ctx.clearRect(0,0,w,h)
  const rand = random(9821)

  // Displace a mirrored slice of the actual island for each row of water.
  for (let row=0; row<Math.min(h-y-40,102); row++) {
    const shift = Math.round(Math.sin(row*1.6+t*2)*2 + rand(-row,row)*0.12)
    ctx.globalAlpha = 0.62 * (1-row/103)
    ctx.drawImage(shore, 0, 174-Math.floor(row*1.44),288,1,x-144+shift,y+40+row,288,1)
  }
  ctx.globalAlpha = 1
  for (let i=0; i<w*(h-y)/100; i++) {
    const row = rand(1,h-y)
    const phase = t*rand(5,15)/10 + i*7
    const left = rand(-12,w) + Math.sin(phase)*3
    const warm = Math.abs(left-w*0.215)<12+row*0.13 || Math.abs(left-(x+91))<8
    ctx.globalAlpha = (0.32+0.29*Math.cos(phase)) * (1-row/(h-y))
    rect(warm ? '#ffdb95' : '#9cdffd',left,y+row,rand(1,9))
  }
  ctx.globalAlpha = 1
  for (let i=0; i<24; i++) {
    const left = rand(1,w-1), top = rand(2,Math.floor(y*0.59))
    if (top < y*0.32 && (left < w*0.32 || left > w*0.58)) continue
    ctx.globalAlpha = (1-daylight)*(0.5+0.5*Math.sin(i*17+t*1.4))
    rect('#fff6de',left-1,top,3)
    rect('#fff6de',left,top-1,1,3)
  }
  ctx.globalAlpha = 1

  boat(p,x+139,y+38+Math.round(Math.sin(t*1.6)))
  for (let i=0; i<5; i++) {
    const age = (i+t*0.45)%5
    p.oval('#eecbce52',x+45+Math.round(age*age),y-56-Math.round(age*4),2+Math.floor(age),2)
  }
  for(const [dx,dy,i] of [[-0.18,-62,0],[-0.22,-68,1],[-0.25,-58,2]]) {
    const left = Math.round(x+dx*w+Math.sin(t*0.15+i*0.6)*11)
    const top = y+dy+Math.round(Math.cos(t*0.5+i)*2)
    const wing = Math.round(Math.sin(t*2.7+i)*1.15)
    for (const sign of [-1,1]) {
      line('#28254b',left,top,left+sign*2,top-2+Math.min(1,wing))
      line('#28254b',left+sign*2,top-2+Math.min(1,wing),left+sign*4,top-2+wing*2)
    }
  }
}
