import { DAYS_PER_SEASON } from './game/calendar.js'
import { moisture } from './art/moisture.js'

const clamp=x=>Math.max(0,Math.min(1,x))

// Fade to the common coastal palette over the last two island hours
// and bring in the new season just as slowly, including after a reload.
export function seasonStrength({day,hours}) {
  const age=((day-1)%DAYS_PER_SEASON)*24+hours
  const u=clamp(Math.min(age,DAYS_PER_SEASON*24-age)/2)
  return u*u*(3-2*u)
}

export function seasonalEffects(date,sky,weather) {
  const {season,hours}=date
  const {rain,wind,fog,storm,thunderstorm,snow,snowCover,frost,seasonStrength:strength=1}=weather
  const spring=season===0, summer=season===1, autumn=season===2, winter=season===3
  const dry=(1-Math.sqrt(rain))*(1-Math.max(storm,thunderstorm))
  // Use sustained wind for visibility and animal calls. Only the leaves
  // and trees respond to individual gusts when animation is enabled.
  const calm=clamp(1.45-2*(weather.meanWind??wind))
  const sun=sky.daylight*sky.direct
  const {damp,beads}=moisture({...weather,date,sky})
  const loose=1-Math.max(damp,.65*beads)
  // Fine pollen needs drier flowers than a loose petal does.
  const pollen=(spring || summer) && !rain && !snow && !storm && !thunderstorm
    ? strength*clamp((sun-.18)/.82)*calm*clamp(1-2*fog)*
      clamp(1-3*beads)**2*clamp(1-1.6*damp)**2
    : 0
  const dawn=clamp(1-Math.abs(hours-6)/2.5)
  const noon=clamp(1-Math.abs(hours-12.5)/3.5)
  const evening=clamp((Math.abs(hours-12)-5)/3)
  return {
    haze:spring?strength*dawn*calm*0.28:0,
    pollen,
    petals:spring?strength*dry*loose*(1-fog)*(0.16+0.84*sky.daylight):0,
    birds:spring?strength*dry*calm*(1-fog)*sky.daylight*(0.5+0.5*dawn):0,
    heat:summer?strength*noon*sun**2*dry*calm:0,
    crickets:summer?strength*evening*dry*calm*(1-fog):0,
    leaves:autumn?strength*(0.34+0.66*wind)*(1-0.8*rain):0,
    rustle:autumn?strength*Math.sqrt(wind)*(1-0.85*rain)*(.12+.88*loose):0,
    howl:autumn?strength*clamp((wind-0.26)/0.6)**2:0,
    stars:winter?strength*(sky.stars??0):0,
    hush:winter?strength*Math.max(0.24+0.14*(1-sky.daylight),0.58*snow,0.46*snowCover,0.38*frost):0,
  }
}
