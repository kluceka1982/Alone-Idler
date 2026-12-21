import { calendar } from './calendar.js'
import { weatherAt } from './weather.js'
import { signals } from './watch.js'
import { random } from '../random.js'
import { placed } from './workshop.js'

export const catAtWindow = state => signals(state,true)===2 && state.journal.cat===undefined
export const invitations = {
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
  feeder: {name:'Auf die Vögel zeigen',where:'Stubenfenster',near:'fenster',piece:'feeder'},
}
const habits=Object.keys(invitations).filter(k=>invitations[k].piece)

export function catRestriction(place,date,weather,state) {
  const piece=invitations[place]?.piece
  if(piece && !placed(state,piece)) return 'Erst aufstellen'
  if(place==='feeder' && date.season!==3) return 'Im Winter'
  const {rain,snow,storm,thunderstorm}=weather
  if(place==='meadow' && (date.season>1 || date.night)) return 'Tagsüber im Frühling und Sommer'
  if(['bench','pier','meadow'].includes(place)) {
    if(storm || thunderstorm || rain>.15 || snow>.2) return 'Bei ruhigem Wetter'
    if(place==='meadow' && rain) return 'Bei trockenem Wetter'
  }
  return ''
}

const coast=new Set(['meadow','bench','pier','door','camp'])
const bedroom=new Set(['nap','sleep','yarn','knee','quilt','basket','runner','drapes'])
export const catRoom = place => coast.has(place)?'coast':bedroom.has(place)?'bedroom':'study'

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
    const friends={bank:'bench',steg:'pier',haustuer:'door',sessel:scene?.bedside?'quilt':'knee',fenster:'window',
      tisch:['write','chart','letters'].includes(scene?.action)?'paper':'window'}
    const together=state.task==='fish'?'pier':friends[scene?.place]
    if(together && state.elapsed>=nextMeeting) {
      if(!catRestriction(together,date,weather) && visit.place!==together && roll()<.75) {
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
    else if(visit.room==='coast' && catRestriction(visit.place,date,weather)) settle('door',scene)
    else if(visit.place==='door' && ['bench','pier'].includes(visit.from) &&
      scene?.key==='shelter' && now-scene.since>=1800 && !pending) settle('window',scene)
    else if(now>=visit.until && visit.place!=='camp') settle(choose(scene,date,weather),scene)
    else if(pending && now>=pending.at) {
      settle(pending.place,scene,false,true)
    }
    if(visit.place==='yarn' && now-visit.since>41000 && chairBusy(scene) && scene.action==='read') settle('knee',scene)
    if(visit.place==='paper' && now-visit.since>48000) settle('window',scene)
    if(fire && !visit.invited && !pending && visit.place!=='camp') settle('camp',scene)
    return visit
  }
  function invite(place,scene) {
    if(!Object.hasOwn(invitations,place)) return
    step(scene)
    if(visit.place==='clue') return 'Die Katze hat etwas am Stubenfenster entdeckt.'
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
      ['study','nap','quilt','paper','sails','camp','knee','sleep','clue'].includes(key))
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
