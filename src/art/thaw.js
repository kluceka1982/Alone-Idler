import { calendar } from '../game/calendar.js'
import { weatherAt } from '../game/weather.js'

// Only the roof runs off into the eaves. Use the same flow for the
// visible drops and the existing sound, independent of the animation clock.
export function roofMelt({snowCover,frost=0,snow=0,storm=0,sky}) {
  if(!snowCover) return 0
  const warmth=sky.daylight*(.2+.8*(sky.direct??1))
  return snowCover*(1-frost)**2*warmth*(1-snow)**2*(1-storm)
}

// Compare with the actual snow line an hour and a half earlier on the
// island. Damp edges can outlast the last snow, even across a reload.
export function snowRetreat({elapsed,snowCover=0}) {
  const earlier=elapsed-90000
  if(!(earlier>=0) || snowCover===1 || calendar(earlier).season!==3) return 0
  return Math.max(0,weatherAt(earlier).snowCover-snowCover)
}
