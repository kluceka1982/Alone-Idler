import { fadeTab } from './menuTabs.js'
import { glyph } from './art/icons.js'
import { bedroomLights } from './art/bedroomLayout.js'
import { cliffsOpen } from './game/cliffs.js'
import { activeLights, lightPeriod, pathKeys, towerKeys } from './game/lights.js'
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
  const options=document.getElementById('light-options')
  const list=document.getElementById('light-list')
  const allOn=document.getElementById('lights-all-on')
  const allOff=document.getElementById('lights-all-off')
  allOn.insertAdjacentHTML('afterbegin',glyph('candle'))
  allOff.insertAdjacentHTML('afterbegin',glyph('wick'))
  const tabs=[...panel.querySelectorAll('[role=tab]')]
  const positions=new Map()
  let previous,bedroom,selected
  // Follow the clock until a player explicitly chooses which period to edit.
  panel.addEventListener('beforetoggle',event=>{
    selected=null
    positions.clear()
    if(event.newState==='open') refresh()
  })
  tabs.forEach((tab,index)=>{
    tab.insertAdjacentHTML('afterbegin',glyph(tab.dataset.period==='day'?'sun':'moon'))
    tab.onclick=()=>{
      selected=tab.dataset.period
      refresh()
    }
    tab.onkeydown=event=>{
      const target={ArrowRight:index+1,ArrowLeft:index-1,Home:0,End:tabs.length-1}[event.key]
      if(target===undefined) return
      event.preventDefault()
      const next=tabs.at(target%tabs.length)
      next.click()
      next.focus()
    }
  })
  function refresh(layout) {
    if(layout) bedroom=layout
    const room=getRoom()
    const keys=switches(state,room,bedroom)
    if((button.dataset.room!==room || !keys.length) && panel.matches(':popover-open')) panel.hidePopover()
    const lights=activeLights(state)
    const period=selected??lightPeriod(state)
    const settings=state.lighting[period]
    const signature=[room,period,...keys.map(k=>k+!!lights[k]+!!settings[k])].join()
    if(previous===signature) return
    previous=signature
    button.dataset.room=room
    button.hidden=!keys.length
    if(button.hidden) return
    const lit=keys.some(k=>lights[k])
    button.dataset.lit=lit
    function hint(id,label) {
      const spot=document.getElementById(id)
      spot.dataset.tooltip=label
      spot.setAttribute('aria-label',label)
    }
    if(room==='study') hint('desk-lamp',lights.study?'Schreibtischlampe löschen':'Schreibtischlampe anzünden')
    if(room==='bedroom') {
      hint('candles',lights.books?'Kerze auf den Büchern löschen':'Kerze auf den Büchern anzünden')
      hint('sill-candle',lights.sill?'Kerze auf der Fensterbank löschen':'Kerze auf der Fensterbank anzünden')
    }
    const changed=options.dataset.period!==period && panel.matches(':popover-open')
    if(changed) positions.set(options.dataset.period,list.scrollTop)
    options.dataset.period=period
    allOn.disabled=keys.every(key=>settings[key])
    allOff.disabled=!keys.some(key=>settings[key])
    for(const tab of tabs) {
      const current=tab.dataset.period===period
      tab.setAttribute('aria-selected',current)
      tab.tabIndex=current?0:-1
      if(current) options.setAttribute('aria-labelledby',tab.id)
    }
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
    if(changed) {
      list.scrollTop=positions.get(period) ?? 0
      fadeTab(list)
    }
    for(const item of list.children) {
      const on=!!settings[item.dataset.light]
      item.setAttribute('aria-pressed',on)
      item.lastChild.innerHTML=glyph(on?'candle':'wick')+(on?'An':'Aus')
    }
  }
  return refresh
}
