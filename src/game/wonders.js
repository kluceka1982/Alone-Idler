import { calendar, daylightAt } from './calendar.js'
import { weatherAt } from './weather.js'
import { random } from '../random.js'

// Rarer weather windows get first choice. The odds apply to a suitable
// stretch of weather, never to individual frames or visits to the island.
export const wonders = {
  heatLightning: {
    name:'Wetterleuchten', place:'Horizont', hint:'Tagsüber und nachts vor einem Sommergewitter', chance:100,
    text:'Hinter dem Felsbogen nahm die unterste Wolke für einen Augenblick die Farbe von Flieder an. Ich hielt den Atem an und lauschte. Bis hierher drang nur das leise Schlagen der Wellen.',
    fits:({season,at,w,weather})=>season===1 && w.fog<0.1 && !w.rain && w.thunderstorm<0.6 && weather(at+45000).thunderstorm>0.5,
  },
  redSky: {
    name:'Feuerroter Himmel', place:'Horizont', hint:'Ganzjährig · Wenn die Wolken bei Sonnenuntergang aufreißen', chance:53,
    text:'Unter den Wolken blieb ein schmaler Spalt offen. Das Rot lief bis zu mir herüber, und als ich die Hand auf die Fensterbank legte, waren sogar meine Fingernägel rot.',
    fits:({dusk,dry,w,at,weather})=>dry && dusk>=-1.6 && dusk<0.25 && w.clouds<0.7 && weather(at-45000).clouds>w.clouds+0.1,
  },
  rainbow: {
    name:'Regenbogen', place:'Horizont', hint:'Frühling bis Herbst · Sonne nach einem Schauer', chance:45,
    text:'Die Bretter am Steg waren noch nass, als der erste rote Streifen über der See erschien. Ich wollte mir die Reihenfolge der Farben merken. Beim Violett musste ich zweimal hinsehen.',
    fits:({dry,sun,w})=>dry && sun && w.wet>0.015 && w.clouds<0.73,
  },
  aurora: {
    name:'Polarlicht', place:'Nachthimmel', hint:'In klaren Winternächten', chance:64,
    text:'Ein grüner Saum hing über dem Wasser. Ich sah ihm lange zu, wie er sich in Falten legte und wieder glatt zog. Die Kälte im Gesicht spürte ich erst, als das Grün schon verblasst war.',
    fits:({season,clearNight})=>season===3 && clearNight,
  },
  plankton: {
    name:'Meeresleuchten', place:'Offene See', hint:'In ruhigen Sommernächten', chance:62,
    text:'Heute Nacht war das Wasser voller kleiner blauer Sterne. Wo eine Welle um den Pfahl herumgriff, blieben sie noch eine Weile hängen. Dann lösten sie sich einer nach dem anderen.',
    fits:({season,night,dry,w})=>season===1 && night && dry && w.wind<0.31,
  },
  halo: {
    name:'Mondhalo', place:'Nachthimmel', hint:'Ganzjährig · In leicht bewölkten Vollmondnächten', chance:55,
    text:'Um den Mond lag ein heller Ring. Ich habe ihn mit dem Boden meiner Tasse nachgezogen. Der kleine braune Fleck am Rand ist vom Tee.',
    fits:({phase,night,dry,w})=>phase===3 && night && dry && w.clouds>0.2 && w.clouds<0.58,
  },
  mistSea: {
    name:'Nebelmeer', place:'Offene See', hint:'Frühling, Herbst und Winter · An windarmen Morgen ohne Regen oder Schnee', chance:43,
    text:'Als ich nach dem Steg sah, lag dort ein Meer aus weißem Nebel. Oben ragte ein Stück vom Felsbogen heraus. Für eine Weile hatte ich eine kleine Nachbarinsel.',
    fits:({season,dawn,w})=>season!==1 && dawn>0 && dawn<3 && w.wind<0.21 && !w.rain && !w.snow,
  },
  meteors: {
    name:'Sternschnuppenschauer', place:'Nachthimmel', hint:'Ganzjährig · In klaren Nächten', chance:26,
    text:'Die erste Sternschnuppe entging mir fast. Bei der zweiten hatte ich den Stift schon in der Hand. Für jede weitere habe ich einen Strich gemacht, bis ich vor lauter Schauen das Zeichnen vergaß.',
    fits:({clearNight})=>clearNight,
  },
  whale: {
    name:'Wal am Horizont', place:'Offene See', hint:'Ganzjährig · Bei ruhiger See und guter Sicht am Tag', chance:13,
    text:'Zuerst sah ich nur eine kleine Fontäne. Dann wölbte sich ein dunkler Rücken aus der See und eine breite Schwanzflosse hob sich über das Wasser. Die glatte Stelle blieb noch lange zu sehen.',
    fits:({dry,sun,w})=>dry && sun && w.wind<0.3 && w.clouds<0.64,
  },
  migration: {
    name:'Zugvogelschwarm', place:'Horizont', hint:'Frühling und Herbst · Tagsüber bei trockenem Wetter und guter Sicht', chance:11,
    text:'Eine lange Reihe Vögel zog über den Bogen. Gerade als ich die Spitze des Keils aufs Papier setzte, ließ sich der vorderste Vogel zurückfallen. Ein anderer nahm seinen Platz ein.',
    fits:({season,dry,sun})=>dry && sun && (season===0 || season===2),
  },
}

function conditions(at,weather) {
  const {hours,extension,season,phase,night}=calendar(at)
  const w=weather(at)
  const light=daylightAt(hours,extension)
  const dark=night && light.moonAlpha===1
  const dry=!w.rain && !w.snow && !w.storm && !w.thunderstorm && w.fog<0.1
  return {at,w,weather,season,phase,dry,night:dark,clearNight:dark && dry && w.clouds<0.17,
    sun:light.sunAlpha>0.5,dawn:hours-5+extension,dusk:hours-19-extension}
}

// Sample one bounded interval, even when resuming after years away. Leave
// room on both ends for a gentle fade and keep at most one sight in view.
const span=180000
function plan(index,weather) {
  const rand=random(Math.imul(index,0x9e3779b1)^0x712e5593)
  const samples=[]
  for(let at=index*span;at<=(index+1)*span;at+=2000) samples.push(conditions(at,weather))
  for(const [key,{chance,fits}] of Object.entries(wonders)) {
    if(rand(1,100)>chance) continue
    for(let i=0;i<samples.length;i++) {
      if(!fits(samples[i])) continue
      let start=samples[i].at
      while(i+1<samples.length && fits(samples[i+1])) i++
      const end=samples[i].at
      if(end-start<18000) continue
      const duration=rand(26,54)*1000
      if(end-start>duration) start+=rand(0,end-start-duration)
      return {key,start,end:Math.min(end,start+duration)}
    }
  }
}

function schedule(index,weather) {
  const sight=plan(index,weather)
  if(sight && index>0) {
    const previous=plan(index-1,weather)
    if(previous && sight.start-previous.end<90000) return
  }
  return sight
}

// A replay may cross the next interval. Keep both natural slots handy so
// that it can finish before another sketch appears, even on a slow device.
const slots=new Map()
function naturalSlot(index) {
  if(!slots.has(index)) {
    if(slots.size===2) slots.delete(slots.keys().next().value)
    slots.set(index,schedule(index,weatherAt))
  }
  return slots.get(index)
}

export function wonderAt(elapsed,replay) {
  return appearance(replay,elapsed) ?? appearance(naturalSlot(Math.floor(elapsed/span)),elapsed)
}

function appearance(sight,elapsed) {
  if(!sight || elapsed<=sight.start || elapsed>=sight.end) return
  const {key,start,end}=sight
  const u=Math.min(1,(elapsed-start)/5000,(end-elapsed)/5000)
  return {key,alpha:u*u*(3-2*u),progress:(elapsed-start)/(end-start),age:(elapsed-start)/1000}
}

export function visibleWonder(elapsed) {
  const sight=wonderAt(elapsed)
  return sight && sight.alpha>=0.5 ? sight.key : undefined
}

// Old saves carry a date, not the version of the weather model. Accept only
// a real sighting on a historical timeline, including its fade threshold.
export function validMemory(key,at) {
  if(visibleWonder(at)===key) return true
  return [false,true].some(legacy=>{
    const old=schedule(Math.floor(at/span),t=>weatherAt(t,legacy,{longFronts:false}))
    return old?.key===key && appearance(old,at)?.alpha>=0.5
  })
}

export function rememberWonder(state,key) {
  if(!key || state.journal?.[key]!==undefined || visibleWonder(state.elapsed)!==key) return false
  state.journal??={}
  state.journal[key]=state.elapsed
  return true
}

export function toggleWonder(state,key) {
  if(!Object.hasOwn(wonders,key) || state.journal?.[key]===undefined) return false
  state.wonderRequests??={}
  if(state.wonderRequests[key]===undefined) state.wonderRequests[key]=state.elapsed
  else {
    if(state.wonderReplay?.key===key && state.wonderReplay.start>state.wonderRequests[key]) delete state.wonderReplay
    clearWonderRequest(state,key)
  }
  return true
}

export function clearWonderRequest(state,key) {
  delete state.wonderRequests[key]
  if(!Object.keys(state.wonderRequests).length) delete state.wonderRequests
}

function replaySlot(key,start) {
  const {fits}=wonders[key]
  if(!fits(conditions(start,weatherAt))) return
  const index=Math.floor(start/span)
  let until=start+40000
  for(let i=index;i<=Math.floor(until/span);i++) {
    const natural=naturalSlot(i)
    if(!natural || natural.end<=start) continue
    if(natural.start<=start) return
    until=Math.min(until,natural.start)
  }
  let end=start
  while(end+2000<=until && fits(conditions(end+2000,weatherAt))) end+=2000
  if(end-start>=18000) return {key,start,end}
}

// Only the live watch can start a replay. Never spend a request during
// offline progress or behind the book. An unsuitable request can wait.
export function startWonderReplay(state) {
  if(state.wonderReplay?.end<=state.elapsed) delete state.wonderReplay
  if(state.wonderReplay || !state.wonderRequests) return
  // Give rare weather windows the same priority as in the natural plan.
  for(const key of Object.keys(wonders)) {
    const at=state.wonderRequests[key]
    if(at===undefined || at>=state.elapsed) continue
    const replay=replaySlot(key,state.elapsed)
    if(replay) {
      state.wonderReplay=replay
      return
    }
  }
}

// A natural return counts too, but never the sight already on screen
// when the player opened the book and marked the sketch.
export function requestedSight(state,key) {
  const at=state.wonderRequests?.[key]
  if(at===undefined) return false
  const replay=state.wonderReplay
  const slot=replay?.end>state.elapsed ? replay : naturalSlot(Math.floor(state.elapsed/span))
  return slot?.key===key && slot.start>at && appearance(slot,state.elapsed)?.alpha>=0.5
}

export function restoreWonderRequests(state,data=state) {
  const requests=data.wonderRequests, replay=data.wonderReplay
  delete state.wonderRequests
  delete state.wonderReplay
  const known=(key,at)=>Object.hasOwn(wonders,key) && Number.isSafeInteger(at) &&
    state.journal?.[key]<=at && at<=state.elapsed
  if(requests!==undefined) {
    if(!requests || typeof requests!=='object' || Array.isArray(requests) ||
       !Object.entries(requests).every(([key,at])=>known(key,at))) return false
    state.wonderRequests=requests
  }
  if(replay!==undefined) {
    if(typeof replay?.key!=='string' || !known(replay.key,replay.start)) return false
    const slot=replaySlot(replay.key,replay.start)
    if(!slot || slot.end!==replay.end) return false
    if(slot.end>state.elapsed) state.wonderReplay=slot
  }
  return true
}
