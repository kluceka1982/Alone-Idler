import './style.css'
import './interface4.css'
import { setupView } from './view.js'
import { setupDiorama } from './diorama.js'
import { load, save as persist, replacement } from './game/state.js'
import { calendar } from './game/calendar.js'
import { rememberWonder } from './game/wonders.js'
import { advance, buy, selectTask, takeFish, addFirewood } from './game/rules.js'
import { toggleSleep, wake } from './game/rest.js'
import { createLeisure, unavailable } from './game/leisure.js'
import { provision, services, supplies } from './game/supplies.js'
import { createUI } from './ui.js'
import { createScene } from './scene.js'
import { createAudio } from './audio.js'
import { releases } from './releases.js'
import { releaseInfo, recommendReset, watchUpdates } from './updates.js'

const now = Date.now()
const query=new URLSearchParams(location.search)
const trial=query.get('wache')==='flut'
const restart=trial && query.has('start')
const state = load(now,trial,restart)
if(restart) history.replaceState(null,'','?wache=flut')
if (query.has('update')) {
  const url = new URL(location.href)
  url.searchParams.delete('update')
  history.replaceState(history.state, '', url)
}
const installed = releaseInfo(releases)
const suggestRestart = recommendReset(installed, state.gameVersion)
state.gameVersion = installed.version
// During reload, pagehide and pending callbacks must not write the old game back.
let replacing = false
// state.savedAt advances on every tick, independently of browser storage.
const storage = { lastSuccess: null, failed: false }
function save(state) {
  if (replacing) return false
  storage.failed = !persist(state,trial)
  if (!storage.failed) storage.lastSuccess = Date.now()
  return !storage.failed
}
if(trial) document.getElementById('trial').hidden=false
state.motion ??= !matchMedia('(prefers-reduced-motion: reduce)').matches
const away = now - state.savedAt
const initialReport = {}
const initialGains = advance(state, now, initialReport)
const audio = createAudio()
const leisure = createLeisure(state)
leisure.restore(initialReport)
for (const event of ['pointerdown','keydown','wheel']) {
  document.addEventListener(event, leisure.input, { capture:true, passive:true })
}

function tick() {
  const now = Date.now()
  const offline = now - state.savedAt > 15000
  const wasLit = state.light > 0
  const sleepSince = state.sleepSince
  const report = {}
  const gains = advance(state, now, report)
  // When the camera follows, the keeper can also choose another room.
  const preferred=diorama.following && leisure.current ? null : view.room
  leisure.step(!!document.querySelector('dialog[open], #cards:not([hidden]), #decor:not([hidden])'),report,preferred)
  diorama.step()
  audio.setMusic(calendar(state.elapsed),state.sleepSince !== null)
  ui.update()
  ui.showGains(gains, offline ? report : null)
  if (offline || sleepSince !== state.sleepSince || report.finished || report.tide || report.discovery || report.cutters || report.rafts || report.plan) save(state)
  if (!offline && report.discovery) ui.showMessage('Neu im Fangbuch · ' + report.discovery, 3500)
  if (!offline && report.finished) ui.showMessage(supplies[report.finished].name + ' fertig', 5000)
  if (wasLit && !state.light && !offline) ui.showMessage('Das Leuchtfeuer ist aus. Wähle unter „Aufgaben“ die Option „Lampe warten“.',5000)
  else if (report.alarm && !offline) ui.showMessage('Aufgewacht · Das Öl wird knapp. Wähle „Lampe warten“ unter „Aufgaben“.',5000)
  if (!offline && report.plan) ui.showMessage('Vorhaben erfüllt · Ein neuer Wimpel am Fenster',5000)
  if (gains.light || gains.fish || gains.wood) audio.effect('collect')
}

async function setAudio(on) {
  try {
    await audio.enable(on,state.volumes)
    state.sound = on
    save(state)
    return true
  } catch {
    state.sound = false
    return false
  }
}

const view=setupView(state.journal?.inside===true,state.bedroom,open=>{
  state.bedroom=open
  save(state)
})
const diorama=setupDiorama(state,view,leisure,()=>save(state))
const ui = createUI(state, {
  diorama,
  view,
  leisure,
  relax(key) {
    tick()
    if (unavailable(state,key)) return false
    if (state.task) selectTask(state,state.task)
    if (!leisure.start(key)) return false
    save(state)
    return true
  },
  storage,
  trial,
  replace(imported) {
    if (!save(replacement(state, Date.now(), trial, imported))) return false
    replacing = true
    location.reload()
    return true
  },
  bell: ()=>audio.effect('bell'),
  save: () => save(state),
  workshop(change, ...args) {
    tick()
    if (!change(state,...args)) return false
    leisure.step(true)
    audio.effect('buy')
    save(state)
    return true
  },
  setLevels: audio.setLevels,
  previewFeedback: () => audio.effect('select'),
  toggleAudio: () => setAudio(!state.sound),
  spendStock(key,amount) {
    tick()
    const spend = key === 'wood' ? addFirewood : takeFish
    if (!spend(state,amount)) return false
    wake(state)
    if (key === 'wood') leisure.stop()
    audio.effect(key === 'wood' ? 'select' : 'gull')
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
    audio.setMusic(calendar(state.elapsed),state.sleepSince !== null)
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
  select(key) {
    tick()
    selectTask(state,key)
    leisure.step(true)
    audio.effect('select')
    save(state)
  },
  purchase(key) {
    tick()
    const purchase = Object.hasOwn(supplies,key) || Object.hasOwn(services,key) ? provision : buy
    if (!purchase(state,key)) return false
    audio.effect('buy')
    save(state)
    return true
  },
})

// Restore a previous audio preference only after the next user gesture.
if (state.sound) {
  document.addEventListener('click', async event => {
    if (event.target.closest('#sound, #audio, label')) return
    await setAudio(true)
    ui.audioButton()
  }, { once: true, capture: true })
}
if (away > 15000) ui.showGains(initialGains,initialReport)
if (!save(state)) ui.showMessage('Speichern fehlgeschlagen. Sichere deine Wache unter „Spielstand“ mit „Exportieren“.',5000)
if (suggestRestart) ui.showUpdate(installed.version, { reset: true, installed: true })
if (import.meta.env.PROD) {
  watchUpdates(installed.version, info => {
    ui.showUpdate(info.version, { reset: recommendReset(info, installed.version) })
  })
}

let interval
function resume() {
  clearInterval(interval)
  if (document.hidden) return
  tick()
  interval = setInterval(tick,100)
}

function pause() {
  clearInterval(interval)
  save(state)
}

resume()
setInterval(() => { if (!document.hidden) save(state) },5000)
document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume())
window.addEventListener('pagehide', pause)
window.addEventListener('pageshow', resume)

createScene(document.querySelector('#scene'),state,view,audio.ambience,key=>{
  if(rememberWonder(state,key)) save(state)
},leisure)
