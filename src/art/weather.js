import { random, surface } from './pixels.js'
import { headlands, offshoreRocks } from './coast.js'

const cloudBanks = [
  {
    altitude: 0.48, speed: 0.75,
    dusk: ['#303c55','#485875','#677289'], day: ['#a4cee2','#c0dced','#e3e1ee'],
    shapes: [[0.04,3,0.15],[0.33,9,0.07],[0.73,0,0.19]],
  },
  {
    altitude: 0.68, speed: 1.65,
    dusk: ['#485672','#716d82','#a58584'], day: ['#ccdaea','#dfdfea','#fff3df'],
    shapes: [[0.04,6,0.22],[0.46,-1,0.1],[0.74,5,0.2]],
  },
  {
    altitude: 0.82, speed: 2.8,
    dusk: ['#796d80','#aa8183','#e9a47e'], day: ['#f5d9c9','#ffdecc','#fff3df'],
    shapes: [[0.17,0,0.14],[0.66,4,0.16]],
  },
]

// Two identical tiles let each bank cross the entire sky without a visible reset.
function repeat(p, width) {
  // Wisps crossing the seam may already have painted into the second tile.
  p.ctx.clearRect(width,0,width,p.canvas.height)
  p.ctx.drawImage(p.canvas,0,0,width,p.canvas.height,width,0,width,p.canvas.height)
  return p
}

function clouds(width, bank, colors) {
  const p = surface(width*2,48)
  const [base, shade, rim] = colors
  const rand = random(2356)
  for (const [position, offset, fraction] of bank.shapes) {
    const x = Math.round(position*width), y = 30+offset
    const size = Math.min(140,Math.round(fraction*width))
    for (let i=0; i<size; i+=3) {
      const left = x+i
      const h = Math.round(Math.sin(Math.PI*i/size)*size*0.15)
      const w = rand(6,14)
      const top = y-h+rand(-2,1)
      p.rect(base,left,top,w,y-top+1)
      p.rect(shade,left,Math.max(top,y-rand(0,4)),w,rand(2,3))
      if (rand(0,3)) p.rect(rim,left+rand(-4,4),y+rand(0,2),w)
    }
    for (let i=0; i<7; i++) p.rect(rim,x+rand(-10,size),y+rand(3,7),rand(3,16))
  }
  return repeat(p,width)
}

function mist(width, near) {
  const p = surface(width*2,48)
  const rand = random(near ? 658 : 941)
  // Repeat the edges of each wisp as well as the entire strip.
  for (let i=0; i<width/(near ? 37 : 20); i++) {
    const x = rand(0,width-1), y = rand(17,31)
    const radius = rand(35,90)
    const height = rand(5,15)
    for (const left of [x-width,x,x+width]) {
      p.ctx.save()
      p.ctx.translate(left,y)
      p.ctx.scale(radius/height,1)
      p.glow(0,0,height,near ? '#d2ebff70' : '#ffe5dc88')
      p.ctx.restore()
      p.rect('#fff6ed30',left-radius/2,y+2,radius)
    }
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

export function sunlight(hour) {
  const progress = Math.max(0,Math.min(1,(hour-5)/14))
  const elevation = progress > 0 && progress < 1 ? Math.sin(progress*Math.PI) : 0
  const daylight = Math.max(0, Math.min(1, (7-Math.abs(12-hour))/1.6))
  const dawn = Math.exp(-0.5*((hour-6)/1.5)**2)
  const dusk = Math.exp(-0.5*((hour-19.5)/1.7)**2)
  return {
    sunX: 0.1+0.8*progress, elevation, daylight,
    moonAlpha: Math.max(0,1-daylight*2.5),
    sunAlpha: Math.max(0,(daylight-0.4)/0.6),
    mist: 0.12 + 0.8*dawn + 0.49*dusk,
    shadowX: 0.84 * Math.cos(progress*Math.PI),
    shadowY: 0.11 + 0.27*(1-elevation),
    shadowAlpha: Math.min(0.5,elevation*1.8),
  }
}

export function drift(time, speed, width, offset=0) {
  return (Math.round(time*speed+offset) % width + width) % width
}

export function atmosphere(layer, width, horizon) {
  const banks = cloudBanks.map(bank => {
    const y = Math.round(horizon*bank.altitude)-30
    return {
      speed: bank.speed,
      dusk: layer(clouds(width,bank,bank.dusk),0,y),
      day: layer(clouds(width,bank,bank.day),0,y),
    }
  })
  layer(headlands(width),0,horizon-50)
  const far = layer(mist(width,false),0,horizon-26)
  const rocks = layer(offshoreRocks(width),0,horizon)
  const near = layer(mist(width,true),0,horizon-6)
  return (time,sky,shift,wind) => {
    for (const bank of banks) {
      bank.day.x = bank.dusk.x = drift(time,bank.speed,width,shift.x*bank.speed*0.12+wind*bank.speed)-width
      bank.day.alpha = sky.daylight
    }
    far.x = drift(time,1.1,width,shift.x*0.2)-width
    rocks.position.set(Math.round(shift.x*0.55),horizon+Math.round(shift.y*0.55))
    near.x = drift(time,3.8,width,shift.x*0.7+wind*5)-width
    near.y = horizon-6+Math.round(shift.y*0.7)
    far.alpha = sky.mist
    near.alpha = Math.min(1,sky.mist*(0.85+wind*0.25))
  }
}
