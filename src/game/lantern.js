import { calendar } from './calendar.js'
import { calm, sunset } from './bay.js'
import { nightSky, cliffWeather } from './cliffs.js'
import { weatherAt } from './weather.js'

export const lanternOpen = s => s.journal?.light !== undefined
export const hasBook = s => lanternOpen(s) && s.levels.lens >= 3
export const canObserve = s => hasBook(s) && s.journal.keel !== undefined
export const directions = { north:'Norden', east:'Osten', south:'Süden', west:'Westen' }
export const observationTime = 12000
export const newHorizon = () => ({ direction:'west', watch:null, pins:{}, pending:{}, notch:[] })

const clear = cliffWeather.clear.matches
const gale = w => Math.max(w.storm,w.thunderstorm) > .35
const afterStorm = (d,w,at) => !gale(w) && [30,60,90,120,150,180].some(t=>gale(weatherAt(at-t*1000)))

export const sightings = {
  whiteSail:['east','Das weiße Segel','Frühling · Tag und Nacht · Guter Wind, wenig Nebel, kein Sturm oder Gewitter',
    'Vom weißen Segel sah ich erst nur einen Zipfel. Dann fasste der Wind hinein, und für einen Augenblick war es so breit wie das Fenster.',
    (d,w)=>d.season===0 && w.wind>=.28 && !gale(w) && w.fog<.4],
  smokeTrail:['east','Die lange Rauchfahne','Ganzjährig · 05–11 Uhr · Klar und trocken',
    'Der Schornstein war schon hinter der Landspitze verschwunden. Über dem Wasser hing noch ein langer grauer Faden.',
    (d,w)=>d.hours>=5 && d.hours<11 && clear(w)],
  threeMasts:['east','Drei Masten','Ganzjährig · 13–18 Uhr · Trockenes Wetter und gute Sicht',
    'Drei Masten zogen am Fenster vorbei. Den Rumpf hat die See den ganzen Nachmittag für sich behalten.',
    (d,w)=>d.hours>=13 && d.hours<18 && w.fog<.2 && !w.rain && !w.snow],
  wildGeese:['north','Die ziehenden Gänse','Herbst · Tag und Nacht · Jedes Wetter',
    'Ich hörte sie schon auf der Treppe. Als ich oben ankam, bog die letzte Gans nach Norden ab.',
    d=>d.season===2],
  whaleBack:['north','Der dunkle Rücken','Ganzjährig · Tag und Nacht · Ruhige See und wenig Nebel',
    'Mitten auf der glatten See hob sich ein dunkler Rücken. Wo er abtauchte, blieb ein Kreis zurück.',
    (d,w)=>calm(w)],
  farCliff:['north','Die ferne Klippe','Ganzjährig · Tag und Nacht · Trocken, kaum Wolken und sehr klare Sicht',
    'Heute sah ich die Kante einer Klippe, weit hinter den letzten Felsen. Ich habe ihre Höhe mit dem Fingernagel am Glas gemessen.',
    (d,w)=>clear(w) && w.clouds<.2 && w.fog<.03],
  paleSand:['south','Der helle Sand','Ganzjährig · Niedrigwasser · 07–13 Uhr · Jedes Wetter',
    'Bei Niedrigwasser sah ich draußen einen schmalen Streifen Sand zwischen zwei dunklen Wasserflächen. Vom Steg aus hätte ich ihn für den Kamm einer Welle gehalten.',
    d=>d.tide===2],
  brokenOar:['south','Das gebrochene Ruder','Ganzjährig · Tag und Nacht · Kurz nach einem Sturm oder Gewitter',
    'Ein halbes Ruder trieb in die Bucht. Bei jeder Welle drehte es mir die blau gestrichene Seite zu.',
    afterStorm],
  circlingGulls:['south','Die kreisenden Möwen','Sommer · Hochwasser · 19–01 Uhr · Jedes Wetter',
    'Von der Sandbank war bei Hochwasser nichts mehr zu sehen. Ich schloss die Augen und hörte, wie die Rufe der Möwen darüber im Kreis wanderten.',
    d=>d.season===1 && d.tide===0],
  secondArch:['west','Der zweite Bogen','Ganzjährig · Bei Sonnenuntergang · Jedes Wetter',
    'In der Abenddämmerung sah ich hinter dem Felsbogen einen zweiten, schmaleren Bogen. Als ich seinen Umriss mit dem Finger auf der Scheibe nachzog, war er schon wieder verschwunden.',
    sunset],
  capeLight:['west','Das Licht am Kap','Ganzjährig · Vollmond · 21–05 Uhr · Klar und trocken',
    'Ich hielt die Hand vor den Mond. Das kleine Licht am Kap blieb zwischen meinen Fingern stehen.',
    (d,w)=>d.phase===3 && nightSky(d,w)],
  unlitTower:['west','Die dunkle Laterne','Nach Kapitel X · Ganzjährig · Tag und Nacht · Jedes Wetter',
    'Drüben über den Felsen steht ein schmaler Turm. Ich blieb am Fenster, bis mein Tee kalt war. Seine Laterne blieb dunkel.',
    (d,w,at,s)=>s.journal.twoCups<=at],
}

export const catStories = {
  chaseSpark:['Ein wandernder Fleck','Heute hat die Katze beinahe eine halbe Runde mit der Laterne gedreht. Jedes Mal, wenn sie den hellen Fleck unter ihrer Pfote hatte, saß er schon auf der nächsten Diele.'],
  takenSeat:['Der besetzte Platz','Ich bin mit meinem Buch hinaufgestiegen. Die Katze hatte sich auf dem Hocker zusammengerollt. Nach kurzem Zögern setzte ich mich auf die oberste Stufe.'],
  stormPaws:['Während des Sturms','Als der Wind gegen die Scheiben drückte, hob die Katze den Kopf. Ich strich ihr über den Rücken. Dann schauten wir beide wieder hinaus.'],
}
export const lanternEntries=Object.fromEntries([
  ...Object.entries(sightings).map(([key,[dir,name,,text]])=>[key,[name,text,'Horizontbeobachtungen',directions[dir],name]]),
  ...Object.entries(catStories).map(([key,[name,text]])=>[key,[name,text,'Katze','Laternenkammer',name]]),
])

export function matchesSight(s,key,at) {
  return canObserve(s) && s.journal.keel<=at && s.journal.light<=at && Object.hasOwn(sightings,key) &&
    sightings[key][4](calendar(at),weatherAt(at),at,s)
}

export function observeWindow(s,dir) {
  if(!canObserve(s) || !Object.hasOwn(directions,dir)) return false
  const h=s.horizon
  h.direction=dir
  h.watch=s.elapsed
  return true
}

export function pinWindow(s,dir) {
  if(!canObserve(s) || !Object.hasOwn(directions,dir)) return false
  const {pins}=s.horizon
  if(pins[dir]===undefined) pins[dir]=s.elapsed
  else delete pins[dir]
  return true
}

export function enterNote(s,dir) {
  const note=s.horizon.pending[dir]
  if(!canObserve(s) || !note || !Object.hasOwn(directions,dir) ||
      sightings[note.key]?.[0]!==dir || s.journal[note.key]!==undefined) return false
  s.journal[note.key]=note.at
  delete s.horizon.pending[dir]
  return true
}

export function sightAt(s,dir,at) {
  return Object.keys(sightings).find(k=>sightings[k][0]===dir && s.journal[k]===undefined && matchesSight(s,k,at))
}

function inspect(s,dir,at,manual) {
  const {pending,notch}=s.horizon
  if(manual && dir==='west' && s.journal.twoCups<=at && notch.length<2 &&
    (!notch.length || calendar(at).day>calendar(notch[0]).day)) notch.push(at)
  if(pending[dir]) return
  const key=sightAt(s,dir,at)
  if(key) pending[dir]={key,at}
}

// Use each pin's original cadence even if a single update covers an island year.
export function advanceHorizon(s,from) {
  const h=s.horizon
  if(!h || !canObserve(s)) return
  const due=h.watch===null?Infinity:h.watch+observationTime
  function pinnedUntil(end) {
    for(const [dir,start] of Object.entries(h.pins)) {
      const first=start+(Math.floor((from-start)/observationTime)+1)*observationTime
      if(first>end || h.pending[dir]) continue
      if(!Object.keys(sightings).some(k=>sightings[k][0]===dir && s.journal[k]===undefined)) continue
      for(let at=first;at<=end && !h.pending[dir];at+=observationTime) inspect(s,dir,at,false)
    }
  }
  if(due<=s.elapsed) {
    pinnedUntil(due)
    inspect(s,h.direction,due,true)
    h.watch=null
    from=due
  }
  pinnedUntil(s.elapsed)
}

export function validHorizon(s) {
  const h=s.horizon
  const object=v=>v && typeof v==='object' && !Array.isArray(v)
  const date=t=>Number.isSafeInteger(t) && t>=0 && t<=s.elapsed
  const dir=k=>typeof k==='string' && Object.hasOwn(directions,k)
  const ready=t=>canObserve(s) && date(t) && t>=s.journal.keel && t>=s.journal.light
  return typeof s.lantern==='boolean' && (!s.lantern || (lanternOpen(s) && !s.bay && !s.cliffs &&
    !s.bedroom && !s.chartroom && !s.journal.inside)) && object(h) && dir(h.direction) &&
    (h.watch===null || (ready(h.watch) && s.elapsed-h.watch<observationTime)) &&
    object(h.pins) && Object.entries(h.pins).every(([k,t])=>dir(k) && ready(t)) &&
    object(h.pending) && Object.entries(h.pending).every(([k,n])=>dir(k) && object(n) && typeof n.key==='string' && ready(n.at) &&
      sightings[n.key]?.[0]===k && s.journal[n.key]===undefined && matchesSight(s,n.key,n.at)) &&
    Array.isArray(h.notch) && h.notch.length<=3 && h.notch.every((t,i)=>ready(t) && s.journal.twoCups<=t &&
      (!i || (i===1?calendar(t).day>calendar(h.notch[0]).day:t>=h.notch[1]+observationTime)))
}
