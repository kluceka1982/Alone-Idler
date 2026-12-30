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

// The three west windows show only the left-hand portion of the coast.
// Measure the light from the centre of that opening, not from the tower.
export function windowSky(coast,span) {
  const {sky,x}=coast
  const west=sky.westLight
  const clamp=u=>Math.max(0,Math.min(1,u))
  const moonSlant=1-2*clamp(sky.moonX/span)
  if(!west) return {...sky,moonSlant}
  const disc=clamp((x-west.offset*west.span)/span)
  return {...sky,moonSlant,shadowX:shadowAt(sky,span/2-x),
    sunX:sky.sunX+(disc-sky.sunX)*west.west}
}

export function windowReach(sky) {
  return 1-.39*sky.elevation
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

// Full direct sunlight washes out the warm glints in both kinds of shower.
export function precipitationContrast({sky,flash=0}) {
  return (1-sky.daylight*(sky.direct??1))*(1-.55*flash)
}

// Exposure already includes the season's daylight, cloud and mist.
export function beaconHalo({power,exposure=1,dz,facing}) {
  return Math.min(1,power*exposure*(.92+.08*dz+.28*facing))
}

// Keep the inclination and foreshortening of the coast projection.
export function distantBeam(light,width) {
  const {power,exposure=1,spread,rotation,dz,facing}=light
  const length=(light.length+Math.hypot(light.startX,light.startY))*(.92+.36*power)
  return {
    alpha:power*exposure*(.91+.09*dz-.48*facing),
    halo:beaconHalo(light),
    length,rotation,
    radius:width*spread*.29/(1-dz/3.5),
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

// A narrow reflection in the glass, inside the softer pool of light.
// The caller supplies the exposure and any occlusion from the housing.
export function lensFlare({rect,glow},x,y,r) {
  glow(x,y,r*.54,'#ffb13e82')
  for(const [span,colour] of [[1,'#ffda7238'],[.62,'#ffe69061'],[.27,'#fff6b8bf']]) {
    const w=span*r
    rect(colour,x-w,y-.25,2*w,.5)
    rect(colour,x-.25,y-w*.63,.5,w*1.26)
  }
  rect('#fff6b677',x-r*.36,y+.5,r*.72,.25)
  rect('#fff6b677',x-r*.32,y-.75,r*.64,.25)
  rect('#fffddd',x-.75,y-.75,1.5,1.5)
}

// Fine bands from the same stepped lens in all three views. Keep them
// inside the existing cone, with the brightest refraction near its axis.
export function prismBands(p,x,y,dx,dy,near,far) {
  const fade=p.ctx.createLinearGradient(x,y,x+dx,y+dy)
  fade.addColorStop(0,'#fffbc094')
  fade.addColorStop(.38,'#ffe8a942')
  fade.addColorStop(.84,'#ffbd6815')
  fade.addColorStop(1,'#ffdf8700')
  for(const u of [-.89,-.75,-.71,-.4,-.23,-.09,.03,.075,.27,.54,.58,.86]) {
    const a=y+u*near,b=y+dy+u*far
    const thickness=Math.abs(u)<.1?.055:.023
    p.poly(fade,x,a,x+dx,b,x+dx,b+far*thickness,x,a+.25)
  }
}
