import crossing from './prologue/crossing.webp'
import landing from './prologue/landing.webp'
import cat from './prologue/cat.webp'
import beacon from './prologue/beacon.webp'
import coast from './prologue/coast.webp'
import logo from './prologue/glowish.webp'
import studio from './glowish-coding.png'
import { prologueMotion } from './prologueMotion.js'

export const illustrations = [crossing, landing, cat, beacon, coast]
export const studioImages = [logo, studio]
export const cuts = [0, 5, 9.65, 14.05, 17.9, 20]
const hornCue = 2.45
export const creditCue = 3.9
export const studioDuration = 7.3

export function smooth(value) {
  const x = Math.max(0, Math.min(1, value))
  return x*x*(3-2*x)
}

function glow(ctx, x, y, radius, brightness) {
  const light = ctx.createRadialGradient(x,y,0,x,y,radius)
  light.addColorStop(0, 'rgba(255,235,144,' + brightness + ')')
  light.addColorStop(.4, 'rgba(255,155,56,' + .55*brightness + ')')
  light.addColorStop(1, '#ff912300')
  ctx.fillStyle = light
  ctx.fillRect(x-radius,y-radius,2*radius,2*radius)
}

// The lantern looks out to sea, turns towards the viewer and holds there
// for the horn. The wordmark comes straight from the studio's About card.
export function studioCard(ctx, [emblem, wordmark], time, motion) {
  const t = motion ? time : hornCue
  const turn = smooth((t-.35)/(hornCue-.35))
  const flash = Math.exp(-(((t-hornCue)/.34)**2))
  ctx.save()
  ctx.fillStyle = '#000'
  ctx.fillRect(0,0,1600,900)
  ctx.globalAlpha = smooth(time/.65)
  ctx.drawImage(emblem,480,85,640,640)
  ctx.globalCompositeOperation = 'screen'
  ctx.globalAlpha = smooth((t-.7)/.65)
  ctx.drawImage(wordmark,76,616,570,72,562.5,667,475,60)

  ctx.globalAlpha = smooth(t/.4)
  ctx.save()
  ctx.translate(800,190)
  ctx.rotate(.16 - .32*turn)
  const reach = 755*Math.cos(turn*Math.PI)
  const ray = ctx.createLinearGradient(0,0,reach || 1,0)
  ray.addColorStop(0,'#ffec9a96')
  ray.addColorStop(.45,'#ffca652c')
  ray.addColorStop(1,'#ffb95900')
  ctx.fillStyle = ray
  ctx.beginPath()
  ctx.moveTo(0,-8)
  ctx.lineTo(reach,-94)
  ctx.lineTo(reach,94)
  ctx.lineTo(0,8)
  ctx.fill()
  ctx.restore()
  glow(ctx,800,190,115+110*flash,.5+.48*flash)
  glow(ctx,800,190,38,.96)
  for (let i=0; i<6; i++) {
    const shimmer = .5+.5*Math.cos(t*5-i*1.6)
    glow(ctx,800+18*Math.sin(t*2+i),555+13*i,22,.55*shimmer)
  }
  ctx.restore()
}

function beam(ctx, time, flicker) {
  const lit = smooth((time-14.05)/1.2)
  glow(ctx,1306,361,100,.9*lit)
  glow(ctx,1306,361,330,lit*(.34+flicker*.42))
  ctx.save()
  ctx.globalAlpha *= lit
  ctx.translate(1306,361)
  ctx.rotate(.045-.20*smooth((time-14.1)/4.2))
  for (const [radius,opacity] of [[225,.08],[185,.13],[156,.16],[136,.13],[88,.07],[38,.07]]) {
    const ray = ctx.createLinearGradient(0,0,-1560,0)
    ray.addColorStop(0,'rgba(255,230,149,'+opacity+')')
    ray.addColorStop(.58,'rgba(255,213,122,'+opacity*.55+')')
    ray.addColorStop(1,'rgba(255,226,160,0)')
    ctx.fillStyle = ray
    ctx.beginPath()
    ctx.moveTo(0,-15)
    ctx.lineTo(-1560,-radius)
    ctx.lineTo(-1560,radius)
    ctx.lineTo(0,15)
    ctx.fill()
  }
  ctx.restore()
}

// The illustrations share a 1600 × 900 stage. Keep the glints off the boat,
// the jetty and the windows as the light moves across the water.
function lightScene(ctx, index, t, particles) {
  ctx.globalCompositeOperation = 'screen'
  const f = .23+.05*Math.sin(7*t)+.028*Math.cos(12.5*t)+.02*Math.sin(17*t)
  if (index === 2) {
    glow(ctx,1102,558,228,f*1.35)
    glow(ctx,1102,558,78,f)
    glow(ctx,1024,268,168,f)
    for (const [u,v,w,q] of particles.slice(0,62)) {
      const x = 1102+680*(u-.5)+Math.sin(q*9+t)*14
      const y = 558+540*(v-.5)-t*w*6
      const alpha = (.22+.2*Math.sin(t*1.7+q*12))*Math.max(0,1-Math.abs(x-1102)/315)
      ctx.fillStyle = 'rgba(255,217,130,'+alpha+')'
      ctx.fillRect(Math.round(x),Math.round(y),1+2*w,1+2*w)
    }
    return
  }
  if (index === 1) glow(ctx,330,510,163,f)
  if (index === 3) beam(ctx,t,f)
  for (const [u,v,w,q] of particles) {
    let x = 1040*u, y = 558+186*v
    if (index === 0) {
      x += 550
      y = 464+235*v
      if (y>586+(x-545)*.21 || x>910 && y<492) continue
    } else if (index === 1) {
      x = 405+155*u
      y = 497+65*v
    }
    const a = Math.max(0,Math.sin(t*(2+v)+q*27))**7
    ctx.fillStyle = index===0 && Math.abs(x-660)<100+v*80
      ? 'rgba(255,184,78,'+a*.86+')' : 'rgba(162,217,241,'+a*.5+')'
    ctx.fillRect(Math.floor(x+6*Math.sin(q*7+t*2)),Math.round(y+2*Math.cos(q*7+t*2)),2+w*10,1+v)
  }
}

export function prologuePainter(canvas, pictures, motion) {
  const ctx = canvas.getContext('2d', {alpha:false})
  const animate = motion && prologueMotion(canvas,pictures)
  // During a dissolve, blend the entire incoming shot once, including
  // its moving water, birds and light, so they fade at the same rate.
  const incoming = canvas.cloneNode().getContext('2d', {alpha:false})
  let seed = 47
  const rand = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const particles = Array.from({length:400}, () => [rand(),rand(),rand(),rand()])

  function paint(target, index, time) {
    if (index === 4) target.drawImage(pictures[index],-100,0,1800,900)
    else target.drawImage(pictures[index],0,0,1600,900)
    if (animate) {
      target.save()
      animate(target,index,time,time-cuts[index])
      if (index < 4) lightScene(target,index,time,particles)
      target.restore()
    }
  }

  return (time, index) => {
    const end = cuts[index+1]
    paint(ctx,index,time)
    if (index < 4 && time > end-.8) {
      paint(incoming,index+1,time)
      ctx.globalAlpha = smooth((time-end+.8)/.8)
      ctx.drawImage(incoming.canvas,0,0)
      ctx.globalAlpha = 1
    }
    if (time < .65) {
      ctx.fillStyle = 'rgba(6,19,34,'+(1-smooth(time/.65))+')'
      ctx.fillRect(0,0,1600,900)
    }
    return smooth((time-cuts[index]-.05)/.48)*smooth((end-time-.56)/.46)
  }
}
