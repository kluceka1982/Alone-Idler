import { DAY } from '../game/calendar.js'

// Both views use the remaining service time. At the quay the distance
// is zero, including the instant a new voyage begins.
export function channelDistance(remaining) {
  const u=(remaining%DAY)/DAY
  return Math.min(1,Math.min(u,1-u)*5)
}

export function vesselVisibility(fog,distance) {
  return 1-fog**2*(.55+.45*distance)
}

export function reef({storm=0,thunderstorm=0,snow=0,meanWind=0}) {
  return Math.min(1,Math.max(storm,thunderstorm,snow*.8,(meanWind-.45)*2,0))
}

// Crosswind is already projected onto the current window or coastal view.
export function pennant({crosswind=1,wind=.35,time=0},length,phase=0) {
  const stream=Math.min(1,wind*2)
  const flutter=Math.sin(time*5+phase+wind*2)
  // Seen end-on, the folded cloth still hangs alongside the mast.
  if(!crosswind || !wind) return [length*.4,length*(.55-.25*stream+.08*stream*flutter)]
  return [length*crosswind*(.3+.7*stream),length*(.45*(1-stream)+.15*stream*flutter)]
}
