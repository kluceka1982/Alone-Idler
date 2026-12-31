import { glyph } from './art/icons.js'
import { bedroomLights } from './art/bedroomLayout.js'
import { cliffsOpen } from './game/cliffs.js'
import { indoorLights } from './game/rest.js'
import { nightLights, pathKeys, towerKeys } from './game/lights.js'
import { recipes } from './game/recipes.js'

const names={
  study:'Schreibtischlampe', chartroom:'Öllampe am Kartentisch',
  books:'Kerze auf den Büchern', sill:'Kerze auf der Fensterbank',
  bedside:'Messinglampe', garland:'Lichterkette',
  upperWindow:'Turmfenster oben', middleWindow:'Turmfenster in der Mitte', lowerWindow:'Turmfenster unten',
  porch:'Laterne an der Tür', path:'Laterne am Waldweg', stairs:'Laterne an der Kehre',
  foot:'Laterne am Treppenfuß', dock:'Hängelaterne am Steg', end:'Laterne am Stegende',
  stepTop:'Weglicht oben', stepMiddle:'Weglicht in der Mitte', stepBottom:'Weglicht unten',
  arbor:'Laterne an der Sitzbank', greenhouse:'Gewächshaus', hut:'Kleine Vorratshütte',
  fogBell:'Laterne an der Nebelglocke', hammock:'Laterne an der Hängematte', observatory:'Sternwarte',
  bayLeft:'Steglaterne links', bayRight:'Steglaterne rechts', boathouse:'Bootshaus',
  breakwater:'Laterne am Wellenbrecher', depot:'Küstenlager',
}
const shelves={left:'Kerze im linken Regal',right:'Kerze im rechten Regal',above:'Kerze über dem Bett'}

function switches(state,room,layout) {
  const built=key=>state.built[key]!==undefined
  const shown=key=>state.workshop?.pieces[key]?.shown
  switch(room) {
    case 'bedroom': return layout?bedroomLights(layout,state.workshop?.pieces):['books','garland']
    case 'lantern': return ['deskLamp','teaLight','stairLight'].filter(shown)
    case 'bay': return ['bayLeft','bayRight',...['boathouse','breakwater','depot'].filter(built)]
    case 'cliffs': return [...['fogBell','observatory','hut','chartroom'].filter(built),...(shown('hammock')?['hammock']:[])]
    case 'coast': return [
      ...pathKeys.filter(key=>key!=='end' || state.levels.pier),
      ...(built('lamps')?['stepTop','stepMiddle','stepBottom']:[]),
      ...towerKeys,
      ...(built('arbor')?['arbor']:[]),
      ...(state.plot===2?['greenhouse']:[]),
      ...(!cliffsOpen(state)?['hut','chartroom'].filter(built):[]),
    ]
    default: return [room]
  }
}

function label(key,counts) {
  if(names[key]) return names[key]
  if(recipes[key]) return recipes[key].name
  const section=key.match(/^[a-z]+/)[0]
  counts[section]=(counts[section]??0)+1
  return shelves[section]+' · '+counts[section]
}

export function setupLightControls(state,getRoom) {
  const button=document.getElementById('room-light')
  const panel=document.getElementById('light-switches')
  const list=panel.querySelector('div')
  let previous,bedroom
  function refresh(layout) {
    if(layout) bedroom=layout
    const room=getRoom(), bed=room==='bedroom'
    const night=nightLights(state)
    const keys=night?switches(state,room,bedroom):bed || room==='study'?[room]:[]
    const menu=night && room!=='study' && room!=='chartroom'
    const lights=night??indoorLights(state)
    const signature=[room,!!night,...keys.map(k=>k+!!lights[k])].join()
    if(previous===signature) return
    previous=signature
    if((button.dataset.room!==room || !menu || !keys.length) && panel.matches(':popover-open')) panel.hidePopover()
    button.dataset.room=room
    button.hidden=!keys.length
    if(button.hidden) return
    const lit=keys.some(k=>lights[k])
    button.dataset.lit=lit
    button.dataset.key=menu?'':room
    const title=menu?'Lichter':room==='chartroom'?(lit?'Öllampe löschen':'Öllampe anzünden'):
      bed?(lit?'Kerzen löschen':'Kerzen anzünden'):(lit?'Schreibtischlampe löschen':'Schreibtischlampe anzünden')
    button.title=title
    button.setAttribute('aria-label',title)
    button.innerHTML=glyph(lit?'candle':'wick')+(menu?'Lichter':lit?'Licht aus':'Licht an')
    function hint(id,label) {
      const spot=document.getElementById(id)
      spot.dataset.tooltip=label
      spot.setAttribute('aria-label',label)
    }
    if(room==='study') hint('desk-lamp',title)
    if(bed) {
      hint('candles',night?(lights.books?'Kerze auf den Büchern löschen':'Kerze auf den Büchern anzünden'):title)
      hint('sill-candle',night?(lights.sill?'Kerze auf der Fensterbank löschen':'Kerze auf der Fensterbank anzünden'):title)
    }
    if(!menu) {
      button.removeAttribute('popovertarget')
      return
    }
    button.setAttribute('popovertarget',panel.id)
    if(list.dataset.keys!==keys.join()) {
      list.dataset.keys=keys.join()
      const counts={}
      list.replaceChildren(...keys.map(key=>{
        const item=document.createElement('button')
        item.dataset.light=key
        item.append(label(key,counts),document.createElement('span'))
        return item
      }))
    }
    for(const item of list.children) {
      const on=!!lights[item.dataset.light]
      item.setAttribute('aria-pressed',on)
      item.lastChild.innerHTML=glyph(on?'candle':'wick')+(on?'An':'Aus')
    }
  }
  return refresh
}
