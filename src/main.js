import './style.css'
import './interface4.css'
import './toolbar.css'
import './menuControls.css'
import messages from 'virtual:alone-html'
import { saveWithLanguage, setupLanguage, translatePage } from './language.js'
import { resumeSavedWatch, startScreen } from './start.js'
import { playPrologue } from './prologue.js'
import { releasePreloads } from './loading.js'
import { setupCloseWarning } from './closeWarning.js'
import { setupView } from './view.js'
import { setupTooltips } from './sceneTooltip.js'
import { setupDiorama } from './diorama.js'
import { load, save as persist, replacement } from './game/state.js'
import { clearWonderRequest, rememberWonder, startWonderReplay, visibleWonder, wonders } from './game/wonders.js'
import { advance, selectTask, takeFish, addFirewood, unloadDepot } from './game/rules.js'
import { sightings } from './game/lantern.js'
import { bayNotes } from './game/bay.js'
import { cliffNotes, denseFog } from './game/cliffs.js'
import { weatherAt } from './game/weather.js'
import { toggleSleep, wake } from './game/rest.js'
import { absenceThreshold, prepareTime, continueWatch } from './game/time.js'
import { createLeisure, unavailable } from './game/leisure.js'
import { provision } from './game/supplies.js'
import { buildings, reserveBuild } from './game/construction.js'
import { createUI, setupSharedDialogs } from './ui.js'
import { createScene } from './scene.js'
import { createAudio } from './audio.js'
import { releases } from './releases.js'
import { releaseInfo, recommendReset, watchUpdates } from './updates.js'

const query=new URLSearchParams(location.search)
const trial=query.get('wache')==='flut'
const restart=trial && query.has('start')
const audio = createAudio()
// Imports, resets and updates already follow an explicit choice in the game.
const direct = trial || history.state?.resumeWatch || query.has('update')
const freshWatch = history.state?.freshWatch
if (direct || history.state?.startPreferences) document.querySelector('#loading-screen').remove()
if (history.state?.resumeWatch) history.replaceState(null, '')
if(restart) history.replaceState(null,'','?wache=flut')
if (query.has('update')) {
  const url = new URL(location.href)
  url.searchParams.delete('update')
  history.replaceState(history.state, '', url)
}
translatePage(messages)
setupTooltips()
setupSharedDialogs()
const { state, fresh, intro } = direct
  ? { state:(restart ? null : await resumeSavedWatch(trial)) ?? load(Date.now(),trial,restart), fresh:freshWatch }
  : await startScreen(audio)
state.motion ??= !matchMedia('(prefers-reduced-motion: reduce)').matches
const arrival = freshWatch ? await playPrologue(audio, state) : intro
if (freshWatch) state.savedAt = Date.now()
releasePreloads()
document.querySelector('#start-screen').remove()
for (const element of document.querySelectorAll('.start-only')) element.remove()
document.querySelector('#storage-question').remove()
document.querySelector('#prologue').remove()
const main = document.querySelector('main')
if (arrival?.finished) main.classList.add('landfall')
main.classList.remove('starting')
const now = Date.now()
const installed = releaseInfo(releases)
const suggestRestart = recommendReset(installed, state.gameVersion)
state.gameVersion = installed.version
// During reload, pagehide and pending callbacks must not write the old game back.
let replacing = false
// state.savedAt advances on every tick, independently of browser storage.
const storage = { lastSuccess: null, failed: false }
function save(game) {
  if (replacing) return false
  const returning = game===state && leisure.current?.action==='rowboat' && leisure.current.badWeather!=null
  const keepScene = game === state && (game.sharedTime || game.paused || returning)
  storage.failed = !persist(keepScene ? {...game, frozenScene:leisure.snapshot()} : game,trial)
  if (!storage.failed) storage.lastSuccess = Date.now()
  return !storage.failed
}
if(trial) document.getElementById('trial').hidden=false
prepareTime(state, now, !fresh)
const away = now - state.savedAt
const initialReport = {}
const initialGains = state.paused ? null : advance(state, now, initialReport)
audio.syncMusic(state)
const leisure = createLeisure(state)
leisure.restore(initialReport)
const pauseDialog = document.getElementById('pause-dialog')
let interval, hidden = document.hidden
for (const event of ['pointerdown','keydown','wheel']) {
  document.addEventListener(event, leisure.input, { capture:true, passive:true })
}

function tick(returning=false) {
  if (state.paused || hidden) return
  const now = Date.now()
  prepareTime(state, now)
  if (state.paused) return pauseWatch()
  const offline = now - state.savedAt > absenceThreshold
  const wasLit = state.light > 0
  const sleepSince = state.sleepSince
  const report = {}
  const horizon=state.horizon
  const wasLooking=horizon.watch!==null, marks=horizon.notch.length
  const gains = advance(state, now, report)
  // When the camera follows, the keeper can also choose another room.
  const preferred=diorama.following && leisure.current ? null : view.room
  const covered=!!document.querySelector('dialog[open], #cards:not([hidden]), #decor:not([hidden])')
  leisure.step(covered,report,preferred)
  diorama.step()
  if((state.wonderRequests || state.wonderReplay) && !view.bedroom && !view.chartroom && !view.bay && !view.cliffs && !view.lantern && !document.hidden && !covered) {
    startWonderReplay(state)
  }
  // A travelling camera keeps watch over the whole island. Sample only
  // this live instant, never the intervening time after a long absence.
  const sighting = diorama.roaming && !document.hidden && !document.querySelector('dialog[open]') &&
    rememberWonder(state,visibleWonder(state.elapsed))
  audio.syncMusic(state)
  // Only sound events witnessed on this watch. Old pins and a resumed
  // tab still get their notes, without replaying the intervening calls.
  if(!returning && !offline && !document.hidden && sleepSince===null && !report.slept) {
    if(report.fogCutter || report.fogRaft) audio.arrival(report,state.elapsed)
    if(view.lantern && !covered) {
      for(const dir of ['north','south']) {
        if(view.panorama && horizon.direction!==dir) continue
        const note=horizon.pending[dir]
        if(note && note.at>state.elapsed-report.duration &&
          (note.key==='wildGeese' || note.key==='circlingGulls')) audio.effect(note.key,note.at)
      }
    }
  }
  ui.update()
  ui.showGains(gains, offline ? report : null)
  if (report.switched) {
    save(state)
    if (!offline && state.task) ui.showMessage(state.task==='fish'?'Holzlager voll · Weiter am Steg':'Fischkorb voll · Weiter am Waldweg',3000)
  }
  if(wasLooking && horizon.watch===null) {
    save(state)
    if(!offline && view.lantern && !covered && !diorama.active) {
      const note=horizon.pending[horizon.direction]
      ui.showMessage(horizon.notch.length>marks?'Eine Kerbe im Messing · Sieh ins Beobachtungsbuch':
        note?'Neue Notiz · '+sightings[note.key][1]:'Nichts Neues am Horizont',3800)
    }
  }
  if(report.anchor) {
    save(state)
    ui.showMessage('Ein kleiner Anker · Sieh ins Beobachtungsbuch',4000)
  }
  if(report.cliffNote) {
    save(state)
    if(!offline) ui.showMessage('Logbuch · '+cliffNotes[report.cliffNote][0],4000)
  }
  if (report.bayNote || report.moored) {
    save(state)
    if (!offline) ui.showMessage(report.moored?'Unruhige See · Du angelst am Steg weiter':
      report.bayNote==='boatMark'?'Eine Spur im Bootshaus · Sieh ins Tagebuch':'Logbuch · '+bayNotes[report.bayNote][0],4000)
  }
  if (sighting || offline || sleepSince !== state.sleepSince || report.finished || report.started || report.tide || report.discovery || report.cutters || report.rafts || report.plan || report.smoked || report.netFish) save(state)
  if (!offline && report.smoked) ui.showMessage('Räucherhütte · Proviant für die Flößer fertig',3500)
  if (!offline && report.discovery) ui.showMessage('Neu im Fangbuch · ' + report.discovery, 3500)
  if (!offline && (report.finished || report.started)) {
    const notes=report.completed.map(item=>item.name+' fertig')
    if (report.started) notes.push(buildings[report.started].name+' begonnen')
    ui.showMessage(notes.join(' · '),5000)
  }
  if (wasLit && !state.light && !offline) ui.showMessage('Das Leuchtfeuer ist aus. Wähle unter „Aufgaben“ die Option „Lampe warten“.',5000,'warning')
  else if (report.alarm && !offline) ui.showMessage('Aufgewacht · Das Öl wird knapp. Wähle „Lampe warten“ unter „Aufgaben“.',5000,'warning')
  if (!offline && report.plan) ui.showMessage('Vorhaben erfüllt · Ein neuer Wimpel am Fenster',5000)
  if (gains.light || gains.fish || gains.wood) audio.effect('collect')
}

let scene
const navigate = setupCloseWarning(state, () => save(state), () => scene?.suspend())
setupLanguage(() => {
  tick()
  return save(state) && { resumeWatch:true }
}, navigate)

const view=setupView(state.journal?.inside===true,state.bedroom,open=>{
  state.bedroom=open
  save(state)
},()=>state.elapsed,state)
const diorama=setupDiorama(state,view,leisure,()=>save(state))
const ui = createUI(state, {
  diorama,
  view,
  leisure,
  relax(key) {
    tick()
    if (unavailable(state,key)) return false
    if (state.task) selectTask(state,state.task,state.boatFishing)
    if (!leisure.start(key)) return false
    if(key==='listenBell') audio.effect(state.journal?.mistShip!==undefined && denseFog(weatherAt(state.elapsed))?'answer':'fogBell',state.elapsed)
    if (leisure.current.room==='lantern') view.showLantern()
    else if (leisure.current.room==='bay') view.showBay()
    else if (leisure.current.room==='cliffs') view.showCliffs()
    else if ((view.bay || view.cliffs || view.lantern) && leisure.current.room==='coast') view.showCoast()
    save(state)
    return true
  },
  storage,
  trial,
  navigate,
  returnToStart() {
    tick()
    if (!save(state)) return false
    replacing = true
    history.replaceState({ startPreferences:{} }, '', trial ? location.pathname : location.href)
    navigate()
    return true
  },
  replace(imported) {
    const { language, ...next } = replacement(state, Date.now(), trial, imported)
    if (!saveWithLanguage(language, () => save(next))) return false
    replacing = true
    history.replaceState({ resumeWatch:true, freshWatch:!trial && !imported }, '')
    navigate()
    return true
  },
  bell: ()=>audio.effect('bell'),
  fogSignal: reply=>audio.effect(reply?'answer':'fogBell',state.elapsed),
  save: () => save(state),
  workshop(change, ...args) {
    tick()
    if (!change(state,...args)) return false
    leisure.step(true)
    audio.effect('buy')
    save(state)
    return true
  },
  audio,
  spendStock(key,amount) {
    tick()
    const spend = key === 'wood' ? addFirewood : takeFish
    if (!spend(state,amount)) return false
    wake(state)
    if (key === 'wood') leisure.stop()
    audio.effect(key === 'wood' ? 'select' : 'gull',state.elapsed)
    save(state)
    return true
  },
  sleep() {
    const sleeping = state.sleepSince !== null
    tick()
    // The automatic transition may already have fulfilled the click.
    if (sleeping !== (state.sleepSince !== null)) return true
    if (!toggleSleep(state)) return false
    leisure.stop()
    audio.syncMusic(state)
    save(state)
    return true
  },
  automatic(on) {
    tick()
    state.autoSleep=on
    state.awakeUntil=0
    tick()
    save(state)
  },
  alternateWork(on) {
    tick()
    state.alternateWork=on
    save(state)
  },
  unload() {
    tick()
    if (unloadDepot(state)) save(state)
  },
  select(key,boat=false) {
    tick()
    if (!selectTask(state,key,boat)) return
    if (boat) view.showBay()
    else if(view.bay || view.cliffs || (view.lantern && key!=='light')) view.showCoast()
    leisure.step(true)
    audio.effect('select')
    save(state)
  },
  purchase(key,reserve=false) {
    tick()
    const purchase = reserve ? reserveBuild : provision
    if (!purchase(state,key)) return false
    audio.effect('buy')
    save(state)
    return true
  },
})

// The start screen already supplied a user gesture.
if (state.sound && !direct && navigator.userActivation?.isActive) {
  ui.restoreAudio()
} else if (state.sound) {
  document.addEventListener('click', event => {
    if (event.target.closest('#sound, #audio, label')) return
    ui.restoreAudio()
  }, { once: true, capture: true })
}
if (away > absenceThreshold) ui.showGains(initialGains,initialReport)
if (!save(state)) ui.showMessage('Speichern fehlgeschlagen. Sichere deine Wache unter „Spielstand“ mit „Exportieren“.',5000,'warning')
if (suggestRestart) ui.showUpdate(installed.version, { reset: true, installed: true })
if (import.meta.env.PROD) {
  watchUpdates(installed.version, info => {
    ui.showUpdate(info.version, { reset: recommendReset(info, installed.version) })
  })
}

function pauseWatch() {
  clearInterval(interval)
  state.paused = true
  if (!pauseDialog.open) pauseDialog.showModal()
  audio.hold(true)
  save(state)
}

function resume() {
  clearInterval(interval)
  if (document.hidden) return
  if (hidden) prepareTime(state, Date.now(), true)
  hidden = false
  if (state.paused) return pauseWatch()
  audio.hold(false)
  interval = setInterval(tick,100)
  tick(true)
}

function leave() {
  if (!hidden && !state.paused && state.sharedTime) tick()
  hidden = true
  clearInterval(interval)
  if (state.sharedTime) audio.hold(true)
  save(state)
}

function manualPause() {
  if (hidden || state.paused) return
  tick()
  pauseWatch()
}
document.getElementById('pause').onclick = manualPause
pauseDialog.oncancel = event => event.preventDefault()
document.getElementById('continue-watch').onclick = () => {
  continueWatch(state, Date.now())
  pauseDialog.close()
  save(state)
  resume()
}
window.addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'p' || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
      event.target.closest?.('input,select,textarea,[contenteditable=true]') || document.querySelector('dialog[open]')) return
  event.preventDefault()
  manualPause()
})

resume()
setInterval(() => { if (!hidden && !state.paused) save(state) },5000)
document.addEventListener('visibilitychange', () => document.hidden ? leave() : resume())
window.addEventListener('pagehide', leave)
window.addEventListener('pageshow', resume)

try {
  scene = await createScene(document.querySelector('#scene'),state,view,audio,key=>{
    if(state.wonderRequests?.[key]!==undefined) {
      clearWonderRequest(state,key)
      save(state)
      ui.showMessage('Jetzt zu sehen · '+wonders[key].name,5000)
    } else if(rememberWonder(state,key)) save(state)
  },leisure,diorama)
  if (arrival?.finished) {
    await scene.ready
    await main.animate([{opacity:0},{opacity:1}], {
      duration:state.motion ? 3200 : 250, easing:'cubic-bezier(.36,0,.28,1)',
    }).finished
  }
} finally {
  main.classList.remove('landfall')
}
