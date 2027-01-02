import { english, locale } from './language.js'
import { createJournal, journalHeading } from './journal.js'
import { setupCalendar } from './islandCalendar.js'
import { setupNotifications } from './notifications.js'
import { createWorkshop, planProgress } from './workshop.js'
import { clueAt, readyClue } from './game/watch.js'
import { firstWindow, nextStep } from './game/chapters.js'
import { albumStatus } from './game/collections.js'
import { surveyChoices } from './game/surveys.js'
import { setupMenu, setupPreferences } from './menu.js'
import { leisureMenu, pastimeIcon, taskTabs } from './leisure.js'
import { breaks, places } from './game/leisure.js'
import { furnishingIcon, glyph, icon, setMenuTitle } from './art/icons.js'
import { tasks, upgrades, income, reward, isFull, lightRemaining, untilArrival, FIREWOOD_MS } from './game/rules.js'
import { buildings, crafting, occupied, slots, barrelFull, MAX_LEVEL, buildTime } from './game/construction.js'
import { upgradeSections, groups, upgradeGroup } from './upgradeSections.js'
import { fadeTab } from './menuTabs.js'
import { rainIntensity, windDirection, weatherLabel } from './game/weather.js'
import { capacity, oilCapacity, quote, supplies, services, MAX_STORE, HOUR, SERVICE_SHIFT, smokeBatch, smokeLimit } from './game/supplies.js'
import { DAY, isNight } from './game/calendar.js'
import { depotLimits } from './game/bay.js'
import { cliffsOpen, cliffNotes } from './game/cliffs.js'
import { setLights, toggleLight } from './game/lights.js'
import { activity, energyPercent, needsLight } from './game/rest.js'
import { setupLantern } from './horizon.js'
import { bedroomPieces, furnish, placed, planTitle, recipes, target } from './game/workshop.js'

const labels = { wood: 'Holz', fish: 'Fisch', coins: 'Münzen' }
const format = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })
const count = n => n < 10000 ? n : format.format(n)
const $ = selector => document.querySelector(selector)
// The labels carry the exact values. Keep a sliver of fill or empty track
// visible even when the remaining fraction is smaller than one screen pixel.
const meterBar = '<i class="meter" aria-hidden="true"><span></span></i>'
function meterWidth(value, maximum = 100) {
  if (!(value > 0)) return '0%'
  if (value >= maximum) return '100%'
  return 'clamp(2px, '+value / maximum * 100+'%, 100% - 2px)'
}
function setMeter(node, value, maximum) {
  node.style.setProperty('--fill',meterWidth(value, maximum))
}

export function setupSharedDialogs() {
  for (const button of document.querySelectorAll('.menu-heading .close')) button.innerHTML = glyph('close')
  for (const title of document.querySelectorAll('h2[data-symbol]')) setMenuTitle(title, title.dataset.symbol)
}

export function createUI(state, actions) {
  const showMessage = setupNotifications()
  const restoreAudio = setupPreferences(state, actions, showMessage)
  let tab, opener, lastTask, section = 'gear'
  let lastInventory, lastMeter, lastService
  const refreshClock = setupCalendar(state)
  $('#timeline').insertAdjacentHTML('afterbegin',glyph('index'))
  const cards = $('#cards')
  const invite=place=>showMessage(actions.leisure.cat.invite(place,actions.leisure.current))
  const pauses = leisureMenu(cards,state,actions,invite)
  $('#wool').onclick=()=>invite('yarn')
  $('#katzenkorb').onclick=()=>invite('basket')
  const habits=document.querySelectorAll('[data-habit]')
  for(const button of habits) button.onclick=()=>{
    opener=button
    const key=button.dataset.habit
    showTab(breaks[key].place)
    if(tab) {
      const option=cards.querySelector('[data-break="'+key+'"]')
      option?.scrollIntoView({block:'nearest'})
      option?.focus({preventScroll:true})
    }
  }
  const inLeisure = () => tab === 'leisure' || Object.hasOwn(places,tab)
  const resources = Object.keys(labels)
  $('.wallet').innerHTML = resources.map(key =>
    `<span id="${key}">${icon(key)}<b></b>${meterBar}</span>`).join('')
  const tasksHeading=['menu-tasks','Aufgaben']
  const headings={
    tasks:tasksHeading, leisure:tasksHeading, upgrades:['menu-hammer','Ausbau'],
    coast:['menu-anchor','Küstendienst'], light:['lookout','Leuchtfeuer'],
  }
  for (const id of ['tasks','upgrades','coast']) setMenuTitle($('#'+id),...headings[id])
  setMenuTitle($('#journal'),...journalHeading)
  for (const [button,title] of [
    ['open-workshop','workshop-title'], ['open-locations','locations-title'],
    ['room-light','lights-title'], ['pause','pause-title'], ['settings','dialog-title'],
  ]) {
    $('#'+button).insertAdjacentHTML('afterbegin',icon($('#'+title).dataset.symbol))
  }
  for (const button of document.querySelectorAll('.toolbar nav button')) button.dataset.tooltip=button.textContent
  $('#sun').innerHTML = icon(headings.light[0])
  $('#menu-close').innerHTML = glyph('close')
  $('#continue-watch').insertAdjacentHTML('afterbegin',glyph('play'))
  const { refresh: refreshJournal, readVolume, openDream } = createJournal(state,{...actions,showMessage,openFeeding:()=>openStock('fish')})
  const shop = createWorkshop(state,actions,prices,readVolume,timerText,closeMenu)
  const refreshLantern=setupLantern(state,actions,shop)
  $('#tend-lamp').onclick=()=>{
    actions.select('light')
    update()
  }
  $('#to-bedroom').insertAdjacentHTML('afterbegin',glyph('moon'))
  $('#bed-bench').insertAdjacentHTML('afterbegin',glyph('hammer'))
  $('#bed-bench').onclick = () => shop.open('bedroom')
  $('#placements').innerHTML = bedroomPieces.map(key =>
    '<button data-decor="'+key+'">'+furnishingIcon(key)+'<span>'+recipes[key].name+'</span><small></small></button>').join('')
  function refreshDecor() {
    for (const button of document.querySelectorAll('[data-decor]')) {
      const piece = state.workshop?.pieces[button.dataset.decor]
      button.disabled = !piece
      button.setAttribute('aria-pressed',!!piece?.shown)
      button.lastChild.textContent = piece ? (piece.shown ? 'Wegräumen' : 'Aufstellen') : 'An der Werkbank'
    }
  }
  $('#placements').onclick = e => {
    const key = e.target.closest('button')?.dataset.decor
    if (key && actions.workshop(furnish,key)) refreshDecor()
  }
  $('#decor .close').onclick = () => {
    actions.view.showDecor(false)
    $('#decorate').focus()
  }
  $('#decorate').onclick = () => {
    const open = $('#decor').hidden
    if (open) closeMenu()
    actions.view.showDecor(open)
    if (open) refreshDecor()
    else $('#decorate').focus()
  }
  $('#workshop').addEventListener('close',refreshDecor)
  function changeSleep() {
    if (needsLight(state)) {
      if (state.task !== 'light') actions.select('light')
    } else if (!actions.sleep()) showMessage('Das Leuchtfeuer braucht dich. Wähle „Lampe warten“.',2800,'warning')
    closeMenu()
    update()
  }
  $('#sleep').onclick = changeSleep
  function saveLights() {
    actions.view.refreshRoomLight()
    actions.save()
  }
  function switchLight(key,period) {
    if(!key) return
    toggleLight(state,key,period)
    saveLights()
  }
  const lightOptions=$('#light-options')
  function switchAll(lit) {
    const keys=Array.from(lightOptions.querySelectorAll('[data-light]'),item=>item.dataset.light)
    setLights(state,keys,lit,lightOptions.dataset.period)
    saveLights()
  }
  $('#lights-all-on').onclick=()=>switchAll(true)
  $('#lights-all-off').onclick=()=>switchAll(false)
  $('#desk-lamp').onclick=()=>switchLight('study')
  $('#candles').onclick=()=>switchLight('books')
  $('#sill-candle').onclick=()=>switchLight('sill')
  $('#light-list').onclick=e=>switchLight(e.target.closest('[data-light]')?.dataset.light,lightOptions.dataset.period)
  const nightMode = $('#night-mode')
  nightMode.insertAdjacentHTML('afterbegin',glyph('moon'))
  nightMode.onclick = () => {
    if (state.sleepSince == null) return
    state.nightMode = state.nightMode !== true
    actions.save()
    update()
  }

  const feeding = $('#feeding')
  const amountInput = $('#feed-amount')
  const presets = feeding.querySelectorAll('.book-tabs button')
  let stockKey, previewRain, lastFire
  function stockCount(n) {
    const unit = stockKey === 'wood' ? (english ? (n === 1 ? 'Holzscheit' : 'Holzscheite') : 'Holz') :
      (n === 1 ? 'Fisch' : 'Fische')
    return n.toLocaleString(locale) + ' ' + (english ? unit.toLowerCase() : unit)
  }

  function timerText(ms,withUnits = false,round = Math.ceil) {
    const seconds = round(ms/1000)
    const hours = Math.floor(seconds/3600)
    const minutes = Math.floor(seconds/60)%60
    if (withUnits) return [[hours,'h'],[minutes,'min'],[seconds%60,'s']]
      .filter(([n])=>n).map(([n,unit])=>n+' '+unit).join(' ')
    const pad = n => String(n).padStart(2,'0')
    return (hours ? hours + ':' + pad(minutes) : minutes) + ':' + pad(seconds%60)
  }

  function openStock(key) {
    closeMenu()
    stockKey = key
    const wood = key === 'wood'
    setMenuTitle($('#feeding-title'), wood ? 'campfire' : 'gull', wood ? 'Lagerfeuer' : 'Möwen füttern')
    $('#feeding label span').textContent = wood ? 'Holzmenge' : 'Anzahl der Fische'
    $('#fire-hint').hidden = !wood
    amountInput.value = 1
    previewStock()
    feeding.showModal()
  }

  function previewStock() {
    const wood = stockKey === 'wood'
    previewRain = wood && Boolean(rainIntensity(state.elapsed))
    const available = state[stockKey]
    amountInput.max = available
    const amount = amountInput.valueAsNumber
    const valid = amountInput.validity.valid
    for (const button of presets) {
      const n = button.value === 'all' ? available :
        button.value === 'half' ? Math.floor(available/2) : Number(button.value)
      button.disabled = n < 1 || n > available
      button.dataset.amount = n
      button.setAttribute('aria-pressed',valid && n === amount)
    }
    $('#feed-confirm').disabled = !valid
    const verb = wood ? 'auflegen' : 'verfüttern'
    $('#feed-confirm').textContent = !valid ? 'Menge wählen' :
      english ? verb + ' ' + stockCount(amount) : stockCount(amount) + ' ' + verb
    const stock = (wood ? 'Im Lager · ' : 'Im Korb · ') + available.toLocaleString(locale)
    if (!valid) {
      $('#feed-stock').textContent = stock
      $('#feed-rounds').textContent = 'Gib eine ganze Zahl von 1 bis ' + available + (english ? '.' : ' ein.')
      return
    }
    const left = available - amount
    $('#feed-stock').textContent = stock + ' → ' + left.toLocaleString(locale)
    if (wood) {
      $('#feed-rounds').textContent = 'Brennzeit +' + timerText(amount * FIREWOOD_MS,true) +
        (previewRain ? ' · Regenpause' : '')
      return
    }
    const rounds = Math.max(0,Math.ceil((capacity(state,'fish')-left)/reward(state,'fish')))
    $('#feed-rounds').textContent = 'Platz für ' + rounds.toLocaleString(locale) +
      (rounds === 1 ? ' Angelrunde' : ' Angelrunden')
  }

  amountInput.oninput = previewStock
  for (const button of presets) button.onclick = () => {
    amountInput.value = button.dataset.amount
    previewStock()
  }
  feeding.querySelector('.close').onclick = () => feeding.close()
  feeding.querySelector('form').onsubmit = event => {
    event.preventDefault()
    const amount = amountInput.valueAsNumber
    if (!actions.spendStock(stockKey,amount)) return previewStock()
    feeding.close()
    $('#logbook').close()
    const wood = stockKey === 'wood'
    actions.view.showCoast(!wood && state.motion ? amount : 0)
    update()
    const message = wood ? ' aufgelegt' + (previewRain ? ' · Regenpause' : '') : ' an die Möwen verfüttert'
    showMessage(stockCount(amount) + message, 2000)
  }

  function showGains(gains, report) {
    const items = Object.entries(gains).filter(([,n]) => n > 0)
    if (!report && !items.length) return
    const list = items.map(([k,n]) =>
      `<span>+${count(n)} ${k === 'light' ? '% ' + glyph('sun') : icon(k)}</span>`).join('')
    if (report) {
      const notes = []
      if (report.slept) notes.push('Geschlafen · ' + duration(report.slept) + ' · Energie ' + energyPercent(state) + ' %')
      if (report.alarm) notes.push('Aufgewacht · Lampe warten')
      if (report.used) notes.push(report.used + (report.used === 1 ? ' Kanne verbraucht' : ' Kannen verbraucht'))
      if (report.switched) notes.push('Aufgabe gewechselt · '+tasks[report.switched].name)
      if (report.filled && isFull(state,report.filled)) notes.push(report.filled === 'wood' ? 'Holzlager voll' : 'Fischkorb voll')
      if (report.lostCoins) notes.push('Geldbeutel voll · '+count(report.lostCoins)+' Münzen ohne Platz')
      if (report.netFish) notes.push('Davon aus den Netzen · '+report.netFish.toLocaleString(locale)+' '+(english ? labels.fish.toLowerCase() : labels.fish))
      if (report.stored?.wood || report.stored?.fish) notes.push('Küstenlager · +'+report.stored.wood+' Holz, +'+report.stored.fish+' Fisch')
      if (report.moored) notes.push('Unruhige See · Zurück am Steg')
      if (report.cliffNote) notes.push('Logbuch · '+cliffNotes[report.cliffNote][0])
      if (report.smoked) notes.push('Räucherhütte · Proviant fertig')
      if (report.cutters || report.rafts) notes.push('Küstendienst · ' + (english
        ? 'Kutter' + ' × ' + report.cutters + ' · ' + 'Floß' + ' × ' + report.rafts
        : report.cutters + ' Kutter, ' + report.rafts + (report.rafts === 1 ? ' Floß' : ' Flöße')))
      if (report.dark) notes.push(duration(report.dark)+' ohne Licht')
      if (!state.light) notes.push('Licht aus · Lampe warten')
      if (report.finished) notes.push(...report.completed.map(item=>item.name+' fertig'))
      if (report.started && state.jobs[report.started]) notes.push(buildings[report.started].name+' begonnen')
      if (report.plan) notes.push('Vorhaben erfüllt · Ein neuer Wimpel am Fenster')
      const first = readyClue(state) ? clueAt(state) : firstWindow(state,nextStep(state))
      const recent = t => t>state.elapsed-report.duration && t<=state.elapsed
      if (recent(first)) notes.push('Neue Spur im Tagebuch')
      else if (report.discovery) notes.push('Neu im Fangbuch · ' + report.discovery)
      else if (albumStatus(state).some(p=>p.traces.some(recent))) notes.push('Sammelbuch · Spur verfügbar')
      else if (surveyChoices(state).some(c=>recent(c.first))) notes.push('Neues Motiv für eine Küstenskizze')
      const time = duration(report.duration) + (report.capped ? ' angerechnet' : '')
      if (Object.hasOwn(places,tab)) closeMenu()
      showMessage('<details><summary><span><strong>Abwesenheit</strong> · ' + time + '</span></summary><div>' + (list || 'Keine Erträge') +
        (notes.length ? '<ul><li>' + notes.join('</li><li>') + '</li></ul>' : '') + '</div></details>', 7000, 'report')
    }
    else if (items.some(([k]) => k !== 'coins')) showMessage(list, 1400, 'gain')
    for (const [k] of items) {
      if (state.motion && state.sleepSince === null && k !== 'light') $('#' + k).animate([{ color: '#ffcb65', transform: 'translateY(-3px)' }, {}], 600)
    }
  }

  function duration(ms) {
    const h = Math.floor(ms / HOUR)
    const min = Math.floor(ms / 60000) % 60
    return h ? h + ' h' + (min ? ' ' + min + ' min' : '') :
      min ? min + ' min' : Math.ceil(ms / 1000) + ' s'
  }

  const menu=$('#menu-window'), toolbar=$('.toolbar')

  const positions=new Map(), expanded=new Set()
  function rememberList() {
    const list=cards.querySelector('.card-list')
    if (list && !cards.hidden) positions.set(cards.dataset.layout,list.scrollTop)
  }
  function restoreList(animate) {
    const list=cards.querySelector('.card-list')
    if (!list) return
    list.scrollTop=positions.get(cards.dataset.layout) ?? 0
    if (animate) fadeTab(list)
  }

  function showTab(next, focusTab=false) {
    rememberList()
    const switching=tab && next && tab!==next && !focusTab
    tab = tab===next ? null : next
    if (tab && !$('#decor').hidden) actions.view.showDecor(false)
    menu.hidden=cards.hidden=!tab
    menu.dataset.page=Object.hasOwn(headings,tab)?tab:'place'
    menu.setAttribute('aria-labelledby',tab && menu.dataset.page==='place'?'place-title':'menu-title')
    if (menu.dataset.page!=='place') setMenuTitle($('#menu-title'),...headings[tab])
    $('#coast').setAttribute('aria-expanded',tab === 'coast')
    $('.status').setAttribute('aria-expanded',tab === 'light')
    $('#tasks').setAttribute('aria-expanded', tab === 'tasks' || tab === 'leisure')
    $('#upgrades').setAttribute('aria-expanded', tab === 'upgrades')
    $('#current').setAttribute('aria-expanded',tab === 'tasks' || tab === 'leisure')
    for (const id of Object.keys(places)) $('#'+id).setAttribute('aria-expanded',tab === id && opener.id===id)
    $('#kettle').setAttribute('aria-expanded',tab==='ofen' && opener.id==='kettle')
    for(const button of habits) button.setAttribute('aria-expanded',!!tab && opener===button)
    if (!tab) return
    renderCards()
    cards.scrollTop=0
    restoreList(focusTab || switching)
    const focus = focusTab ? '[data-duty][aria-pressed=true]' :
      tab==='tasks' ? '.card:enabled' : tab==='upgrades' ? '.sections button[aria-pressed=true]' : 'button:enabled:not(.close)'
    const target = cards.querySelector(focus) ?? cards.querySelector('button:enabled')
    target?.focus({preventScroll:true})
  }

  function renderCards() {
    if (inLeisure()) {
      pauses.render(tab)
      if (tab!=='leisure') {
        const box=opener.getBoundingClientRect()
        cards.style.setProperty('--anchor-x',box.left+box.width/2+'px')
        cards.style.setProperty('--anchor-y',box.top+'px')
      }
      return
    }
    cards.dataset.layout = tab === 'upgrades' ? section : tab
    const data = tab === 'tasks' ? tasks : tab === 'coast' ? services :
      tab === 'light' ? {oil:supplies.oil} :
      upgradeSections[section].items
    const switcher = tab === 'tasks' ? taskTabs(tab) : tab !== 'upgrades' ? '' :
      '<div class="sections upgrade-tabs">'+Object.entries(upgradeSections).map(([id,{label}])=>
        '<button data-section="'+id+'" aria-pressed="'+(section===id)+'">'+label+'</button>').join('')+
      '</div><div id="building-status"></div>'
    const intro = data === services ?
      '<div class="coast-info"><p id="routes"></p></div>' :
      tab === 'light' ? '<p id="beacon-summary"></p>' : ''
    const content = intro + Object.entries(data).map(([key, item]) =>
      `<button class="card" data-key="${key}">
        ${icon(item.icon,'large')}
        <span class="info">
          <span class="name">${key==='oil'?'Öl nachfüllen':item.name}<small></small></span>
          ${data === tasks ? '' : '<span class="benefit">' + (item.benefit ?? '') + '</span>'}
          ${data === services ? '<span class="arrival"></span>' : ''}
          <span class="details"></span>
        </span>
        ${meterBar}
      </button>`).join('')
    cards.innerHTML = switcher + '<div class="card-list">' + content + '</div>'
    const list = cards.querySelector('.card-list')
    if (tab === 'light') list.insertAdjacentHTML('beforeend',
      '<button class="card" data-key="light">'+icon('lantern','large')+
      '<span class="info"><span class="name">Lampe warten</span><span class="benefit"></span><span class="details"></span></span>'+meterBar+'</button>'+
      '<button id="light-help">'+glyph('info')+'Leuchtkraft und Einnahmen erklären</button>')
    if (data === services) list.insertAdjacentHTML('beforeend',
      '<p class="coast-note">Ein Kauf reicht für 20 Fahrten. Beide Dienste zusammen kosten die gesamten Einnahmen der stärksten Linse. Wenn du für ein Bauprojekt sparst, kannst du einen Dienst aussetzen. Überschüsse bleiben an Bord, sofern kein Platz im Küstenlager ist.</p>'+
      '<div id="depot" class="coast-info" hidden><h3>Küstenlager</h3><p></p><button id="unload">Ins Vorratslager holen</button></div>'+
      '<div id="smoking" class="coast-info" hidden><h3>Räucherhütte</h3><p></p>'+meterBar+'<button data-key="smoke"></button></div>')
    if (data === tasks) list.insertAdjacentHTML('beforeend',
      '<label class="alternate-work"><input id="alternate-work" type="checkbox"> Bei vollem Lager zwischen Holz und Fisch wechseln</label>'+
      '<div class="stock-actions"><button id="campfire" aria-haspopup="dialog">' + icon('campfire') +
      'Lagerfeuer …<span></span></button><button id="feed-gulls" aria-haspopup="dialog">' +
      icon('gull') + 'Möwen füttern …</button></div>' +
      '<div class="rest-row"><div><strong id="rest-status"></strong> <span id="rest-energy"></span>'+
      meterBar+'<small id="rest-hint"></small></div>' +
      '<label><input id="auto-sleep" type="checkbox"> Automatisch 21–5 Uhr</label>' +
      '<button id="rest-toggle"></button><button id="visit-bed">'+glyph('moon')+'Schlafzimmer</button></div>')
    if (data === tasks) {
      $('#alternate-work').onchange = e => actions.alternateWork(e.target.checked)
      $('#auto-sleep').onchange = e => actions.automatic(e.target.checked)
      const toggle = nightMode.cloneNode(true)
      toggle.id = 'rest-night-mode'
      toggle.onclick = nightMode.onclick
      $('#rest-toggle').before(toggle)
    }
    if (data === tasks && state.workshop?.active != null) list.insertAdjacentHTML('beforeend',
      '<button class="coast-info" id="active-plan" aria-haspopup="dialog"><strong></strong><span></span>'+meterBar+'</button>')
    lastInventory = lastService = lastFire = null
    update()
    cards.scrollTop = 0
  }

  function taskCard(card,key) {
    const active = state.task === key
    const full = isFull(state, key)
    const fullText = key === 'light' ? 'Leuchtkraft voll' : 'Lager voll'
    const { seconds, unit, name } = tasks[key]
    const remaining = seconds - (active ? state.progress/1000 : 0)
    const secs = Math.ceil(remaining)
    const id = [active, full, secs, reward(state,key)].join()
    if (active) setMeter(card,state.progress,seconds*1000)
    if (card.dataset.status === id) return
    card.dataset.status = id
    card.disabled = full
    card.classList.toggle('active',active)
    card.setAttribute('aria-pressed',active)
    card.dataset.tooltip = full ? fullText : active ? 'Aufgabe beenden · '+name : 'Aufgabe beginnen · '+name
    card.querySelector('.details').innerHTML = full ? fullText :
      `<span>+${reward(state,key)} ${unit}</span><span class="duration">${glyph('clock')} ${secs} s</span>`
  }

  function prices(costs,named=false) {
    const missing = []
    const price = costs.map(([key,amount]) => {
      const need = amount - state[key]
      const unit = n => key === 'coins' && n === 1 ? 'Münze' : labels[key]
      const quantity = n => n.toLocaleString(locale)+' '+(english ? unit(n).toLowerCase() : unit(n))
      if (need > 0) missing.push(quantity(need))
      return '<span class="'+(need>0?'missing':'')+'" aria-label="'+quantity(amount)+'">'+
        icon(key)+' '+(named ? quantity(amount) : amount.toLocaleString(locale))+'</span>'
    }).join('')
    return missing.length ? price+'<small class="shortfall">Noch nötig · '+missing.join(', ')+'</small>' : price
  }

  function constructionStatus() {
    const summary=['Bauplätze '+occupied(state)+' / '+slots(state)]
    if (state.workshop) summary.push('Werkbank · '+(crafting(state)?'belegt':'frei'))
    else if (state.store<2) summary.push('Zweiter Bauplatz ab Lagerstufe 2')
    const orders=Object.entries(state.jobs).map(([key,end])=>{
      const remaining=Math.max(0,end-state.elapsed)
      const progress=100-remaining/Math.max(1,buildTime(state,key))*100
      return '<span class="order" style="--fill:'+meterWidth(progress)+'">'+
        buildings[key].name+' · '+timerText(remaining)+meterBar+'</span>'
    })
    if (state.queued) orders.push('<span class="order queued">Vorgemerkt · '+buildings[state.queued].name+'</span>')
    $('#building-status').innerHTML=summary.map(line=>'<span>'+line+'</span>').join('')+
      (orders.length?'<div class="orders">'+orders.join('')+'</div>':'')
  }

  // Move only projects whose state changed. Keep scroll, focus and live values.
  function groupProjects() {
    const list=cards.querySelector('.card-list')
    const selected=document.activeElement
    for (const [key,label] of Object.entries(groups)) {
      let group=list.querySelector('[data-group="'+key+'"]:not(.card)')
      if (!group) {
        const folded=key==='finished'
        group=document.createElement(folded?'details':'section')
        group.dataset.group=key
        const title=document.createElement(folded?'summary':'h3')
        title.textContent=label
        group.append(title,document.createElement('div'))
        list.append(group)
        if (folded) {
          const id=section
          group.open=expanded.has(id)
          group.ontoggle=()=>group.open?expanded.add(id):expanded.delete(id)
        }
      }
      const grid=group.lastElementChild
      const assigned=list.querySelectorAll('.card[data-group="'+key+'"]')
      for (const card of assigned) {
        if (card.parentElement!==grid) grid.append(card)
      }
      group.hidden=!assigned.length
      group.firstElementChild.dataset.count=assigned.length
    }
    if (list.contains(selected) && document.activeElement!==selected) selected.focus({preventScroll:true})
  }

  function buildCard(card,key) {
    const offer=quote(state,key)
    const {amount,costs,blocked,available,building,duration:time,canQueue,queued,full} = offer
    const item = buildings[key]
    let badge = '', benefit = item.benefit
    if (key === 'store') {
      badge = 'St. ' + state.store + ' / ' + MAX_STORE
      benefit = state.store === MAX_STORE ? 'Lager vollständig ausgebaut' :
        'Dreifacher Platz · '+oilCapacity(state,state.plot,state.store+1)+(english?' oil cans':' Ölkannen')+(state.store===1?' · 2. Bauplatz':'')
    } else if (key === 'oil') {
      badge = state.oil + ' / ' + oilCapacity(state)
      benefit = state.light ? 'Licht für noch '+duration(lightRemaining(state)) : 'Licht aus · Lampe warten'
      if (available) benefit+=' · +'+amount+(amount===1?' Kanne':' Kannen')
    } else if (item.stage) {
      badge = state.plot >= item.stage ? '✓' : ''
      benefit = oilCapacity(state,item.stage) + ' Kannen · Lager bis St. ' + Math.min(MAX_STORE,item.store + 2)
    } else if (Object.hasOwn(upgrades,key)) {
      badge = 'St. '+state.levels[key]+' / '+MAX_LEVEL
      if (state.levels[key]===MAX_LEVEL) benefit=''
    }
    else if (state.built[key] !== undefined) {
      badge = '✓'
      if (key === 'vane') benefit = 'Jetzt Wind aus '+windDirection(state.elapsed)+' · In 2 min '+weatherLabel(state.elapsed+120000)
      if (key === 'barrel') benefit = 'Regenwasser · '+Math.floor(100*state.rainWater/barrelFull)+' %'
      if (key === 'smokehouse') benefit = 'Unter „Küstendienst“ Fisch räuchern'
      if (key === 'herbs') benefit = state.watered && state.elapsed-state.watered<DAY ?
        'Frisch gegossen · Minztee und Melissentee' : 'Minze und Melisse · Gießen um 7 Uhr aus dem Fass'
    }
    const tooLarge=!blocked && !building && costs.some(([k,n])=>n>capacity(state,k) && state[k]<n)
    const remaining = state.jobs[key]-state.elapsed
    const group=upgradeGroup(offer)
    if (tab==='upgrades' && card.dataset.group!==group) card.dataset.group=group
    card.disabled = !(available || canQueue || queued)
    card.dataset.reserve = canQueue || queued ? 'yes' : 'no'
    card.classList.toggle('active',building === true)
    const stock = key==='oil' || (key==='barrel' && state.built.barrel!==undefined)
    card.classList.toggle('stock',stock)
    if (building) setMeter(card,time-remaining,time)
    else if (key==='oil') setMeter(card,state.oil,oilCapacity(state))
    else if (stock) setMeter(card,Math.floor(100*state.rainWater/barrelFull))
    card.querySelector('small').textContent = [badge,time && !building && group!=='finished' ? duration(time) : ''].filter(Boolean).join(' · ')
    card.querySelector('.benefit').textContent = benefit
    const action = queued ? 'Vormerkung aufheben' : canQueue ? 'Vormerken' : ''
    const reason = blocked || (tooLarge?'Für diese Kosten brauchst du ein größeres Lager.':full?'Alle Bauplätze belegt':'')
    const details=card.querySelector('.details')
    if (building) details.textContent='Noch '+timerText(remaining)
    else if (group==='finished') details.textContent=blocked
    else details.innerHTML=(reason?'<span class="requirement">'+reason+'</span>':'')+
      prices(costs)+(action?'<strong>'+action+'</strong>':'')
  }

  function serviceCards() {
    const id = [lastInventory, state.light > 0, Math.ceil(state.buoys/1000), Math.ceil(state.provisions/1000)].join()
    if (lastService === id) return
    lastService = id
    const depot=$('#depot')
    depot.hidden=state.built.depot===undefined
    if(!depot.hidden) {
      const keys=Object.keys(depotLimits)
      depot.querySelector('p').innerHTML=keys.map(k=>
        '<span style="--fill:'+meterWidth(state.depot[k],depotLimits[k])+'">'+
        labels[k]+' · '+state.depot[k].toLocaleString(locale)+' / '+depotLimits[k].toLocaleString(locale)+meterBar+'</span>').join(' ')
      $('#unload').disabled=!keys.some(k=>state.depot[k] && !isFull(state,k))
    }
    const smoke=$('#smoking')
    smoke.hidden=state.built.smokehouse===undefined
    if (!smoke.hidden) {
      const {available,blocked}=quote(state,'smoke')
      const button=smoke.querySelector('button')
      const n=value=>value.toLocaleString(locale)
      smoke.querySelector('p').textContent='Proviant · '+n(state.smoked)+' / '+n(smokeLimit)+(english?' fish':' Fisch')
      setMeter(smoke,state.smoked,smokeLimit)
      button.disabled=!available
      button.classList.toggle('countdown', !!state.smokeUntil)
      button.textContent=state.smokeUntil ? 'Noch '+timerText(state.smokeUntil-state.elapsed) :
        blocked || n(smokeBatch.fish)+' Fisch räuchern · '+duration(smokeBatch.duration)
    }
    const routes=$('#routes')
    routes.textContent = state.store < MAX_STORE ? 'Ab Lagerstufe 5 kannst du Kutter und Flöße versorgen.' :
      state.light ? '' : 'Die Schiffe warten, bis das Leuchtfeuer wieder brennt.'
    routes.closest('.coast-info').hidden = !routes.textContent
    for (const card of cards.querySelectorAll('.card')) {
      const key = card.dataset.key
      const {cargo, load} = services[key]
      const {available, costs, blocked} = quote(state,key)
      const reserve = state[key], next = untilArrival(reserve)
      const ship = key === 'buoys' ? 'Kutter' : 'Floß'
      card.disabled = !available
      card.classList.toggle('active', reserve > 0)
      if (reserve) setMeter(card,DAY-next,DAY)
      card.querySelector('small').textContent = reserve ? duration(reserve) + ' übrig' : ''
      card.querySelector('.benefit').textContent = ship + ' · +' + load + ' ' + labels[cargo] + ' je Fahrt'
      const secs = Math.ceil(next / 1000)
      const countdown = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2,'0')
      const arrival = reserve ? (state.light ? 'Ankunft in ' + countdown + ' min' : 'Fahrt pausiert') : 'Außer Dienst'
      const overflow=state.built.depot!==undefined && state.depot[cargo]<depotLimits[cargo]
      const full = isFull(state,cargo)
      const status = card.querySelector('.arrival')
      status.classList.toggle('warning', (reserve > 0 && !state.light) || (full && !overflow))
      status.textContent = arrival + (full ? overflow?' · Zum Küstenlager':' · Lager voll' : '')
      const details = card.querySelector('.details')
      details.classList.toggle('requirement', state.store < MAX_STORE)
      details.innerHTML = blocked || '<span>+' + duration(SERVICE_SHIFT) + '</span>' + prices(costs)
    }
  }

  function update() {
    refreshLantern()
    $('#to-bay').hidden=state.built.landing===undefined
    $('#to-cliffs').hidden=!cliffsOpen(state)
    $('#garten').hidden=!state.plot
    for (const [id,{piece,project}] of Object.entries(places)) {
      if (piece && id!=='kiefern') $('#'+id).hidden=!placed(state,piece)
      if (project) $('#'+id).hidden=state.built[project]===undefined
    }
    $('#katzenkorb').hidden=!placed(state,'basket')
    for(const button of habits) {
      const key=button.dataset.habit
      button.hidden=!placed(state,breaks[key].piece) || (key!=='lamplight' && actions.leisure.current?.key===key)
    }
    if (inLeisure()) pauses.refresh()
    refreshJournal()
    shop.refresh()
    refreshClock()
    const inventory = [state.wood,state.fish,state.coins,state.store,state.oil,state.plot,
      tab==='light' ? Math.ceil(lightRemaining(state)/1000) : '',
      state.depot.wood,state.depot.fish,!!state.workshop,state.journal?.wood,state.journal?.scope,state.journal?.coast,
      state.smoked,state.smokeUntil && Math.ceil((state.smokeUntil-state.elapsed)/1000),
      state.watered && state.elapsed-state.watered<DAY,
      ...Object.values(state.levels),state.queued,...Object.keys(state.built),
      ...Object.entries(state.jobs).map(([k,t])=>k+Math.ceil((t-state.elapsed)/1000)),
      state.built.vane !== undefined && section==='island' ? Math.floor(state.elapsed/1000) : '',
      Math.floor(100*state.rainWater/barrelFull)].join()
    if (inventory !== lastInventory) {
      lastInventory = inventory
      if (!$('#decor').hidden) refreshDecor()
      for (const k of resources) {
        const node = $('#' + k)
        const limit = capacity(state,k)
        node.dataset.tooltip = `${labels[k]} · ${state[k].toLocaleString(locale)} von ${limit.toLocaleString(locale)}`
        setMeter(node,state[k],limit)
        node.classList.toggle('full', isFull(state, k))
        node.setAttribute('aria-label', node.dataset.tooltip)
        node.querySelector('b').textContent = count(state[k])
      }
      if (tab === 'upgrades') {
        constructionStatus()
        for (const card of cards.querySelectorAll('.card')) buildCard(card,card.dataset.key)
        groupProjects()
      }
      if (tab === 'light') buildCard(cards.querySelector('[data-key=oil]'),'oil')
      if (tab === 'tasks') {
        $('#feed-gulls').disabled = state.fish < 1
        $('#campfire').disabled = state.wood < 1
      }
    }
    if (feeding.open && (Number(amountInput.max) !== state[stockKey] ||
        stockKey === 'wood' && Boolean(rainIntensity(state.elapsed)) !== previewRain)) previewStock()
    if (tab === 'coast') serviceCards()
    const meter = [state.light, state.levels.lens, state.oil, isFull(state, 'coins')].join()
    if (lastMeter !== meter) {
      lastMeter = meter
      $('#percent').textContent = state.light + '%'
      setMeter($('.status'),state.light)
      $('.status').classList.toggle('low', state.light <= 20)
      $('.status').dataset.tooltip = isFull(state, 'coins') ? 'Geldbeutel voll' :
        state.light ? '+' + income(state) + ' Münzen alle 10 s · ' + state.oil + (state.oil === 1 ? ' Kanne in Reserve' : ' Kannen in Reserve') : 'Mit „Lampe warten“ entzündest du das Licht und verdienst wieder Münzen.'
    }
    const remaining = state.light ? duration(lightRemaining(state)) : 'Licht aus'
    write('#remaining',remaining)
    if (tab === 'light') {
      write('#beacon-summary',state.light ? state.light+' % · '+remaining+' · '+$('.status').dataset.tooltip :
        'Licht aus · Mit „Lampe warten“ zündest du die Lampe wieder an.')
      const card=cards.querySelector('[data-key=light]')
      taskCard(card,'light')
      write('#cards [data-key=light] .benefit',state.task==='light'?'Wartung läuft' :
        state.task && state.light<100 ? 'Beendet die aktuelle Arbeit. Der Fortschritt dieser Runde geht verloren.' : '')
    }
    if (tab === 'tasks') {
      const timer = state.campfire ? (rainIntensity(state.elapsed) ? 'Regen · ' : '') + timerText(state.campfire) : ''
      if (timer !== lastFire) {
        $('#campfire span').textContent = timer
        lastFire = timer
      }
      for (const card of cards.querySelectorAll('.card')) taskCard(card,card.dataset.key)
      const link = $('#active-plan')
      if (link) {
        const w = state.workshop
        const plan = w.plans[w.active]
        const id = Math.floor(state.elapsed/1000) + '/' + w.active
        if (link.dataset.status !== id) {
          link.dataset.status = id
          link.firstChild.textContent = plan ? 'Vorhaben · ' + planTitle(plan) : 'Vorhaben erfüllt'
          link.querySelector('span').textContent = plan ? planProgress(plan) : 'Zur Werkbank'
          setMeter(link,plan ? plan.progress : 100,plan ? target(plan) : 100)
        }
      }
    }
    const task = tasks[state.task], pause=actions.leisure.scene
    const leaving=pause?.badWeather!=null
    const current = state.boatFishing ? 'boatFishing' : activity(state) ?? (leaving?'returning':pause?.key) ?? null
    const sleeping = current === 'sleep', energy = energyPercent(state)
    const pauseStatus=leaving ? pause.action==='rowboat'?'Zurück zum Anleger':'Beendet die Pause' : pause?.status
    const status = sleeping ? 'Schläft · '+timerText(state.elapsed-state.sleepSince,false,Math.floor) : state.boatFishing?'Angelt im Boot':task?.name ?? pauseStatus ?? 'Ruht sich aus'
    const level = 'Energie '+energy+' %'
    const lowLight = needsLight(state)
    const maintaining = lowLight && current === 'light'
    const label = sleeping ? 'Aufwachen' : maintaining ? 'Wartung läuft' :
      lowLight ? 'Lampe warten' : task ? 'Arbeit beenden und schlafen' : 'Schlafen'
    const hint = lowLight ? 'Ohne Ölreserve weckt dich die Lampe bei 10 %.' :
      sleeping ? 'Bis 5 Uhr oder bis die Lampe dich braucht.' :
      state.awakeUntil > state.elapsed ? 'Bis 5 Uhr schläfst du nur auf eigenen Wunsch.' :
      state.campfire ? 'Solange noch Holz am Feuer liegt, schläfst du nur auf eigenen Wunsch.' : 'Schlaf erholt viermal schneller als eine Pause.'
    function write(selector,value) {
      const node = $(selector)
      if (node.textContent !== value) node.textContent = value
    }
    document.documentElement.classList.toggle('asleep',sleeping)
    document.documentElement.classList.toggle('night',isNight(state.elapsed))
    const dim = sleeping && state.nightMode === true
    document.documentElement.classList.toggle('dimmed',dim)
    actions.view.refreshRoomLight()
    // The tasks menu copies the bedroom switch when it opens.
    if (lastTask !== current || nightMode.getAttribute('aria-pressed') !== String(dim)) {
      for (const toggle of document.querySelectorAll('.night-mode')) {
        toggle.hidden = !sleeping
        toggle.setAttribute('aria-pressed',String(dim))
      }
    }
    $('#to-chartroom').hidden=state.built.chartroom===undefined
    if (actions.view.chartroom) $('#wall-books').hidden=!state.workshop?.bound.length
    if (actions.view.bedroom) {
      write('#bed-status strong',status)
      write('#bed-status span',level)
      write('#sleep',label)
      $('#sleep').disabled = maintaining
      $('#sleep').dataset.tooltip = hint
    }
    if (tab === 'tasks') {
      write('#rest-status',status)
      write('#rest-energy',level)
      setMeter($('#rest-status').parentElement,energy)
      write('#rest-hint',hint)
      $('#rest-hint').classList.toggle('warning',lowLight)
      write('#rest-toggle',label)
      $('#rest-toggle').disabled = maintaining
      $('#alternate-work').checked = state.alternateWork
      $('#auto-sleep').checked = state.autoSleep
    }
    if (lastTask !== current || sleeping && $('#current').dataset.energy !== String(energy)) {
      lastTask = current
      $('#current').dataset.energy = energy
      $('#current').dataset.tooltip = sleeping ? 'Schläft · '+level : task?.name ?? pauseStatus ?? 'Aufgabe wählen'
      $('#current').classList.toggle('free',!!pause)
      $('#current').classList.toggle('idle',!current)
      $('#work').innerHTML = sleeping ? glyph('moon')+'Schläft · '+energy+' %' :
        task ? icon(task.icon)+status : pause ? pastimeIcon(pause)+pauseStatus : 'Keine Aufgabe'
    }
    if (sleeping) setMeter($('#current'),energy)
    else if (task) setMeter($('#current'),state.progress,task.seconds*1000)
  }

  const openMenu = setupMenu(state, actions)
  function openGuide(selected) {
    closeMenu()
    $('#income').textContent = `${state.light ? 'Das Licht reicht mit deinem Ölvorrat noch für '+duration(lightRemaining(state))+'.' : 'Die Lampe ist aus. Unter „Aufgaben“ kannst du sie wieder anzünden.'} Du hast Platz für ${capacity(state,'wood')} Holz, ${capacity(state,'fish')} Fisch und ${capacity(state,'coins')} Münzen. Solange die Lampe brennt, verliert sie alle 10 Sekunden einen Prozentpunkt Leuchtkraft. Dafür erhältst du jeweils bis zu ${income(state)} Münzen. Bei vollem Geldbeutel brennt das Licht weiter, bringt aber keine Münzen.`
    openMenu(selected)
  }

  const settings = $('#settings')
  const settingsLabel = settings.dataset.tooltip
  function showUpdate(next, { reset, installed = false }) {
    const notice = $('#update')
    const later = $('#update-later')
    const now = $('#update-now')
    const error = $('#update-error')
    settings.classList.remove('marked')
    settings.dataset.tooltip = settingsLabel
    settings.setAttribute('aria-label', settingsLabel)
    $('header').append(notice)
    notice.hidden = later.hidden = false
    error.hidden = true
    $('#update-title').textContent = installed ? 'Alone v' + next + ' ist installiert' : 'Alone v' + next + ' ist verfügbar'
    $('#update-advice').hidden = !reset
    $('#update-advice').textContent = installed
      ? 'Die Spielregeln haben sich geändert. Wir empfehlen, deinen Spielstand zuerst zu exportieren und dann zurückzusetzen. Du kannst auch weiterspielen.'
      : 'Die Spielregeln ändern sich. Wir empfehlen, deinen Spielstand nach dem Update zurückzusetzen. Beim Aktualisieren bleibt er erhalten.'
    later.textContent = installed ? 'Weiterspielen' : 'Später'
    now.textContent = installed ? 'Zum Spielstand' : 'Jetzt aktualisieren'
    later.onclick = () => {
      if (installed) notice.hidden = true
      else {
        later.hidden = true
        $('#preferences').prepend(notice)
        settings.classList.add('marked')
        settings.dataset.tooltip = 'Update auf v' + next + ' in den Einstellungen'
        settings.setAttribute('aria-label', settingsLabel + ' – ' + settings.dataset.tooltip)
      }
      settings.focus()
    }
    now.onclick = () => {
      if (installed) {
        notice.hidden = true
        openGuide($('#save-tab'))
        return
      }
      if (!navigator.onLine || !actions.save()) {
        error.hidden = false
        error.textContent = !navigator.onLine ? 'Du bist offline. Versuche es später erneut.' :
          'Speichern fehlgeschlagen. Sichere deine Wache unter „Spielstand“ mit „Exportieren“.'
        return
      }
      const url = new URL(location.href)
      url.searchParams.set('update', Date.now())
      actions.navigate(url)
    }
  }

  function closeMenu() {
    if (!tab) return
    const restore=menu.contains(document.activeElement) || document.activeElement===document.body
    showTab(null)
    if (restore) (opener?.offsetWidth ? opener : $('#tasks')).focus({preventScroll:true})
  }
  $('#menu-close').onclick=closeMenu
  $('#open-workshop').onclick=()=>shop.open()
  // Primary windows leave the toolbar usable. Confirmations and pause still
  // use the browser's modal focus handling.
  document.addEventListener('click',e=>{
    if (e.target.closest('dialog,#light-switches,#sound,#pause') || $('dialog:modal')) return
    const dialog=$('dialog[open]')
    if (dialog) {
      dialog.close()
      if (e.target.closest('button')?.getAttribute('aria-controls')===dialog.id) {
        e.stopPropagation()
        return
      }
    }
    if (!menu.contains(e.target) && !e.target.closest('[aria-controls=cards],.respite,[data-habit],#kettle')) closeMenu()
  },true)
  document.addEventListener('keydown',e=>{
    if (e.repeat && e.key==='Enter' && (toolbar.contains(e.target) || menu.contains(e.target))) e.preventDefault()
    // Escape belongs to the open picker before its surrounding menu.
    if (e.key!=='Escape' || state.paused || $('dialog:modal, #light-switches:popover-open, select:open')) return
    const dialog=$('dialog[open]')
    if (dialog) dialog.close()
    else closeMenu()
  })
  for (const id of [...Object.keys(places),'kettle','current','tasks','upgrades','coast']) $('#'+id).onclick = event => {
    if(id==='ofen' && openDream()) return closeMenu()
    opener = event.currentTarget
    if (id==='tasks' && tab==='leisure') return closeMenu()
    if (id==='kettle') return showTab('ofen')
    if (opener.id==='current') showTab(actions.leisure.scene?'leisure':'tasks')
    else showTab(opener.id)
  }
  cards.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    if (button.classList.contains('close')) return closeMenu()
    if (button.dataset.duty) {
      if (tab===button.dataset.duty) return
      showTab(button.dataset.duty,true)
      return
    }
    if (inLeisure()) {
      if (pauses.choose(button)) closeMenu()
      update()
      return
    }
    if (button?.id === 'visit-bed') {
      closeMenu()
      $('#to-bedroom').click()
      update()
      return
    }
    if (button?.id === 'rest-toggle') return changeSleep()
    if (button?.id === 'feed-gulls') return openStock('fish')
    if (button?.id === 'campfire') return openStock('wood')
    if (button?.id === 'unload') {
      actions.unload()
      update()
      return
    }
    if (button.id === 'active-plan') return shop.open('plans')
    if (button.id === 'light-help') return openGuide($('#help-tab'))
    if (button?.dataset.section) {
      if (section === button.dataset.section) return
      rememberList()
      section = button.dataset.section
      renderCards()
      restoreList(true)
      cards.querySelector('[aria-pressed=true]').focus({preventScroll:true})
      return
    }
    const key = button?.dataset.key
    if (!key) return
    if (tab === 'tasks' || key==='light') {
      actions.select(key,key==='fish' && state.boatFishing)
      closeMenu()
    } else {
      const reserve = button.dataset.reserve === 'yes'
      if (actions.purchase(key,reserve) && tab !== 'coast' && key !== 'oil') {
        const message = reserve ? (state.queued ? 'vorgemerkt' : 'Vormerkung aufgehoben') :
          key==='axe' ? 'Stufe '+state.levels.axe : 'Bau begonnen'
        showMessage(buildings[key].name+' · '+message)
      }
    }
    update()
  }
  settings.onclick = () => openGuide($('#preferences-tab'))
  for (const link of document.querySelectorAll('.island-links button')) {
    link.onclick=()=>{
      $('#guide').close()
      $('#'+link.dataset.open).click()
    }
  }
  $('.status').onclick = event => {
    opener=event.currentTarget
    showTab('light')
  }
  update()
  return { update, showGains, showMessage, showUpdate, restoreAudio }
}
