import { newHorizon, validHorizon } from './lantern.js'
import { validBuilds } from './construction.js'
import { depotLimits } from './bay.js'
import { cliffsOpen } from './cliffs.js'
import { MAX_STORE, oilCapacity, plots, services, SERVICE_SHIFT, validSmoke } from './supplies.js'
import { calendar, DAY, yearOf } from './calendar.js'
import { restoreJournal, trialWatch } from './watch.js'
import { restoreWonderRequests } from './wonders.js'
import { tasks, MAX_LEVEL, isFull, limits } from './rules.js'
import { pieces } from './recipes.js'
import { validWorkshop } from './workshop.js'
import { hasSheet, validSurveys } from './surveys.js'
import { readingState } from './reading.js'
import { validLighting } from './lights.js'
import { restDefaults, validRest } from './rest.js'
import { newer } from '../updates.js'
import { releases } from '../releases.js'
import { dioramaOptions } from './diorama.js'
import { timeOptions } from './time.js'

const SAVE_KEY = 'licht-ueber-der-see:v1'

const coast = { buoys: 0, provisions: 0, cutters: 0, rafts: 0 }
const base = { schema: 2, store: 0, oil: 0, plot: 0, workshop: null, ...coast }

// The old cabinets were paid for when work began. Removing their records
// makes the refund a one-off, even when a migrated watch is exported again.
const retiredFittings={
  smallShelf:{wood:8000,coins:12000,minutes:45},
  toolChest:{wood:16000,coins:20000,minutes:120},
  instrumentShelf:{wood:18000,coins:32000,minutes:240},
}
function retireCabinets(save) {
  for(const [key,price] of Object.entries(retiredFittings)) {
    if(save.queued===key) save.queued=null
    const piece=save.workshop?.pieces?.[key]
    const end=save.jobs?.[key]
    if(piece===undefined && end===undefined) continue
    if(piece!==undefined) {
      if(end!==undefined || !Number.isSafeInteger(piece?.at) || typeof piece.shown!=='boolean' ||
         piece.at<save.workshop.built || piece.at>save.elapsed || !save.workshop.years) return false
      // The completion date may be the only record for a bound year.
      const {pieces,years}=save.workshop
      const year=yearOf(piece.at)
      save.workshop={...save.workshop,pieces:{...pieces},years:{...years}}
      save.workshop.years[year]??={wood:0,fish:0,lit:0,ships:0}
      delete save.workshop.pieces[key]
    } else {
      const start=end-price.minutes*60000
      if(!Number.isSafeInteger(end) || end<=save.elapsed || start>save.elapsed ||
         !(start>=save.workshop?.built)) return false
      save.jobs={...save.jobs}
      delete save.jobs[key]
    }
    save.wood+=price.wood
    save.coins+=price.coins
  }
  return true
}

// Original local saves and exported backups had no schema field.
export function migrate(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  if (data.schema === undefined || data.schema === 1) data = { ...data, ...base }
  if (data.schema === 2 && Object.keys(coast).every(key => data[key] === undefined)) data = { ...data, ...coast }
  if (data.workshop === undefined) data = { ...data, workshop: null }
  if (data.surveys === undefined) data = { ...data, surveys: [] }
  if (data.campfire === undefined) data = { ...data, campfire: 0 }
  // Older watches used a single deadline for the garden or greenhouse.
  const { readyAt, nightLights, roomLights, sleepLights, ...save } = data
  // Only the old night list records individual choices. The room switches
  // defaulted to on, so they don't tell us which daytime lamps were wanted.
  if (save.lighting === undefined && nightLights != null) {
    save.lighting = {day:{},night:nightLights.on}
  }
  if(!retireCabinets(save)) return null
  // Only observations already in an older backup may use the former pacing.
  // Keep the cutoff when this watch is exported again on the current version.
  if (data.journal?.cup !== undefined && newer('0.31.1',data.gameVersion ?? '0.0.0')) {
    save.legacyChaptersUntil ??= data.elapsed
  }
  const {depart,islandView,homecoming}=data.journal??{}
  if ((islandView-depart<DAY/4 || homecoming-islandView<DAY/4) && newer('0.36.0',data.gameVersion ?? '0.0.0')) {
    save.legacyVoyageUntil ??= homecoming ?? islandView
  }
  if (readyAt != null) {
    if (!plots[data.plot] || Object.keys(data.jobs ?? {}).length) return null
    save.jobs = { [plots[data.plot]]:readyAt }
  }
  return data.schema === base.schema ? { ...constructionDefaults(), ...restDefaults, bedroom:false, gameVersion:'0.0.0', ...save, ...timeOptions(data) } : null
}

const constructionDefaults = () => ({ jobs:{}, built:{}, queued:null, alternateWork:false, rainWater:0, watered:0, smoked:0, smokeUntil:0,
  lighting:{day:{},night:{}},
  depot:{wood:0,fish:0}, chartroom:false, wall:[], lantern:false, horizon:newHorizon(), boatFishing:false, bay:false, cliffs:false })

export function newGame(now) {
  return {
    ...base, ...constructionDefaults(), ...restDefaults, bedroom:false, gameVersion:releases[0].version, savedAt: now, elapsed: 0, cycle: 0, surveys: [],
    wood: 12, fish: 5, coins: 24, light: 80, campfire: 0,
    levels: { axe: 0, pier: 0, lens: 0 },
    task: null, progress: 0, sound: false, ...timeOptions(),
  }
}

function valid(data) {
  const integer = n => Number.isSafeInteger(n) && n >= 0
  if (!data || !integer(data.plot) || data.plot > plots.length ||
      !integer(data.store) || data.store > MAX_STORE ||
      !integer(data.oil) || !data.built || data.oil > oilCapacity(data)) return false
  if (data.store < 2 * data.plot || data.store > 2 * (data.plot + 1)) return false
  for (const [key, {counter}] of Object.entries(services)) {
    const remaining = data[key], trips = data[counter]
    if (!integer(remaining) || remaining > 2 * SERVICE_SHIFT || !integer(trips)) return false
    if ((remaining || trips) && data.store !== MAX_STORE) return false
    const underway = (DAY - remaining % DAY) % DAY
    const sailed = trips * DAY + underway
    if (sailed > data.elapsed || (sailed + remaining) % SERVICE_SHIFT !== 0) return false
  }
  if (!data.depot || !Object.keys(depotLimits).every(k=>integer(data.depot[k]) &&
      data.depot[k]<=(data.built.depot===undefined?0:depotLimits[k]))) return false
  if (typeof data.cliffs!=='boolean' || (data.cliffs && (!cliffsOpen(data) || data.bay)) ||
      typeof data.bay!=='boolean' || (data.bay && data.built.landing===undefined) ||
      typeof data.boatFishing!=='boolean' || (data.boatFishing && (data.built.rowboat===undefined || data.task!=='fish'))) return false
  return ['savedAt', 'elapsed', 'cycle', 'wood', 'fish', 'coins', 'light', 'progress', 'campfire']
    .every(k => integer(data[k])) && data.light <= limits.light && data.cycle < 10000
    && ['axe', 'pier', 'lens'].every(k => integer(data.levels?.[k]) && data.levels[k] <= MAX_LEVEL)
    && (data.legacyChaptersUntil===undefined || (integer(data.legacyChaptersUntil) && data.legacyChaptersUntil<=data.elapsed))
    && (data.legacyVoyageUntil===undefined || (integer(data.legacyVoyageUntil) && data.legacyVoyageUntil<=data.elapsed))
    && validBuilds(data) && validSmoke(data)
    && integer(data.watered) && (!data.watered || (data.watered>data.built.herbs &&
      data.watered<=data.elapsed && calendar(data.watered).hours===7))
    && typeof data.sound === 'boolean' && typeof data.alternateWork === 'boolean'
    && validLighting(data.lighting)
    && typeof data.bedroom === 'boolean' && validRest(data)
    && (data.task === null ? data.progress === 0 :
      typeof data.task === 'string' && Object.hasOwn(tasks, data.task) && data.progress < tasks[data.task].seconds * 1000)
}

export function hasWarningChoice(state) {
  return ['off','always','15','30','60'].includes(state.closeWarning)
}

function preferences(data) {
  const result = {}
  if (hasWarningChoice(data)) result.closeWarning = data.closeWarning
  for (const key of ['sound','motion','parallax','lightning','nightMode','autoLeisure']) {
    if (typeof data[key] === 'boolean') result[key] = data[key]
  }
  if ([1,4].includes(data.artScale)) result.artScale = data.artScale
  if (data.diorama && typeof data.diorama === 'object' && !Array.isArray(data.diorama)) {
    result.diorama = dioramaOptions(data.diorama)
  }
  if (data.volumes && typeof data.volumes === 'object' && !Array.isArray(data.volumes)) {
    const levels = {}
    for (const key of ['music','environment','feedback']) {
      const value = data.volumes[key]
      if (Number.isFinite(value) && value >= 0 && value <= 1) levels[key] = value
    }
    for (const key of ['musicMuted','environmentMuted']) {
      if (typeof data.volumes[key] === 'boolean') levels[key] = data.volumes[key]
    }
    result.volumes = levels
  }
  return result
}

export function exportProgress(state, trial) {
  const { manualLeisure, frozenScene, lastExportAt, trial:preview, ...progress } = state
  return JSON.stringify({ format: 'alone-v1', trial, progress })
}

export function importProgress(text, trial) {
  const file = JSON.parse(text)
  if (file?.format !== 'alone-v1' || file.trial !== trial) return null
  const data = migrate(file.progress)
  if (!valid({...data, sound:false})) return null
  // Old backups omit sound. A missing setting must not override this device.
  const { sound, ...progress } = newGame(data.savedAt)
  for (const key of Object.keys(progress)) {
    if (key !== 'levels') progress[key] = data[key]
  }
  if (data.legacyChaptersUntil!==undefined) progress.legacyChaptersUntil=data.legacyChaptersUntil
  if (data.legacyVoyageUntil!==undefined) progress.legacyVoyageUntil=data.legacyVoyageUntil
  if (trial) progress.trial=true
  for (const key of Object.keys(progress.levels)) progress.levels[key] = data.levels[key]
  Object.assign(progress, preferences(data))
  if (['auto','de','en'].includes(data.language)) progress.language = data.language
  if (data.reading !== undefined) progress.reading = readingState(data.reading)
  if (data.journal !== undefined) {
    if (!data.journal || typeof data.journal !== 'object' || Array.isArray(data.journal)) return null
    progress.journal = data.journal
    restoreJournal(progress)
    if (Object.keys(data.journal).some(key => progress.journal[key] !== data.journal[key])) return null
  }
  if(typeof progress.chartroom!=='boolean' || !Array.isArray(progress.wall) ||
     (progress.chartroom || progress.wall.length) && progress.built.chartroom===undefined ||
     progress.chartroom && (!progress.journal?.inside || progress.bedroom) ||
     !Array.isArray(progress.surveys) || new Set(progress.wall).size!==progress.wall.length ||
     progress.wall.some(i=>!hasSheet(progress,i))) return null
  return restoreWonderRequests(progress,data) && validSurveys(progress) && validWorkshop(progress) && validHorizon(progress) ? stopFullTask(progress) : null
}

export function replacement(state, now, trial, imported) {
  const fresh = imported ?? (trial ? trialWatch(newGame(now)) : newGame(now))
  // The next load credits the absence. A clock ahead of this device must not stall play.
  const savedAt = fresh.sharedTime || fresh.paused ? now : Math.min(fresh.savedAt, now)
  const result = { ...preferences(state), ...fresh, savedAt }
  if (!imported) Object.assign(result, {sound:state.sound}, timeOptions({...state, paused:false}))
  // Keep the camera still if mouse tracking was disabled on either device.
  if (state.parallax === false) result.parallax = false
  return result
}

// Older saves can exceed capacity. Keep the surplus but end the task.
function stopFullTask(state) {
  if (state.task && isFull(state, state.task)) {
    state.boatFishing=false
    state.task = null
    state.progress = 0
  }
  return state
}

export function load(now,trial=false,restart=false) {
  if(trial && restart) return trialWatch(newGame(now))
  return readSlot(trial).state ?? (trial ? trialWatch(newGame(now)) : newGame(now))
}

// An unreadable watch still needs confirmation before it can be overwritten.
export function readSlot(trial=false) {
  let raw
  try {
    raw = localStorage.getItem(trial ? SAVE_KEY+':trial' : SAVE_KEY)
    const data = migrate(JSON.parse(raw))
    if (valid(data)) {
      if (trial) data.trial=true
      else delete data.trial
      if (data.diorama!==undefined) data.diorama = dioramaOptions(data.diorama)
      if (data.reading !== undefined) data.reading = readingState(data.reading)
      restoreJournal(data)
      if(!cliffsOpen(data)) data.cliffs=false
      if(data.journal?.scope===undefined) {
        delete data.jobs.observatory
        delete data.built.observatory
        if(data.queued==='observatory') data.queued=null
      }
      if(data.journal?.coast===undefined) {
        delete data.jobs.chartroom
        delete data.built.chartroom
        if(data.queued==='chartroom') data.queued=null
      }
      restoreWonderRequests(data)
      if (!validSurveys(data)) data.surveys = []
      data.chartroom=data.chartroom===true && !!data.journal?.inside && !data.bedroom && data.built.chartroom!==undefined
      data.wall=data.built.chartroom!==undefined && Array.isArray(data.wall)
        ? [...new Set(data.wall.filter(i=>hasSheet(data,i)))] : []
      if (!validWorkshop(data)) {
        data.workshop = null
        for(const key of pieces) delete data.jobs[key]
        if(pieces.includes(data.queued)) data.queued=null
        if(data.journal?.oldBooks!==undefined) restoreJournal(data)
      }
      if (!validHorizon(data)) {
        data.lantern=false
        data.horizon=newHorizon()
      }
      return { state:stopFullTask(data), occupied:true }
    }
  } catch { /* Storage may be disabled or a previous save damaged. */ }
  return { state:null, occupied:raw != null }
}

export function save(state,trial=false) {
  try {
    localStorage.setItem(trial ? SAVE_KEY+':trial' : SAVE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
