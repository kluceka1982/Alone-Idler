import { DAYS_PER_SEASON } from '../game/calendar.js'
import { moisture } from './moisture.js'
import { sideWind, sprayDrift } from './wind.js'

const clamp=x=>Math.max(0,Math.min(1,x))

// Follow the breeze over the last few wingbeats so turning winds don't
// teleport an insect to the other side of a flower.
export function insectWind(frame) {
  const drift=sprayDrift(frame,.65,sideWind(frame))
  const gust=clamp((frame.wind-.36)/.5)
  return {drift,gust}
}

// Spring and autumn meet the summer peak without a dip at midnight.
function fireflySeason({season,day=1,hours}) {
  if(season===3) return 0
  if(season===1) return 1
  const progress=((day-1)%DAYS_PER_SEASON+hours/24)/DAYS_PER_SEASON
  const u=season===0?progress:1-progress
  return u*u*(3-2*u)
}

// Use the actual front, before the optional softer rendering of rain and fog.
// These values only affect the scenery, never invitations or discoveries.
export function wildlifeAt(date,sky,weather,time,motion) {
  const {rain,snow,storm,thunderstorm,fog,meanWind}=weather
  const gale=Math.max(storm,thunderstorm)
  const shelter=Math.max(gale,snow,rain)
  const clear=sky.daylight>.15 && fog<.65
  const insects=clear && !rain && !snow && !gale && meanWind<.55
  const bees=insects && date.season<2 && date.hours>=7 && date.hours<19
  const butterfly=insects && !date.night && date.season<2
  const {damp,beads}=moisture({...weather,date,sky})
  const dry=1-Math.max(damp,beads)
  const light=sky.daylight*(.6+.4*(sky.direct??1))
  const flight=dry*clamp((.55-meanWind)/.16)*clamp((.65-fog)/.25)
  // Keep the short hop and both flights intact on a shorter winter visit.
  const visit=motion ? time%37 : 5
  const feeder=date.season===3 && clear && shelter<.55 && meanWind<.65
    ? visit*(1+Math.max(shelter,meanWind-.25)) : Infinity
  return {
    brace:Math.min(1,Math.max(0,(Math.max(gale,snow)-.35)*2)),
    feeder:feeder<=18 ? feeder : null,
    gulls:sky.daylight*Math.max(0,1-shelter/.7)*Math.max(0,1-fog/.8),
    pierGull:clear && !date.night && meanWind<.45 && !rain && !snow && !gale,
    butterfly, bees,
    flutter:butterfly ? flight*clamp((light-.24)/.48) : 0,
    forage:bees ? flight*clamp((light-.15)/.45) : 0,
    fireflySeason:fireflySeason(date),
    fireflies:date.season===3 ? 0 : Math.max(0,1-2*shelter)*(1-fog)**2*
      Math.max(0,Math.min(1,(.6-meanWind)*4)),
  }
}
