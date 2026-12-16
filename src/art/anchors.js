export const LAMP_X = 0
export const LAMP_Y = -112
export const door = { x: -8, y: 7 }
export const chimney = { x: -57, y: -59 }
export const towerDepth = 42
export const moonFraction = 0.215

// Coordinates relative to the foot of the tower at the horizon.
export function coastLayout(w,h,horizon,pier) {
  const centre = Math.round(w*0.67+Math.max(0,320-w)*0.32)
  // Keep the entire chopping block on the wooded slope, even in portrait.
  const clearingX = Math.min(110,w-centre-27)
  const clearing = { x: clearingX, y: Math.min(-27, 6-Math.round(clearingX*0.34)) }
  const originX = Math.min(centre+12,264)
  const originY = 164
  const end = -Math.min(203,Math.round(w*0.46)) - (pier ? 14 : 0)
  return {
    centre, clearing, compact:w<360, originX, originY, width: originX+w-centre+16, height: originY+h-horizon+10,
    end, lampPost:end+Math.round((-end-30)*0.4), boatX: Math.round(w*(w<360?0.078:0.105))-centre, boatY: 38, waterline: 102,
  }
}
