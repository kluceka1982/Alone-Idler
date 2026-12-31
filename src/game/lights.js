import { isNight, nextDawn } from './calendar.js'

// The next dawn identifies a single night, even across midnight or offline jumps.
// A null selection leaves daytime lighting to the ordinary room switches.
const dark = Object.freeze({})
export function nightLights(state) {
  if (!isNight(state.elapsed)) return null
  return state.nightLights?.until === nextDawn(state.elapsed) ? state.nightLights.on : dark
}

export const lightOn = (lights,key) => lights == null || lights[key] === true

// Only these fixtures are baked into the cached tower and terrain.
export const towerKeys=['upperWindow','middleWindow','lowerWindow','porch']
export const pathKeys=['path','stairs','foot','dock','end']
export const lightPattern=(lights,keys)=>keys.map(key=>lightOn(lights,key)?'1':'0').join('')

export function toggleNightLight(state,key) {
  const lights = nightLights(state)
  if (!lights) return
  const on = {...lights}
  if (on[key]) delete on[key]
  else on[key] = true
  state.nightLights = {until:nextDawn(state.elapsed),on}
}

export function validNightLights(value) {
  return value === null || (Number.isSafeInteger(value?.until) && value.until > 0 &&
    value.on && typeof value.on === 'object' && !Array.isArray(value.on) &&
    Object.entries(value.on).every(([key,on])=>/^[a-z][a-zA-Z0-9]*$/.test(key) && on === true))
}
