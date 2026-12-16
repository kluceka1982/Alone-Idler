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

function waves(p, world, t, light, sky, shift, wind) {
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
    const top = horizon+row+shift.y*parallax-wind*parallax*Math.sin(age*Math.PI)*2
    if (row >= depth) continue
    const shine = reflectedLight(light,offset,row)
    const moon = Math.abs(x+offset-w*moonFraction)<12+row*0.13
    const sun = Math.abs(x+offset-reflection)<12+row*0.13
    const warm = (moon && sky.moonAlpha>0) || (sun && sky.sunAlpha>0) || Math.abs(offset-world.layout.end)<8
    const width = Math.max(1, Math.round(crest.size * Math.min(3,waveScale(row)) * (1+shine+wind*0.55)))
    const left = x + offset - width/2
    const fade = Math.sin(age*Math.PI) * (1-row/depth)
    p.ctx.globalAlpha = fade * (0.48 + 0.52*shine + wind*0.25)
    p.rect(shine>0.15 || warm ? '#ffdb95' : '#9cdffd',left,top,width)
    if (wind>0.42 && age>0.28 && age<0.6 && row>25) {
      p.ctx.globalAlpha = fade*(wind-0.42)
      p.rect('#e4faff',left+wind*2,top-1,width*0.66)
    }
    if (shine>0) {
      p.ctx.globalAlpha = fade * shine
      p.rect('#fff6ba',left+width/4,top-1,Math.ceil(width/2))
    }
  }
  p.ctx.globalAlpha = 1
}

export function animate(p, world, shore, {time:t, sky, light, shift, wind}) {
  const { w, h, x, y, horizon } = world
  const { rect, ctx, line } = p
  ctx.clearRect(0,0,w,h)
  const rand = random(9821)

  const { waterline: reflectionRow, originX, originY, boatX, boatY } = world.layout
  // Displace a mirrored slice of the actual island for each row of water.
  for (let row=0; row<Math.min(h-y-reflectionRow,102); row++) {
    const shift = Math.round(Math.sin(row*1.6+t*2)*(2+wind) + rand(-row,row)*0.12)
    ctx.globalAlpha = 0.62 * (1-row/103)
    ctx.drawImage(shore, 0, originY+reflectionRow-Math.floor(row*1.44),shore.width,1,
      x-originX+shift,y+reflectionRow+row,shore.width,1)
  }
  waves(p,world,t,light,sky,shift,wind)
  const stars = random(3040)
  for (let i=0; i<24; i++) {
    const left = stars(1,w-1), top = stars(2,Math.floor(horizon*0.36))
    if (top < horizon*0.32 && (left < w*0.32 || left > w*0.58)) continue
    ctx.globalAlpha = (1-sky.daylight)*(0.5+0.5*Math.sin(i*17+t*1.4))
    rect('#fff6de',left-1,top,3)
    rect('#fff6de',left,top-1,1,3)
  }
  ctx.globalAlpha = 1

  const boatRow = boatY + Math.round(Math.sin(t*1.6)*(1+wind))
  boat(p,x+boatX,y+boatRow,t,reflectedLight(light,boatX,boatRow))
  for (let i=0; i<8; i++) {
    const age = (i*0.625+t*0.66)%5
    const drift = age*age*(0.62+wind)+age*wind*4
    const source = x+Math.round(chimney.x*(world.layout.compact?0.78:1))
    ctx.globalAlpha = (1-age/5)*0.63
    p.oval('#eecbce',source+drift,y+chimney.y-age*(5-wind),2+Math.floor(age),2)
    ctx.globalAlpha = 1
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


// Foam breaks at the posts, then separates into smaller receding streaks.
export function shoreline(p,world,{time,wind,surf,swell,sky,rain}) {
  const {end,waterline}=world.layout
  const {ctx,rect,line}=p
  ctx.save()
  ctx.translate(world.x,world.y)
  const rand=random(721)
  for(let i=0;i<4;i++) {
    const row=waterline+2+i*6-Math.round(3*swell)
    const start=end-31+i*5+Math.round(6*wind)
    for(let j=0;j<20;j++) {
      const x=start+j*5
      const lift=Math.sin(time*2.4+i+j*0.36)
      const y=row+Math.round(lift*(1+2*wind))
      ctx.globalAlpha=(0.12+surf*0.8)*rand(4,10)/10
      rect('#d5f4ff',x,y,rand(1,7))
      rect('#97c5d6',x-1,y+2,rand(1,4))
    }
  }
  for(let x=end;x<-110;x+=18) {
    ctx.globalAlpha=0.25+surf*0.72
    rect('#b9e2f5',x-5,waterline,15)
    for(let i=0;i<8;i++) {
      const arc=(time*0.96+rand(0,100)/100)%1
      const height=4*arc*(1-arc)*surf*rand(5,16)
      rect('#eafaff',x+2+rand(-9,9)*arc,waterline-height,2)
    }
  }
  // The dock lamp has its own amber reflection even with the beacon out.
  const lamp=world.layout.lampPost-13
  for(let i=0;i<18;i++) {
    ctx.globalAlpha=(0.6-0.44*sky.daylight)*(1-i/18)
    rect('#ffb14f',lamp+Math.sin(i+time*2)*4-rand(1,6),waterline+i,rand(2,10))
  }
  ctx.globalAlpha=1
  for(const [x,y] of [[-98,43],[-67,65],[48,30]]) {
    for(let i=0;i<12;i++) {
      const left=x+i*3, base=y-(x>0?Math.round(i*0.75):0)
      line(i%3?'#617643':'#9b9957',left,base,left+Math.round(wind*3),base-rand(2,4))
    }
  }
  const warmth=(1-sky.daylight*0.78)*(0.85+0.15*Math.sin(time*3))
  ctx.globalAlpha=warmth
  for(const [x,y] of [[lamp,54],[15,22],[-19,60],[9,-2]]) p.glow(x,y,17,'#ffb53755')
  if(rain) {
    ctx.globalAlpha=rain*0.62
    for(let i=0;i<22;i++) {
      const x=rand(end,-24)
      const age=(time*1.6+i*0.37)%1
      if(age<0.24) rect('#d4edff',x,85-age*12,2)
    }
  }
  ctx.restore()
}


export function drawSignals(p,{horizon},{x,rows},count,time) {
  for(const [index,row] of rows.entries()) {
    if(index===1 && count===2) continue
    const y=horizon-row
    p.glow(x,y,8,'#26ff9c9b')
    p.oval('#63ffaf',x,y,1)
    p.rect('#edfff0',x,y)
  }
  for(let i=0;i<18;i++) {
    const dx=Math.round(Math.sin(time*1.6+i*2.7)*(1+i/6))
    p.ctx.globalAlpha=(1-i/18)*0.75
    p.rect('#55fda7',x+dx-2,horizon+i+1,3+i%4)
  }
  p.ctx.globalAlpha=1
}
