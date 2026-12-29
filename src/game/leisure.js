import { hasBook, lanternOpen, observationTime } from './lantern.js'
import { weatherAt } from './weather.js'
import { wouldSleep } from './rest.js'
import { createCatLife } from './catLife.js'
import { calendar, daylightAt } from './calendar.js'
import { placed } from './workshop.js'
import { bayObservation, calm, stayDuration, sunset } from './bay.js'
import { investigate, nextStep } from './chapters.js'
import { cliffsOpen, nightSky, starAt } from './cliffs.js'

export const places = {
  bank: { room:'coast', name:'Bank vor dem Haus' },
  laube: { room:'coast', name:'Überdachte Sitzbank', project:'arbor' },
  steg: { room:'coast', name:'Am Steg' },
  bucht: { room:'bay', name:'Die kleine Bucht', project:'landing' },
  laterne: { room:'lantern', name:'Laternenkammer' },
  galerie: { room:'coast', name:'Turmgalerie' },
  klippen: { room:'coast', name:'Auf den Klippen' },
  waldweg: { room:'coast', name:'Waldweg' },
  hoehe: { room:'cliffs', name:'Obere Klippen' },
  garten: { room:'coast', name:'Garten' },
  haustuer: { room:'coast', name:'Unter dem Vordach' },
  kiefern: { room:'coast', name:'Zwischen den Kiefern', piece:'hammock' },
  tisch: { room:'study', name:'Schreibtisch' },
  fenster: { room:'study', name:'Stubenfenster' },
  ofen: { room:'study', name:'Stubenofen' },
  sessel: { room:'bedroom', name:'Roter Sessel' },
  schaukelstuhl: { room:'bedroom', name:'Schaukelstuhl', piece:'rocker' },
}

export const breaks = {
  bench: { place:'bank', action:'sit', name:'Hinsetzen', status:'Auf der Bank' },
  benchPipe: { place:'bank', action:'pipe', name:'Pfeife rauchen', status:'Pfeife · Bank' },
  tea: { place:'bank', action:'tea', name:'Tee trinken', status:'Trinkt Tee' },
  mint: { place:'bank', action:'tea', name:'Minztee trinken', status:'Trinkt Minztee', project:'herbs', cup:'#619e65' },
  balm: { place:'tisch', action:'tea', name:'Melissentee trinken', status:'Trinkt Melissentee', project:'herbs' },
  covered: { place:'laube', action:'sit', name:'Unter dem Dach ausruhen', status:'Unter dem Dach' },
  coveredRead: { place:'laube', action:'read', name:'Im Trockenen lesen', status:'Liest unter dem Dach' },
  coveredTea: { place:'laube', action:'tea', name:'Melissentee trinken', status:'Trinkt Melissentee', project:'herbs', cup:'#d2aa4c' },
  read: { place:'bank', action:'read', name:'Draußen lesen', status:'Liest draußen' },
  jetty: { place:'steg', action:'sit', name:'Beine baumeln lassen', status:'Am Steg' },
  jettyPipe: { place:'steg', action:'pipe', name:'Pfeife rauchen', status:'Pfeife · Steg' },
  breakwaterWatch: { place:'bucht', project:'breakwater', action:'breakwater', name:'Am Wellenbrecher beobachten', status:'Am Wellenbrecher' },
  quay: { place:'bucht', action:'landing', name:'Am Anleger sitzen', status:'Am Anleger' },
  boatshed: { place:'bucht', project:'boathouse', action:'boathouse', name:'Im Bootshaus verweilen', status:'Im Bootshaus' },
  drift: { place:'bucht', project:'rowboat', action:'rowboat', name:'Treiben lassen', status:'Treibend vor der Küste' },
  salvage: { place:'bucht', project:'rowboat', action:'rowboat', name:'Treibgut bergen', status:'Sucht Treibgut' },
  lookBack: { place:'bucht', project:'rowboat', action:'rowboat', name:'Zur Insel schauen', status:'Blick zum Turm' },
  sunsetRow: { place:'bucht', project:'rowboat', action:'rowboat', name:'Bei Sonnenuntergang rudern', status:'Rudert bei Sonnenuntergang' },
  seaWatch: { place:'laterne', action:'lookout', name:'Über das Meer schauen', status:'Am Geländer' },
  polish: { place:'laterne', action:'polish', name:'Das Glas polieren', status:'Poliert das Glas' },
  gears: { place:'laterne', action:'gears', name:'Dem Uhrwerk zusehen', status:'Am Uhrwerk', book:true },
  towerRead: { place:'laterne', action:'read', name:'Im Turm lesen', status:'Liest im Turm', seat:true },
  towerTea: { place:'laterne', action:'tea', name:'Tee bei der Laterne trinken', status:'Tee bei der Laterne', seat:true },
  stormWatch: { place:'laterne', action:'storm', name:'Im Sturm wachen', status:'Sturmwache' },
  towerStars: { place:'laterne', action:'stars', name:'Sterne durch das Glas betrachten', status:'Blick zum Sternenhimmel' },
  towerWrite: { place:'laterne', action:'write', name:'Beobachtungen eintragen', status:'Schreibt im Beobachtungsbuch', book:true },
  aimScope: { place:'laterne', action:'aim', name:'Das Fernrohr ausrichten', status:'Richtet das Fernrohr aus', piece:'scopeMount', fallback:'seaWatch' },
  lookout: { place:'galerie', action:'lookout', name:'Ausschau halten', status:'Auf der Galerie' },
  binoculars: { place:'galerie', action:'binoculars', name:'Ein Schiff durchs Fernglas verfolgen', status:'Am Fernglas' },
  stars: { place:'klippen', action:'stars', name:'Sterne betrachten', status:'Schaut zu den Sternen' },
  vista: { place:'hoehe', action:'lookout', name:'Über die Insel schauen', status:'Auf den oberen Klippen' },
  listenBell: { place:'hoehe', project:'fogBell', action:'fogBell', name:'Die Nebelglocke läuten', status:'Am Glockenstuhl' },
  telescope: { place:'hoehe', project:'observatory', action:'observatory', name:'Die Kuppel öffnen und Sterne suchen', status:'Am Fernrohr' },
  harmonica: { place:'klippen', action:'harmonica', name:'Mundharmonika spielen', status:'Spielt Mundharmonika' },
  walk: { place:'waldweg', action:'walk', name:'Spazieren gehen', status:'Auf dem Waldweg' },
  carve: { place:'waldweg', action:'carve', name:'Auf dem Baumstumpf schnitzen', status:'Schnitzt am Waldweg' },
  blossoms: { place:'garten', action:'blossoms', name:'Blüten betrachten', status:'Bei den Blüten' },
  shower: { place:'haustuer', action:'shower', name:'Dem Regen lauschen', status:'Unter dem Vordach' },
  write: { place:'tisch', action:'write', name:'Einen Brief schreiben', status:'Schreibt einen Brief' },
  letters: { place:'tisch', action:'letters', name:'Alte Briefe lesen', status:'Liest Briefe' },
  chart: { place:'tisch', action:'chart', name:'Seekarte studieren', status:'Studiert die Karte' },
  deskTea: { place:'tisch', action:'tea', name:'Tee trinken', status:'Tee in der Stube' },
  watch: { place:'fenster', action:'watch', name:'Nach Schiffen Ausschau halten', status:'Am Fenster' },
  warm: { place:'ofen', action:'warm', name:'Hände wärmen', status:'Am Stubenofen' },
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

export const retreatDelay = 20000
export const pipeDuration = 120000
export const harmonicaPeriod = 168

function exposed({rain,storm,thunderstorm}) {
  if (storm > .5 || thunderstorm > .5) return 'Nach dem Sturm'
  return rain > .4 ? 'Nach dem Regen' : ''
}

export function builtForBreak(state,item) {
  if(item.place==='laterne' || item.room==='lantern' || item.near==='laterne') {
    if(item.seat && placed(state,'paddedSeat')) return lanternOpen(state)
    return item.book || item.seat?hasBook(state):lanternOpen(state)
  }
  if((item.place==='hoehe' || item.room==='cliffs') && !cliffsOpen(state)) return false
  const ready=key=>!key || state.built?.[key]!==undefined
  return ready(item.project) && ready(places[item.place]?.project)
}

export function unavailable(state, key, weather = weatherAt(state.elapsed)) {
  if (state.sleepSince != null || wouldSleep(state)) return 'Schlafenszeit'
  const { action, place, piece } = breaks[key]
  if (!builtForBreak(state,breaks[key])) return 'Erst bauen'
  if (piece && !placed(state,piece)) return 'Erst aufstellen'
  if (key==='lamplight' && calendar(state.elapsed).hours<17) return '17–24 Uhr'
  if (key==='stormWatch' && Math.max(weather.storm??0,weather.thunderstorm??0)<.35) return 'Bei Sturm'
  if (key==='towerStars' && !nightSky(calendar(state.elapsed),weather)) return 'Klare Nacht · 21–05 Uhr'
  if (place==='hoehe') {
    if(key==='telescope') return nightSky(calendar(state.elapsed),weather)?'':'Klare Nacht · 21–05 Uhr'
    return weather.storm>.5 || weather.thunderstorm>.5?'Nach dem Sturm':''
  }
  if (place==='bucht') {
    if (key==='boatshed') return ''
    if (key==='quay' || key==='breakwaterWatch') return exposed(weather)
    if (!calm(weather)) return 'Bei ruhiger See'
    if (key==='sunsetRow' && !sunset(calendar(state.elapsed))) return 'Bei Sonnenuntergang'
    return ''
  }
  if (places[place].room !== 'coast') return ''
  const { rain, snow, fog, clouds } = weather
  if (key==='blossoms' && !state.plot) return 'Erst ein Gartenbeet anlegen'
  if (place==='laube') return weather.storm>.5 || weather.thunderstorm>.5 ? 'Nach dem Sturm' : ''
  if (key==='shower') {
    if (weather.storm>.5 || weather.thunderstorm>.5) return 'Nach dem Sturm'
    return rain>.1 ? '' : 'Bei mehr als Nieselregen'
  }
  const closed=exposed(weather)
  if (closed) return closed
  if (key==='stars' || key==='binoculars') {
    const {hours,extension}=calendar(state.elapsed)
    const {moonAlpha,sunAlpha}=daylightAt(hours,extension)
    const hazy=fog>.3 || rain>.1 || snow>.1
    if (key==='stars' && (moonAlpha<1 || clouds>.75 || hazy)) return 'Bei Dunkelheit und klarem Himmel'
    if (key==='binoculars' && (!sunAlpha || hazy)) return 'Bei Tageslicht und guter Sicht'
  }
  if (key==='hammock') {
    const {season,hours}=calendar(state.elapsed)
    if (season>1 || hours<10 || hours>=18 || rain || snow || weather.fog || weather.wet>.25)
      return 'Frühling und Sommer · 10–18 Uhr · Trockener Boden, kein Regen oder Nebel'
  }
  if (['read','pipe','carve','harmonica'].includes(action) && (rain > .1 || snow > .1)) return 'Bei trockenem Wetter'
  return ''
}

// The hammock follows the open trail but keeps its dry-weather rules.
function breakRoom(state,key) {
  return key==='hammock' && cliffsOpen(state)?'cliffs':places[breaks[key].place].room
}

// Poses never own a production round. Only a frozen watch needs the exact
// timing of a pastime when the browser is closed.
export function createLeisure(state, random = Math.random) {
  const cat=createCatLife(state)
  let current = null, lastInput = state.elapsed, ready = 0, shelter = null
  let working = !!state.task, lastShort = false
  const recent = []
  const input = () => { lastInput = state.elapsed }
  function clear() {
    if (current?.manual) delete state.manualLeisure
    current = null
  }
  // The window replaces the idle bench, even with automatic leisure off.
  // A brief clearing must not send him straight back outdoors.
  function rest(weather, retreat=false) {
    const now=state.elapsed
    if (state.task || state.sleepSince!=null || (state.campfire && !weather.rain)) shelter=null
    else if (retreat || exposed(weather)) {
      shelter ??= { ...breaks.watch, key:'shelter', room:'study', since:now }
      shelter.status=exposed(weather) || weather.rain>.1 || weather.snow>.1 ? 'Schutz am Fenster' : breaks.watch.status
      shelter.clearSince=null
    } else if (shelter) {
      if (weather.rain>.1 || weather.snow>.1) shelter.clearSince=null
      else shelter.clearSince ??= now
      if (shelter.clearSince!=null && now-shelter.clearSince>=60000) shelter=null
    }
  }
  function start(key, manual = true, saved, badWeather, restoring=false) {
    if (state.task || (badWeather==null ? unavailable(state,key) : !builtForBreak(state,breaks[key]))) return false
    const room=breakRoom(state,key)
    const sit=saved ? saved.sit===true : current?.place!==breaks[key].place
    const launched=current?.launched
    cat.step(current)
    const bedside=saved ? saved.bedside===true : key==='lamplight' || (breaks[key].place==='sessel' &&
      (current?.place==='sessel' && current.key!=='lamplight' ? current.bedside : cat.chairTaken))
    clear()
    shelter=null
    let minutes = Infinity
    if (manual) state.manualLeisure=key
    else {
      const roll = random()
      const {rain,fog}=weatherAt(state.elapsed)
      const linger=key==='warm' || rain>.1 || fog>.35
      const short=linger ? .1 : .2
      const long=linger ? .4 : .7
      minutes = roll < short && !lastShort ? 3+random()*2 : roll < long ? 5+random()*4 : 9+random()*6
      lastShort = minutes < 5
      if (state.diorama?.tempo==='quiet') minutes*=1.6
    }
    recent.unshift(key)
    recent.length = Math.min(2,recent.length)
    current = { key, ...breaks[key], room, bedside, manual, sit, tempo:state.diorama?.tempo, badWeather,
      since:state.elapsed, until:state.elapsed+Math.round(minutes*60000) }
    if(current.action==='rowboat') current.launched=launched ?? current.since
    if (manual && !restoring && current.action==='rowboat') {
      const step=nextStep(state)
      if(step?.activity===key) investigate(state,step.key,false,true,key)
    }
    if (bedside && key!=='lamplight') current.status=({book:'Liest',doze:'Döst',sky:'Sitzt'})[key]+' am Bettrand'
    cat.step(current)
    return true
  }
  function stop() {
    input()
    clear()
    rest(weatherAt(state.elapsed))
  }
  function step(blocked, report = {}, room = 'coast') {
    cat.step(current ?? shelter)
    const now = state.elapsed
    if (working && !state.task) ready = now - (report.idle || 0) + 20000 + random()*20000
    working = !!state.task
    if (report.slept || working || state.sleepSince != null) {
      clear()
      shelter=null
      if (working || state.sleepSince != null) return
    }
    const weather = weatherAt(now)
    if (state.autoLeisure === false && !current?.manual) clear()
    if (current) {
      current.room=breakRoom(state,current.key)
      if (unavailable(state,current.key,weather)) {
        if (current.piece && (!placed(state,current.piece) || places[current.place].room!=='coast')) {
          if (!start(current.fallback,current.manual)) stop()
          return
        }
        current.badWeather ??= now
        if(current.key==='binoculars') current.seekCover=!!exposed(weather)
        if (now-current.badWeather >= retreatDelay) {
          // A passing ship can disappear in the fog without closing the gallery.
          if (current.key==='binoculars' && !unavailable(state,'lookout',weather)) {
            start('lookout',current.manual)
            return
          }
          const needsRoof=current.key!=='stars' && current.key!=='shower'
          clear()
          rest(weather,needsRoof)
          ready=now+60000
        }
        return
      }
      // Rewind the walk only. Availability, observations and the next
      // interruption all use the original activity clock.
      if (current.badWeather!=null && current.action!=='rowboat' && state.motion) {
        current.resume={from:current.badWeather,at:now}
      }
      current.badWeather = undefined
      if (current.resume && now-current.resume.at>=current.resume.at-current.resume.from) {
        if(current.action==='walk') current.walkPause=(current.walkPause??0)+2*(current.resume.at-current.resume.from)
        delete current.resume
      }
      if(current.key==='polish' && state.horizon.notch.length===2 &&
        now-Math.max(current.since,state.horizon.notch[1])>=observationTime) {
        state.horizon.notch.push(now)
        report.anchor=true
      }
      if(current.key==='telescope' && now-current.since>=12000) {
        const key=starAt(calendar(now))
        state.journal??={}
        if(state.journal[key]===undefined) {
          state.journal[key]=now
          report.cliffNote=key
        }
      }
      if (current.room==='bay') {
        if (current.key==='boatshed' && now-current.since>=stayDuration &&
            state.journal?.boatMark===undefined && investigate(state,'boatMark',false,true,'boatshed'))
          report.bayNote='boatMark'
        if (!current.found) {
          current.found=bayObservation(state,current)
          if(current.found) report.bayNote=current.found
        }
      }
      if (current.action==='pipe' && now-current.since>=pipeDuration) {
        const key=current.place==='bank'?'bench':'jetty'
        Object.assign(current,breaks[key],{key})
        if (current.manual) state.manualLeisure=key
      }
      if (now < current.until) return
    } else {
      rest(weather)
      if (state.autoLeisure===false) return
    }
    if (blocked || now-lastInput < (state.diorama?.delay??3)*60000 || now < ready) return
    // Leave the campfire and its cat together until the last ember.
    if (state.campfire) {
      if (!current?.manual) clear()
      return
    }
    const choices = Object.keys(breaks).filter(k => !recent.includes(k) && k!=='listenBell' &&
      !(shelter && places[breaks[k].place].room==='coast' && k!=='shower' && breaks[k].place!=='laube') && !unavailable(state,k,weather))
    if (!choices.length) {
      ready = now+60000
      return
    }
    const visible = choices.filter(k => breakRoom(state,k)===room)
    const candidates = visible.length ? visible : choices
    const nearby = candidates.filter(k => breaks[k].place === current?.place)
    const pool = nearby.length && random() < .5 ? nearby : candidates
    start(pool[Math.floor(random()*pool.length)],false)
  }
  function snapshot() {
    const activity=current && {key:current.key, since:current.since, until:current.until, bedside:current.bedside, sit:current.sit}
    if(current?.resume) activity.resume=current.resume
    if(current?.walkPause) activity.walkPause=current.walkPause
    if(current?.action==='rowboat') Object.assign(activity,{launched:current.launched,found:current.found})
    return {activity,cat:cat.snapshot(),lastInput,ready,badWeather:current?.badWeather,shelter}
  }
  function restore(report) {
    const frozenWatch=state.sharedTime || state.paused
    const snapshot=state.frozenScene
    // On a running clock only resume the part of the return still owed.
    const returning=breaks[snapshot?.activity?.key]?.action==='rowboat' &&
      Number.isSafeInteger(snapshot.badWeather) && state.elapsed-snapshot.badWeather<retreatDelay
    const saved=(frozenWatch || returning) && snapshot
    delete state.frozenScene
    const activity=saved?.activity
    const manual=state.manualLeisure!==undefined
    const key=state.manualLeisure ?? activity?.key
    delete state.manualLeisure
    const valid=at=>Number.isSafeInteger(at) && at>=0 && at<=state.elapsed
    const frozen=activity?.key===key && valid(activity?.since)
    const item=breaks[key]
    const retreat=frozen && valid(saved.badWeather) && saved.badWeather>=activity.since &&
      state.elapsed-saved.badWeather<retreatDelay && (places[item?.place]?.room==='coast' || item?.action==='rowboat') &&
      !state.task && state.sleepSince==null && (!item.piece || placed(state,item.piece))
    if (!report.slept && typeof key==='string' && Object.hasOwn(breaks,key) &&
        start(key,manual,activity,retreat?saved.badWeather:undefined,true) && frozen) {
      current.since=activity.since
      const resume=activity.resume
      if(frozenWatch && !retreat && valid(resume?.from) && valid(resume.at) &&
          resume.from>=current.since && resume.at-resume.from<retreatDelay &&
          state.elapsed-resume.at<resume.at-resume.from) {
        current.resume={from:resume.from,at:resume.at}
      }
      if(current.action==='walk' && valid(activity.walkPause) && activity.walkPause<=state.elapsed-current.since)
        current.walkPause=activity.walkPause
      if(current.action==='rowboat') {
        current.launched=valid(activity.launched)?Math.min(activity.launched,current.since):current.since
        if(state.journal?.[activity.found]>=current.since) current.found=activity.found
      }
      if (!manual && Number.isFinite(activity.until)) current.until=activity.until
    }
    if (saved && frozenWatch) {
      if (Number.isFinite(saved.lastInput)) lastInput=saved.lastInput
      if (Number.isFinite(saved.ready)) ready=saved.ready
      if (!current && valid(saved.shelter?.since)) {
        rest(weatherAt(state.elapsed),true)
        if (shelter) {
          shelter.since=saved.shelter.since
          if (valid(saved.shelter.clearSince)) shelter.clearSince=saved.shelter.clearSince
        }
      }
      cat.restore(saved.cat,current ?? shelter)
    }
    if (!current) rest(weatherAt(state.elapsed))
  }
  return { input, start, stop, step, restore, snapshot, cat,
    get current(){ return current }, get scene(){ return current ?? shelter } }
}
