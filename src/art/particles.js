import { lightOn } from '../game/lights.js'
import { random } from './pixels.js'
import { beamLight } from './perspective.js'
import { precipitationContrast } from './lighting.js'
import { impactDrift, rainSlope, wrap } from './wind.js'
import { seaState } from './sea.js'
export { fireflyLight } from './wildlife.js'
export { rainSlope }

// Measure delivered frames, including drawing, before Pixi caps the simulation delta.
// Nested subsets keep the surviving particles on their original trajectories.
export function createParticleStep() {
  let step=1, elapsed=0, frames=0, slow=0, fast=0
  return ms=>{
    if (!(ms>0 && ms<500)) {
      elapsed=frames=slow=fast=0
      return step
    }
    elapsed+=ms
    frames++
    if (elapsed<2000) return step
    const fps=1000*frames/elapsed
    elapsed=frames=0
    slow=fps<21 ? slow+1 : 0
    fast=fps>=23 ? fast+1 : 0
    if (slow===2 || fast===6) {
      step=slow ? Math.min(4,step*2) : Math.max(1,step/2)
      slow=fast=0
    }
    return step
  }
}

// Distant drops end just past the horizon. Only the nearest pass in front
// of the island, reaching the water below the rocks.
const planes = [
  { speed: 58, length: 3, alpha: 0.26, density: 1050, from: 2, to: 14 },
  { speed: 97, length: 6, alpha: 0.4, density: 1560, from: 15, to: 38 },
  { speed: 158, length: 10, alpha: 0.52, density: 2650, from: 49, to: 105 },
]

export const createRain = view => precipitation(view,1)
export const createSnow = view => precipitation(view,2.4)

function precipitation({ w,h,y },density) {
  const rand = random(602)
  return planes.map(plane => {
    const bottom = Math.min(h,y+plane.to)
    return Array.from({ length: Math.ceil(w*bottom*density/plane.density) }, () => ({
      x: rand(0,w-1),
      end: rand(y+plane.from,bottom),
      speed: plane.speed*rand(88,112)/100,
      phase: rand(0,999)/1000,
    }))
  })
}

// A narrow trailing streak and a glint on the leading end. The same
// trajectories and beam tests serve all resolutions, including the panes.
export function streak(p,x,y,length,wind,index,lit=false) {
  const {line,rect}=p.fine
  const weight=.25*(index+1)
  const half=length*.55,tip=length*.2
  line(lit?'#ffc97470':'#b0d7fa6b',x-length*wind,y-length,x-half*wind,y-half,.25)
  line(lit?'#ffde90b3':'#b4dafead',x-half*wind,y-half,x-tip*wind,y-tip,Math.max(.25,weight-.25))
  line(lit?'#fff5b9':'#c9e6ff',x-tip*wind,y-tip,x,y,weight)
  if(index) {
    rect(lit?'#fffde0':'#f3fcff',x,y,weight,weight+.25)
    if(index===2) {
      rect(lit?'#ffda78a6':'#78abc883',x+.5,y+.5,.5,.5)
      rect(lit?'#fff6b8':'#e5f8ff',x+.25,y+.75,.25,.5)
    }
  }
}

export function snowCrystal({rect},x,y,index,branched,color,phase=0) {
  const size=.75+index*.375
  if(branched) {
    // Three axes meet at the centre, with a pair of facets on each arm.
    const cx=x+.25,cy=y+.25
    for(let i=0;i<3;i++) {
      const angle=phase+i*Math.PI/3
      const dx=Math.cos(angle),dy=Math.sin(angle)
      for(const s of [-1,1]) {
        const a=s*dx,b=s*dy
        rect(color,cx+a*.5,cy+b*.5,.5,.5)
        rect(color,cx+a,cy+b,.5,.5)
        rect(color,cx+a*1.5,cy+b*1.5,.25,.25)
        rect(color,cx+a-b*.5,cy+b+a*.5,.25,.25)
        rect(color,cx+a+b*.5,cy+b-a*.5,.25,.25)
      }
    }
    rect(color,x,y,1,1)
    rect('#ffffff',cx,cy,.5,.5)
    if(color==='#fff5b9') {
      rect('#fff1aa80',x-2,y+.25,4.75,.25)
      rect('#fff1aa80',x+.25,y-2,.25,4.75)
    }
  } else {
    rect(color,x,y,size,size*.6)
    rect(color,x+.25,y-.25,size-.5,size)
    if(index) {
      rect('#ffffff',x+.25,y,.5,.25)
      rect('#afd6f4a8',x+size*.5,y+size*.65,size*.5,.25)
    }
  }
}

// A ring belongs to the water surface even when its falling drop passes
// in front of a boat. Both passes use the same phase, wind and tide.
export function drawRainSplashes(p,world,frame) {
  if(!(frame.rain>0.4)) return
  rainPass(p,world,frame,1,true)
  if(!world.windowBounds) rainPass(p,world,frame,2,true)
}

export function drawRain(p,world,frame,index) {
  if(frame.rain) rainPass(p,world,frame,index,false)
}

function rainPass(p,world,frame,index,splashes) {
  const {time:t,rain:amount,particleStep:step=1,light,lampX,lampY}=frame
  const contrast=!splashes && light?.power ? precipitationContrast(frame) : 0
  const beam=contrast ? beamLight(light,lampX,lampY) : null
  const plane = planes[index]
  const length = Math.max(1,Math.round(plane.length*amount))
  const wind = rainSlope(frame)
  const drift = frame.rainDrift??t*wind
  const tide = frame.date?.drop??0
  const horizon = world.horizon??world.y
  const depth = world.layout?.waterline??planes[2].to
  const opacity = plane.alpha*Math.min(1,1.35*Math.sqrt(amount))
  const impact=splashes ? plane.alpha*(amount-.4)/.6*seaState(frame).foam : 0
  p.ctx.globalAlpha = opacity
  const drops=world.rain[index]
  const bounds=world.windowBounds
  for (let i=0;i<drops.length;i+=step) {
    const drop=drops[i]
    const fall = drop.end/drop.speed
    const age = (t + drop.phase*(fall+0.32)) % (fall+0.32)
    if((age>=fall)!==splashes) continue
    // Keep the horizon and the drop's phase fixed as the near water recedes.
    const end=drop.end+Math.round(tide*Math.min(1,(drop.end-horizon)/depth))
    const y=end*Math.min(1,age/fall)
    const travel=splashes && frame.windTrail ? impactDrift(frame,age-fall) : drift-Math.max(0,age-fall)*wind
    const x=wrap(drop.x+drop.speed*travel,world.w)
    // Include the slanted tail and the splash at the end of a drop.
    if(bounds && (x>bounds.right+length*Math.max(0,wind)+6 || y<bounds.top-2 ||
      y>bounds.bottom+length+2)) continue
    if (!splashes) {
      const lit=beam ? contrast*beam(x-length*wind/2,y-length/2) : 0
      if(lit) p.ctx.globalAlpha=Math.min(1,opacity+lit*Math.sqrt(amount))
      if(p.fine) streak(p,x,y,length,wind,index,lit>.1)
      else p.line(lit>0.1?'#fff5b9':'#c9e6ff',x,y,x-length*wind,y-length)
      if(lit) p.ctx.globalAlpha=opacity
    } else {
      p.ctx.globalAlpha=impact*(1-(age-fall)/.32)
      const spread=(age-fall)*index*8
      if(p.fine) {
        const u=(age-fall)/.32
        const h=spread*.23
        // The arcs travel outwards from the fixed impact point. Only the
        // small secondary droplets above the surface catch the wind.
        for(const s of [-1,1]) {
          p.fine.oval('#aad4e8ad',x+s*spread*.81,end+h*.65,.5,.25)
          if(u<.5) p.fine.oval('#edfaff',x+s*spread*.85+wind*u,end-12*u*(.5-u)*index,.25,.375)
        }
        p.fine.oval('#628faf8c',x,end-h,spread*.68,.25)
        p.fine.oval('#b8e4ffbd',x,end+h,spread*.72,.25)
        p.fine.oval('#b8e4ff40',x,end,spread,h)
        p.fine.rect('#deefff',x-spread,end,1.5,.5)
        p.fine.rect('#deefff',x+spread,end,1,.5)
      } else {
        const radius=Math.round(spread)
        p.rect('#deefff',x-radius,end,2)
        p.rect('#deefff',x+radius,end,2)
      }
    }
  }
  p.ctx.globalAlpha = 1
}

export function precipitationLayer(p,world,frame,index) {
  drawRain(p,world,frame,index)
  drawSnow(p,world,frame,index)
}

// Reuse the seeded depth planes. Drift time integrates the wind so gusts
// change the speed of a flake without displacing it across the whole sky.
export function drawSnow(p,world,frame,index) {
  const {time,driftTime,snow,particleStep=1,light,lampX,lampY}=frame
  if(!snow) return
  const flakes=world.flakes[index]
  const near=index===2
  const beam=beamLight(light,lampX,lampY)
  const contrast=precipitationContrast(frame)
  const brightness=Math.sqrt(snow)
  const bounds=world.windowBounds
  for(let i=0;i<flakes.length;i+=particleStep) {
    const flake=flakes[i]
    const phase=flake.phase*2*Math.PI
    const y=(flake.phase*flake.end+time*flake.speed*0.16)%flake.end
    if(bounds && (y<bounds.top-3 || y>bounds.bottom+3)) continue
    const sway=Math.sin(phase+time*0.86)*(2+index)+Math.sin(time*1.7+phase)*1.5
    const x=wrap(flake.x+driftTime*flake.speed*0.09+sway,world.w)
    if(bounds && x>bounds.right+3) continue
    const lamp=near && !bounds && !frame.openSea && lightOn(frame.fixtureLights,'dock') ? Math.max(0,1-Math.hypot(x-frame.x-world.layout.lampPost+13,y-frame.y-54)/19) : 0
    const shaft=contrast*beam(x,y)
    const lit=Math.max(shaft,lamp*(1-frame.sky.daylight*.8))
    // Thin out a light flurry while retaining a few bright flakes.
    const density=Math.min(1,snow*2.7)*(i%3 ? snow : 1)
    const opacity=(0.47+index*0.19+0.1*Math.sin(phase+time*1.3))*density
    p.ctx.globalAlpha=Math.min(1,opacity+lit*brightness)*Math.min(1,(flake.end-y)/8)
    const color=shaft>.15?'#fff5b9':lit>.15?'#ffdfa3':near?'#f4fcff':'#d6ecfa'
    const large=near && (i%5===0 || lamp>.35)
    if(p.fine) snowCrystal(p.fine,x,y,index,large,color,phase+time*(i%2?.42:-.3))
    else if(large) {
      p.rect(color,x-1,y,3)
      p.rect(color,x,y-1,1,3)
      if(lit>0.15) {
        p.rect('#fff1aa80',x-2,y,5)
        p.rect('#fff1aa80',x,y-2,1,5)
      }
    } else {
      const size=near || (index===1 && i%4===0) ? 2 : 1
      p.rect(color,x,y,size,size)
    }
  }
  p.ctx.globalAlpha=1
}
