import { lanternOpen } from './game/lantern.js'
import { breaks, places, unavailable, builtForBreak } from './game/leisure.js'
import { invitations, catRestriction } from './game/catLife.js'
import { calendar } from './game/calendar.js'
import { weatherAt } from './game/weather.js'
import { calm } from './game/bay.js'
import { cliffsOpen } from './game/cliffs.js'
import { isFull, tasks } from './game/rules.js'
import { icon } from './art/icons.js'
import { furnishingIcon } from './art/furnishings.js'
import { placed } from './game/workshop.js'

const rowingHours=['17:30–19:30 Uhr','19–21 Uhr','17:30–19:30 Uhr','16–18 Uhr']

export function pastimeIcon({action,place,piece}) {
  if(place==='laterne') return icon(({polish:'lantern',gears:'lantern',storm:'lookout',aim:'binoculars'})[action]??action)
  if(piece) return furnishingIcon(piece)
  return icon(action==='sit' ? (place==='steg'?'pier':'seat') : action)
}

export function taskTabs(active) {
  return '<div class="sections duty-tabs">'+
    '<button data-duty="tasks" aria-pressed="'+(active==='tasks')+'">Arbeit &amp; Ruhe</button>'+
    '<button data-duty="leisure" aria-pressed="'+(active==='leisure')+'">Freizeit</button></div>'
}

export function leisureMenu(cards,state,actions,invite) {
  const { leisure,view } = actions
  let place, last, projects, list
  const visible=item=>(!item.piece || placed(state,item.piece)) && builtForBreak(state,item)
  function cats() {
    const buttons=Object.entries(invitations).filter(([key,item])=>visible(item) &&
      (!place || item.near===place || (key==='door' && place==='haustuer')))
    if(!buttons.length) return ''
    return '<div class="pastimes" role="group" aria-label="Katze einladen"><h3>Katze einladen</h3>'+
      buttons.map(([key,item])=>'<button data-invite="'+key+'">'+icon('paw')+'<span><span></span><small></small></span></button>').join('')+
      '<p>Einmal locken genügt. Sie kommt gleich, später oder bleibt liegen. Deine Arbeit läuft weiter.</p></div>'
  }
  function group(id) {
    if (!visible(places[id])) return ''
    const options = Object.entries(breaks).filter(([,item])=>item.place===id && visible(item))
    if(!options.length) return ''
    return '<div class="pastimes" role="group" aria-label="'+places[id].name+'"><h3 data-place="'+id+'">'+places[id].name+'</h3>'+
      (['galerie','hoehe'].includes(id) && lanternOpen(state)?'<button data-lantern>'+icon('lantern')+'Laternenkammer</button>':'')+
      (place==='steg'?'<button data-jetty></button>':'')+
      (place==='waldweg'?'<button data-chop></button>':'')+
      (id==='steg' && state.built.landing!==undefined?'<button data-bay>'+icon('landing')+'Zur kleinen Bucht</button>':'')+
      (id==='waldweg' && cliffsOpen(state)?'<button data-cliffs>'+icon('observatory')+'Zu den oberen Klippen</button>':'')+
      (id==='bucht' && state.built.rowboat!==undefined?'<button data-boat-fish></button>':'')+
      (place==='tisch'?'<button data-diary>Tagebuch öffnen</button>':'')+
      options.map(([key,item])=>'<button data-break="'+key+'" aria-describedby="pause-note">'+pastimeIcon(item)+
        '<span>'+item.name+'<small></small></span></button>').join('')+
      (id==='bucht' && state.built.rowboat!==undefined?'<p>Treibgut kannst du bei ruhiger See bergen. Bei Hochwasser oder Vollmond lohnt sich ein zweiter Blick.</p>':'')+
      (id==='bucht' && state.built.breakwater!==undefined?'<p>Bei Niedrigwasser und Hochwasser lohnt sich ein Blick zwischen die Steine am Wellenbrecher.</p>':'')+
      (id==='hoehe' && state.built.observatory!==undefined?'<p>In klaren Nächten siehst du von 21 bis 24 Uhr, von 0 bis 3 Uhr und von 3 bis 5 Uhr jeweils ein anderes Sternbild.</p>':'')+'</div>'
  }
  function render(tab) {
    projects=Object.keys(state.built).length
    const delay=state.diorama?.delay??3
    place = tab === 'leisure' ? null : tab
    last = null
    cards.dataset.layout = place ? 'place' : 'leisure'
    const content = '<p id="pause-note" hidden></p>'+
      (place ? group(place) :
        '<div class="break-views"><button data-coast>Zur Küste</button><button data-study>Zur Stube</button>'+
        '<button data-bedroom>Zum Schlafzimmer</button><button data-stop>Freizeit beenden</button></div>'+
        Object.keys(places).map(group).join(''))+cats()+
      '<div class="break-tools">'+
      (place ? '<button data-stop>Freizeit beenden</button><button data-duty="leisure">Alle Freizeitangebote</button>' :
        '<label><input id="auto-leisure" type="checkbox"> Automatischer Inselalltag</label>'+
        '<p>Nach '+delay+(delay===1?' Minute':' Minuten')+' ohne Eingabe wählt der freie Wärter selbst eine Pause. Wartezeit und Tempo stellst du im Spielmenü unter „Diorama“ ein.</p>')+
      '</div>'
    cards.innerHTML = place ? content : taskTabs(tab)+'<div class="card-list">'+content+'</div>'
    list = place ? cards : cards.querySelector('.card-list')
    const toggle=cards.querySelector('#auto-leisure')
    if (toggle) {
      toggle.checked=state.autoLeisure!==false
      toggle.onchange=()=>{
        state.autoLeisure=toggle.checked
        leisure.step(true)
        actions.save()
      }
    }
    refresh()
    cards.scrollTop=0
  }
  function refresh() {
    if(projects!==Object.keys(state.built).length) {
      const top=list.scrollTop
      render(place??'leisure')
      list.scrollTop=top
      return
    }
    const weather=weatherAt(state.elapsed)
    const reasons=Object.fromEntries(Object.keys(breaks).map(key=>[key,unavailable(state,key,weather)]))
    const active=leisure.current?.key
    const full=isFull(state,'fish')
    const woodFull=place==='waldweg' && isFull(state,'wood')
    const bedside=leisure.current?.place==='sessel' && leisure.current.key!=='lamplight' ? leisure.current.bedside : leisure.cat.chairTaken
    const date=calendar(state.elapsed)
    const snow=weather.snowCover>0
    const limits=Object.fromEntries(Object.keys(invitations).map(k=>[k,catRestriction(k,date,weather,state)]))
    const stamp=[state.task,state.boatFishing,active,full,woodFull,view.room,bedside,date.season,snow,...Object.values(limits),...Object.values(reasons)].join()
    if (last===stamp) return
    last=stamp
    const note=cards.querySelector('#pause-note')
    note.hidden=!state.task
    note.textContent=state.task ? 'Eine Pause beendet „'+tasks[state.task].name+'“. Eine Einladung an die Katze geht auch bei der Arbeit.' : ''
    for(const button of cards.querySelectorAll('[data-invite]')) {
      const key=button.dataset.invite
      const item=invitations[key]
      button.disabled=!!limits[key]
      let label=item.name
      if(key==='door' && date.season===3) label=snow?'In den Schnee tippen':'Auf die Stufe tippen'
      if(key==='chair' && leisure.current?.room==='study') label='Auf den Tisch klopfen'
      button.querySelector('span span').textContent=label
      button.querySelector('small').textContent=[item.where,limits[key]].filter(Boolean).join(' · ')
    }
    const fishing=cards.querySelector('[data-jetty]')
    if (fishing) {
      fishing.disabled=full
      fishing.innerHTML=icon('catch')+(full?'Fischen · Lager voll':state.task==='fish'&&!state.boatFishing?'Fischen beenden':'Fischen')
    }
    const chopping=cards.querySelector('[data-chop]')
    if (chopping) {
      chopping.disabled=woodFull
      chopping.innerHTML=icon(tasks.wood.icon)+(woodFull?'Holz hacken · Lager voll':state.task==='wood'?'Holzhacken beenden':'Holz hacken')
    }
    const boat=cards.querySelector('[data-boat-fish]')
    if (boat) {
      boat.disabled=!state.boatFishing && (full || !calm(weather))
      boat.innerHTML=icon('catch')+(state.boatFishing?'Angeln beenden':full?'Angeln · Lager voll':
        calm(weather)?'Vom Boot aus angeln':'Angeln · Bei ruhiger See')
    }
    for (const button of cards.querySelectorAll('[data-break]')) {
      const key=button.dataset.break
      const reason=reasons[key]
      button.disabled=!!reason || key===active
      button.setAttribute('aria-pressed',active===key)
      let hint=key===active?'Gewählt':reason
      if(key==='sunsetRow') {
        const hours=rowingHours[date.season]
        hint=hint && hint!=='Bei Sonnenuntergang'?hours+' · '+hint:hours
      }
      button.querySelector('small').textContent=hint
    }
    cards.querySelector('[data-stop]').hidden=!active
    const seat=cards.querySelector('[data-place=sessel]')
    if (seat) seat.textContent=bedside?'Bettkante · Katze im Sessel':places.sessel.name
    if (!place) for(const room of ['coast','study','bedroom']) {
      cards.querySelector('[data-'+room+']').hidden=view.room===room
    }
  }
  function choose(button) {
    const data=button.dataset
    if(data.invite) {
      invite(data.invite)
      return true
    }
    if (data.break) return actions.relax(data.break)
    if ('lantern' in data) view.showLantern()
    else if ('bay' in data) view.showBay()
    else if ('cliffs' in data) view.showCliffs()
    else if ('boatFish' in data) actions.select('fish',true)
    else if ('jetty' in data) actions.select('fish')
    else if ('chop' in data) actions.select('wood')
    else if ('stop' in data) {
      leisure.stop()
      actions.save()
    }
    else if ('coast' in data) view.showCoast()
    else if ('study' in data) document.getElementById(view.bedroom?'to-study':'enter').click()
    else if ('bedroom' in data) document.getElementById('to-bedroom').click()
    else if ('diary' in data) document.getElementById('journal').click()
    else return false
    return true
  }
  return { render, refresh, choose }
}
