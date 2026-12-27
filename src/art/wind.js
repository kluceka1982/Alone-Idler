import { windBearing } from '../game/weather.js'

// The vane points into the wind. Integrate the displacement on both
// axes so a new front changes the speed without moving the cloud banks.
const diagonal=Math.SQRT1_2
const cos=[1,diagonal,0,-diagonal,-1,-diagonal,0,diagonal]

// The frame already includes gusts and the wind projected onto the view.
// Wind blowing straight towards the viewer has no sideways component.
export function sideWind({wind,crosswind=0}) {
  return crosswind*wind
}

export function plantWind(frame) {
  return sideWind(frame)*(1+Math.max(frame.storm??0,frame.thunderstorm??0))
}

export function rainSlope({wind,time,storm=0,thunderstorm=0,crosswind=1}) {
  return crosswind*(.12+.32*wind+.025*Math.sin(time*.6)+Math.max(storm,thunderstorm)*wind*1.6)
}

export function createWindDrift() {
  let north=0,east=0,rainDrift=0,eastRainDrift=0
  return (elapsed,distance,rainDistance=0)=>{
    const from=windBearing(elapsed)
    const crosswind=-cos[from],eastWind=-cos[(from+6)%8]
    north+=distance*crosswind
    east+=distance*eastWind
    rainDrift+=rainDistance*crosswind
    eastRainDrift+=rainDistance*eastWind
    // The usual view across the arch faces west, with north on the right.
    return {crosswind,driftTime:north,eastWind,eastDrift:east,rainDrift,eastRainDrift}
  }
}

export function windView({crosswind,driftTime,eastWind,eastDrift,rainDrift,eastRainDrift},direction) {
  switch(direction) {
    case 'north': return {crosswind:eastWind,driftTime:eastDrift,rainDrift:eastRainDrift}
    case 'south': return {crosswind:-eastWind,driftTime:-eastDrift,rainDrift:-eastRainDrift}
    case 'east': return {crosswind:-crosswind,driftTime:-driftTime,rainDrift:-rainDrift}
    default: return {crosswind,driftTime,rainDrift}
  }
}

export function wrap(x,width) {
  return x-Math.floor(x/width)*width
}
