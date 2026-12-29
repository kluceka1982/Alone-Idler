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

// Keep the ambient moonlight even in windows facing away from the moon.
// The softer weather option only changes the painted precipitation.
function birdLight(sky,weather) {
  const {daylight,moonlight=0,direct=1}=sky
  const veil=Math.max(weather.rain,weather.snow,weather.fog)
  return clamp(.24+.76*daylight+.38*moonlight*direct)*(1-.66*veil)
}

export function birdWind(frame) {
  const {wind=0,rain=0,snow=0,storm=0,thunderstorm=0}=frame
  const drift=sprayDrift(frame,1.4,wind?sideWind(frame):0)
  const gust=clamp((wind-.36)/.5)
  const shelter=Math.max(gust,rain,snow,storm,thunderstorm)
  return {drift,gust,shelter}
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
  const basking=insects && !date.night && date.season===2 && (date.day-1)%DAYS_PER_SEASON<2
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
    birdLight:birdLight(sky,weather),
    gulls:sky.daylight*Math.max(0,1-shelter/.7)*Math.max(0,1-fog/.8),
    pierGull:clear && !date.night && meanWind<.45 && !rain && !snow && !gale,
    butterfly, bees,
    flutter:butterfly ? flight*clamp((light-.24)/.48) : 0,
    basking:basking ? flight*clamp((light-.55)/.3) : 0,
    forage:bees ? flight*clamp((light-.15)/.45) : 0,
    fireflySeason:fireflySeason(date),
    fireflies:date.season===3 ? 0 : Math.max(0,1-2*shelter)*(1-fog)**2*
      Math.max(0,Math.min(1,(.6-meanWind)*4)),
  }
}

export function fireflyLight({sky,wildlife}) {
  // The sparks make their own light. Only visible moonlight reduces contrast.
  return sky.moonAlpha*wildlife.fireflies*(1-.28*sky.moonlight*sky.direct)*
    Math.sqrt(wildlife.fireflySeason)
}

// Each waypoint is [seconds, x, y, stop]. At a perch both tangents vanish.
export function insectPath(nodes,t) {
  let i=0
  while(i+2<nodes.length && nodes[i+1][0]<t)i++
  const a=nodes[i],b=nodes[i+1],before=nodes[i-1]||a,after=nodes[i+2]||b
  const dt=b[0]-a[0],u=clamp((t-a[0])/dt),v=1-u
  const eased=u*u*(3-2*u)
  return [1,2].map(j=>{
    const m=a[3]?0:dt*(b[j]-before[j])/(b[0]-before[0])
    const n=b[3]?0:dt*(after[j]-a[j])/(after[0]-a[0])
    return a[j]+(b[j]-a[j])*eased+u*v*(v*m-u*n)
  })
}
