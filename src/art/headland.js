import { cottageWindows, LAMP_Y, towerDepth } from './anchors.js'
import { glazing4 } from './buildings4.js'
import { glazing } from './buildings.js'
import { distantBeam, lensFlare, precipitationContrast, prismBands } from './lighting.js'
import { depthScale, reflectedLight } from './perspective.js'
import { waterLight } from './sea.js'
import { rainSlope, wrap } from './wind.js'

// The fog bank rises from the water. Snow carried by a gale obscures
// the whole headland, while spray reaches only the foot of the rocks.
export function headlandVisibility(frame,sea) {
  const {fog,lowFog,snow,meanWind}=frame
  const whiteout=snow*snow*(.35+.55*meanWind)
  const spray=sea.surf*sea.wind
  return {
    tower:(1-.91*Math.max(0,fog-.84*lowFog))*(1-whiteout)*(1-.18*spray),
    shore:(1-.91*fog)*(1-whiteout)*(1-.5*spray),
  }
}

// The distant water has its own perspective origin. Reuse the coast's
// cone test for both the wave crests and the small basin on the breakwater.
export function distantReflection(light,offset,row,depth,scale) {
  return reflectedLight(light,offset/scale,towerDepth*row/depth)*light.exposure
}

function glints(p,world,c,sea,x,depth,scale) {
  const {light,time}=c
  if(!light.power) return
  const {reflection,ripple,drift}=waterLight(c,sea)
  const {ctx}=p,pen=p.fine??p
  ctx.save()
  for(let i=0;i<18;i++) {
    const distance=13+i*19
    const row=depth*(1+light.dz*distance/depthScale)
    if(row<1) continue
    const phase=i*31.7+time*1.8
    const offset=light.dx*distance*scale+Math.sin(phase)*ripple*5+drift*2
    const shine=distantReflection(light,offset,row,depth,scale)
    if(!shine) continue
    const width=3+3*(1+Math.cos(phase))+.055*distance
    ctx.globalAlpha=reflection*shine*(1-i/19)*(.65+.25*Math.sin(phase))
    pen.rect('#ffe391',x+offset-width/2,world.horizon+row+Math.cos(phase)*ripple,width,.85)
    pen.rect('#ffc456',x+offset-width*.25,world.horizon+row+2,width*.4,.5)
    if(p.fine) {
      pen.rect('#fff8cc',x+offset-width*.17,world.horizon+row-.5,width*.47,.25)
      pen.rect('#ffcf7e9c',x+offset+width*.6,world.horizon+row+.25,width*.23,.25)
    }
  }
  ctx.restore()
}

// Sample world-space precipitation inside the cone so illuminated drops
// continue to fall in the wind instead of turning with the lens.
function shaft(p,world,c,x,y,beam) {
  if(!beam.alpha) return
  const {ctx}=p
  const {length,radius,rotation,alpha}=beam
  const dx=Math.cos(rotation),dy=Math.sin(rotation)
  const wet=Math.max(c.rain,c.snow)*precipitationContrast(c)
  const fog=Math.max(0,c.fog-.84*c.lowFog)
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(rotation)
  ctx.beginPath()
  ctx.moveTo(0,-2)
  ctx.lineTo(length,-radius)
  ctx.lineTo(length,radius)
  ctx.lineTo(0,2)
  ctx.closePath()
  ctx.clip()
  const fade=ctx.createLinearGradient(0,0,length,0)
  fade.addColorStop(0,'#ffecac70')
  fade.addColorStop(.58,'#ffde8649')
  fade.addColorStop(1,'#ffda7100')
  ctx.globalAlpha=alpha*(.58+.42*wet)
  ctx.fillStyle=fade
  ctx.fillRect(0,-radius,length,2*radius)
  if(p.fine) prismBands(p.fine,0,0,length,0,2,radius)
  ctx.rotate(-rotation)
  ctx.translate(-x,-y)
  if(fog) {
    ctx.globalAlpha=alpha*fog*.78
    for(let i=0;i<12;i++) {
      const a=wrap((i+.5)*(world.w+80)/12+c.driftTime*3.8,world.w+80)-40
      p.glow(a,y+Math.sin(i*8)*14,24+i%4*5,'#fff3bf99')
    }
  }
  if(wet) {
    const pen=p.fine??p,slope=rainSlope(c)
    const fall=c.snow?8:71,drift=c.snow?c.driftTime*1.8:c.rainDrift*fall
    for(let i=0;i<world.w;i+=c.particleStep??1) {
      const speed=.7+i%9*.06
      const a=wrap(i*73.31+drift*speed,world.w)
      const b=wrap(i*31.71+c.time*fall*speed,world.horizon+56)
      const u=((a-x)*dx+(b-y)*dy)/length
      if(u<0 || u>1 || Math.abs((a-x)*dy-(b-y)*dx)>2+u*radius) continue
      ctx.globalAlpha=alpha*wet*(1-u)
      if(c.snow) pen.oval('#fffad0',a,b,.6+i%3*.25)
      else pen.line('#fff5b9',a,b,a-3*slope,b-3,.6)
    }
  }
  ctx.restore()
}

// The tops stay fixed. A receding tide uncovers the dark, wet sides
// first, then the smaller stones at the end of the ledge.
export function tidalShelf(p,c,sea,x,y,side) {
  const {ctx}=p,pen=p.fine??p
  const force=.75*sea.surf+.25*sea.wind
  const drop=c.date.drop*.65
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(side,1)
  for(let i=0;i<6;i++) {
    const a=7*i,b=Math.sin(i*3.6)*1.3,top=b-5+i*1.35
    const phase=c.time*1.55+i*1.9
    const edge=b+drop+Math.cos(phase)*(.4*sea.energy+force)
    if(edge>top) {
      pen.poly('#192b39',a-5,edge,a,top,a+5,top+.5,a+10,edge)
      pen.line('#46616b',a,top,a+4,top+.5,1)
      if(edge>top+1.5) pen.line('#739399',a-2,edge-1,a+3,edge-1.6,.6)
    }
    const foam=sea.foam*(.48+.52*force)
    ctx.globalAlpha=foam
    pen.rect('#89bec5',a-3,edge,8+force*5,.9)
    pen.rect('#e1faf0',a+Math.cos(phase)*3,edge-.5,2+force*4,.55)
    if(force>.3) {
      const age=wrap(.8*c.time+i*.37,1)
      ctx.globalAlpha=foam*(1-age)
      pen.rect('#dcf9ff',a+age*side*sea.drift*10,edge-24*age*(1-age)*force,1.5,1)
    }
    ctx.globalAlpha=1
  }
  ctx.restore()
}

// The fixed front layer is empty on entry. Paint the far shore first so
// its silhouette masks the rear sweep and all the reflections underneath.
export function drawHeadland(p,world,c,sea,{x,y,scale,depth,mirrored},drawLand) {
  const {ctx}=p
  const beam=distantBeam(c.light,world.w)
  const {tower,shore}=headlandVisibility(c,sea)
  const lamp=y+LAMP_Y*scale
  ctx.save()
  drawLand()
  // Keep the windows in front of the cached cottage but behind the mist.
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(mirrored?-scale:scale,scale)
  for(const [a,room] of cottageWindows) {
    ctx.globalAlpha=c.wicks[room].brightness
    if(!ctx.globalAlpha) continue
    if(p.fine) {
      ctx.save()
      ctx.scale(.25,.25)
      glazing4(p,a*4)
      ctx.restore()
    } else glazing(p,a)
  }
  ctx.restore()
  ctx.globalCompositeOperation='destination-over'
  glints(p,world,c,sea,x,depth,scale)
  if(c.light.dz>0) ctx.globalCompositeOperation='source-over'
  shaft(p,world,c,x,lamp,beam)
  ctx.globalCompositeOperation='source-over'
  if(beam.halo) {
    ctx.globalAlpha=beam.halo
    p.glow(x,lamp,36*scale,'#ffbc4699')
    if(p.fine) lensFlare(p.fine,x,lamp,19*scale)
    ctx.globalAlpha=1
  }
  if(shore<1 || tower<1) {
    const mask=ctx.createLinearGradient(0,world.horizon-39,0,world.horizon+depth)
    mask.addColorStop(0,'rgba(0,0,0,'+tower+')')
    mask.addColorStop(1,'rgba(0,0,0,'+shore+')')
    ctx.globalCompositeOperation='destination-in'
    ctx.fillStyle=mask
    ctx.fillRect(0,0,world.w,world.h)
  }
  ctx.restore()
  return beam.halo*tower
}
