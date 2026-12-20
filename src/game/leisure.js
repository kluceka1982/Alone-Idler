import { weatherAt } from './weather.js'
import { wouldSleep } from './rest.js'
import { createCatLife } from './catLife.js'
import { calendar } from './calendar.js'
import { placed } from './workshop.js'

export const places = {
  bank: { room:'coast', name:'Bank vor dem Haus' },
  steg: { room:'coast', name:'Am Steg' },
  kiefern: { room:'coast', name:'Zwischen den Kiefern', piece:'hammock' },
  tisch: { room:'study', name:'Schreibtisch' },
  fenster: { room:'study', name:'Stubenfenster' },
  sessel: { room:'bedroom', name:'Roter Sessel' },
  schaukelstuhl: { room:'bedroom', name:'Schaukelstuhl', piece:'rocker' },
}

export const breaks = {
  bench: { place:'bank', action:'sit', name:'Hinsetzen', status:'Auf der Bank' },
  benchPipe: { place:'bank', action:'pipe', name:'Pfeife rauchen', status:'Pfeife · Bank' },
  tea: { place:'bank', action:'tea', name:'Tee trinken', status:'Trinkt Tee' },
  read: { place:'bank', action:'read', name:'Draußen lesen', status:'Liest draußen' },
  jetty: { place:'steg', action:'sit', name:'Beine baumeln lassen', status:'Am Steg' },
  jettyPipe: { place:'steg', action:'pipe', name:'Pfeife rauchen', status:'Pfeife · Steg' },
  write: { place:'tisch', action:'write', name:'Einen Brief schreiben', status:'Schreibt einen Brief' },
  letters: { place:'tisch', action:'letters', name:'Alte Briefe lesen', status:'Liest Briefe' },
  chart: { place:'tisch', action:'chart', name:'Seekarte studieren', status:'Studiert die Karte' },
  deskTea: { place:'tisch', action:'tea', name:'Tee trinken', status:'Tee in der Stube' },
  watch: { place:'fenster', action:'watch', name:'Nach Schiffen Ausschau halten', status:'Am Fenster' },
  book: { place:'sessel', action:'read', name:'Ein Buch lesen', status:'Liest im Sessel' },
  doze: { place:'sessel', action:'doze', name:'Dösen', status:'Döst im Sessel' },
  sky: { place:'sessel', action:'watch', name:'In den Himmel schauen', status:'Schaut hinaus' },
  rigging: { place:'tisch', piece:'ship', action:'rigging', name:'Segel ausrichten', status:'Am Modellschoner', fallback:'watch' },
  record: { place:'tisch', piece:'gramophone', action:'record', name:'Eine Platte auflegen', status:'Hört eine Platte', fallback:'letters' },
  paint: { place:'tisch', piece:'easel', action:'paint', name:'Den Felsbogen malen', status:'Malt den Felsbogen', fallback:'watch' },
  lamplight: { place:'sessel', piece:'lamp', action:'read', name:'Im Lampenschein lesen', status:'Liest bei Lampenlicht', fallback:'book' },
  rock: { place:'schaukelstuhl', piece:'rocker', action:'rock', name:'Leise schaukeln', status:'Im Schaukelstuhl', fallback:'doze' },
  hammock: { place:'kiefern', piece:'hammock', action:'hammock', name:'In der Hängematte dösen', status:'Unter den Kiefern', fallback:'bench' },
}

export function unavailable(state, key, weather = weatherAt(state.elapsed)) {
  if (state.sleepSince != null || wouldSleep(state)) return 'Schlafenszeit'
  const { action, place, piece } = breaks[key]
  if (piece && !placed(state,piece)) return 'Erst aufstellen'
  if (key==='lamplight' && calendar(state.elapsed).hours<17) return 'Ab 17 Uhr'
  if (places[place].room !== 'coast') return ''
  const { rain, snow, storm, thunderstorm } = weather
  if (storm > .5 || thunderstorm > .5) return 'Nach dem Sturm'
  if (key==='hammock') {
    const {season,hours}=calendar(state.elapsed)
    if (season>1 || hours<10 || hours>=18 || rain || snow || weather.fog || weather.wet>.25)
      return 'Trocken und warm · Frühling oder Sommer, 10–18 Uhr'
  }
  if (rain > .4 && place === 'steg') return 'Nach dem Regen'
  if ((action === 'read' || action === 'pipe') && (rain > .1 || snow > .1)) return 'Bei trockenem Wetter'
  return ''
}

// Poses never own a production round. Only a frozen watch needs the exact
// timing of a pastime when the browser is closed.
export function createLeisure(state, random = Math.random) {
  const cat=createCatLife(state)
  let current = null, lastInput = state.elapsed, ready = 0, badWeather = null
  let working = !!state.task, lastShort = false
  const recent = []
  const input = () => { lastInput = state.elapsed }
  function clear() {
    if (current?.manual) delete state.manualLeisure
    current = null
    badWeather = null
  }
  function start(key, manual = true, saved) {
    if (state.task || unavailable(state,key)) return false
    const room=places[breaks[key].place].room
    cat.step(current)
    const bedside=saved ? saved.bedside===true : key==='lamplight' || (breaks[key].place==='sessel' &&
      (current?.place==='sessel' && current.key!=='lamplight' ? current.bedside : cat.chairTaken))
    clear()
    let minutes = Infinity
    if (manual) state.manualLeisure=key
    else {
      const roll = random()
      minutes = roll < .2 && !lastShort ? 3+random()*2 : roll < .7 ? 5+random()*4 : 9+random()*6
      lastShort = minutes < 5
      if (state.diorama?.tempo==='quiet') minutes*=1.6
    }
    recent.unshift(key)
    recent.length = Math.min(2,recent.length)
    current = { key, ...breaks[key], room, bedside, manual, tempo:state.diorama?.tempo,
      since:state.elapsed, until:state.elapsed+Math.round(minutes*60000) }
    if (bedside && key!=='lamplight') current.status=({book:'Liest',doze:'Döst',sky:'Sitzt'})[key]+' am Bettrand'
    cat.step(current)
    return true
  }
  function stop() {
    input()
    clear()
  }
  function step(blocked, report = {}, room = 'coast') {
    cat.step(current)
    const now = state.elapsed
    if (working && !state.task) ready = now - (report.idle || 0) + 20000 + random()*20000
    working = !!state.task
    if (report.slept) clear()
    if (working || state.sleepSince != null || (state.autoLeisure === false && !current?.manual)) {
      clear()
      return
    }
    if (current) {
      if (unavailable(state,current.key)) {
        if (current.piece && (!placed(state,current.piece) || current.room!=='coast')) {
          if (!start(current.fallback,current.manual)) clear()
          return
        }
        badWeather ??= now
        if (now-badWeather >= 20000) {
          if (current.key==='hammock' && start('watch',current.manual)) return
          clear()
          ready = now+60000
        }
        return
      }
      badWeather = null
      if (now < current.until) return
    }
    if (blocked || now-lastInput < (state.diorama?.delay??3)*60000 || now < ready) return
    // Leave the campfire and its cat together until the last ember.
    if (state.campfire) {
      if (!current?.manual) clear()
      return
    }
    const weather = weatherAt(now)
    const choices = Object.keys(breaks).filter(k => !recent.includes(k) && !unavailable(state,k,weather))
    if (!choices.length) {
      ready = now+60000
      return
    }
    const visible = choices.filter(k => places[breaks[k].place].room === room)
    const candidates = visible.length ? visible : choices
    const nearby = candidates.filter(k => breaks[k].place === current?.place)
    const pool = nearby.length && random() < .5 ? nearby : candidates
    start(pool[Math.floor(random()*pool.length)],false)
  }
  function snapshot() {
    const activity=current && {key:current.key, since:current.since, until:current.until, bedside:current.bedside}
    return {activity,cat:cat.snapshot(),lastInput,ready,badWeather}
  }
  function restore(report) {
    const saved=(state.sharedTime || state.paused) && state.frozenScene
    delete state.frozenScene
    const activity=saved?.activity
    const manual=state.manualLeisure!==undefined
    const key=state.manualLeisure ?? activity?.key
    delete state.manualLeisure
    if (!report.slept && typeof key==='string' && Object.hasOwn(breaks,key) && start(key,manual,activity) &&
        activity?.key===key && Number.isSafeInteger(activity.since) && activity.since>=0 && activity.since<=state.elapsed) {
      current.since=activity.since
      if (!manual && Number.isFinite(activity.until)) current.until=activity.until
    }
    if (saved) {
      if (Number.isFinite(saved.lastInput)) lastInput=saved.lastInput
      if (Number.isFinite(saved.ready)) ready=saved.ready
      if (Number.isFinite(saved.badWeather)) badWeather=saved.badWeather
      cat.restore(saved.cat,current)
    }
  }
  return { input, start, stop, step, restore, snapshot, cat, get current(){ return current } }
}
