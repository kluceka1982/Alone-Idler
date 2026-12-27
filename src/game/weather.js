import { random } from '../random.js'
import { calendar, DAY, DAYS_PER_SEASON, yearEnd, yearOf } from './calendar.js'

// Each front starts in its own window, so even after years away we can
// jump directly to the current weather and a short history of snowfall.
const spacing = 360
const jitter = 105
const daySeconds = DAY/1000

function winterBounds(seconds) {
  const year=yearOf(seconds*1000)
  const spring=yearEnd(year)/1000
  return {year,winter:spring-DAYS_PER_SEASON*daySeconds,spring}
}

function front(index,legacy) {
  const seed = 1319907230 + Math.imul(index, 0x9e3779b1)
  const rand = random(seed ^ (seed >>> 16))
  const start = index * spacing + rand(-jitter,jitter)
  const roll = rand(1,100)
  const fog = roll <= 9 ? 1 : 0
  const precipitation = roll > 85 ? 1 : roll > 69 ? 0.36 : 0
  // Classify once per front, so a change of season cannot restart a storm.
  // Keep the original rolls available when validating pre-0.18 sketches.
  const season = !legacy && precipitation ? calendar(start*1000).season : -1
  const storm = roll>=(season===2 ? 86 : 89) && roll<=91
  const thunderstorm = roll>=94 && roll<=(season===1 ? 99 : 96)
  const clouds = fog ? 0.62 : precipitation ? 0.68 : roll <= 28 ? 0.09 : roll <= 52 ? 0.46 : 0.86
  const wind = fog ? 0.05 : precipitation ? 0.12 + precipitation * 0.24 : rand(10,52)/100
  const transition=rand(42,84), delay=rand(0,55), length=rand(15,100)/100
  // Spring showers leave more time for sunshine before the next front.
  const short=season===0 && !storm && !thunderstorm
  return { start, fog, roll, precipitation, clouds, wind, storm, thunderstorm,
    transition, delay, length:short ? Math.min(length,0.45) : length }
}

function smooth(t) {
  const u = Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}

function shower(front,next) {
  const duration=next.start-front.start
  const delay=Math.min(duration*0.32,front.transition)+Math.min(front.delay,duration*0.1)
  const start=front.start+delay
  const end=front.start+(delay+36+(duration-delay-72)*front.length)
  // Keep a single kind of precipitation per shower. A front spanning a
  // season boundary tapers to zero on the side containing its midpoint.
  const mid=(start+end)/2
  const {winter,spring,year}=winterBounds(mid)
  if(mid>=winter) return {start:Math.max(winter,start),end:Math.min(spring,end),snow:true}
  return {start:Math.max(yearEnd(year-1)/1000,start),end:Math.min(winter,end),snow:false}
}

function frontAt(t,legacy) {
  let index = Math.floor((t+jitter)/spacing)
  let current = front(index,legacy)
  if (current.start > t) current = front(--index,legacy)
  return {index,current}
}

// Intersect the actual showers with the elapsed interval. Rounding the
// boundaries once keeps offline and frame-by-frame fire timers identical.
export function dryTime(from,to) {
  let dry = to-from
  let {index,current} = frontAt(from/1000)
  while (current.start*1000 < to) {
    const next = front(++index)
    if (current.precipitation) {
      const {start,end,snow} = shower(current,next)
      if (!snow) dry -= Math.max(0,Math.min(to,Math.round(end*1000))-Math.max(from,Math.round(start*1000)))
    }
    current = next
  }
  return dry
}

// A bank can outlive several fair-weather fronts. Look back only as far
// as the longest possible bank. Incoming precipitation clears the channel.
function seaFog(t,index,current,next) {
  let fog=0
  for(let bank=current;!bank.precipitation && t-bank.start<daySeconds+240;bank=front(--index)) {
    if(!bank.fog) continue
    const age=t-bank.start
    const length=bank.roll===2 ? daySeconds+240 : 420+bank.roll*13+Math.abs(bank.start%89)
    if(age>=length) continue
    const rise=Math.min(120+Math.abs(bank.start%121),length*.45)
    const gaps=smooth((age-250)/65)*(.13+.12*Math.sin(t/27+Math.sin(t/16)))
    const clearing=smooth((length-age)/155)
    fog=Math.max(fog,smooth(age/rise)*clearing*(1-gaps*(2-clearing)))
  }
  return fog*(next.precipitation?smooth((next.start-t)/115):1)
}

const frontLength=daySeconds+180
function winterPulse(age,offset) {
  const phase=age+offset
  const strength=smooth(age/90)*smooth((frontLength-age)/90)
  const lull=smooth((Math.sin(phase/53+.65*Math.sin(phase/78))+.92)/.36)
  const gust=smooth((Math.sin(phase/34+.53*Math.cos(phase/19))-.48)/.52)
  const fall=lull*(.46+.19*Math.sin(phase/24)+.35*gust)
  return {strength,fall,gust}
}

// Integrate only this year's long front, in ten-second strips. A lull
// adds no powder. Wind packs snow against the walls later than on the roof.
function winterFront(t,winter,year) {
  const rand=random(997*year+273)
  const start=winter+rand(daySeconds,2*daySeconds)
  const age=t-start, offset=rand(0,359)
  if(age<=0 || age>=frontLength+daySeconds) return
  let pack=0,drift=0
  for(let i=0;i<Math.min(age,frontLength);i+=10) {
    const {strength,fall,gust}=winterPulse(i,offset)
    const depth=strength*fall*Math.min(10,age-i)
    pack+=depth/115
    drift+=depth*gust/150
    if(pack>=1 && drift>=1) break
  }
  const remaining=smooth(1+(frontLength-age)/daySeconds)
  return {...winterPulse(age,offset),start,pack:Math.min(1,pack)*remaining,drift:Math.min(1,drift)*remaining}
}

function winterWeather(elapsed,index,current,next,clouds,bank) {
  const {season,hours}=calendar(elapsed)
  if(season!==3) return {frost:0,snowCover:0,snowDrift:0}
  const t=elapsed/1000
  const {winter,spring}=winterBounds(t)
  const thaw=smooth((spring-t)/180)
  // The coldest hours are just before dawn. Clear nights bring more rime.
  const night=(1+Math.cos((hours-3)*Math.PI/12))/2
  const frost=thaw*smooth((t-winter)/120)*(0.18+0.82*night)*(1-0.28*clouds)
  // Each fall leaves a layer for up to one island day. Reconstruct the
  // layers without storing an accumulator or advancing a hidden scene.
  let cover=bank?.pack??0
  const earliest=Math.max(t-daySeconds,winter)
  for(let i=index;next.start>earliest;i--) {
    if(current.precipitation) {
      const {start,end,snow}=shower(current,next)
      if(snow && t>start) {
        const until=Math.min(t,end)
        // The slow front displaces any short shower in its core.
        const overlap=bank?Math.max(0,Math.min(until,bank.start+frontLength-45)-Math.max(start,bank.start+45)):0
        const depth=Math.min(1,(until-start-overlap)*Math.sqrt(current.precipitation)/115)
        cover+=depth*smooth(1-(t-end)/daySeconds)
      }
    }
    next=current
    current=front(i-1)
  }
  return {frost,snowCover:Math.min(1,cover)*thaw,snowDrift:(bank?.drift??0)*thaw}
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

export function weatherAt(elapsed,legacy=false,{longFronts=true}={}) {
  const t = elapsed/1000
  const {index,current} = frontAt(t,legacy)
  const previous = front(index-1,legacy)
  const age = t-current.start
  const next=front(index+1,legacy)
  const duration = next.start-current.start
  const transition = Math.min(duration*0.32,current.transition)
  const blend = smooth(age/transition)
  const mix = key => previous[key]*(1-blend)+current[key]*blend
  let fog = longFronts ? seaFog(t,index,current,next) : mix('fog')
  let clouds = mix('clouds'), wind = mix('wind'), rain = 0, snow = 0
  let storm=0, thunderstorm=0, wet=0, drips=0, stillness=0, bolt
  // Stone stays wet longer than the eaves drip. A late shower can still
  // leave a sheen in the next front, even after a reload.
  if(previous.precipitation) {
    const last=shower(previous,current)
    if(!last.snow) wet=Math.sqrt(previous.precipitation)*smooth(1-(t-last.end)/105)
  }

  if (current.precipitation) {
    // The sea and cloud ceiling change first. Allow time for the sky to
    // lift again after even the shortest shower.
    const {start,end,snow:frozen}=shower(current,next)
    const bank = smooth((t-start+36)/34)*smooth((end+34-t)/34)
    const amount=current.precipitation
    clouds += bank*(0.1+0.22*amount)
    wind += bank*0.18*amount
    const intensity=amount*smooth((t-start)/14)*smooth((end-t)/18)
    if(frozen) snow=intensity
    else {
      rain=intensity
      const soaked=Math.sqrt(amount)*smooth((t-start)/22)
      wet=Math.max(wet,soaked*smooth(1-(t-end)/105))
      drips=soaked*smooth(1-(t-end)/32)
      // Eight seconds for the eaves alone, with a slow return of the sea.
      if(current.storm || current.thunderstorm) {
        stillness=smooth((t-end+3)/5)*smooth((end+22-t)/12)
      }
    }
    if(current.storm) storm=bank
    if(current.thunderstorm && !frozen) {
      thunderstorm=bank
      bolt=lightning(t,start,end)
    }
  }
  wind+=0.34*storm+0.12*thunderstorm
  let bank
  if(longFronts) {
    const {winter,year}=winterBounds(t)
    if(t>=winter) bank=winterFront(t,winter,year)
    if(bank) {
      const {strength,fall,gust}=bank
      snow+=(fall-snow)*strength
      storm+=(gust*fall-storm)*strength
      wind+=(.16+.2*fall+.45*gust-wind)*strength
      clouds+=(.66+.34*fall-clouds)*strength
      fog*=1-strength
    }
    wind+=(.05-wind)*fog
    clouds+=(.62-clouds)*fog
  }
  // Passing gaps in broken cloud modulate the light, even on dry days.
  clouds += 0.18*Math.sin(t/23+Math.sin(t/41))*Math.max(0,1-Math.abs(clouds-0.46)*4)*(1-fog)
  clouds=Math.min(1,clouds)
  return { clouds, fog, rain, snow, wind, wet, drips, stillness, storm, thunderstorm, ...bolt,
    snowFront:bank?.strength??0,...winterWeather(elapsed,index,current,next,clouds,bank) }
}

// Each weather front carries one bearing. The vane and the forecast use
// the same island clock as the showers, even after an offline return.
const compass = ['Nord','Nordost','Ost','Südost','Süd','Südwest','West','Nordwest']
export const windBearing = elapsed => frontAt(elapsed/1000).current.roll % compass.length
export const windDirection = elapsed => compass[windBearing(elapsed)]

export const rainIntensity = elapsed => weatherAt(elapsed).rain

// Keep the underlying conditions available for archive filters, even when
// the short forecast can describe a whole front with one word.
export function weatherConditions(elapsed,includeMist=false) {
  const {rain,snow,frost,fog,storm,thunderstorm}=weatherAt(elapsed)
  const labels=[]
  if(thunderstorm>=.35) labels.push('Gewitter')
  if(storm>=.35) labels.push(snow?'Schneesturm':'Sturm')
  if(includeMist && fog>=.5) {
    labels.push('Nebel')
    if(snow) labels.push('Schneefall')
    if(rain) labels.push('Regen')
    if(frost>=.5) labels.push('Frost')
  } else {
    labels.push(snow?'Schneefall':rain?'Regen':frost>=.5?'Frost':fog>=.5?'Nebel':'Trocken')
  }
  return labels
}

export function weatherSummary(labels) {
  if(labels.length===1) return labels[0]
  const redundant=labels.includes('Schneesturm')?'Schneefall':'Trocken'
  return labels.filter(label=>label!==redundant).join(' · ')
}

export const weatherLabel=elapsed=>weatherSummary(weatherConditions(elapsed))
