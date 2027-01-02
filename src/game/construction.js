import { recipes, bedroomPieces, lanternPieces, pieces, placePiece } from './recipes.js'
import { record } from './watch.js'

export const HOUR = 3600000
export const MAX_LEVEL = 5
export const MAX_STORE = 5
export const upgrades = {
  axe: { name: 'Bessere Axt', icon: 'axe', benefit: '+2 Holz pro Runde', price: { wood: 12, coins: 20 } },
  pier: { name: 'Fischersteg', icon: 'pier', benefit: '+2 Fisch pro Runde', price: { wood: 20, fish: 8 } },
  lens: { name: 'Fresnel-Linse', icon: 'lens', benefit: '+2 Münzen alle 10 s', price: { fish: 10, coins: 35 } },
}
export const plots = ['garden', 'greenhouse']
export const supplies = {
  oil: { name: 'Lampenöl', icon: 'oil' },
  store: { name: 'Vorratslager', icon: 'store' },
  garden: { name: 'Gartenbeet', icon: 'garden', stage: 1, store: 2, duration: 10 * HOUR, price: { wood: 2400, fish: 1200, coins: 3200 } },
  greenhouse: { name: 'Gewächshaus', icon: 'greenhouse', stage: 2, store: 4, duration: 40 * HOUR, price: { wood: 24000, fish: 12000, coins: 32000 } },
}

export const projects = {
  shelter: { name:'Holzunterstand', icon:'wood', benefit:'+15 % Platz für Holz', duration:6*60000,
    price:{wood:60, coins:40}, needs:s=>s.journal?.wood === undefined && 'Sammle zuerst Holz' },
  rack: { name:'Fischtrockengestell', icon:'fish', benefit:'+15 % Platz für Fisch', duration:12*60000,
    price:{wood:120, fish:30, coins:100}, needs:s=>!s.levels.pier && 'Ab Fischersteg St. 1' },
  barrel: { name:'Regenfass', icon:'barrel', benefit:'Sammelt Regenwasser', duration:18*60000,
    price:{wood:240, coins:180}, needs:s=>!s.store && 'Ab Lagerstufe 1' },
  vane: { name:'Windfahne', icon:'vane', benefit:'Windrichtung und Wetterausblick', duration:24*60000,
    price:{wood:320, coins:240}, needs:s=>s.levels.axe<2 && 'Ab Axt St. 2' },
  lamps: { name:'Wegbeleuchtung', icon:'lantern', benefit:'Licht auf der Treppe bei Nacht', duration:36*60000,
    price:{wood:480, coins:360}, needs:s=>!s.store && 'Ab Lagerstufe 1' },
  hut: { name:'Kleine Vorratshütte', icon:'store', benefit:'+3 Plätze für Lampenöl', duration:HOUR,
    price:{wood:800, fish:300, coins:900}, needs:s=>s.store<2 && 'Ab Lagerstufe 2' },
  arbor: { name:'Überdachte Sitzbank', icon:'arbor', benefit:'Lesen bei Regen · Pause bei starkem Sturm oder Gewitter', duration:2*HOUR,
    price:{wood:1200, fish:200, coins:1400}, needs:s=>!s.plot && 'Erst Gartenbeet anlegen' },
  hive: { name:'Bienenstock', icon:'hive', benefit:'Vier Beobachtungen fürs Sammelbuch', duration:3*HOUR,
    price:{wood:1800, fish:400, coins:2400}, needs:s=>!s.plot && 'Erst Gartenbeet anlegen' },
  herbs: { name:'Kräuterbeet', icon:'herbs', benefit:'Minztee und Melissentee', duration:4*HOUR,
    price:{wood:2100, fish:600, coins:2800}, needs:s=>!s.plot ? 'Erst Gartenbeet anlegen' : s.built.barrel===undefined && 'Erst Regenfass bauen' },
  wall: { name:'Kleine Steinmauer', icon:'wall', benefit:'Windschutz und saisonale Blüten', duration:5*HOUR,
    price:{wood:2800, fish:900, coins:3600}, needs:s=>s.store<3 && 'Ab Lagerstufe 3' },
  nets: { name:'Netzschuppen', icon:'nets', benefit:'Bei Hochwasser um 22 Uhr bis zu 30 Fisch', duration:6*HOUR,
    price:{wood:4000, fish:1500, coins:5000}, needs:s=>s.levels.pier<3 && 'Ab Fischersteg St. 3' },
  smokehouse: { name:'Räucherhütte', icon:'smokehouse', benefit:'Fisch für die Flößer räuchern', duration:8*HOUR,
    price:{wood:6000, fish:3000, coins:8000}, needs:s=>s.store<3 && 'Ab Lagerstufe 3' },
  landing: { name:'Bootsanleger', icon:'landing', benefit:'Vom Steg in die kleine Bucht', duration:12*HOUR,
    price:{wood:10000,fish:4000,coins:14000}, needs:s=>s.levels.pier<4 && 'Ab Fischersteg St. 4' },
  boathouse: { name:'Bootshaus', icon:'boathouse', benefit:'Ein Dach für das Ruderboot', duration:32*HOUR,
    price:{wood:32000,fish:10000,coins:42000}, needs:s=>s.built.landing===undefined ? 'Erst Bootsanleger bauen' : s.plot<2 && 'Erst Gewächshaus bauen' },
  rowboat: { name:'Ruderboot', icon:'rowboat', benefit:'Ausfahrten, Angeln und Treibgut', duration:16*HOUR,
    price:{wood:12000,fish:4500,coins:18000}, needs:s=>s.built.boathouse===undefined ? 'Erst Bootshaus bauen' : !s.workshop && 'Erst Werkbank bauen' },
  depot: { name:'Küstenlager', icon:'depot', benefit:'Platz für überschüssige Schiffsladungen', duration:24*HOUR,
    price:{wood:28000,fish:12000,coins:36000}, needs:s=>s.store<5 && 'Ab Lagerstufe 5' },
  fogBell: { name:'Nebelglocke', icon:'fogBell', benefit:'Besondere Ankünfte bei dichtem Seenebel', duration:48*HOUR,
    price:{wood:36000,fish:14000,coins:56000}, needs:s=>s.store<5 && 'Ab Lagerstufe 5' },
  observatory: { name:'Sternwarte', icon:'observatory', benefit:'Neue Sternbilder in klaren Nächten', duration:64*HOUR,
    price:{wood:48000,fish:16000,coins:80000}, needs:s=>s.plot<2 ? 'Erst Gewächshaus bauen' :
      s.journal?.scope===undefined && 'Erst das Fernrohr in Kapitel V ausrichten' },
  chartroom: { name:'Kartenstube', icon:'chartroom', benefit:'Küstenskizzen aufhängen und Jahrgänge lesen', duration:72*HOUR,
    price:{wood:60000,fish:24000,coins:100000}, needs:s=>s.journal?.coast===undefined && 'Erst Kapitel VI abschließen' },
  breakwater: { name:'Alter Wellenbrecher', icon:'breakwater', benefit:'Ruhiges Wasser am Anleger · Funde bei Niedrigwasser und Hochwasser', duration:96*HOUR,
    price:{wood:90000,fish:40000,coins:160000}, needs:s=>s.built.boathouse===undefined ? 'Erst Bootshaus bauen' : s.built.depot===undefined && 'Erst Küstenlager bauen' },
}

const workshopJobs=Object.fromEntries(['bench',...pieces].map(key=>[key,recipes[key]]))
export const buildings = { ...upgrades, ...supplies, ...projects, ...workshopJobs }
export const slots = s => s.store >= 2 ? 2 : 1
export const crafting = s => Object.keys(s.jobs).find(key=>pieces.includes(key))
export const occupied = s => Object.keys(s.jobs).filter(key=>!pieces.includes(key)).length
export const slotFree = (s,key) => pieces.includes(key) ? !crafting(s) : occupied(s)<slots(s)
export const buildingPlot = s => s.jobs[plots[s.plot]] !== undefined
export const barrelFull = 180000 // three minutes of actual rain
export const wateringCan = barrelFull/6

export function cost(s,key) {
  const scale = 2 ** s.levels[key]
  return Object.entries(upgrades[key].price).map(([item,base])=>[item,base*scale])
}

export function buildTime(s,key) {
  if (key === 'store') return ([10,30,60,180,480][s.store] ?? 0)*60000
  if (key === 'pier' || key === 'lens') return ([5,15,45,120,key==='pier'?300:240][s.levels[key]] ?? 0)*60000
  return buildings[key].duration ?? 0
}

const FINISHED = 'Fertig', MAXIMUM = 'Maximale Stufe'
function requirement(s,key) {
  if(key==='bench') return s.workshop ? FINISHED : s.plot<2 && 'Erst Gewächshaus bauen'
  if(lanternPieces.includes(key) && s.journal?.light===undefined) return 'Erst die Lampe warten'
  const support=recipes[key]?.support
  if(support && !s.workshop?.pieces[support]) return 'Zuerst herstellen · '+recipes[support].name
  if(pieces.includes(key)) return !s.workshop?.pieces ? 'Erst Werkbank bauen' :
    Object.hasOwn(s.workshop.pieces,key) && FINISHED
  if (Object.hasOwn(projects,key)) return s.built[key] !== undefined ? FINISHED : projects[key].needs(s)
  if (Object.hasOwn(upgrades,key)) return s.levels[key] >= MAX_LEVEL && MAXIMUM
  if (key === 'store') {
    if (s.store >= MAX_STORE) return MAXIMUM
    if (s.store >= 4 && s.plot < 2) return 'Erst Gewächshaus bauen'
    if (s.store >= 2 && s.plot < 1) return 'Erst Gartenbeet anlegen'
  } else {
    const project = supplies[key]
    if (s.plot >= project.stage) return FINISHED
    if (s.plot < project.stage-1) return 'Erst Gartenbeet anlegen'
    if (s.store < project.store) return 'Ab Lagerstufe '+project.store
  }
}

function storeCost(level) {
  if (!level) return [['wood',120],['fish',60],['coins',150]]
  return [['wood',200],['fish',80],['coins',300]].map(([k,n])=>[k,n*3**level])
}

export function buildQuote(s,key) {
  const costs = Object.hasOwn(upgrades,key) ? cost(s,key) :
    key === 'store' ? storeCost(s.store) : Object.entries(buildings[key].price)
  const blocked = requirement(s,key)
  const duration = buildTime(s,key)
  const building = s.jobs[key] !== undefined
  const full = !blocked && duration > 0 && !slotFree(s,key)
  const queued = s.queued === key
  const ready = !blocked && !building && !queued
  const affordable = costs.every(([k,n])=>s[k]>=n)
  return { costs, blocked, building, duration, full, queued,
    finished:blocked===FINISHED || blocked===MAXIMUM,
    available:ready && !full && affordable, canQueue:ready && duration>0 && (full || !affordable) && s.queued === null }
}

export function startBuild(s,key) {
  if (!Object.hasOwn(buildings,key) || key==='oil') return false
  const offer = buildQuote(s,key)
  if (!offer.available) return false
  for (const [k,n] of offer.costs) s[k] -= n
  if (key === 'axe') complete(s,key)
  else s.jobs[key] = s.elapsed + offer.duration
  return true
}

export function reserveBuild(s,key) {
  if (!Object.hasOwn(buildings,key) || key==='oil') return false
  if (key === s.queued) s.queued = null
  else if (buildQuote(s,key).canQueue) s.queued = key
  else return false
  return true
}

function complete(s,key) {
  if(key==='bench') s.workshop={built:s.elapsed, pieces:{}, years:{}, bound:[], plans:[], active:null}
  else if(pieces.includes(key)) {
    s.workshop.pieces[key]={at:s.elapsed,shown:false}
    if(!bedroomPieces.includes(key)) placePiece(s.workshop.pieces,key,true)
  }
  else if (Object.hasOwn(projects,key)) s.built[key] = s.elapsed
  else if (key === 'store') s.store++
  else {
    if (plots.includes(key)) s.plot++
    else s.levels[key]++
    record(s,key)
  }
}

export function finishBuilds(s,report) {
  for (const [key,end] of Object.entries(s.jobs)) {
    if (end > s.elapsed) continue
    delete s.jobs[key]
    complete(s,key)
    report.completed.push({key, at:end, name:buildings[key].name})
    report.finished = key
  }
  // Charge only once an eligible slot and the necessary supplies coincide.
  if (s.queued && slotFree(s,s.queued)) {
    const key = s.queued
    s.queued = null
    if (startBuild(s,key)) report.started = key
    else s.queued = key
  }
}

export function validBuilds(s) {
  const map = v => v && typeof v === 'object' && !Array.isArray(v)
  const project = k => typeof k === 'string' && Object.hasOwn(buildings,k) && k!=='oil' && k!=='axe' && !requirement(s,k)
  if (!map(s.built) || !map(s.jobs) || occupied(s)>slots(s)) return false
  const orders=Object.keys(s.jobs).filter(key=>pieces.includes(key))
  if(orders.length>1 || orders.some(key=>!(s.jobs[key]-recipes[key].duration>=s.workshop?.built))) return false
  if(s.jobs.bench!==undefined && s.jobs.bench-recipes.bench.duration<(s.journal?.greenhouse??0)) return false
  for (const [key,at] of Object.entries(s.built)) {
    if (!Object.hasOwn(projects,key) || projects[key].needs(s) || !Number.isSafeInteger(at) ||
        at<projects[key].duration || at>s.elapsed) return false
  }
  for (const [key,ready] of [['boathouse',s.built.landing],['rowboat',Math.max(s.built.boathouse,s.workshop?.built)],
    ['chartroom',s.journal?.coast],['breakwater',Math.max(s.built.boathouse,s.built.depot)],['observatory',s.journal?.scope]]) {
    const end=s.built[key]??s.jobs[key]
    if (end!==undefined && !(end-projects[key].duration>=ready)) return false
  }
  if (!Number.isSafeInteger(s.rainWater) || s.rainWater<0 ||
      s.rainWater>Math.min(barrelFull,s.elapsed-(s.built.barrel ?? s.elapsed))) return false
  if (s.queued!==null && (!project(s.queued) || Object.hasOwn(s.jobs,s.queued))) return false
  return Object.entries(s.jobs).every(([key,end])=>project(key) && Number.isSafeInteger(end) &&
    end>s.elapsed && end-s.elapsed<=buildTime(s,key))
}
