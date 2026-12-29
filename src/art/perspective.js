import { LAMP_X, towerDepth } from './anchors.js'

export const depthScale=270

export function createCamera() {
  let x = 0, y = 0, targetX = 0, targetY = 0
  function center() {
    targetX = targetY = 0
  }
  return {
    center,
    point(u,v) {
      // Move the scene opposite the viewing direction.
      targetX = Math.max(-1,Math.min(1,1-2*u))
      targetY = Math.max(-1,Math.min(1,1-2*v))
    },
    step(deltaMS,width,motion) {
      if (!motion) {
        center()
        x = y = 0
      }
      // Ease in continuous coordinates, then snap only the rendered offset.
      const follow = 1-Math.exp(-deltaMS/420)
      x += (targetX-x)*follow
      y += (targetY-y)*follow
      // Limit parallax near the edges of the narrowest view.
      const travel = width < 360 ? 1 : 2
      return { x: Math.round(x*travel) || 0, y: Math.round(y) || 0 }
    },
  }
}

// The lamp is the origin. Positive z points towards the viewer.
export function projectBeacon(time, width, light, lens) {
  const angle = time * Math.PI / 14
  const dx = Math.cos(angle), dz = Math.sin(angle)
  const reach = width * 0.59
  const perspective = 1 / (1 - dz / 3.5)
  // Looking slightly down onto the island, with the beam tilted towards the sea.
  const dy = 0.055 + dz * 0.23
  const spread = 0.15 + lens * 0.014
  const power = light ? 0.38 + light * 0.005 + lens * 0.024 : 0
  const facing = Math.max(0, dz) ** 16
  return {
    dx, dz, spread, power, facing,
    // The light exits the glass at the rim of the lantern room.
    startX: 11 * dx,
    startY: 11 * dy,
    rotation: Math.atan2(dy, dx),
    length: (reach * perspective - 11) * Math.hypot(dx, dy),
    diameter: 2 * reach * spread * perspective,
  }
}

// Sample the same taper and lantern rim as the projected beam sprite.
// Resolve its rotation once for all three precipitation planes.
export function beamLight(light,lampX,lampY) {
  const dx=Math.cos(light.rotation), dy=Math.sin(light.rotation)
  const x0=lampX+light.startX, y0=lampY+light.startY
  const strength=light.power*light.exposure
  return (x,y)=>{
    const u=x-x0, v=y-y0
    const along=(u*dx+v*dy)/light.length
    if(!strength || along<0 || along>=1) return 0
    const radius=light.diameter*(5+58*along)/128
    return strength*(1-along)*Math.max(0,1-Math.abs(u*dy-v*dx)/radius)
  }
}

// The waterline at the tower is 42 pixels below the horizon. At twice
// that distance on screen every metre of sea projects to twice the width.
export function waveScale(row) {
  return row / towerDepth
}

export function reflectedLight(beam, offset, row) {
  if (!beam.power) return 0
  const scale = waveScale(row)
  const x = offset - LAMP_X * scale
  const z = (scale - 1) * depthScale
  const along = x * beam.dx + z * beam.dz
  if (along <= 0) return 0
  const across = Math.abs(x * beam.dz - z * beam.dx)
  const radius = 12 * scale + along * beam.spread
  return beam.power * Math.max(0, 1 - across / radius)
}

export function beamAxis(beam,distance) {
  const scale=1+beam.dz*distance/depthScale
  return {offset:LAMP_X*scale+beam.dx*distance,row:towerDepth*scale}
}

// Haze makes the shaft visible, while direct sunlight reduces its contrast.
// The same exposure is used for the beam and the glints on the sea.
export function beaconExposure({daylight,mist},shade) {
  return 0.82+0.18*mist-0.46*daylight*(1-shade)
}
