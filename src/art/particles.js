import { random, surface } from './pixels.js'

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

// Use game time for the weather so reloading or returning offline keeps the shower.
export function rainIntensity(elapsed) {
  const seconds = elapsed / 1000
  const interval = Math.floor(seconds / 240)
  const rand = random(171 + interval*977)
  const age = seconds % 240 - rand(40,115)
  const duration = rand(40,68)
  const fade = Math.max(0, Math.min(1, age/10, (duration-age)/12))
  return fade*fade*(3-2*fade)
}

// Distant drops end just past the horizon. Only the nearest pass in front
// of the island, reaching the water below the rocks.
const planes = [
  { speed: 58, length: 3, alpha: 0.26, density: 1050, from: 2, to: 14 },
  { speed: 97, length: 6, alpha: 0.4, density: 1560, from: 15, to: 38 },
  { speed: 158, length: 10, alpha: 0.52, density: 2650, from: 49, to: 105 },
]

export function createRain({ w,h,y }) {
  const rand = random(602)
  return planes.map(plane => {
    const bottom = Math.min(h,y+plane.to)
    return Array.from({ length: Math.ceil(w*bottom/plane.density) }, () => ({
      x: rand(0,w-1),
      end: rand(y+plane.from,bottom),
      speed: plane.speed*rand(88,112)/100,
      phase: rand(0,999)/1000,
    }))
  })
}

export function drawRain(p,world,t,amount,index,breeze,step=1) {
  if (!amount) return
  const { length,alpha } = planes[index]
  const wind = 0.12 + 0.32*breeze + 0.025*Math.sin(t*0.6)
  p.ctx.globalAlpha = alpha*amount
  const drops=world.rain[index]
  for (let i=0;i<drops.length;i+=step) {
    const drop=drops[i]
    const fall = drop.end/drop.speed
    const age = (t + drop.phase*(fall+0.32)) % (fall+0.32)
    const height = Math.max(0,drop.end-age*drop.speed)
    const x = (drop.x + world.w - height*wind) % world.w
    if (age < fall) {
      const y = drop.end-height
      p.line('#c9e6ff',x,y,x-length*wind,y-length)
    } else if (index > 0) {
      const radius = Math.round((age-fall)*index*8)
      p.rect('#deefff',x-radius,drop.end,2)
      p.rect('#deefff',x+radius,drop.end,2)
    }
  }
  p.ctx.globalAlpha = 1
}

export function createFireflies() {
  const rand = random(428)
  const spark = surface(15,15)
  spark.glow(7,7,7,'#ffad3666')
  spark.glow(7,7,3,'#ffdf64ae')
  spark.rect('#ffffb1',7,7)
  const flies = Array.from({ length: 16 }, (_,i) => ({
    x: i<9 ? rand(35,76) : rand(80,125),
    y: rand(-49,-6),
    phase: rand(0,628)/100,
    speed: rand(65,118)/100,
  }))
  return (p,world,t,brightness,woodcutter) => {
    if (!brightness) return
    for (const fly of flies) {
      const a = t*fly.speed
      const pulse = (1+Math.sin(a*1.65+fly.phase))/2
      const x = fly.x + 5*Math.sin(a*0.62+fly.phase) + 2*Math.sin(a*1.3)
      const y = fly.y + 3*Math.cos(a*0.8+fly.phase) + 1.5*Math.sin(a*1.7)
      // Fade sparks behind the small silhouette as they cross the clearing.
      const distance = woodcutter ? Math.hypot(x-woodcutter.x-3,y-woodcutter.y+13) : Infinity
      p.ctx.globalAlpha = brightness*pulse*pulse*Math.min(1,Math.max(0,(distance-7)/9))
      p.ctx.drawImage(spark.canvas,world.x+Math.round(x)-7,world.y+Math.round(y)-7)
    }
    p.ctx.globalAlpha = 1
  }
}
