import { createCamera, projectBeacon } from './art/perspective.js'
import { coastalWeather, sunlight } from './art/weather.js'
import { rainIntensity } from './art/particles.js'
import { coastLayout, LAMP_X, LAMP_Y, moonFraction } from './art/anchors.js'

export function viewport(width, height, pier = 0) {
  if (!width || !height) return null
  const scale = Math.min(width/276,height/284)
  const w = Math.ceil(width/scale), h = Math.ceil(height/scale)
  const horizon = Math.round(h*0.56)
  return {
    w,h,horizon,layout: coastLayout(w,h,horizon,pier),
    noonY: Math.round(horizon*0.29),
    moonX: Math.round(w*moonFraction), moonY: Math.round(horizon*0.445),
  }
}

export function createSceneFrame() {
  const camera = createCamera()
  let time = 0

  function step(deltaMS, view, state) {
    // Movement pauses independently of the clock driving daylight and showers.
    if (state.motion) time += deltaMS / 1000
    const shift = camera.step(deltaMS,view.w,state.motion)
    const x = view.layout.centre+shift.x, y = view.horizon+shift.y
    const light = projectBeacon(time,view.w,state.light,state.levels.lens)
    const hour = (19.5+state.elapsed/60000)%24
    const rain = rainIntensity(state.elapsed)
    const night = Math.max(0, Math.min(0.5, (Math.abs(12-hour)-8)*0.25))
    const sky = sunlight(hour)
    const weather = coastalWeather(time,rain)
    sky.mist = Math.min(1,sky.mist+rain*0.36)
    sky.shadowAlpha *= 1-rain*0.9
    return {
      ...weather, time, hour, sky, rain, light, shift, x, y,
      tintAlpha: night + (0.65-night)*rain*0.68,
      landX: x-view.layout.originX, landY: y-view.layout.originY,
      lampX: x+LAMP_X, lampY: y+LAMP_Y,
    }
  }

  return { camera, step }
}
