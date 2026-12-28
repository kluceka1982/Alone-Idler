import { windBearing } from '../game/weather.js'
import { windEnergy } from './sea.js'

// The vane points into the wind. Integrate the displacement on both
// axes so a new front changes the speed without moving the cloud banks.
const diagonal=Math.SQRT1_2
const cos=[1,diagonal,0,-diagonal,-1,-diagonal,0,diagonal]

// The frame already includes gusts and the wind projected onto the view.
// Wind blowing straight towards the viewer has no sideways component.
export function sideWind(frame) {
  return (frame.crosswind??0)*frame.wind*windEnergy(frame)
}

export function plantWind(frame) {
  return sideWind(frame)*(1+Math.max(frame.storm??0,frame.thunderstorm??0))
}

export function rainSlope({wind,time,storm=0,thunderstorm=0,crosswind=1}) {
  return crosswind*(.12+.32*wind+.025*Math.sin(time*.6)+Math.max(storm,thunderstorm)*wind*1.6)
}

export function createWindDrift() {
  let north=0,east=0,rainDrift=0,eastRainDrift=0
  let vane,previous
  return (elapsed,distance,rainDistance=0,dt=0,motion=true)=>{
    const from=windBearing(elapsed)
    // Turn the pointer by the shorter arc. A restored watch starts aligned.
    if(!motion || vane===undefined || elapsed<previous || elapsed-previous>2000) vane=from
    const remaining=((from-vane+12)%8-4)*Math.exp(-6*dt)
    vane=Math.abs(remaining)<.015 ? from : (from-remaining+8)%8
    previous=elapsed
    const crosswind=-cos[from],eastWind=-cos[(from+6)%8]
    north+=distance*crosswind
    east+=distance*eastWind
    rainDrift+=rainDistance*crosswind
    eastRainDrift+=rainDistance*eastWind
    // The usual view across the arch faces west, with north on the right.
    return {vane,crosswind,driftTime:north,eastWind,eastDrift:east,rainDrift,eastRainDrift}
  }
}

export function windView({crosswind,driftTime,eastWind,eastDrift,rainDrift,eastRainDrift},direction) {
  switch(direction) {
    case 'north': return {crosswind:eastWind,driftTime:eastDrift,rainDrift:eastRainDrift,rainAxis:2}
    case 'south': return {crosswind:-eastWind,driftTime:-eastDrift,rainDrift:-eastRainDrift,rainAxis:-2}
    case 'east': return {crosswind:-crosswind,driftTime:-driftTime,rainDrift:-rainDrift,rainAxis:-1}
    default: return {crosswind,driftTime,rainDrift}
  }
}

// Keep integrated travel for the lifetime of the oldest chimney puff.
// The initial wind also covers smoke and splashes already visible on load.
export function createWindTrail() {
  let samples=[],previous
  return (frame,dt)=>{
    const {time,elapsed,rainDrift,eastRainDrift,crosswind,eastWind}=frame
    if(!dt && elapsed===previous && samples.length) return samples
    const {push,down}=smokeWind(frame,0)
    const speed=frame.wind*windEnergy(frame)
    const north=speed*crosswind,east=speed*eastWind
    if(!samples.length || !dt || elapsed<previous || elapsed-previous>2000) {
      const slope=rainSlope({...frame,crosswind:1})
      samples=[{time:time-8,north:-8*north,east:-8*east,rainDrift:rainDrift-8*slope*crosswind,
        eastRainDrift:eastRainDrift-8*slope*eastWind,push:-8*push,down:-8*down}]
    }
    previous=elapsed
    const last=samples.at(-1),span=time-last.time
    let first=0
    while(samples[first+1]?.time<=time-8) first++
    samples=samples.slice(first)
    samples.push({time,rainDrift,eastRainDrift,north:last.north+span*north,east:last.east+span*east,
      push:last.push+span*push,down:last.down+span*down})
    return samples
  }
}

function travelAt(samples,time,key) {
  let a=0,b=samples.length-1
  while(b-a>1) {
    const mid=(a+b)>>1
    if(samples[mid].time<time) a=mid
    else b=mid
  }
  const left=samples[a],right=samples[b]
  return left[key]+(right[key]-left[key])*(time-left.time)/(right.time-left.time)
}

export function smokeWind(frame,age) {
  const {windTrail,time}=frame
  // On the first frame there is only the initial estimate and no past motion.
  if(!windTrail || windTrail.length===2 || age<=0) {
    const breeze=sideWind(frame),gale=Math.max(frame.storm??0,frame.thunderstorm??0)
    return {push:breeze*(1+.65*gale),down:Math.abs(breeze)*(1+2*gale)}
  }
  const now=windTrail.at(-1)
  return {push:(now.push-travelAt(windTrail,time-age,'push'))/age,
    down:(now.down-travelAt(windTrail,time-age,'down'))/age}
}

// Diffuse plumes lose contrast in mist and precipitation. Cold air makes
// the warmer breath of a cup or a flue easier to see against a clear sky.
export function smokeAir({date,seasonStrength=1,frost=0,fog=0,rain=0,snow=0,sky}) {
  const season=date?.season
  const cold=Math.max(frost,seasonStrength*(season===3?.8:season===2?.35:0))
  const heat=season===1?seasonStrength*(sky?.daylight??0):0
  const visibility=(1-.67*fog)*(1-.46*rain)*(1-.52*snow)
  return {cold,heat,visibility}
}

export function impactDrift({windTrail,time,rainAxis=1},age) {
  const axis=Math.abs(rainAxis)===2?'eastRainDrift':'rainDrift'
  return Math.sign(rainAxis)*travelAt(windTrail,time-age,axis)
}

// Average the projected wind since this drop left the water. Use the same
// two axes as the rain, without its fall speed or the extra chimney lift.
export function sprayDrift({windTrail,time,rainAxis=1},age,initial) {
  if(!windTrail || windTrail.length<=2 || age<=0) return initial
  const axis=Math.abs(rainAxis)===2?'east':'north'
  return Math.sign(rainAxis)*(windTrail.at(-1)[axis]-travelAt(windTrail,time-age,axis))/age
}

export function wrap(x,width) {
  return x-Math.floor(x/width)*width
}
