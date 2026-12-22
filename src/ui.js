import { createJournal } from './journal.js'
import { setupCalendar } from './islandCalendar.js'
import { createWorkshop, planProgress } from './workshop.js'
import { clueAt, readyClue } from './game/watch.js'
import { firstWindow, nextStep } from './game/chapters.js'
import { albumStatus } from './game/collections.js'
import { surveyChoices } from './game/surveys.js'
import { setupMenu } from './menu.js'
import { leisureMenu, pastimeIcon, taskTabs } from './leisure.js'
import { breaks, places } from './game/leisure.js'
import { glyph, icon, stylePreview } from './art/icons.js'
import { releases } from './releases.js'
import { tasks, upgrades, income, reward, isFull, lightRemaining, untilArrival, FIREWOOD_MS } from './game/rules.js'
import { projects, buildings, crafting, occupied, slots, barrelFull } from './game/construction.js'
import { rainIntensity, windDirection, weatherLabel } from './game/weather.js'
import { capacity, oilCapacity, quote, supplies, services, MAX_STORE, HOUR, SERVICE_SHIFT, smokeBatch, smokeLimit } from './game/supplies.js'
import { DAY, isNight } from './game/calendar.js'
import { depotLimits } from './game/bay.js'
import { cliffsOpen, cliffNotes } from './game/cliffs.js'
import { activity, energyPercent, needsLight } from './game/rest.js'
import { bedroomPieces, furnish, placed, recipes } from './game/workshop.js'
import { furnishingIcon } from './art/furnishings.js'

const labels = { wood: 'Holz', fish: 'Fisch', coins: 'Münzen' }
const format = new Intl.NumberFormat('de-DE', { notation: 'compact', maximumFractionDigits: 1 })
const count = n => n < 10000 ? n : format.format(n)
const $ = selector => document.querySelector(selector)

export function createUI(state, actions) {
  const preview=$('#art-preview')
  stylePreview(preview.value)
  preview.addEventListener('change',()=>stylePreview(preview.value))
  let tab, opener, lastTask, section = 'gear', summaryUntil = 0
  let lastInventory, lastMeter, lastService, timer
  const refreshClock = setupCalendar(state)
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
    `<span id="${key}">${icon(key)}<b></b></span>`).join('')
  $('#settings').innerHTML = glyph('settings')
  $('#pause').innerHTML = glyph('pause')
  $('#continue-watch').insertAdjacentHTML('afterbegin',glyph('play'))
  $('#dialog-title').insertAdjacentHTML('afterbegin', glyph('settings'))
  $('#sun').innerHTML = icon('lantern')
  $('#journal').insertAdjacentHTML('afterbegin',glyph('book'))
  for (const button of document.querySelectorAll('dialog .close')) button.innerHTML = glyph('close')
  const version = 'v' + releases[0].version
  $('#version').innerHTML = glyph('book') + version
  $('#version').setAttribute('aria-label', version + ' – Inselchronik öffnen')
  $('#about').insertAdjacentHTML('afterbegin', glyph('info'))
  $('#about').onclick = () => $('#project').showModal()
  $('#logbook-title').insertAdjacentHTML('afterbegin', icon('lantern'))
  $('#entries').innerHTML = releases.map(entry =>
    `<article data-version="${entry.version}">
      <h3>${entry.title} <span>v${entry.version}</span></h3>
      <p>${entry.story}</p>
    </article>`).join('')
  const { refresh: refreshJournal, readVolume } = createJournal(state,{...actions,openFeeding:()=>openStock('fish')})
  const shop = createWorkshop(state,actions,prices,readVolume,timerText)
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
  $('#decorate').onclick = () => {
    const panel = $('#decor')
    panel.hidden = !panel.hidden
    $('#decorate').setAttribute('aria-expanded',!panel.hidden)
    if (!panel.hidden) refreshDecor()
    else $('#decorate').focus()
  }
  $('#workshop').addEventListener('close',refreshDecor)
  function changeSleep() {
    if (needsLight(state)) {
      if (state.task !== 'light') actions.select('light')
    } else if (!actions.sleep()) showMessage('Das Leuchtfeuer braucht dich. Wähle „Lampe warten“.')
    closeMenu()
    update()
  }
  $('#sleep').onclick = changeSleep
  const nightMode = $('#night-mode')
  nightMode.insertAdjacentHTML('afterbegin',glyph('moon'))
  nightMode.onclick = () => {
    if (state.sleepSince == null) return
    state.nightMode = state.nightMode !== true
    actions.save()
    update()
  }
  $('#tasks').innerHTML = glyph('tasks') + 'Aufgaben'
  $('#upgrades').innerHTML = glyph('hammer') + 'Ausbau'

  function showMessage(message, delay = 2800) {
    clearTimeout(timer)
    const toast = $('#toast')
    toast.innerHTML = message
    toast.hidden = false
    timer = setTimeout(() => { toast.hidden = true }, delay)
  }

  const feeding = $('#feeding')
  const amountInput = $('#feed-amount')
  const presets = feeding.querySelectorAll('.book-tabs button')
  let stockKey, previewRain, lastFire
  const stockCount = n => n.toLocaleString('de-DE') + (stockKey === 'wood' ? ' Holz' : n === 1 ? ' Fisch' : ' Fische')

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
    $('#feeding-title').innerHTML = wood ? icon('campfire') + 'Lagerfeuer' : icon('gull') + 'Möwen füttern'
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
    $('#feed-confirm').textContent = valid ? stockCount(amount) + ' ' + verb : 'Menge wählen'
    const stock = (wood ? 'Im Lager · ' : 'Im Korb · ') + available.toLocaleString('de-DE')
    if (!valid) {
      $('#feed-stock').textContent = stock
      $('#feed-rounds').textContent = 'Gib eine ganze Zahl von 1 bis ' + available + ' ein.'
      return
    }
    const left = available - amount
    $('#feed-stock').textContent = stock + ' → ' + left.toLocaleString('de-DE')
    if (wood) {
      $('#feed-rounds').textContent = 'Brennzeit +' + timerText(amount * FIREWOOD_MS,true) +
        (previewRain ? ' · Regenpause' : '')
      return
    }
    const rounds = Math.max(0,Math.ceil((capacity(state,'fish')-left)/reward(state,'fish')))
    $('#feed-rounds').textContent = 'Platz für ' + rounds.toLocaleString('de-DE') +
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
    if (!report && (!items.length || Date.now() < summaryUntil)) return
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
      if (report.netFish) notes.push('Davon aus den Netzen · '+report.netFish+' Fisch')
      if (report.stored?.wood || report.stored?.fish) notes.push('Küstenlager · +'+report.stored.wood+' Holz, +'+report.stored.fish+' Fisch')
      if (report.moored) notes.push('Unruhige See · Zurück am Steg')
      if (report.cliffNote) notes.push('Logbuch · '+cliffNotes[report.cliffNote][0])
      if (report.smoked) notes.push('Räucherhütte · Proviant fertig')
      if (report.cutters || report.rafts) notes.push('Küstendienst · ' + report.cutters + ' Kutter, ' +
        report.rafts + (report.rafts === 1 ? ' Floß' : ' Flöße'))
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
      const title = 'Abwesenheit · ' + duration(report.duration) + (report.capped ? ' angerechnet' : '')
      closeMenu()
      summaryUntil = Date.now() + 7000
      showMessage('<details><summary>' + title + '</summary>' + (list || 'Keine Erträge') +
        (notes.length ? '<small>' + notes.join(' · ') + '</small>' : '') + '</details>', 7000)
      const details=$('#toast details')
      details.open=!matchMedia('(max-height: 600px), (max-width: 550px)').matches
      details.ontoggle=()=>{
        if(details.open && details.isConnected) {
          clearTimeout(timer)
          timer=setTimeout(()=>{ $('#toast').hidden=true },7000)
        }
      }
    }
    else if (items.some(([k]) => k !== 'coins')) showMessage(list, 1400)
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

  function showTab(next, focusTab=false) {
    tab = tab === next ? null : next
    cards.hidden = !tab
    $('#tasks').setAttribute('aria-expanded', tab === 'tasks' || tab === 'leisure')
    $('#upgrades').setAttribute('aria-expanded', tab === 'upgrades')
    $('#current').setAttribute('aria-expanded',tab === 'tasks' || tab === 'leisure')
    for (const id of Object.keys(places)) $('#'+id).setAttribute('aria-expanded',tab === id && opener.id===id)
    for(const button of habits) button.setAttribute('aria-expanded',!!tab && opener===button)
    if (!tab) return
    renderCards()
    const focus = focusTab ? '[data-duty][aria-pressed=true]' :
      tab==='tasks' ? '.card:enabled' : tab==='upgrades' ? '.sections button[aria-pressed=true]' : 'button:enabled'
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
    cards.dataset.layout = tab === 'tasks' ? tab : section
    const data = tab === 'tasks' ? tasks : { gear: upgrades, supplies, projects, coast: services }[section]
    const switcher = tab === 'tasks' ? taskTabs(tab) :
      '<div class="sections"><button data-section="gear" aria-pressed="' + (section === 'gear') + '">Ausrüstung</button>' +
      '<button data-section="supplies" aria-pressed="' + (section === 'supplies') + '">Insel & Vorräte</button>' +
      '<button data-section="projects" aria-pressed="' + (section === 'projects') + '">Bauprojekte</button>' +
      '<button data-section="coast" aria-pressed="' + (section === 'coast') + '">Küste</button>' +
      '<button data-section="workshop" aria-haspopup="dialog">Werkbank</button></div>'
    const intro = data === services ?
      '<div class="coast-info"><h3>Küstendienst</h3><p id="routes"></p></div>' : data === tasks ? '' : '<div id="building-status"></div>'
    cards.innerHTML = switcher + intro + Object.entries(data).map(([key, item]) =>
      `<button class="card" data-key="${key}">
        ${icon(item.icon,'large')}
        <span class="info">
          <span class="name">${item.name}<small></small></span>
          ${data === tasks ? '' : '<span class="benefit">' + (item.benefit ?? '') + '</span>'}
          ${data === services ? '<span class="arrival"></span>' : ''}
          <span class="details"></span>
        </span>
        <span class="progress"></span>
      </button>`).join('')
    if (data === services) cards.insertAdjacentHTML('beforeend',
      '<p class="coast-note">Ein Kauf reicht für 20 Fahrten. Beide Dienste zusammen kosten die gesamten Einnahmen der stärksten Linse. Wenn du für ein Bauprojekt sparst, kannst du einen Dienst aussetzen. Überschüsse bleiben an Bord, sofern kein Platz im Küstenlager ist.</p>'+
      '<div id="depot" class="coast-info" hidden><h3>Küstenlager</h3><p></p><button id="unload">Ins Vorratslager holen</button></div>'+
      '<div id="smoking" class="coast-info" hidden><h3>Räucherhütte</h3><p></p><button data-key="smoke"></button></div>')
    if (data === tasks) cards.insertAdjacentHTML('beforeend',
      '<label class="alternate-work"><input id="alternate-work" type="checkbox"> Bei vollem Lager zwischen Holz und Fisch wechseln</label>'+
      '<div class="stock-actions"><button id="campfire" aria-haspopup="dialog">' + icon('campfire') +
      'Lagerfeuer …<span></span></button><button id="feed-gulls" aria-haspopup="dialog">' +
      icon('gull') + 'Möwen füttern …</button></div>' +
      '<div class="rest-row"><div><strong id="rest-status"></strong><small id="rest-hint"></small></div>' +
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
    if (data === tasks && state.workshop?.active != null) cards.insertAdjacentHTML('beforeend',
      '<button class="coast-info" id="active-plan" aria-haspopup="dialog"><strong></strong><span></span></button>')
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
    card.style.setProperty('--progress', active ? (100-remaining/seconds*100)+'%' : '0%')
    if (card.dataset.status === id) return
    card.dataset.status = id
    card.disabled = full
    card.classList.toggle('active',active)
    card.setAttribute('aria-pressed',active)
    card.title = full ? fullText : active ? 'Aufgabe beenden · '+name : 'Aufgabe beginnen · '+name
    card.querySelector('.details').innerHTML = full ? fullText :
      `<span>+${reward(state,key)} ${unit}</span><span class="duration">${glyph('clock')} ${secs} s</span>`
  }

  function prices(costs,named=false) {
    return costs.map(([k,n]) =>
        `<span class="${state[k]<n?'missing':''}" aria-label="${n} ${labels[k]}">${icon(k)} ${named ? n.toLocaleString('de-DE')+' '+labels[k] : n}</span>`).join('')
  }

  function constructionStatus() {
    const active = Object.entries(state.jobs).map(([k,end])=>buildings[k].name+' · '+timerText(end-state.elapsed))
    const status = ['Bauplätze '+occupied(state)+' / '+slots(state)]
    if(state.workshop) status.push('Werkbank · '+(crafting(state)?'belegt':'frei'))
    status.push(...active)
    if (state.queued) status.push('Vorgemerkt · '+buildings[state.queued].name)
    else if (state.store<2) status.push('Zweiter Bauplatz ab Lagerstufe 2')
    const note = state.queued ? 'Start bei freiem Platz und ausreichenden Vorräten. Zum Aufheben den Auftrag unter Ausbau oder an der Werkbank wählen.' :
      'Ein Auftrag lässt sich vormerken. Bezahlt wird bei Baubeginn.'
    $('#building-status').innerHTML = status.map(line=>'<span>'+line+'</span>').join('') + (note?'<small>'+note+'</small>':'')
  }

  function buildCard(card,key) {
    const {amount,costs,blocked,available,building,duration:time,canQueue,queued,full} = quote(state,key)
    const item = buildings[key]
    let badge = '', benefit = item.benefit
    if (key === 'store') {
      badge = 'St. ' + state.store + ' / ' + MAX_STORE
      benefit = state.store === MAX_STORE ? 'Lager vollständig ausgebaut' :
        'Dreifacher Platz · '+oilCapacity(state,state.plot,state.store+1)+' Ölkannen'+(state.store===1?' · 2. Bauplatz':'')
    } else if (key === 'oil') {
      badge = state.oil + ' / ' + oilCapacity(state)
      benefit = state.light ? 'Licht für noch '+duration(lightRemaining(state)) : 'Licht aus · Lampe warten'
      if (available) benefit+=' · +'+amount+(amount===1?' Kanne':' Kannen')
    } else if (item.stage) {
      badge = state.plot >= item.stage ? '✓' : ''
      benefit = oilCapacity(state,item.stage) + ' Kannen · Lager bis St. ' + Math.min(MAX_STORE,item.store + 2)
    } else if (Object.hasOwn(upgrades,key)) badge = 'St. '+state.levels[key]
    else if (state.built[key] !== undefined) {
      badge = '✓'
      if (key === 'vane') benefit = 'Wind aus '+windDirection(state.elapsed)+' · In 2 min '+weatherLabel(state.elapsed+120000)
      if (key === 'barrel') benefit = 'Regenwasser · '+Math.floor(100*state.rainWater/barrelFull)+' %'
      if (key === 'smokehouse') benefit = 'Unter „Küste“ Fisch räuchern'
      if (key === 'herbs') benefit = state.watered && state.elapsed-state.watered<DAY ?
        'Frisch gegossen · Minztee und Melissentee' : 'Minze und Melisse · Gießen um 7 Uhr aus dem Fass'
    }
    if (!blocked && !building && costs.some(([k,n])=>n>capacity(state,k) && state[k]<n)) {
      benefit = 'Für diese Kosten brauchst du ein größeres Lager.'
    }
    const remaining = state.jobs[key]-state.elapsed
    card.disabled = !(available || canQueue || queued)
    card.dataset.reserve = canQueue || queued ? 'yes' : 'no'
    card.classList.toggle('active',building === true)
    card.style.setProperty('--progress',building ? (100-remaining/time*100)+'%' : '0%')
    card.querySelector('small').textContent = [badge,time && !building && blocked!=='Fertig' ? duration(time) : ''].filter(Boolean).join(' · ')
    card.querySelector('.benefit').textContent = benefit
    const action = queued ? 'Vormerkung aufheben' : canQueue ? 'Vormerken' : full ? 'Belegt' : ''
    card.querySelector('.details').innerHTML = building ? 'Noch '+timerText(remaining) : blocked ||
      (action ? '<strong>'+action+'</strong>' : '') + prices(costs)
  }

  function serviceCards() {
    const id = [lastInventory, state.light > 0, Math.ceil(state.buoys/1000), Math.ceil(state.provisions/1000)].join()
    if (lastService === id) return
    lastService = id
    const depot=$('#depot')
    depot.hidden=state.built.depot===undefined
    if(!depot.hidden) {
      const keys=Object.keys(depotLimits)
      depot.querySelector('p').textContent=keys.map(k=>labels[k]+' · '+state.depot[k]+' / '+depotLimits[k]).join('   ·   ')
      $('#unload').disabled=!keys.some(k=>state.depot[k] && !isFull(state,k))
    }
    const smoke=$('#smoking')
    smoke.hidden=state.built.smokehouse===undefined
    if (!smoke.hidden) {
      const {available,blocked}=quote(state,'smoke')
      const button=smoke.querySelector('button')
      const n=value=>value.toLocaleString('de-DE')
      smoke.querySelector('p').textContent='Proviant · '+n(state.smoked)+' / '+n(smokeLimit)+
        ' Fisch. Pro Räuchergang brauchst du beim nächsten Kauf für die Flößer '+n(smokeBatch.yield)+' Fisch weniger. Der Münzpreis bleibt gleich.'
      button.disabled=!available
      button.textContent=state.smokeUntil ? 'Noch '+timerText(state.smokeUntil-state.elapsed) :
        blocked || n(smokeBatch.fish)+' Fisch räuchern · '+duration(smokeBatch.duration)
    }
    $('#routes').textContent = state.store < MAX_STORE ? 'Ab Lagerstufe 5 kannst du Kutter und Flöße versorgen.' :
      state.light ? 'Solange das Licht brennt, legt für jeden aktiven Dienst alle 24 Minuten ein Schiff an.' : 'Die Schiffe warten, bis das Leuchtfeuer wieder brennt.'
    for (const card of cards.querySelectorAll('.card')) {
      const key = card.dataset.key
      const {cargo, load} = services[key]
      const {available, costs, blocked} = quote(state,key)
      const reserve = state[key], next = untilArrival(reserve)
      const ship = key === 'buoys' ? 'Kutter' : 'Floß'
      card.disabled = !available
      card.classList.toggle('active', reserve > 0)
      card.style.setProperty('--progress', (1 - next / DAY) * 100 + '%')
      card.querySelector('small').textContent = reserve ? duration(reserve) + ' übrig' : ''
      card.querySelector('.benefit').textContent = ship + ' · +' + load + ' ' + labels[cargo] + ' je Fahrt'
      const secs = Math.ceil(next / 1000)
      const countdown = Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2,'0')
      const arrival = reserve ? (state.light ? 'Ankunft in ' + countdown + ' min' : 'Fahrt pausiert') : 'Außer Dienst'
      const overflow=state.built.depot!==undefined && state.depot[cargo]<depotLimits[cargo]
      card.querySelector('.arrival').textContent = arrival + (isFull(state,cargo) ? overflow?' · Zum Küstenlager':' · Lager voll' : '')
      card.querySelector('.details').innerHTML = blocked || '<span>+' + duration(SERVICE_SHIFT) + '</span>' + prices(costs)
    }
  }

  function update() {
    $('#to-bay').hidden=state.built.landing===undefined
    $('#to-cliffs').hidden=!cliffsOpen(state)
    $('#garten').hidden=!state.plot
    for (const [id,{piece,project}] of Object.entries(places)) {
      if (piece) $('#'+id).hidden=!placed(state,piece)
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
      tab==='upgrades' && section==='supplies' ? Math.ceil(lightRemaining(state)/1000) : '',
      state.depot.wood,state.depot.fish,!!state.workshop,state.journal?.scope,state.journal?.coast,
      state.smoked,state.smokeUntil && Math.ceil((state.smokeUntil-state.elapsed)/1000),
      state.watered && state.elapsed-state.watered<DAY,
      ...Object.values(state.levels),state.queued,...Object.keys(state.built),
      ...Object.entries(state.jobs).map(([k,t])=>k+Math.ceil((t-state.elapsed)/1000)),
      state.built.vane !== undefined && section==='projects' ? Math.floor(state.elapsed/1000) : '',
      Math.floor(100*state.rainWater/barrelFull)].join()
    if (inventory !== lastInventory) {
      lastInventory = inventory
      if (!$('#decor').hidden) refreshDecor()
      for (const k of resources) {
        const node = $('#' + k)
        const limit = capacity(state,k)
        node.title = `${state[k]} von ${limit} ${labels[k]}`
        node.style.setProperty('--stock', state[k] / limit * 100 + '%')
        node.classList.toggle('full', isFull(state, k))
        node.setAttribute('aria-label', node.title)
        node.querySelector('b').textContent = count(state[k])
      }
      if (tab === 'upgrades' && section !== 'coast') {
        constructionStatus()
        for (const card of cards.querySelectorAll('.card')) buildCard(card,card.dataset.key)
      }
      if (tab === 'tasks') {
        $('#feed-gulls').disabled = state.fish < 1
        $('#campfire').disabled = state.wood < 1
      }
    }
    if (feeding.open && (Number(amountInput.max) !== state[stockKey] ||
        stockKey === 'wood' && Boolean(rainIntensity(state.elapsed)) !== previewRain)) previewStock()
    if (tab === 'upgrades' && section === 'coast') serviceCards()
    const meter = [state.light, state.levels.lens, state.oil, isFull(state, 'coins')].join()
    if (lastMeter !== meter) {
      lastMeter = meter
      $('#percent').textContent = state.light + '%'
      $('.status').setAttribute('aria-label','Leuchtkraft '+state.light+' %, Einnahmen erklären')
      $('.status').classList.toggle('low', state.light <= 20)
      $('.status').title = isFull(state, 'coins') ? 'Geldbeutel voll' :
        state.light ? '+' + income(state) + ' Münzen alle 10 s · ' + state.oil + (state.oil === 1 ? ' Kanne in Reserve' : ' Kannen in Reserve') : 'Mit „Lampe warten“ entzündest du das Licht und verdienst wieder Münzen.'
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
          link.firstChild.textContent = plan ? 'Vorhaben · ' + plan.title : 'Vorhaben erfüllt'
          link.lastChild.textContent = plan ? planProgress(plan) : 'Zur Werkbank'
        }
      }
    }
    const task = tasks[state.task], pause=actions.leisure.scene
    const current = state.boatFishing ? 'boatFishing' : activity(state) ?? pause?.key ?? null
    const sleeping = current === 'sleep', energy = energyPercent(state)
    const status = sleeping ? 'Schläft · '+timerText(state.elapsed-state.sleepSince,false,Math.floor) : state.boatFishing?'Angelt im Boot':task?.name ?? pause?.status ?? 'Ruht sich aus'
    const level = 'Energie '+energy+' %'
    const maintaining = needsLight(state) && current === 'light'
    const label = sleeping ? 'Aufwachen' : maintaining ? 'Wartung läuft' :
      needsLight(state) ? 'Lampe warten' : task ? 'Arbeit beenden und schlafen' : 'Schlafen'
    const hint = needsLight(state) ? 'Ohne Ölreserve weckt dich die Lampe bei 10 %.' :
      sleeping ? 'Bis 5 Uhr oder bis die Lampe dich braucht.' :
      state.awakeUntil > state.elapsed ? 'Diese Nacht bleibst du wach.' :
      state.campfire ? 'Am Lagerfeuer bleibst du wach.' : 'Schlaf erholt viermal schneller als eine Pause.'
    function write(selector,value) {
      const node = $(selector)
      if (node.textContent !== value) node.textContent = value
    }
    document.documentElement.classList.toggle('asleep',sleeping)
    document.documentElement.classList.toggle('night',isNight(state.elapsed))
    const dim = sleeping && state.nightMode === true
    document.documentElement.classList.toggle('dimmed',dim)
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
      $('#sleep').title = hint
    }
    if (tab === 'tasks') {
      write('#rest-status',status+' · '+level)
      write('#rest-hint',hint)
      write('#rest-toggle',label)
      $('#rest-toggle').disabled = maintaining
      $('#alternate-work').checked = state.alternateWork
      $('#auto-sleep').checked = state.autoSleep
    }
    if (lastTask !== current || sleeping && $('#current').dataset.energy !== String(energy)) {
      lastTask = current
      $('#current').dataset.energy = energy
      $('#current').title = sleeping ? 'Schläft · '+level : task?.name ?? pause?.status ?? 'Aufgabe wählen'
      $('#current').classList.toggle('free',!!pause)
      $('#current').classList.toggle('idle',!current)
      $('#work').innerHTML = sleeping ? glyph('moon')+'Schläft · '+energy+' %' :
        task ? icon(task.icon)+status : pause ? pastimeIcon(pause)+pause.status : glyph('tasks')+'Keine Aufgabe'
    }
    $('.meter span').style.width = (sleeping ? energy : task ? state.progress/(task.seconds*10) : 0)+'%'
  }

  function audioButton() {
    $('#sound').innerHTML = glyph(state.sound ? 'sound' : 'mute')
    $('#sound').title = state.sound ? 'Ton ausschalten' : 'Ton einschalten'
    $('#sound').setAttribute('aria-label',$('#sound').title)
    $('#audio').checked = state.sound
    $('#muted-hint').hidden = state.sound
  }

  const openMenu = setupMenu(state, actions)
  function openGuide(selected) {
    $('#income').textContent = `${state.light ? 'Das Licht reicht mit deinem Ölvorrat noch für '+duration(lightRemaining(state))+'.' : 'Die Lampe ist aus. Unter „Aufgaben“ kannst du sie wieder anzünden.'} Du hast Platz für ${capacity(state,'wood')} Holz, ${capacity(state,'fish')} Fisch und ${capacity(state,'coins')} Münzen. Solange die Lampe brennt, verliert sie alle 10 Sekunden einen Prozentpunkt Leuchtkraft. Dafür erhältst du jeweils bis zu ${income(state)} Münzen. Bei vollem Geldbeutel brennt das Licht weiter, bringt aber keine Münzen.`
    openMenu(selected)
  }

  function showUpdate(next, { reset, installed = false }) {
    const notice = $('#update')
    const later = $('#update-later')
    const now = $('#update-now')
    const error = $('#update-error')
    const label = $('#version')
    label.classList.remove('marked')
    label.title = 'Inselchronik öffnen'
    label.setAttribute('aria-label', version + ' – ' + label.title)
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
        $('#entries').prepend(notice)
        label.classList.add('marked')
        label.title = 'Update auf v' + next + ' in der Inselchronik'
        label.setAttribute('aria-label', version + ' – ' + label.title)
      }
      label.focus()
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
      location.replace(url)
    }
  }

  function closeMenu() {
    if (!tab) return
    if (cards.contains(document.activeElement)) {
      // The current task disappears on small screens when work stops.
      const idle = opener.id === 'current' && !state.task
      const target = idle ? $('#tasks') : opener
      target.focus()
    }
    showTab(null)
  }
  document.addEventListener('click',e => {
    if (!e.composedPath().includes(cards) && !e.target.closest('#tasks,#upgrades,#current,.respite')) closeMenu()
  })
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape' && !state.paused) closeMenu()
  })
  for (const id of [...Object.keys(places),'current','tasks','upgrades']) $('#'+id).onclick = event => {
    opener = event.currentTarget
    if (opener.id==='current') showTab(actions.leisure.scene?'leisure':'tasks')
    else if (opener.id==='tasks' && tab==='leisure') closeMenu()
    else showTab(opener.id)
  }
  cards.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    if (button.dataset.duty) {
      if (tab===button.dataset.duty) return
      opener=$('#tasks')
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
    if (button?.dataset.section === 'workshop' || button?.id === 'active-plan') {
      closeMenu()
      shop.open(button.id === 'active-plan' ? 'plans' : 'room')
      return
    }
    if (button?.dataset.section) {
      section = button.dataset.section
      renderCards()
      cards.querySelector('[aria-pressed=true]').focus({preventScroll:true})
      return
    }
    const key = button?.dataset.key
    if (!key) return
    if (tab === 'tasks') {
      actions.select(key,key==='fish' && state.boatFishing)
      closeMenu()
    } else {
      const reserve = button.dataset.reserve === 'yes'
      if (actions.purchase(key,reserve) && section !== 'coast' && key !== 'oil') {
        const message = reserve ? (state.queued ? 'vorgemerkt' : 'Vormerkung aufgehoben') :
          key==='axe' ? 'Stufe '+state.levels.axe : 'Bau begonnen'
        showMessage(buildings[key].name+' · '+message)
      }
    }
    update()
  }
  $('#settings').onclick = () => openGuide($('#preferences-tab'))
  $('.status').onclick = () => openGuide($('#help-tab'))
  $('#sound').onclick = $('#audio').onchange = async () => {
    if (!await actions.toggleAudio()) showMessage('Ton ist in diesem Browser nicht verfügbar.')
    audioButton()
  }
  function applyMotion() {
    document.documentElement.classList.toggle('still', !state.motion)
    $('#lightning').disabled = !state.motion
    $('#lightning').checked = state.motion && state.lightning !== false
    if (!state.motion) for (const effect of $('.wallet').getAnimations({subtree:true})) effect.cancel()
  }
  applyMotion()
  $('#motion').onchange = e => {
    state.motion = e.target.checked
    applyMotion()
    actions.save()
  }
  $('#lightning').onchange = e => {
    state.lightning = e.target.checked
    actions.save()
  }
  for (const channel of document.querySelectorAll('[data-channel]')) {
    const key=channel.dataset.channel+'Muted'
    channel.checked=state.volumes?.[key]!==true
    channel.onchange=()=>{
      state.volumes={...state.volumes,[key]:!channel.checked}
      actions.setLevels(state.volumes)
      actions.save()
    }
  }
  for (const slider of document.querySelectorAll('[data-volume]')) {
    const key=slider.dataset.volume
    const percent=document.createElement('span')
    percent.setAttribute('aria-hidden','true')
    slider.after(percent)
    function displayLevel() {
      percent.textContent=slider.value+' %'
      slider.setAttribute('aria-valuetext',percent.textContent)
    }
    slider.value=100*(state.volumes?.[key] ?? 1)
    displayLevel()
    slider.oninput=()=>{
      displayLevel()
      state.volumes={...state.volumes,[key]:Number(slider.value)/100}
      actions.setLevels(state.volumes)
      actions.save()
    }
    if (key==='feedback') slider.onchange=()=>{
      if (state.sound && slider.valueAsNumber>0) actions.previewFeedback()
    }
  }
  audioButton()
  update()
  return { update, showGains, showMessage, showUpdate, audioButton }
}
