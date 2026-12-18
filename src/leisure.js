import { breaks, unavailable } from './game/leisure.js'
import { weatherAt } from './game/weather.js'
import { isFull, tasks } from './game/rules.js'
import { icon } from './art/icons.js'

export function pastimeIcon({action,place}) {
  return icon(action==='sit' ? (place==='bank'?'seat':'pier') : action)
}

export function taskTabs(active) {
  return '<div class="sections duty-tabs">'+
    '<button data-duty="tasks" aria-pressed="'+(active==='tasks')+'">Arbeit &amp; Ruhe</button>'+
    '<button data-duty="leisure" aria-pressed="'+(active==='leisure')+'">Freizeit</button></div>'
}

const places = { bank:'Bank vor dem Haus', steg:'Am Steg' }

export function leisureMenu(cards,state,actions) {
  const { leisure,view } = actions
  let place, last
  function group(id) {
    const options = Object.entries(breaks).filter(([,item])=>item.place===id)
    return '<div class="pastimes" role="group" aria-label="'+places[id]+'"><h3>'+places[id]+'</h3>'+
      (place==='steg'?'<button data-jetty></button>':'')+
      options.map(([key,item])=>'<button data-break="'+key+'" aria-describedby="pause-note">'+pastimeIcon(item)+
        '<span>'+item.name+'<small></small></span></button>').join('')+'</div>'
  }
  function render(tab) {
    place = tab === 'leisure' ? null : tab
    last = null
    cards.dataset.layout = place ? 'place' : 'leisure'
    cards.innerHTML = (place ? '' : taskTabs(tab))+'<p id="pause-note" hidden></p>'+
      (place ? group(place) : group('bank')+group('steg'))+
      '<div class="break-tools"><button data-stop>Freizeit beenden</button>'+
      (place ? '<button data-duty="leisure">Alle Freizeitangebote</button>' :
        '<button data-coast>Zur Küste</button><label><input id="auto-leisure" type="checkbox"> Automatischer Inselalltag</label>'+
        '<p>Nach 3 Minuten ohne Eingabe wählt der freie Wärter selbst eine Pause. Er erholt sich wie beim Ausruhen.</p>')+
      '</div>'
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
    const weather=weatherAt(state.elapsed)
    const reasons=Object.fromEntries(Object.keys(breaks).map(key=>[key,unavailable(state,key,weather)]))
    const active=leisure.current?.key
    const full=isFull(state,'fish')
    const stamp=[state.task,active,full,view.inside,...Object.values(reasons)].join()
    if (last===stamp) return
    last=stamp
    const note=cards.querySelector('#pause-note')
    note.hidden=!state.task
    note.textContent=state.task ? 'Eine Pause beendet „'+tasks[state.task].name+'“.' : ''
    const fishing=cards.querySelector('[data-jetty]')
    if (fishing) {
      fishing.disabled=full
      fishing.innerHTML=icon('catch')+(full?'Fischen · Lager voll':state.task==='fish'?'Fischen beenden':'Fischen')
    }
    for (const button of cards.querySelectorAll('[data-break]')) {
      const key=button.dataset.break
      const reason=reasons[key]
      button.disabled=!!reason || key===active
      button.setAttribute('aria-pressed',active===key)
      button.querySelector('small').textContent=key===active?'Gewählt':reason
    }
    cards.querySelector('[data-stop]').hidden=!active
    if (!place) cards.querySelector('[data-coast]').hidden=!view.inside
  }
  function choose(button) {
    const data=button.dataset
    if (data.break) return actions.relax(data.break)
    if ('jetty' in data) actions.select('fish')
    else if ('stop' in data) {
      leisure.stop()
      actions.save()
    }
    else if ('coast' in data) view.showCoast()
    else return false
    return true
  }
  return { render, refresh, choose }
}
