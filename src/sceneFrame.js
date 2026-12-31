import { beaconExposure, createCamera, projectBeacon } from './art/perspective.js'
import { calendar } from './game/calendar.js'
import { nightLights, lightOn } from './game/lights.js'
import { bedroomLayout, bedroomLights } from './art/bedroomLayout.js'
import { indoorLights } from './game/rest.js'
import { createWick } from './art/candlelight.js'
import { wonderAt } from './game/wonders.js'
import { seasonalEffects } from './seasons.js'
import { wildlifeAt } from './art/wildlife.js'
import { coastalWeather, moonlightAt, sunlight } from './art/weather.js'
import { createWindDrift, createWindTrail, rainSlope } from './art/wind.js'
import { windEnergy } from './art/sea.js'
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

export function createSceneFrame(initialTime = 0) {
  const camera = createCamera()
  const drift=createWindDrift()
  const trail=createWindTrail()
  const study=createWick(), bedroom=createWick(), candles=new Map()
  let previousView, bedside, sources
  let time = initialTime, sleepTime = 0

  function step(deltaMS, view, state) {
    // Movement pauses independently of the clock driving daylight and showers.
    const date = calendar(state.elapsed)
    const sleeping = state.sleepSince != null
    const lights=nightLights(state)
    const pieces=state.workshop?.pieces
    if(previousView!==view || bedside!==pieces?.lamp?.shown) {
      previousView=view
      bedside=pieces?.lamp?.shown
      sources=bedroomLights(view.bedLayout??bedroomLayout(view.w,view.h),pieces)
      for(const key of candles.keys()) if(!sources.includes(key)) candles.delete(key)
    }
    const roomLights=lights ? {study:!!lights.study,bedroom:sources.some(key=>lights[key])} : indoorLights(state)
    const seconds=deltaMS/1000
    const wicks={
      study:study(roomLights?.study!==false,seconds,state.motion),
      bedroom:bedroom(roomLights?.bedroom!==false,seconds,state.motion),
    }
    for(const key of sources) {
      if(!candles.has(key)) candles.set(key,createWick())
      wicks[key]=candles.get(key)(lights ? lightOn(lights,key) : roomLights?.bedroom!==false,seconds,state.motion)
    }
    const motion = state.motion && !sleeping
    const weather = coastalWeather(state.elapsed,motion,state.lightning,date)
    const { clouds,fog,rain,snow,wind } = weather
    // Breathing keeps real time while the rest of the night scene slows down.
    if (!sleeping) sleepTime = 0
    if (state.motion) {
      if (sleeping) {
        sleepTime += deltaMS / 1000
        deltaMS *= 0.22
      }
      time += deltaMS / 1000
    }
    const dt=state.motion?deltaMS/1000:0
    const windMotion=drift(state.elapsed,dt*(.32+2.2*wind*windEnergy(weather)),dt*rainSlope({...weather,time}),dt,motion)
    const windTrail=trail({...weather,...windMotion,time,elapsed:state.elapsed},dt)
    const shift = camera.step(deltaMS,view.w,motion && state.parallax !== false)
    const x = view.layout.centre+shift.x, y = view.horizon+shift.y
    const light = projectBeacon(time,view.w,state.light,state.levels.lens)
    const hour = date.hours
    const extension = date.extension
    const night = Math.max(0, Math.min(0.5, (Math.abs(12-hour)-8-extension)*0.25))
    const sky = sunlight(hour,extension)
    // Keep twilight and moon phase independent of how much light gets through.
    // At sunrise the top of the bank is below the cliff. The tower and
    // upper window catch sunlight while the pier is still in the cloud.
    const lowFog=fog*Math.exp(-.5*((hour+extension-7)/1.8)**2)
    sky.direct = (1-clouds**2)*(1-fog+.92*lowFog)
    sky.starClarity = (1-clouds**2)*Math.max(0,1-1.6*Math.max(fog,rain,snow))
    sky.stars = (1-sky.daylight)*sky.starClarity
    sky.moonlight = moonlightAt(date.phase,sky.moonAlpha)
    const seasonal=seasonalEffects(date,sky,weather)
    sky.mist = Math.min(1,sky.mist+rain*0.36+snow*0.48+fog+seasonal.haze)
    light.exposure=beaconExposure(sky,1-sky.direct)
    sky.shadowAlpha *= sky.direct
    return {
      roomLights,wicks,nightLights:lights,
      fogBell:state.built?.fogBell===undefined?null:state.journal?.mistShip===undefined?'fogBell':'answer',
      seasonal, wildlife:wildlifeAt(date,sky,weather,time,motion),
      elapsed:state.elapsed, wonder:wonderAt(state.elapsed,state.wonderReplay), lightning:!sleeping && state.lightning!==false,
      ...weather, ...windMotion, windTrail, lowFog, fire:state.campfire>0 && !rain, motion, sleeping, sleepTime, time, hour, date, sky, light, shift, x, y,
      tintAlpha: night + (0.65-night)*(0.12*clouds+rain*0.52+snow*0.17),
      landX: x-view.layout.originX, landY: y-view.layout.originY,
      lampX: x+LAMP_X, lampY: y+LAMP_Y,
    }
  }

  return { camera, step }
}
