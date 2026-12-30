import { weatherAt } from '../game/weather.js'
import { sideWind } from './wind.js'

const clamp=x=>Math.max(0,Math.min(1,x))
function smooth(x) {
  const u=clamp(x)
  return u*u*(3-2*u)
}

// Surface colours only. In particular, condensation never counts as rain
// for the garden, the rainbow or the keeper's choice of a dry seat.
export function moisture(frame) {
  const {date,sky={},wet=0,rain=0,fog=0,clouds=0,frost=0,snow=0,snowCover=0}=frame
  const wind=frame.meanWind??frame.wind??0
  const sun=(sky.daylight??0)*(sky.direct??1)
  const ice=smooth(frost*2)
  const exposed=(1-snowCover)*(1-snow)
  const season=date?.season
  const heat=season===1?1.25:season===3?.55:1
  const drying=clamp(.65*sun*heat+.45*wind-.25*fog)
  // The first wet boards darken together. As rain eases, sunshine
  // and a breeze uncover the grain sooner than shade and still air.
  const damp=wet**(1+(.95*drying-.28)*(1-rain))*exposed
  const hours=date?.hours??12
  const dawn=5-(date?.extension??0)
  const night=hours>15?hours-24:hours
  const morning=smooth((night+3)/5)*(1-smooth((night-dawn)/(4-2*drying)))
  const dry=exposed*(1-smooth(frost*8))*(1-rain)*(1-wet)
  const dew=dry*morning*(1-smooth(wind/.55))*(1-clouds)**2*(1-fog)*(1-.65*sun)
  const mist=dry*smooth((fog-.28)/.72)*(.75-.45*wind)
  const beads=Math.max(dew,mist)
  return {dew,mist,beads,damp,ice,film:Math.max(damp*(1-ice),.42*beads)}
}

// A longer shower fills the shallow hollows as well as the deep ones.
// Sampling the same earlier instant also works on the first frame after load.
export function puddles({end,lampPost},frame,damp) {
  if(!damp) return []
  const earlier=frame.wet && frame.elapsed>=30000?weatherAt(frame.elapsed-30000).wet:0
  const depth=damp*(.67+.33*earlier)
  const lamp=lampPost-13
  const outer=Math.max(end+6,Math.min(-113,lamp-20))
  const sites=[[lamp,85,11,0],[-20,81,8,.12],[23,47,7,.25],[outer,84,6,.36]]
  const pools=[]
  for(const [x,y,size,lip] of sites) {
    const fill=clamp((depth-lip)/(1-lip))
    if(fill) pools.push({x,y,radius:size*Math.sqrt(fill),fill})
  }
  return pools
}

export function rainRing(p,frame,x,y,radius,strength) {
  if(!frame.rain || !strength || radius<1) return
  const u=(frame.time*1.35+Math.abs(x)*.37)%1
  const span=radius*.85*u
  const center=x+.12*radius*sideWind(frame)*u
  p.ctx.globalAlpha=frame.rain*strength*(1-u)
  for(const s of [-1,1]) {
    p.line('#dcfaff',center+s*span,y,center+s*span*.42,y+u,p.fine?.5:1)
    p.line('#9dcbe3',center+s*span,y,center+s*span*.42,y-u,p.fine?.5:1)
    if(p.fine) {
      p.fine.rect('#dfedfa',center+s*span*.75,y+u,.75,.25)
      p.fine.rect('#749fbd',center+s*span*.55,y+u+.25,span*.16,.25)
      if(u<.35) p.fine.rect('#fbffff',center+s*span*.5,y-30*u*(.35-u),.5,.5)
    }
  }
}

// A few transverse glints stay on the upper surface of the landing.
export function wetBoards(p,frame,x,y,width) {
  const {film}=moisture(frame)
  if(!film) return
  const {sky,time}=frame
  p.ctx.save()
  p.ctx.globalAlpha=film*.52
  p.rect('#203950',x,y,width,5)
  for(let i=2;i<width-3;i+=5) {
    p.ctx.globalAlpha=film*(.24+.52*sky.daylight*sky.direct+.24*sky.moonlight*sky.direct)*(.8+.2*Math.sin(i+time))
    p.rect('#c1e6f4',x+i,y+1+i%3,2,p.fine?.5:1)
  }
  p.ctx.restore()
}

export function paneMoisture(frame) {
  const {damp,ice}=moisture(frame)
  return damp*(1-ice)*(1-(frame.rain??0))**2
}
