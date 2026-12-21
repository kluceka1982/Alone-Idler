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
  oil: { name: 'Lampenöl', icon: 'lantern' },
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
}

export const buildings = { ...upgrades, ...supplies, ...projects }
export const slots = s => s.store >= 2 ? 2 : 1
export const occupied = s => Object.keys(s.jobs).length
export const buildingPlot = s => s.jobs[plots[s.plot]] !== undefined
export const barrelFull = 180000 // three minutes of actual rain

export function cost(s,key) {
  const scale = 2 ** s.levels[key]
  return Object.entries(upgrades[key].price).map(([item,base])=>[item,base*scale])
}

export function buildTime(s,key) {
  if (key === 'store') return ([10,30,60,180,480][s.store] ?? 0)*60000
  if (key === 'pier' || key === 'lens') return ([5,15,45,120,240][s.levels[key]] ?? 0)*60000
  return buildings[key].duration ?? 0
}

function requirement(s,key) {
  if (Object.hasOwn(projects,key)) return s.built[key] !== undefined ? 'Fertig' : projects[key].needs(s)
  if (Object.hasOwn(upgrades,key)) return s.levels[key] >= MAX_LEVEL && 'Maximale Stufe'
  if (key === 'store') {
    if (s.store >= MAX_STORE) return 'Maximale Stufe'
    if (s.store >= 4 && s.plot < 2) return 'Erst Gewächshaus bauen'
    if (s.store >= 2 && s.plot < 1) return 'Erst Gartenbeet anlegen'
  } else {
    const project = supplies[key]
    if (s.plot >= project.stage) return 'Fertig'
    if (s.plot < project.stage-1) return 'Erst Gartenbeet anlegen'
    if (s.store < project.store) return 'Ab Lagerstufe '+project.store
  }
}

export function buildQuote(s,key) {
  const costs = Object.hasOwn(upgrades,key) ? cost(s,key) : key === 'store'
    ? [['wood',200],['fish',80],['coins',300]].map(([k,n])=>[k,n*3**s.store])
    : Object.entries(buildings[key].price)
  const blocked = requirement(s,key)
  const duration = buildTime(s,key)
  const building = s.jobs[key] !== undefined
  const full = !blocked && duration > 0 && occupied(s) >= slots(s)
  const queued = s.queued === key
  const ready = !blocked && !building && !queued
  const affordable = costs.every(([k,n])=>s[k]>=n)
  return { costs, blocked, building, duration, full, queued,
    available:ready && !full && affordable, canQueue:ready && full && s.queued === null }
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
  if (Object.hasOwn(projects,key)) s.built[key] = s.elapsed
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
  if (s.queued && occupied(s)<slots(s)) {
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
  for (const [key,at] of Object.entries(s.built)) {
    if (!Object.hasOwn(projects,key) || projects[key].needs(s) || !Number.isSafeInteger(at) ||
        at<projects[key].duration || at>s.elapsed) return false
  }
  if (!Number.isSafeInteger(s.rainWater) || s.rainWater<0 ||
      s.rainWater>Math.min(barrelFull,s.elapsed-(s.built.barrel ?? s.elapsed))) return false
  if (s.queued!==null && (!project(s.queued) || Object.hasOwn(s.jobs,s.queued))) return false
  return Object.entries(s.jobs).every(([key,end])=>project(key) && Number.isSafeInteger(end) &&
    end>s.elapsed && end-s.elapsed<=buildTime(s,key))
}
