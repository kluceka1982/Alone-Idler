import { calendar } from './calendar.js'
import { weatherAt } from './weather.js'
import { signals } from './watch.js'
import { random } from '../random.js'

export const catAtWindow = state => signals(state,true)===2 && state.journal.cat===undefined
export const invitations = {
  meadow: {name:'Grashalm bewegen',where:'Wiese',near:'bank'},
  bench: {name:'Auf die Bank klopfen',where:'Bank',near:'bank'},
  pier: {name:'Auf die Bohle klopfen',where:'Steg',near:'steg'},
  door: {name:'Ein Blatt schieben',where:'Haustür',near:'bank'},
  chair: {name:'Aufs Kissen klopfen',where:'Stube',near:'tisch'},
  window: {name:'Am Fenster locken',where:'Stube',near:'fenster'},
  yarn: {name:'Am Wollfaden ziehen',where:'Schlafzimmer',near:'sessel'},
}

export function catRestriction(place,date,weather) {
  const {rain,snow,storm,thunderstorm}=weather
  if(place==='meadow' && (date.season>1 || date.night)) return 'Tagsüber im Frühling und Sommer'
  if(['bench','pier','meadow'].includes(place)) {
    if(storm || thunderstorm || rain>.15 || snow>.2) return 'Bei ruhigem Wetter'
    if(place==='meadow' && rain) return 'Bei trockenem Wetter'
  }
  return ''
}

const coast=new Set(['meadow','bench','pier','door','camp'])
const bedroom=new Set(['nap','sleep','yarn','knee','quilt'])
export const catRoom = place => coast.has(place)?'coast':bedroom.has(place)?'bedroom':'study'

// The itinerary lives outside the save. Only island time, never a camera
// change, can advance it. The cat uses its own random stream.
export function createCatLife(state,roll) {
  const rand=random(state.elapsed+731)
  roll??=()=>rand(0,9999)/10000
  let visit, pending, last=state.elapsed, nextCall=0, nextMeeting=0
  const chairBusy=scene=>scene?.room==='bedroom' && !scene.bedside
  function settle(place,scene,instant=false,invited=false) {
    if(place==='nap' && chairBusy(scene)) place='quilt'
    if(place==='chair' && scene?.room==='study') place=['write','chart','letters'].includes(scene.action)?'paper':'window'
    const since=state.elapsed
    const from=instant?null:visit?.place
    const duration=(3+roll()*9)*60000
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
    const options=['study','nap','quilt','yarn']
    if(date.night || weather.rain || weather.snow) options.push('study','nap')
    if(date.season>=2 || weather.rain) options.push('door')
    options.push('bench','pier','meadow','meadow')
    const friends={bank:'bench',steg:'pier',sessel:scene?.bedside?'quilt':'knee',fenster:'window',tisch:scene?.action==='tea'?'window':'paper'}
    const together=state.task==='fish'?'pier':friends[scene?.place]
    if(together && state.elapsed>=nextMeeting) {
      if(!catRestriction(together,date,weather) && visit.place!==together && roll()<.75) {
        nextMeeting=state.elapsed+(15+roll()*15)*60000
        return together
      }
    }
    const available=options.filter(key=>key!==visit.place && !catRestriction(key,date,weather) && !(key==='nap' && chairBusy(scene)))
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
    const fire=state.campfire && !weather.rain && !state.task && !scene
    if(visit.place==='camp' && !fire) settle(weather.rain?'door':'study',scene)
    else if(visit.place==='chair' && scene?.room==='study') settle('window',scene)
    else if(visit.room==='coast' && catRestriction(visit.place,date,weather)) settle('door',scene)
    else if(now>=visit.until && visit.place!=='camp') settle(choose(scene,date,weather),scene)
    else if(pending && now>=pending.at) {
      if(!catRestriction(pending.place,date,weather)) settle(pending.place,scene,false,true)
      pending=null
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
    const reason=catRestriction(place,calendar(state.elapsed),weatherAt(state.elapsed))
    if(reason) return reason
    nextCall=state.elapsed+60000
    const sleeping=visit.place==='nap' || visit.place==='quilt' || visit.place==='camp'
    const chance=roll()
    if(chance<(sleeping ? .4 : .12)) return sleeping?'Die Katze schläft weiter.':'Die Katze bleibt lieber, wo sie ist.'
    const delay=chance<(sleeping ? .68 : .36)?12000+roll()*20000:0
    pending={place,at:state.elapsed+delay}
    if(!delay) step(scene)
    return delay?'Vielleicht kommt sie gleich.':'Die Katze hat dich gehört.'
  }
  step()
  return {step,invite,get visit(){return visit},get chairTaken(){return visit.place==='nap' || visit.place==='sleep'}}
}
