import { isNight } from './calendar.js'

const dark = Object.freeze({})
export const lightPeriod = state => isNight(state.elapsed) ? 'night' : 'day'
export const activeLights = state => state.lighting?.[lightPeriod(state)] ?? dark

// Previews without a game clock can still show the illuminated fixture.
export const lightOn = (lights,key) => lights == null || lights[key] === true

// Only these fixtures are baked into the cached tower and terrain.
export const towerKeys=['upperWindow','middleWindow','lowerWindow','porch']
export const pathKeys=['path','stairs','foot','dock','end']
export const lightPattern=(lights,keys)=>keys.map(key=>lightOn(lights,key)?'1':'0').join('')

export function setLights(state,keys,lit,period=lightPeriod(state)) {
  const on = {...state.lighting[period]}
  for (const key of keys) {
    if (lit) on[key] = true
    else delete on[key]
  }
  state.lighting[period] = on
}

export function toggleLight(state,key,period=lightPeriod(state)) {
  setLights(state,[key],!state.lighting[period][key],period)
}

export function validLighting(value) {
  return [value?.day,value?.night].every(on =>
    on && typeof on === 'object' && !Array.isArray(on) &&
    Object.entries(on).every(([key,lit])=>/^[a-z][a-zA-Z0-9]*$/.test(key) && lit === true))
}
