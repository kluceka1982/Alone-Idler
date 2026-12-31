import { calendar } from './calendar.js'
import { weatherAt } from './weather.js'
import { clueAt, readyClue, signals, record } from './watch.js'
import { random } from '../random.js'
import { placed } from './workshop.js'

export function catAtWindow(state) {
  // Give the cat her usual routes back between the actual observations.
  if (state.journal?.map===undefined) {
    const age=state.elapsed-clueAt(state,'map')
    return age>=0 && age<60000
  }
  if (signals(state,true)!==2 || state.journal.cat!==undefined) return false
  const clue=readyClue(state)
  return clue==='glass' || clue==='cat' || state.trial===true
}
export const invitations = {
  tower: {name:'Auf die Stufe klopfen',where:'Laternenkammer',near:'laterne'},
  meadow: {name:'Grashalm bewegen',where:'Wiese',near:'bank'},
  bench: {name:'Auf die Bank klopfen',where:'Bank',near:'bank'},
  pier: {name:'Auf die Bohle klopfen',where:'Steg',near:'steg'},
  door: {name:'Ein Blatt schieben',where:'Haustür',near:'bank'},
  chair: {name:'Aufs Kissen klopfen',where:'Stube',near:'tisch'},
  window: {name:'Am Fenster locken',where:'Stube',near:'fenster'},
  yarn: {name:'Am Wollfaden ziehen',where:'Schlafzimmer',near:'sessel'},
  rug: {name:'An einer Franse zupfen',where:'Stube',near:'tisch',piece:'rug'},
  runner: {name:'Eine Franse bewegen',where:'Schlafzimmer',near:'sessel',piece:'runner'},
  curtains: {name:'Den Leinenvorhang lüften',where:'Stube',near:'fenster',piece:'curtains'},
  drapes: {name:'Am Nachtvorhang rascheln',where:'Schlafzimmer',near:'sessel',piece:'drapes'},
  basket: {name:'Die Decke glattstreichen',where:'Katzenkorb',near:'sessel',piece:'basket'},
  feeder: {name:'Auf das Vogelhäuschen zeigen',where:'Stubenfenster',near:'fenster',piece:'feeder'},
}
const habits=Object.keys(invitations).filter(k=>invitations[k].piece)

export function catRestriction(place,date,weather,state) {
  if(place==='tower' && state?.journal?.light===undefined) return 'Erst die Lampe warten'
  const piece=invitations[place]?.piece
  if(piece && !placed(state,piece)) return 'Erst aufstellen'
  if(place==='feeder' && date.season!==3) return 'Im Winter'
  const {rain,snow,storm,thunderstorm}=weather
  if(place==='dock' && (state?.built?.boathouse===undefined || date.night || date.season===3 ||
    storm || thunderstorm || rain || snow)) return 'Auf warmen Brettern'
  if (place==='arbor' && (state?.built?.arbor===undefined || storm>.5 || thunderstorm>.5)) return 'Bei ruhigem Wetter'
  if (place==='bees' && (state?.built?.hive===undefined || date.season!==1 || date.hours<7 || date.hours>=19 || rain)) return 'Im Sommer'
  if(place==='meadow' && (date.season>1 || date.night)) return 'Frühling und Sommer · 05–21 Uhr · Trocken und ruhig'
  if(['bench','pier','meadow'].includes(place)) {
    if(storm || thunderstorm || rain>.15 || snow>.2) return 'Bei ruhigem Wetter'
    if(place==='meadow' && rain) return 'Bei trockenem Wetter'
  }
  return ''
}

const coast=new Set(['meadow','bench','pier','door','camp','arbor','bees'])
const bedroom=new Set(['nap','sleep','yarn','knee','quilt','basket','runner','drapes'])
export const catRoom = place => place==='tower'?'lantern':place==='dock'?'bay':coast.has(place)?'coast':bedroom.has(place)?'bedroom':'study'

// Only island time, never a camera change, can advance the itinerary.
// A frozen watch can save the current visit and an outstanding invitation.
export function createCatLife(state,roll) {
  const rand=random(state.elapsed+731)
  roll??=()=>rand(0,9999)/10000
  let visit, pending, last=state.elapsed, nextCall=0, nextMeeting=0
  const chairBusy=scene=>scene?.place==='sessel' && !scene.bedside
  let lastModel
  function settle(place,scene,instant=false,invited=false) {
    if(place==='nap' && chairBusy(scene)) place='quilt'
    if(place==='chair' && scene?.room==='study') place=['write','chart','letters'].includes(scene.action)?'paper':'window'
    const since=state.elapsed
    const from=instant?null:visit?.place
    const duration=(3+roll()*9)*60000*(state.diorama?.tempo==='quiet'?1.5:1)
    visit={place,room:catRoom(place),since,from,invited,until:since+duration}
    pending=null
  }
  function initial(scene) {
    // Keep the familiar nap times when loading a saved watch. Once awake,
    // the cat chooses her next cushion independently of the clock.
    const clock=state.elapsed%720000
    if(clock>=480000) {
      settle('nap',scene,true)
      visit.until=state.elapsed+720000-clock
    } else settle('study',scene,true)
  }
  function choose(scene,date,weather) {
    const options=['study','nap','quilt','yarn',...habits]
    if(date.night || weather.rain || weather.snow) options.push('study','nap')
    if(date.season>=2 || weather.rain) options.push('door')
    options.push('bench','pier','meadow','meadow')
    if (state.built?.arbor!==undefined) options.push('arbor')
    if (state.built?.hive!==undefined) options.push('bees')
    if (state.built?.boathouse!==undefined) options.push('dock')
    if(state.journal?.light!==undefined) options.push('tower')
    const friends={laterne:'tower',bank:'bench',laube:'arbor',steg:'pier',bucht:'dock',haustuer:'door',sessel:scene?.bedside?'quilt':'knee',fenster:'window',
      tisch:['write','chart','letters'].includes(scene?.action)?'paper':'window'}
    const together=state.boatFishing?'dock':state.task==='fish'?'pier':friends[scene?.place]
    if(together && state.elapsed>=nextMeeting) {
      if(!catRestriction(together,date,weather,state) && visit.place!==together && roll()<.75) {
        nextMeeting=state.elapsed+(15+roll()*15)*60000
        return together
      }
    }
    const available=options.filter(key=>key!==visit.place && !catRestriction(key,date,weather,state) && !(key==='nap' && chairBusy(scene)))
    return available[Math.floor(roll()*available.length)]
  }
  function step(scene,frame) {
    const now=state.elapsed
    const away=now-last>120000
    last=now
    const forced=state.sleepSince!=null?'sleep':catAtWindow(state)?'clue':null
    if(forced) {
      if(visit?.place!==forced) settle(forced,scene,true)
      return visit
    }
    if(!visit || away || visit.place==='sleep' || visit.place==='clue') initial(scene)
    const weather=frame??weatherAt(now), date=frame?.date??calendar(now)
    const restricted=key=>catRestriction(key,date,weather,state)
    if(pending && restricted(pending.place)) pending=null
    const model=scene?.action==='rigging' && placed(state,'ship')
    if(model && lastModel!==scene && !pending && !visit.invited) settle('sails',scene)
    lastModel=model?scene:null
    const fire=state.campfire && !weather.rain && !state.task && !scene
    if(invitations[visit.place]?.piece && restricted(visit.place))
      settle(visit.room==='bedroom'?'quilt':'window',scene,true)
    else if(visit.place==='sails' && !model) settle('window',scene)
    else if(visit.place==='paper' && scene?.piece) settle('window',scene)
    else if(visit.place==='knee' && !chairBusy(scene)) settle('quilt',scene)
    else if(visit.place==='camp' && !fire) settle(weather.rain?'door':'study',scene)
    else if(visit.place==='chair' && scene?.room==='study') settle('window',scene)
    else if(!pending && !visit.invited && visit.place!=='arbor' && weather.rain>.1 &&
      state.journal?.drySeat===undefined && !restricted('arbor')) settle('arbor',scene)
    else if(['coast','bay'].includes(visit.room) && restricted(visit.place)) settle('door',scene)
    else if(visit.place==='door' && ['bench','pier'].includes(visit.from) &&
      scene?.key==='shelter' && now-scene.since>=1800 && !pending) settle('window',scene)
    else if(now>=visit.until && visit.place!=='camp') settle(choose(scene,date,weather),scene)
    else if(pending && now>=pending.at) {
      settle(pending.place,scene,false,true)
    }
    if(visit.place==='tower' && now-visit.since>=12000 && state.journal?.light!==undefined) {
      const together=scene?.room==='lantern' && now-scene.since>=12000
      if(together && scene.action==='read' && !placed(state,'towerChair') && !placed(state,'towerBasket')) record(state,'takenSeat')
      else if(together && (scene.action==='storm' || scene.action==='tea') && Math.max(weather.storm,weather.thunderstorm)>.35)
        record(state,'stormPaws')
      else if(state.light && now-visit.since>=28000 && !['read','tea','write','storm'].includes(scene?.action))
        record(state,'chaseSpark')
    }
    if(visit.place==='yarn' && now-visit.since>41000 && chairBusy(scene) && scene.action==='read') settle('knee',scene)
    if(visit.place==='paper' && now-visit.since>48000) settle('window',scene)
    if(fire && !visit.invited && !pending && visit.place!=='camp') settle('camp',scene)
    if(visit.place==='arbor' && weather.rain>.1 && now-visit.since>=5000 && state.journal?.drySeat===undefined &&
        weatherAt(now).rain>.1) record(state,'drySeat')
    return visit
  }
  function invite(place,scene) {
    if(!Object.hasOwn(invitations,place)) return
    step(scene)
    if(visit.place==='clue') return state.journal?.map===undefined ?
      'Die Katze schaut zur alten Seekarte.' : 'Die Katze hat etwas am Stubenfenster entdeckt.'
    if(visit.place==='sleep') return 'Die Katze schläft im Sessel.'
    if(pending || state.elapsed<nextCall) return 'Einmal locken genügt. Die Katze entscheidet selbst.'
    const reason=catRestriction(place,calendar(state.elapsed),weatherAt(state.elapsed),state)
    if(reason) return reason
    nextCall=state.elapsed+60000
    const sleeping=['nap','quilt','camp','basket'].includes(visit.place)
    const chance=roll()
    if(chance<(sleeping ? .4 : .12)) return sleeping?'Die Katze schläft weiter.':'Die Katze bleibt lieber, wo sie ist.'
    const delay=chance<(sleeping ? .68 : .36)?12000+roll()*20000:0
    pending={place,at:state.elapsed+delay}
    if(!delay) step(scene)
    return delay?'Vielleicht kommt sie gleich.':'Die Katze hat dich gehört.'
  }
  function restore(saved, scene) {
    const known = key => typeof key === 'string' && (Object.hasOwn(invitations,key) ||
      ['study','nap','quilt','paper','sails','camp','knee','sleep','clue','arbor','bees','dock'].includes(key))
    const v = saved?.visit
    if (!known(v?.place) || !Number.isSafeInteger(v.since) || v.since < 0 ||
        v.since > state.elapsed || !Number.isFinite(v.until)) return
    visit = {place:v.place, room:catRoom(v.place), since:v.since, until:v.until,
      from:known(v.from) ? v.from : null, invited:v.invited===true}
    if (known(saved.pending?.place) && Number.isFinite(saved.pending.at)) pending=saved.pending
    if (Number.isFinite(saved.nextCall)) nextCall=saved.nextCall
    if (Number.isFinite(saved.nextMeeting)) nextMeeting=saved.nextMeeting
    lastModel=scene
  }
  step()
  return {step,invite,restore,snapshot:()=>({visit,pending,nextCall,nextMeeting}),
    get visit(){return visit},get chairTaken(){return visit.place==='nap' || visit.place==='sleep'}}
}
