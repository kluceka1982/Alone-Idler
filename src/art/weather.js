import { random, surface } from './pixels.js'
import { headlands, offshoreRocks } from './coast.js'
import { daylightAt } from '../game/calendar.js'

const cloudBanks = [
  { altitude:0.72, depth:0.42, speed:0.75, seed:640,
    dusk:['#897a7c','#6b707c','#555e70','#434f64'], day:['#fff2dc','#e6e7dc','#d0dee1','#a5bed0'] },
  { altitude:0.47, depth:0.64, speed:1.65, seed:853,
    dusk:['#66778d','#52647b','#384a62','#2a394f'], day:['#ffefd6','#ebeff0','#c6d9e3','#98b9ce'] },
  { altitude:0.15, depth:0.8, speed:2.8, seed:154,
    dusk:['#4b6079','#3a4b63','#24354a','#162434'], day:['#e6f4f4','#c7dce5','#a5c4db','#8aadc9'] },
]

// Periodic value noise. Stretch the coarser shapes along the wind and
// keep the fine breaks in the silver edges on the pixel grid.
function field(width,rows,scale,rand) {
  const cols=Math.ceil(width/(scale*2.35))
  const grid=Array.from({length:Math.ceil(rows/scale)+1},()=>
    Array.from({length:cols},()=>rand(-100,100)/100))
  const smooth=t=>t*t*(3-2*t)
  return (x,y)=>{
    const u=x*cols/width, v=y/scale
    const a=Math.floor(u), b=Math.floor(v), c=(a+1)%cols
    const tx=smooth(u-a), ty=smooth(v-b)
    const top=grid[b][a]*(1-tx)+grid[b][c]*tx
    const bottom=grid[b+1][a]*(1-tx)+grid[b+1][c]*tx
    return top*(1-ty)+bottom*ty
  }
}

function repeat(p,width) {
  p.ctx.globalAlpha=1
  p.ctx.drawImage(p.canvas,0,0,width,p.canvas.height,width,0,width,p.canvas.height)
  return p
}

function clouds(width,height,bank) {
  const rand=random(bank.seed)
  const dusk=surface(width*2,height), day=surface(width*2,height)
  const fields=[32,14,6,2].map(size=>field(width,height,size,rand))
  const above=new Float32Array(width*5)
  for(let y=0;y<height;y++) {
    let last=-1, left=0
    for(let x=0;x<width;x++) {
      const centre=0.5+0.14*Math.sin(2*Math.PI*x/width*2+bank.seed)
      const depth=0.35-2*Math.abs(y/height-centre)-Math.max(0,1-Math.min(y,height-1-y)/14)
        +fields[0](x,y)*0.56+fields[1](x,y)*0.3+fields[2](x,y)*0.15+fields[3](x,y)*0.08
      const at=y%5*width+x
      const shade=depth<0 ? -1 : above[at]<-0.09 ? 0 : above[at]<0.04 ? 1 : depth<0.27 ? 2 : 3
      above[at]=depth
      if(shade===last) continue
      if(last>=0) {
        dusk.rect(bank.dusk[last],left,y,x-left)
        day.rect(bank.day[last],left,y,x-left)
      }
      last=shade
      left=x
    }
    if(last>=0) {
      dusk.rect(bank.dusk[last],left,y,width-left)
      day.rect(bank.day[last],left,y,width-left)
    }
  }
  return {dusk:repeat(dusk,width),day:repeat(day,width)}
}

function mist(width, near) {
  const p = surface(width*2,48)
  const rand = random(near ? 658 : 941)
  const billow=field(width,48,13,rand), wisp=field(width,48,4,rand)
  for(let y=0;y<48;y++) for(let x=0;x<width;x+=2) {
    const density=0.77-Math.abs(y-25)/21+0.28*billow(x,y)+0.13*wisp(x,y)
    if(density<0.05) continue
    p.ctx.globalAlpha=Math.min(1,Math.round(density*9)/9)
    p.rect(near?'#b4d2e886':'#c3d3decd',x,y,Math.min(2,width-x))
  }
  return repeat(p,width)
}

// One smooth gust drives the trees, sea, air and ambient sound together.
export function coastalWeather(time,rain) {
  const pulse = (1+Math.sin(time*0.52+0.74*Math.sin(time*0.26)))/2
  const wind = 0.1+0.14*rain+(0.56+0.2*rain)*pulse**3
  const swell = (1+Math.sin(time*1.52+0.38*Math.sin(time*0.57)))/2
  return { wind, swell, surf: (0.32+0.68*wind)*swell }
}

export function sunlight(hour, extension=0) {
  const progress = Math.max(0,Math.min(1,(hour-5+extension)/(14+2*extension)))
  const elevation = progress > 0 && progress < 1 ? Math.sin(progress*Math.PI) : 0
  const dawn = Math.exp(-0.5*((hour-6+extension)/1.5)**2)
  const dusk = Math.exp(-0.5*((hour-19.5-extension)/1.7)**2)
  return {
    sunX: 0.1+0.8*progress, elevation, ...daylightAt(hour, extension),
    mist: 0.12 + 0.8*dawn + 0.49*dusk,
    shadowX: 0.84 * Math.cos(progress*Math.PI),
    shadowY: 0.11 + 0.27*(1-elevation),
    shadowAlpha: Math.min(0.5,elevation*1.8),
  }
}

export function drift(time, speed, width, offset=0) {
  return (Math.round(time*speed+offset) % width + width) % width
}

export function atmosphere(layer, width, horizon, mapped) {
  const banks = cloudBanks.map(bank => {
    const height=Math.round(horizon*bank.depth)
    const y=Math.round(horizon*bank.altitude-height/2)
    const atlas=clouds(width,height,bank)
    return {
      speed: bank.speed,
      dusk: layer(atlas.dusk,0,y),
      day: layer(atlas.day,0,y),
    }
  })
  layer(headlands(width,mapped),0,horizon-50)
  const far = layer(mist(width,false),0,horizon-33)
  const rocks = layer(offshoreRocks(width),0,horizon)
  const near = layer(mist(width,true),0,horizon-6)
  return (time,sky,shift,wind,rain) => {
    for (const bank of banks) {
      bank.day.x = bank.dusk.x = drift(time,bank.speed,width,shift.x*bank.speed*0.12+wind*bank.speed)-width
      bank.day.alpha = sky.daylight*(0.72-0.54*rain)
      bank.dusk.alpha = (0.64+0.36*rain)*(1-sky.daylight*0.88*(1-rain))
    }
    far.x = drift(time,1.1,width,shift.x*0.2)-width
    rocks.position.set(Math.round(shift.x*0.55),horizon+Math.round(shift.y*0.55))
    near.x = drift(time,3.8,width,shift.x*0.7+wind*5)-width
    near.y = horizon-6+Math.round(shift.y*0.7)
    far.alpha = Math.min(1,0.22+sky.mist)
    near.alpha = Math.min(1,sky.mist*(0.85+wind*0.25))
  }
}
