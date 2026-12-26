import { windBearing } from '../game/weather.js'

// The vane points into the wind. Integrate the displacement on both
// axes so a new front changes the speed without moving the cloud banks.
const diagonal=Math.SQRT1_2
const cos=[1,diagonal,0,-diagonal,-1,-diagonal,0,diagonal]

export function createWindDrift() {
  let north=0,east=0
  return (elapsed,distance)=>{
    const from=windBearing(elapsed)
    const crosswind=-cos[from],eastWind=-cos[(from+6)%8]
    north+=distance*crosswind
    east+=distance*eastWind
    // The usual view across the arch faces west, with north on the right.
    return {crosswind,driftTime:north,eastWind,eastDrift:east}
  }
}

export function windView({crosswind,driftTime,eastWind,eastDrift},direction) {
  switch(direction) {
    case 'north': return {crosswind:eastWind,driftTime:eastDrift}
    case 'south': return {crosswind:-eastWind,driftTime:-eastDrift}
    case 'east': return {crosswind:-crosswind,driftTime:-driftTime}
    default: return {crosswind,driftTime}
  }
}

export function wrap(x,width) {
  return x-Math.floor(x/width)*width
}
