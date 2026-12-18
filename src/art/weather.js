import { random, surface } from './pixels.js'
import { headlands, headlands4, offshoreRocks, offshoreRocks4 } from './coast.js'
import { calendar, daylightAt } from '../game/calendar.js'
import { weatherAt } from '../game/weather.js'
import { stormSky } from './squall.js'
import { createWonderSky } from './wonders.js'
import { summerCoast } from './seasons.js'
import { seasonStrength } from '../seasons.js'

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

// In sea fog, wisps rise as high as the lantern. Mask the warm shaft by
// the moving banks themselves so that clear gaps stay dark.
function fogLight(layer,width,horizon,distant,close) {
  const p=surface(width,horizon+44)
  const glow=layer(p)
  const {ctx}=p
  return ({light,lampX,lampY,fog,sky},far,near)=>{
    glow.alpha=fog*light.power*light.exposure*(1-0.65*sky.daylight)
    if(!glow.alpha) return
    ctx.clearRect(0,0,width,p.canvas.height)
    ctx.drawImage(distant.canvas,far.x,far.y)
    ctx.drawImage(close.canvas,near.x,near.y)
    ctx.drawImage(close.canvas,near.x,lampY-34)
    ctx.drawImage(distant.canvas,far.x,lampY-5)
    ctx.drawImage(close.canvas,near.x,lampY+27)
    ctx.save()
    ctx.globalCompositeOperation='source-in'
    ctx.translate(lampX+light.startX,lampY+light.startY)
    ctx.rotate(light.rotation)
    const r=light.diameter/2, end=light.length
    const soft=p.gradient(-r,r,[[0,'#ffd18100'],[0.5,'#fff1c4ef'],[1,'#ffd18100']])
    ctx.fillStyle=soft
    ctx.beginPath()
    ctx.moveTo(0,-r*0.08)
    ctx.lineTo(end,-r)
    ctx.lineTo(end,r)
    ctx.lineTo(0,r*0.08)
    ctx.fill()
    ctx.globalCompositeOperation='destination-in'
    const fade=ctx.createLinearGradient(0,0,end,0)
    fade.addColorStop(0,'#ffffff')
    fade.addColorStop(1,'#ffffff00')
    ctx.fillStyle=fade
    ctx.fillRect(0,-r,end,2*r)
    ctx.restore()
    glow.texture.source.update()
  }
}

// One smooth gust drives the trees, sea, air and ambient sound together.
export function coastalWeather(elapsed,motion,lightning=true,date=calendar(elapsed)) {
  const weather = weatherAt(elapsed)
  const { wind:mean,storm } = weather
  const t = elapsed/1000
  const pulse = (1+Math.sin(t*0.52+0.74*Math.sin(t*0.26)))/2
  const strength=seasonStrength(date)
  const gust=date.season===2 ? 1+strength*0.24*weather.clouds**2 : 1
  const wind = Math.min(1,mean*gust*(motion?0.78+0.96*pulse**3:1))
  const swell = motion ? (1+Math.sin(t*1.52+0.38*Math.sin(t*0.57)))/2 : 0.5
  const surf=(0.25+0.75*wind)*(swell+(1-swell)*storm*0.52)
  const flash=motion && lightning ? weather.flash ?? 0 : 0
  return { ...weather, flash, wind, meanWind:mean*gust, swell, surf, seasonStrength:strength }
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

export function atmosphere(layer, {w:width,h:height,horizon,moonX,moonY}, mapped,season) {
  // Silver cloud cover replaces the blue of both sky and sea. The two
  // palettes crossfade with daylight, including at the waterline.
  function veil(colors,water) {
    const p=surface(width,height)
    p.rect(p.gradient(0,horizon,colors),0,0,width,horizon)
    p.rect(p.gradient(horizon,height,water),0,horizon,width,height-horizon)
    return layer(p)
  }
  const grey=veil([[0,'#556881'],[0.6,'#93a7b5'],[1,'#c6d1d1']],
    [[0,'#a4b9c3'],[0.27,'#557384cf'],[1,'#213d52ad']])
  const dark=veil([[0,'#111d30'],[0.65,'#304056'],[1,'#58697a']],
    [[0,'#485c6f'],[0.25,'#25394ebd'],[1,'#0c182aaa']])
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
  const squall=stormSky(layer,width,horizon)
  const wonderSky=createWonderSky(layer,width,horizon,moonX,moonY)
  // Insert the detailed shoreline between the same moving mist banks. A
  // resolution switch must not restart the weather or summer refraction.
  function shoreline(scale,base) {
    let coast
    function place(p,x,y) {
      coast=layer(p,x,y)
      coast.scale.set(1/scale)
      if(base) coast.parent.setChildIndex(coast,coast.parent.getChildIndex(base.coast)+1)
      return coast
    }
    const cliffs=scale===4?headlands4(width,mapped):headlands(width,mapped)
    const shimmer=season===1?summerCoast(place,cliffs,width,horizon,scale):null
    if(!shimmer) place(cliffs,0,horizon-50)
    return {coast,shimmer}
  }
  const original=shoreline(1)
  const haze=surface(width,height)
  haze.rect(haze.gradient(horizon-115,horizon+82,[
    [0,'#d7e8ee00'],[0.34,'#c0d3dcb0'],[0.56,'#d1e0e6ff'],[0.65,'#bacee0db'],[1,'#93b7cd00'],
  ]),0,0,width,height)
  const blanket=layer(haze)
  const distant=mist(width,false), close=mist(width,true)
  const far = layer(distant,0,horizon-33)
  original.rocks = layer(offshoreRocks(width),0,horizon)
  const near = layer(close,0,horizon-6)
  const illuminate=fogLight(layer,width,horizon,distant,close)
  let fine
  return (frame,resolution) => {
    if(resolution===4 && !fine) {
      fine=shoreline(4,original)
      const rocks=fine.rocks=layer(offshoreRocks4(width),0,horizon)
      rocks.scale.set(.25)
      rocks.parent.setChildIndex(rocks,rocks.parent.getChildIndex(original.rocks)+1)
    }
    const {coast,rocks,shimmer}=resolution===4?fine:original
    original.coast.visible=original.rocks.visible=resolution!==4
    if(fine) fine.coast.visible=fine.rocks.visible=resolution===4
    const {driftTime,sky,shift,wind,rain,clouds,fog}=frame
    squall(frame)
    const sight=wonderSky(frame)
    grey.alpha=sky.daylight*clouds**2*0.85
    const autumn=season===2 ? frame.seasonStrength : 0
    dark.alpha=clouds**2*(1-sky.daylight*(0.88-0.14*autumn-rain*0.38))
    for (const [i,bank] of banks.entries()) {
      const cover=Math.min(1,Math.max(0,clouds*2.35-i*0.48))
      bank.day.x = bank.dusk.x = drift(driftTime,bank.speed,width,shift.x*bank.speed*0.12)-width
      bank.day.alpha = cover*sky.daylight*(0.86-0.34*clouds-0.35*rain)
      bank.dusk.alpha = cover*(0.85-0.64*sky.daylight*(1-clouds))
    }
    if(shimmer) shimmer(frame)
    else coast.alpha=1-fog
    blanket.alpha=(fog+(1-fog)*frame.seasonal.haze)*(0.62+0.38*sky.daylight)
    far.x = drift(driftTime,1.1,width,shift.x*0.2)-width
    rocks.position.set(Math.round(shift.x*0.55),horizon+Math.round(shift.y*0.55))
    rocks.alpha=1-fog*0.78
    near.x = drift(driftTime,3.8,width,shift.x*0.7)-width
    near.y = horizon-6+Math.round(shift.y*0.7)
    far.alpha = Math.min(1,0.22+sky.mist)
    near.alpha = Math.min(1,sky.mist*(0.85+wind*0.25))
    illuminate(frame,far,near)
    return sight
  }
}
