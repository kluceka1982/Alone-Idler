import { weatherAt } from './weather.js'
import { wouldSleep } from './rest.js'
import { createCatLife } from './catLife.js'

export const places = {
  bank: { room:'coast', name:'Bank vor dem Haus' },
  steg: { room:'coast', name:'Am Steg' },
  tisch: { room:'study', name:'Schreibtisch' },
  fenster: { room:'study', name:'Stubenfenster' },
  sessel: { room:'bedroom', name:'Roter Sessel' },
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
}

export function unavailable(state, key, weather = weatherAt(state.elapsed)) {
  if (state.sleepSince != null || wouldSleep(state)) return 'Schlafenszeit'
  const { action, place } = breaks[key]
  if (places[place].room !== 'coast') return ''
  const { rain, snow, storm, thunderstorm } = weather
  if (storm > .5 || thunderstorm > .5) return 'Nach dem Sturm'
  if (rain > .4 && place === 'steg') return 'Nach dem Regen'
  if ((action === 'read' || action === 'pipe') && (rain > .1 || snow > .1)) return 'Bei trockenem Wetter'
  return ''
}

// Only an explicit choice survives a reload. Poses never own a production
// round and time can jump across a whole night without replaying scenes.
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
  function start(key, manual = true) {
    if (state.task || unavailable(state,key)) return false
    const room=places[breaks[key].place].room
    cat.step(current)
    const bedside=room==='bedroom' && (current?.room==='bedroom' ? current.bedside : cat.chairTaken)
    clear()
    let minutes = Infinity
    if (manual) state.manualLeisure=key
    else {
      const roll = random()
      minutes = roll < .2 && !lastShort ? 3+random()*2 : roll < .7 ? 5+random()*4 : 9+random()*6
      lastShort = minutes < 5
    }
    recent.unshift(key)
    recent.length = Math.min(2,recent.length)
    current = { key, ...breaks[key], room, bedside, manual, since:state.elapsed, until:state.elapsed+Math.round(minutes*60000) }
    if (bedside) current.status=({book:'Liest',doze:'Döst',sky:'Sitzt'})[key]+' am Bettrand'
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
        badWeather ??= now
        if (now-badWeather >= 20000) {
          clear()
          ready = now+60000
        }
        return
      }
      badWeather = null
      if (now < current.until) return
    }
    if (blocked || now-lastInput < 180000 || now < ready) return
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
  function restore(report) {
    const key=state.manualLeisure
    if (key===undefined) return
    delete state.manualLeisure
    if (!report.slept && typeof key==='string' && Object.hasOwn(breaks,key)) start(key)
  }
  return { input, start, stop, step, restore, cat, get current(){ return current } }
}
