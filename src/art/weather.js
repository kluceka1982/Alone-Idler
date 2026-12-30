import { random, surface, weatherSurface } from './pixels.js'
import { skyWash, weatherLayer } from './weatherLayer.js'
import { headlands, offshoreRocks } from './headlands.js'
import { calendar, daylightAt } from '../game/calendar.js'
import { weatherAt } from '../game/weather.js'
import { stormSky } from './squall.js'
import { createWonderSky } from './wonders.js'
import { summerCoast } from './seasons.js'
import { seasonStrength } from '../seasons.js'
import { wrap } from './wind.js'
import { discPositions } from './anchors.js'
import { beaconExposure } from './perspective.js'

const cloudBanks = [
  { altitude:0.72, depth:0.42, speed:0.75, seed:640,
    dusk:['#897a7c','#6b707c','#555e70','#434f64'], day:['#fff2dc','#e6e7dc','#d0dee1','#a5bed0'] },
  { altitude:0.47, depth:0.64, speed:1.65, seed:853,
    dusk:['#66778d','#52647b','#384a62','#2a394f'], day:['#ffefd6','#ebeff0','#c6d9e3','#98b9ce'] },
  { altitude:0.15, depth:0.8, speed:2.8, seed:154,
    dusk:['#4b6079','#3a4b63','#24354a','#162434'], day:['#e6f4f4','#c7dce5','#a5c4db','#8aadc9'] },
]

// From the horizon upwards. Each window has its own cloud silhouettes,
// while the island's wind, cloud cover and daylight still drive all three layers.
const skies={
  north:{seed:1273, altitude:[.71,.49,.13],depth:[.52,.68,.63],stretch:1.55,cover:.41,wander:.16},
  east: {seed:3031, altitude:[.69,.43,.12],depth:[.26,.34,.45],stretch:4.1, cover:.15,wander:.13,size:.66},
  south:{seed:4729, altitude:[.70,.47,.19],depth:[.33,.42,.49],stretch:1.55,cover:.16,wander:.19,size:.58},
  west: {seed:6197, altitude:[.76,.46,.17],depth:[.36,.62,.75],stretch:3.1, cover:.37,wander:.18},
}

export function cloudLayers(direction) {
  const sky=skies[direction]
  if(!sky) return cloudBanks
  return cloudBanks.map((bank,i)=>({...bank,seed:bank.seed+sky.seed,
    altitude:sky.altitude[i],depth:sky.depth[i],stretch:sky.stretch,cover:sky.cover,wander:sky.wander,size:sky.size}))
}

// Periodic value noise. Stretch the coarser shapes along the wind and
// keep the fine breaks in the silver edges on the pixel grid.
function field(width,rows,scale,rand,stretch=2.35) {
  const cols=Math.ceil(width/(scale*stretch))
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

export function cloudField(width,height,bank) {
  const rand=random(bank.seed)
  const fields=[32,14,6,2].map(size=>field(width,height,Math.max(2,size*(bank.size??1)),rand,bank.stretch))
  const {cover=.35,wander=.14}=bank
  const edge=bank.stretch?Math.min(14,height*.2):14
  return (x,y)=>{
    const centre=0.5+wander*Math.sin(2*Math.PI*x/width*2+bank.seed)
    return cover-2*Math.abs(y/height-centre)-Math.max(0,1-Math.min(y,height-1-y)/edge)
      +fields[0](x,y)*0.56+fields[1](x,y)*0.3+fields[2](x,y)*0.15+fields[3](x,y)*0.08
  }
}

export function clouds(width,height,bank,fine=false) {
  if(fine) return detailedClouds(width,height,bank,4)
  const dusk=surface(width*2,height), day=surface(width*2,height)
  const shape=cloudField(width,height,bank)
  const above=new Float32Array(width*5)
  for(let y=0;y<height;y++) {
    let last=-1, left=0
    for(let x=0;x<width;x++) {
      const depth=shape(x,y)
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

// Sample the same billows as the small atlas. A short and a longer
// upwind sample separate the silver lip from the shadow below each fold.
function detailedClouds(width,height,bank,scale,single=false) {
  const w=scale*width,h=scale*height
  const shape=cloudField(width,height,bank)
  const curls=field(width,height,1.1,random(bank.seed+74))
  const tufts=field(width,height,.62,random(bank.seed+93),1.7)
  const lobes=field(width,height,4.5,random(bank.seed+31),1.45)
  function sheet(colors) {
    const pixels=surface(single?w:2*w,h)
    const image=pixels.ctx.createImageData(w,h)
    const data=new Uint32Array(image.data.buffer)
    const rgb=colors.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)))
    const palette=Array.from({length:25},(_,i)=>{
      const stop=Math.min(2,i>>3),t=i/8-stop
      const color=rgb[stop].map((v,k)=>Math.round(v+(rgb[stop+1][k]-v)*t))
      return [...color,255]
    })
    const packed=new Uint32Array(new Uint8ClampedArray(palette.flat()).buffer)
    return {
      paint:(at,tone)=>{data[at]=packed[tone]},
      finish() {
        pixels.ctx.putImageData(image,0,0)
        return single?pixels:repeat(pixels,w)
      },
    }
  }
  const day=sheet(bank.day),dusk=sheet(bank.dusk)
  const rows=9*scale+1
  const depth=new Float32Array(w*rows)
  const nearX=Math.round(.75*scale),farX=Math.round(3.25*scale)
  for(let y=0;y<h;y++) {
    const row=y%rows*w,near=(y+rows-Math.round(1.25*scale))%rows*w,far=(y+1)%rows*w
    const edge=(y+rows-2)%rows*w
    for(let x=0;x<w;x++) {
      const u=x/scale,v=y/scale
      const body=shape(u,v)
      if(body<-.22) {
        depth[row+x]=body
        continue
      }
      const fold=lobes(u,v),curl=curls(u,v),tuft=tufts(u,v)
      const d=body+.105*fold+.065*curl+.028*tuft
      depth[row+x]=d
      if(d<0) continue
      const slope=d-depth[near+(x+w-nearX)%w]
      const cover=depth[far+(x+w-farX)%w]
      const exposed=cover<0
      // Small shelves catch light from above even inside the larger shadow.
      // Both palettes use the same relief so the edges survive the dusk fade.
      const rim=d-depth[edge+(x+w-1)%w]
      const shade=exposed?8+Math.max(-3,cover*10):14+Math.min(7,cover*17)
      const relief=27*slope+36*rim+3*fold+1.6*curl
      const tone=Math.max(0,Math.min(24,Math.round(shade-relief+(d<.04 && rim<0?3:0))))
      day.paint(y*w+x,tone)
      dusk.paint(y*w+x,tone)
    }
  }
  return {day:day.finish(),dusk:dusk.finish()}
}

export function mist4(width,near) {
  const w=width*4
  const p=surface(2*w,192)
  const rand=random(near?658:941)
  const billow=field(width,48,13,rand),wisp=field(width,48,4,rand),lace=field(width,48,1.5,rand)
  const fringe=field(width,48,.8,rand,4)
  const image=p.ctx.createImageData(w,192)
  for(let y=0;y<192;y++) for(let x=0;x<w;x++) {
    const u=x/4,v=y/4
    const fine=wisp(u,v)
    const veil=lace(u,v),tip=fringe(u,v)
    const d=.77-Math.abs(v-25)/21+.28*billow(u,v)+.13*fine+.09*veil+.037*tip
    if(d<=0) continue
    const i=4*(y*w+x)
    const lift=Math.round(12*fine+6*veil+3*tip)
    image.data[i]=(near?180:195)+lift
    image.data[i+1]=(near?210:211)+lift
    image.data[i+2]=(near?232:222)+lift
    image.data[i+3]=Math.min(1,Math.round(d*64)/64)*(near?134:205)
  }
  p.ctx.putImageData(image,0,0)
  return repeat(p,w)
}

export function mist(width, near) {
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

export function horizonVeil(p,w,h,horizon) {
  p.rect(p.gradient(horizon-115,horizon+82,[
    [0,'#d7e8ee00'],[0.34,'#c0d3dcb0'],[0.56,'#d1e0e6ff'],[0.65,'#bacee0db'],[1,'#93b7cd00'],
  ]),0,0,w,h)
}

export const snowVeil=({snow=0,meanWind=0})=>snow**2*(.35+.55*meanWind)

// The preview and the moving scene use the same layered mist and whiteout.
export function positionMist(frame,width,horizon,far,near,scale=1) {
  const {driftTime,sky,shift,wind,fog,lowFog}=frame
  const squallVeil=snowVeil(frame)
  const highFog=fog-.84*lowFog
  far.x=drift(driftTime,1.1,width,shift.x*.2,scale)-width
  far.y=horizon-33+Math.round(11*lowFog*scale)/scale
  far.alpha=Math.min(1,.22+sky.mist)
  near.x=drift(driftTime,3.8,width,shift.x*.7,scale)-width
  near.y=horizon-6+Math.round(shift.y*.7*scale)/scale
  near.alpha=Math.min(1,sky.mist*(.85+wind*.25))
  return {
    coast:(1-highFog)*(1-squallVeil),
    veil:Math.max(highFog,frame.seasonal.haze,squallVeil)*(.62+.38*sky.daylight),
    rocks:1-Math.max(fog*.91,squallVeil*.7),
  }
}

// In sea fog, wisps rise as high as the lantern. Mask the warm shaft by
// the moving banks themselves so that clear gaps stay dark.
function fogLight(layer,width,horizon) {
  const select=weatherLayer(layer,surface(width,horizon+44),()=>weatherSurface(width,horizon+44))
  return ({light,lampX,lampY,fog,sky},far,near,fine)=>{
    const {pixels:p,sprite:glow}=select(fine)
    glow.alpha=fog*light.power*light.exposure*(1-0.65*sky.daylight)
    if(!glow.alpha) return
    const {ctx}=p
    ctx.clearRect(0,0,width,horizon+44)
    const mask=(sprite,y)=>ctx.drawImage(sprite.texture.source.resource,sprite.x,y,width*2,48)
    mask(far,far.y)
    mask(near,near.y)
    mask(near,lampY-34)
    mask(far,lampY-5)
    mask(near,lampY+27)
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
export const windPulse=t=>(1+Math.sin(t*0.52+0.74*Math.sin(t*0.26)))/2
export function coastalWeather(elapsed,motion,lightning=true,date=calendar(elapsed)) {
  const weather = weatherAt(elapsed)
  const { wind:mean,storm } = weather
  const t = elapsed/1000
  const strength=seasonStrength(date)
  const gust=date.season===2 ? 1+strength*0.24*weather.clouds**2 : 1
  const wind = Math.min(1,mean*gust*(motion?0.78+0.96*windPulse(t)**3:1))
  const drifting=motion && weather.snowCover ? Math.min(1,Math.max(0,mean*2.6-.42)*windPulse(t-.85)**5) : 0
  const swell = motion ? (1+Math.sin(t*1.52+0.38*Math.sin(t*0.57)))/2 : 0.5
  const surf=(0.25+0.75*wind)*(swell+(1-swell)*storm*0.52)
  const flash=motion && lightning ? weather.flash ?? 0 : 0
  return { ...weather, flash, wind, drifting, meanWind:mean*gust, swell, surf, seasonStrength:strength }
}

export function sunlight(hour, extension=0) {
  const progress = Math.max(0,Math.min(1,(hour-5+extension)/(14+2*extension)))
  const light=daylightAt(hour,extension)
  const peak=extension<0?.59:extension>0?1:.84
  const elevation = progress > 0 && progress < 1 ? peak*Math.sin(progress*Math.PI) : 0
  const dawn = Math.exp(-0.5*((hour-6+extension)/1.5)**2)
  const dusk = Math.exp(-0.5*((hour-19.5-extension)/1.7)**2)
  return {
    sunX: 0.1+0.8*progress, elevation, ...light,
    mist: 0.12 + 0.8*dawn + 0.49*dusk,
    shadowX: 0.84 * Math.cos(progress*Math.PI),
    shadowY: 0.11 + 0.27*(1-elevation),
    shadowAlpha: Math.min(0.5,elevation*1.8)*light.sunAlpha,
  }
}

export function fade(u) {
  const t=Math.max(0,Math.min(1,u))
  return t*t*(3-2*t)
}

export const moonlightAt=(phase,alpha)=>alpha*[.45,0,.45,1][phase]

// Keep a blue hour under the first summer sun. The clock, sightings and
// soundscape continue to use the original frame, including the 05:00 boundary.
export function dawnView(frame) {
  const {date:{season,hours},sky}=frame
  if(season!==1 || hours<=3.5 || hours>=5.75) return frame
  const morning=fade(hours-4.75)
  const daylight=sky.daylight*(.52+.48*morning)
  const sunAlpha=sky.sunAlpha*(.25+.75*morning)
  const moonAlpha=Math.max(sky.moonAlpha,.74*(1-daylight))
  return {...frame,sky:{...sky,daylight,sunAlpha,moonAlpha,
    stars:(1-daylight)*sky.starClarity,
    moonlight:moonlightAt(frame.date.phase,moonAlpha),
    shadowAlpha:sky.shadowAlpha*(.25+.75*morning)}}
}

// Carry the rim just behind the posts at the two changes of bearing.
export function paneSun(hour,extension=0) {
  const first=5-extension,last=19+extension
  const u=hour<9?(hour-first)/(9-first):hour<15?(hour-9)/6:(hour-15)/(last-15)
  const edge=Math.min(Math.abs(hour-9),Math.abs(hour-15))
  return u+(u>.5?1:-1)*.09*fade(1-edge/.25)
}

// Project only when painting. Weather and the island clock have no viewport.
export function skyView(frame,world,scale=1) {
  const view=dawnView(frame)
  const sky={...view.sky,...discPositions(world,view.hour,view.sky.elevation,scale)}
  sky.moonSlant=1-2*sky.moonX/world.w
  const light={...view.light,exposure:beaconExposure(sky,1-sky.direct)}
  return {...view,sky,light}
}

export function drift(time, speed, width, offset=0, scale=1) {
  return wrap(Math.round((time*speed+offset)*scale),width*scale)/scale
}

export function cloudOpacity({clouds,rain,sky},i) {
  const cover=Math.min(1,Math.max(0,clouds*2.35-i*.48))
  return {
    day:cover*sky.daylight*(.86-.34*clouds-.35*rain),
    dusk:cover*(.85-.64*sky.daylight*(1-clouds)),
  }
}

export const overcastDay=[[0,'#556881'],[.6,'#93a7b5'],[1,'#c6d1d1']]
export const overcastNight=[[0,'#111d30'],[.65,'#304056'],[1,'#58697a']]

export function coverOpacity({sky,clouds,rain,date,seasonStrength}) {
  const autumn=date.season===2?seasonStrength:0
  return {
    grey:sky.daylight*clouds**2*.85,
    dark:clouds**2*(1-sky.daylight*(.88-.14*autumn-rain*.38)),
  }
}

// Draw between the shipping lane and the watch signals. The low bank
// conceals the water but leaves the crown of the arch in sunlight.
export function bayFog(p,{w,horizon:y},{fog,lowFog,sky,snow,meanWind}) {
  const whiteout=snow**2*meanWind
  if(!fog && !whiteout) return
  const top=y-65+lowFog*43
  const color=sky.daylight
  const opacity=Math.max(fog*(.72+.28*lowFog),whiteout*.57)
  for(const [tint,strength] of [['#546e88',1-color],['#d7e6ea',color]]) {
    if(!strength) continue
    p.ctx.globalAlpha=opacity*strength
    p.rect(p.gradient(top,y+104,[[0,tint+'00'],[(y-top)/(y+104-top),tint],
      [.63,tint+'db'],[1,tint+'00']]),0,top,w,y+104-top)
  }
  p.ctx.globalAlpha=1
}

// Short, faster wisps pass in front of the pilings, behind both figures.
export function pierFog(p,{x,y,layout},{fog,sky,driftTime}) {
  if(!fog) return
  const {ctx}=p
  const span=-layout.end+140
  ctx.save()
  ctx.translate(x+layout.end-105,y+92)
  ctx.scale(1,.27)
  const night=1-sky.daylight
  for(let i=0;i<17;i++) {
    const u=wrap(i*67+driftTime*(7+i%4),span)
    const fade=Math.min(1,u/52,(span-u)/88)
    ctx.globalAlpha=fog*fade*(.32+.25*night)
    const v=Math.sin(i*53+driftTime*.12)*28-28*night
    p.glow(u,v,46+i%5*11,'#c6dceca4')
    if(p.fine) for(let j=0;j<4;j++) {
      const a=u-20+j*11,b=v+Math.sin(j*3+i+driftTime*.23)*12
      p.fine.oval('#dae9ff23',a,b,12+j*4,4+j)
      p.fine.rect('#f2faff25',a-8,b-3,12+j*3,1)
    }
  }
  ctx.restore()
}

// Mask only the sea pass. A faded rock still stops a wave, while mist,
// ships and birds can pass in front. Use the bare coast without heat haze.
export function maskSea({ctx},{w,horizon},{cliffs,rocks}) {
  if(!cliffs) return
  ctx.save()
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='destination-out'
  const {canvas}=cliffs,scale=canvas.width/w
  ctx.drawImage(canvas,0,50*scale,canvas.width,6*scale,0,horizon,w,6)
  if(rocks) ctx.drawImage(rocks.canvas??rocks.texture.source.resource,rocks.x,rocks.y,w,56)
  ctx.restore()
}

export function atmosphere(layer, {w:width,h:height,horizon,moonX,moonY}, mapped,season,cache={}) {
  // Only a new viewport changes the periodic textures. Reuse them across
  // seasons, building work and extinguishing or relighting the beacon.
  if(cache.width!==width || cache.horizon!==horizon) {
    cache.width=width
    cache.horizon=horizon
    cache.tiles={}
  }
  const {tiles}=cache
  // Silver cloud cover replaces the blue of both sky and sea. The two
  // palettes crossfade with daylight, including at the waterline.
  function veil(colors,water) {
    return skyWash(layer,width,height,(p,w)=>{
      p.rect(p.gradient(0,horizon,colors),0,0,w,horizon)
      p.rect(p.gradient(horizon,height,water),0,horizon,w,height-horizon)
    })
  }
  const grey=veil(overcastDay,
    [[0,'#a4b9c3'],[0.27,'#557384cf'],[1,'#213d52ad']])
  const dark=veil(overcastNight,
    [[0,'#485c6f'],[0.25,'#25394ebd'],[1,'#0c182aaa']])
  // The tower needs four skies at once. Each panorama stores one period
  // of a bank, with two adjacent sprites sharing those same texels.
  const views=new Map()
  let activeBanks
  function selectBanks(direction,detailed,backdrop) {
    const scale=detailed?4:1
    const key=(direction??'coast')+scale
    if(!views.has(key)) {
      let previous=backdrop
      function place(pixels,y) {
        const sprite=layer(pixels,0,y)
        sprite.label='cloud'
        sprite.scale.set(1/scale)
        sprite.parent.setChildIndex(sprite,sprite.parent.getChildIndex(previous)+1)
        previous=sprite
        return sprite
      }
      const single=detailed && !!direction
      const banks=cloudLayers(direction).map((bank,i)=>{
        const h=Math.round(horizon*bank.depth)
        const y=Math.round(horizon*bank.altitude-h/2)
        const atlas=detailed?(tiles[key+i]??=detailedClouds(width,h,bank,scale,single)):clouds(width,h,bank)
        const strips=single?[0,width]:[0]
        return {speed:bank.speed,strips:strips.map(offset=>({
          offset,dusk:place(atlas.dusk,y),day:place(atlas.day,y),
        }))}
      })
      views.set(key,banks)
    }
    const banks=views.get(key)
    if(activeBanks!==banks) {
      for(const bank of activeBanks??[]) for(const strip of bank.strips) strip.day.visible=strip.dusk.visible=false
      for(const bank of banks) for(const strip of bank.strips) strip.day.visible=strip.dusk.visible=true
      activeBanks=banks
    }
    return banks
  }
  const squall=stormSky(layer,width,horizon,tiles)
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
    const cliffs=headlands(width,mapped,scale)
    const shimmer=season===1?summerCoast(place,cliffs,width,horizon,scale):null
    if(!shimmer) place(cliffs,0,horizon-50)
    return {coast,shimmer,cliffs}
  }
  const original=shoreline(1)
  const blanket=skyWash(layer,width,height,(p,w)=>horizonVeil(p,w,height,horizon))
  const distant=weatherLayer(layer,mist(width,false),()=>tiles.far??=mist4(width,false),0,horizon-33)
  const skerries=weatherLayer(layer,offshoreRocks(width,1),()=>offshoreRocks(width,4),0,horizon)
  const close=weatherLayer(layer,mist(width,true),()=>tiles.near??=mist4(width,true),0,horizon-6)
  const illuminate=fogLight(layer,width,horizon)
  let fine
  return (frame,resolution,direction) => {
    const detailed=resolution===4
    if(detailed && !fine) fine=shoreline(4,original)
    const {coast,shimmer,cliffs}=detailed?fine:original
    const {sprite:rocks}=skerries(detailed)
    original.coast.visible=!detailed
    if(fine) fine.coast.visible=detailed
    coast.label=rocks.label='headland'
    coast.visible=rocks.visible=!direction || direction==='west'
    const {driftTime,shift}=frame
    squall(frame,detailed,skies[direction]?.seed)
    const sight=wonderSky(frame,detailed,direction)
    const cover=coverOpacity(frame)
    grey(detailed).alpha=cover.grey
    const backdrop=dark(detailed)
    backdrop.alpha=cover.dark
    const banks=selectBanks(direction,detailed,backdrop)
    for (const [i,{speed,strips}] of banks.entries()) {
      const opacity=cloudOpacity(frame,i)
      const left=drift(driftTime,speed,width,shift.x*speed*0.12,resolution)-width
      for(const {day,dusk,offset} of strips) {
        day.x=dusk.x=left+offset
        day.alpha=opacity.day
        dusk.alpha=opacity.dusk
      }
    }
    if(shimmer) shimmer(frame)
    const far=distant(detailed).sprite,near=close(detailed).sprite
    const opacity=positionMist(frame,width,horizon,far,near,resolution)
    coast.alpha=opacity.coast
    blanket(detailed).alpha=opacity.veil
    rocks.position.set(Math.round(shift.x*0.55),horizon+Math.round(shift.y*0.55))
    rocks.alpha=opacity.rocks
    illuminate(frame,far,near,detailed)
    return {sight,cliffs:coast.visible?cliffs:null,rocks}
  }
}
