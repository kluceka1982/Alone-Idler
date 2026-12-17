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
  // Two rare kinds of heavy rain, keeping the shower dates of older watches.
  const storm = roll>=89 && roll<=91
  const thunderstorm = roll>=94 && roll<=96
  const clouds = fog ? 0.62 : rain ? 0.68 : roll <= 28 ? 0.09 : roll <= 52 ? 0.46 : 0.86
  const wind = fog ? 0.05 : rain ? 0.12 + rain * 0.24 : rand(10,52)/100
  return { start, fog, rain, clouds, wind, storm, thunderstorm,
    transition:rand(42,84), delay:rand(0,55), length:rand(15,100)/100 }
}

function smooth(t) {
  const u = Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}

function shower(front,next) {
  const duration=next.start-front.start
  const start=Math.min(duration*0.32,front.transition)+Math.min(front.delay,duration*0.1)
  const end=start+36+(duration-start-72)*front.length
  return {start:front.start+start,end:front.start+end}
}

// Each strike has a quiet interval on either side. Use island timestamps
// for the sound too, so no delayed callbacks survive pauses or view changes.
function lightning(t,start,end) {
  const slot=Math.floor((t-start)/23)
  const rand=random(Math.floor(start*1000)+slot*7919)
  const strike=start+slot*23+rand(5,15)
  const age=t-strike
  if(slot<0 || strike>end-7 || age<0) return
  const delay=rand(24,56)/10
  return {
    strike, boltX:rand(13,25)/100,
    flash:smooth(age/0.13)*smooth((0.82-age)/0.69),
    thunder:age>=delay && age<delay+0.6 ? strike : null,
  }
}

export function weatherAt(elapsed) {
  const t = elapsed/1000
  let index = Math.floor((t+jitter)/spacing)
  if (front(index).start > t) index--
  const current = front(index), previous = front(index-1)
  const age = t-current.start
  const next=front(index+1)
  const duration = next.start-current.start
  const transition = Math.min(duration*0.32,current.transition)
  const blend = smooth(age/transition)
  const mix = key => previous[key]*(1-blend)+current[key]*blend
  const fog = mix('fog')
  let clouds = mix('clouds'), wind = mix('wind'), rain = 0
  let storm=0, thunderstorm=0, wet=0, drips=0, bolt
  // Stone stays wet longer than the eaves drip. A late shower can still
  // leave a sheen in the next front, even after a reload.
  if(previous.rain) {
    const since=t-shower(previous,current).end
    wet=Math.sqrt(previous.rain)*smooth(1-since/105)
  }

  if (current.rain) {
    // The sea and cloud ceiling change first. Allow time for the sky to
    // lift again after even the shortest shower.
    const {start,end}=shower(current,next)
    const bank = smooth((t-start+36)/34)*smooth((end+34-t)/34)
    clouds += bank*(0.1+0.22*current.rain)
    wind += bank*0.18*current.rain
    rain = current.rain*smooth((t-start)/14)*smooth((end-t)/18)
    const soaked=Math.sqrt(current.rain)*smooth((t-start)/22)
    wet=Math.max(wet,soaked*smooth(1-(t-end)/105))
    drips=soaked*smooth(1-(t-end)/32)
    if(current.storm) storm=bank
    if(current.thunderstorm) {
      thunderstorm=bank
      bolt=lightning(t,start,end)
    }
  }
  wind+=0.34*storm+0.12*thunderstorm
  // Passing gaps in broken cloud modulate the light, even on dry days.
  clouds += 0.18*Math.sin(t/23+Math.sin(t/41))*Math.max(0,1-Math.abs(clouds-0.46)*4)*(1-fog)
  return { clouds:Math.min(1,clouds), fog, rain, wind, wet, drips, storm, thunderstorm, ...bolt }
}

export const rainIntensity = elapsed => weatherAt(elapsed).rain
