import { moisture } from './moisture.js'

// Use the same cloud transmission, lunar fraction and flash as the sky and sea.
export function surfaceLight(frame,water=moisture(frame)) {
  const {sky,flash,time}=frame
  const sun=sky.sunAlpha*sky.direct
  const moon=sky.moonlight*sky.direct
  const daylight=sky.daylight*(.42+.58*sky.direct)
  const twilight=1-daylight
  const warmth=(.22+.78*twilight)*(1-.55*flash)
  return {
    sun,moon,twilight,flash,
    film:water.film,
    lamp:warmth*(.91+.06*Math.sin(4*time)+.03*Math.sin(8*time)),
    fire:warmth*(.88+.08*Math.sin(5*time)+.04*Math.sin(11*time)),
  }
}

export function shadowAt(sky,x) {
  if(!sky.westLight) return sky.shadowX
  const {offset,span,reach,west}=sky.westLight
  return reach*(west*Math.max(-1,Math.min(1,offset+x/span))-(1-west))
}

// Both discs can be above the horizon during a summer dawn. Let the
// brighter one lead the light on the boards without swapping sides.
export function windowSlant(sky,{sun,moon}) {
  if(!moon) return sky.shadowX
  return (sun*sky.shadowX+moon*(sky.moonSlant??.56))/(sun+moon)
}

export function houseShadeAlpha({sky,rain,storm,thunderstorm,flash}) {
  return (.36*(1-sky.daylight)+.16*(1-sky.direct)+.08*rain+
    .1*storm+.15*thunderstorm)*(1-flash*.6)
}

// Keep the lens visible at a distance even in daylight. The projected
// cone and its halo follow the power, spread and exposure of the real lamp.
export function distantBeam({power,exposure=1,spread,rotation,dz,facing},width) {
  const strength=Math.min(1,power*exposure)
  return {
    alpha:strength*(.91+.09*dz-.48*facing),
    halo:Math.min(1,strength*(1+.28*facing)),
    reach:Math.cos(rotation)*width*(.69+.31*power),
    radius:width*spread*.29,
  }
}

// An elliptical falloff on a horizontal surface, in quarter-grid units.
export function pool({ctx,glow},x,y,rx,ry,color) {
  ctx.save()
  ctx.translate(4*x,4*y)
  ctx.scale(1,ry/rx)
  glow(0,0,rx,color)
  ctx.restore()
}

export function contact(p,x,y,r) {
  pool(p,x,y,r*1.9,Math.min(5,r*.46),'#06091bf0')
  p.oval('#080817b0',x,y,r,Math.min(1.75,r*.18))
}
