import { random } from '../random.js'

// Each front starts in its own window. Only the two neighbouring fronts
// matter, even when looking up an old journal entry or returning years later.
const spacing = 360
const jitter = 105

function front(index) {
  const seed = 1319907230 + Math.imul(index, 0x9e3779b1)
  const rand = random(seed ^ (seed >>> 16))
  const start = index * spacing + rand(-jitter,jitter)
  const roll = rand(1,100)
  const fog = roll <= 9 ? 1 : 0
  const rain = roll > 85 ? 1 : roll > 69 ? 0.36 : 0
  const clouds = fog ? 0.62 : rain ? 0.68 : roll <= 28 ? 0.09 : roll <= 52 ? 0.46 : 0.86
  const wind = fog ? 0.05 : rain ? 0.12 + rain * 0.24 : rand(10,52)/100
  return { start, fog, rain, clouds, wind, transition:rand(42,84), delay:rand(0,55), length:rand(15,100)/100 }
}

function smooth(t) {
  const u = Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}

export function weatherAt(elapsed) {
  const t = elapsed/1000
  let index = Math.floor((t+jitter)/spacing)
  if (front(index).start > t) index--
  const current = front(index), previous = front(index-1)
  const age = t-current.start
  const duration = front(index+1).start-current.start
  const transition = Math.min(duration*0.32,current.transition)
  const blend = smooth(age/transition)
  const mix = key => previous[key]*(1-blend)+current[key]*blend
  const fog = mix('fog')
  let clouds = mix('clouds'), wind = mix('wind'), rain = 0

  if (current.rain) {
    // The sea and cloud ceiling change first. Allow time for the sky to
    // lift again after even the shortest shower.
    const start = transition + Math.min(current.delay,duration*0.1)
    const end = start+36+(duration-start-72)*current.length
    const bank = smooth((age-start+36)/34)*smooth((end+34-age)/34)
    clouds += bank*(0.1+0.22*current.rain)
    wind += bank*0.18*current.rain
    rain = current.rain*smooth((age-start)/14)*smooth((end-age)/18)
  }
  // Passing gaps in broken cloud modulate the light, even on dry days.
  clouds += 0.18*Math.sin(t/23+Math.sin(t/41))*Math.max(0,1-Math.abs(clouds-0.46)*4)*(1-fog)
  return { clouds:Math.min(1,clouds), fog, rain, wind }
}

export const rainIntensity = elapsed => weatherAt(elapsed).rain
