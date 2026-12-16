import { chimney, moonFraction } from './anchors.js'
import { random, surface } from './pixels.js'
import { reflectedLight, waveScale } from './perspective.js'

export function beam() {
  const length = 320
  const p = surface(length, 128)
  const gradient = p.ctx.createLinearGradient(0,0,length,0)
  gradient.addColorStop(0, '#fff499cf')
  gradient.addColorStop(0.38, '#ffdc7860')
  gradient.addColorStop(1, '#ffcb6600')
  p.poly(gradient,0,59,length,1,length,127,0,69)
  p.poly(gradient,0,61,length,27,length,101,0,67)
  p.poly(gradient,0,62,length,48,length,80,0,66)
  return p
}

function boat(p,x,y,t,shine) {
  p.ctx.save()
  p.ctx.translate(x,y)
  const lean = Math.round(Math.cos(t*1.6))
  p.line('#242241',-2+lean,-14,-2,0)
  p.poly('#e69a72',-1+lean,-13,lean,-12,7,-4,-1,-4)
  p.poly('#ffdd9b',-1+lean,-11,5,-5,-1,-5)
  p.poly('#eee4b3',-4+lean,-10,-4,-4,-9,-4)
  p.ctx.globalAlpha = shine
  p.poly('#fffadc',-1+lean,-13,7,-4,-1,-4)
  p.ctx.globalAlpha = 1
  p.poly('#171c39',-12,-3,11,-3,7,1,-7,1)
  p.rect('#d95c42',-9,-2,17)
  p.rect('#ffc974',-5,2,6)
  for (let row=0; row<9; row++) {
    const shift = Math.round(2*Math.sin(row*1.6+t*2))
    p.ctx.globalAlpha = 0.48 * (1-row/9)
    p.ctx.drawImage(p.canvas,x-12,y-Math.floor(row*1.5),24,1,shift-12,3+row,24,1)
  }
  p.ctx.restore()
}

export function createWaves(w, depth, centre) {
  const rand = random(253)
  return Array.from({ length: Math.ceil(w*depth/72) }, () => ({
    phase: rand(0,999)/1000,
    speed: rand(12,24)/100,
    start: rand(2,depth),
    offset: rand(0,w) - centre,
    size: rand(2,7),
  }))
}

function waves(p, world, t, light, sky, shift) {
  const { w, h, x, horizon } = world
  const depth = h-horizon
  const reflection = w * sky.sunX
  for (const crest of world.waves) {
    // Each crest travels a short distance towards us before dissolving.
    const age = (crest.phase + t*crest.speed) % 1
    const magnification = 1 / (1 - 0.065 * age * Math.min(3,waveScale(crest.start)))
    const row = crest.start * magnification
    const parallax = Math.min(1.5,waveScale(row))
    const offset = crest.offset * magnification + shift.x*(parallax-1)
    const top = horizon+row+shift.y*parallax
    if (row >= depth) continue
    const shine = reflectedLight(light,offset,row)
    const moon = Math.abs(x+offset-w*moonFraction)<12+row*0.13
    const sun = Math.abs(x+offset-reflection)<12+row*0.13
    const warm = (moon && sky.moonAlpha>0) || (sun && sky.sunAlpha>0) || Math.abs(offset-world.layout.end)<8
    const width = Math.max(1, Math.round(crest.size * Math.min(3,waveScale(row)) * (1+shine)))
    const left = x + offset - width/2
    const fade = Math.sin(age*Math.PI) * (1-row/depth)
    p.ctx.globalAlpha = fade * (0.48 + 0.52*shine)
    p.rect(shine>0.15 || warm ? '#ffdb95' : '#9cdffd',left,top,width)
    if (shine>0) {
      p.ctx.globalAlpha = fade * shine
      p.rect('#fff6ba',left+width/4,top-1,Math.ceil(width/2))
    }
  }
  p.ctx.globalAlpha = 1
}

export function animate(p, world, shore, t, sky, light, shift) {
  const { w, h, x, y, horizon } = world
  const { rect, ctx, line } = p
  ctx.clearRect(0,0,w,h)
  const rand = random(9821)

  const { waterline: reflectionRow, originX, originY, boatX, boatY } = world.layout
  // Displace a mirrored slice of the actual island for each row of water.
  for (let row=0; row<Math.min(h-y-reflectionRow,102); row++) {
    const shift = Math.round(Math.sin(row*1.6+t*2)*2 + rand(-row,row)*0.12)
    ctx.globalAlpha = 0.62 * (1-row/103)
    ctx.drawImage(shore, 0, originY+reflectionRow-Math.floor(row*1.44),shore.width,1,
      x-originX+shift,y+reflectionRow+row,shore.width,1)
  }
  waves(p,world,t,light,sky,shift)
  const stars = random(3040)
  for (let i=0; i<24; i++) {
    const left = stars(1,w-1), top = stars(2,Math.floor(horizon*0.36))
    if (top < horizon*0.32 && (left < w*0.32 || left > w*0.58)) continue
    ctx.globalAlpha = (1-sky.daylight)*(0.5+0.5*Math.sin(i*17+t*1.4))
    rect('#fff6de',left-1,top,3)
    rect('#fff6de',left,top-1,1,3)
  }
  ctx.globalAlpha = 1

  const boatRow = boatY + Math.round(Math.sin(t*1.6))
  boat(p,x+boatX,y+boatRow,t,reflectedLight(light,boatX,boatRow))
  for (let i=0; i<5; i++) {
    const age = (i+t*0.45)%5
    p.oval('#eecbce52',x+Math.round(chimney.x*(world.layout.compact?0.78:1))+Math.round(age*age),y+chimney.y-Math.round(age*4),2+Math.floor(age),2)
  }
  for(const [dx,dy,i] of [[-0.18,-62,0],[-0.22,-68,1],[-0.25,-58,2]]) {
    const left = Math.round(x-shift.x*0.5+(dx-0.1)*w+Math.sin(t*0.15+i*0.6)*11)
    const top = Math.round(y-shift.y*0.5+dy+Math.cos(t*0.5+i)*2)
    const wing = Math.round(Math.sin(t*2.7+i)*1.15)
    for (const sign of [-1,1]) {
      line('#28254b',left,top,left+sign*2,top-2+Math.min(1,wing))
      line('#28254b',left+sign*2,top-2+Math.min(1,wing),left+sign*4,top-2+wing*2)
    }
  }
}
