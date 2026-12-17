import { createJournal } from './journal.js'
import { firstWindow, nextStep } from './game/chapters.js'
import { setupMenu } from './menu.js'
import { glyph, icon } from './art/icons.js'
import { releases } from './releases.js'
import { tasks, upgrades, cost, canBuy, clock, income, reward, MAX_LEVEL, isFull } from './game/rules.js'
import { capacity, oilSlots, quote, supplies, MAX_STORE, HOUR } from './game/supplies.js'

const labels = { wood: 'Holz', fish: 'Fisch', coins: 'Münzen' }
const format = new Intl.NumberFormat('de-DE', { notation: 'compact', maximumFractionDigits: 1 })
const count = n => n < 10000 ? n : format.format(n)
const $ = selector => document.querySelector(selector)

export function createUI(state, actions) {
  let tab, opener, lastTask, section = 'gear', summaryUntil = 0
  let lastTime, lastInventory, lastMeter, timer
  const cards = $('#cards')
  const resources = Object.keys(labels)
  $('.wallet').innerHTML = resources.map(key =>
    `<span id="${key}">${icon(key)}<b></b></span>`).join('')
  $('#settings').innerHTML = glyph('settings')
  $('#sun').innerHTML = icon('lantern')
  $('#journal').insertAdjacentHTML('afterbegin',glyph('book'))
  for (const button of document.querySelectorAll('dialog .close')) button.innerHTML = glyph('close')
  const version = 'v' + releases[0].version
  $('#version').innerHTML = glyph('book') + version
  $('#version').setAttribute('aria-label', version + ' – Inselchronik öffnen')
  $('#logbook-title').insertAdjacentHTML('afterbegin', icon('lantern'))
  $('#entries').innerHTML = releases.map(entry =>
    `<article>
      <h3>${entry.title} <span>v${entry.version}</span></h3>
      <p>${entry.story}</p>
    </article>`).join('')
  const refreshJournal=createJournal(state,actions)
  $('#tasks').innerHTML = glyph('tasks') + 'Aufgaben'
  $('#upgrades').innerHTML = glyph('hammer') + 'Ausbau'

  function showMessage(message, delay = 2800) {
    clearTimeout(timer)
    const toast = $('#toast')
    toast.innerHTML = message
    toast.hidden = false
    timer = setTimeout(() => { toast.hidden = true }, delay)
  }

  function showGains(gains, report) {
    const items = Object.entries(gains).filter(([,n]) => n > 0)
    if (!report && (!items.length || Date.now() < summaryUntil)) return
    const list = items.map(([k,n]) =>
      `<span>+${count(n)} ${k === 'light' ? '% ' + glyph('sun') : icon(k)}</span>`).join('')
    if (report) {
      const notes = []
      if (report.used) notes.push(report.used + (report.used === 1 ? ' Kanne verbraucht' : ' Kannen verbraucht'))
      if (report.filled) notes.push(report.filled === 'wood' ? 'Holzlager voll' : 'Fischkorb voll')
      if (report.lostCoins) notes.push('Geldbeutel voll')
      if (!state.light) notes.push('Licht aus')
      if (report.finished) notes.push(supplies[report.finished].name + ' fertig')
      const first = firstWindow(state, nextStep(state))
      if (report.tide || (first > state.elapsed - report.duration && first <= state.elapsed)) notes.push('Neue Spur im Tagebuch')
      else if (report.discovery) notes.push('Neu im Fangbuch · ' + report.discovery)
      const title = 'Abwesenheit · ' + duration(report.duration) + (report.capped ? ' angerechnet' : '')
      closeMenu()
      summaryUntil = Date.now() + 7000
      showMessage('<strong>' + title + '</strong>' + (list || 'Keine Erträge') +
        (notes.length ? '<small>' + notes.join(' · ') + '</small>' : ''), 7000)
    }
    else if (items.some(([k]) => k !== 'coins')) showMessage(list, 1400)
    for (const [k] of items) {
      if (state.motion && k !== 'light') $('#' + k).animate([{ color: '#ffcb65', transform: 'translateY(-3px)' }, {}], 600)
    }
  }

  function duration(ms) {
    const h = Math.floor(ms / HOUR)
    const min = Math.floor(ms / 60000) % 60
    return h ? h + ' h' + (min ? ' ' + min + ' min' : '') :
      min ? min + ' min' : Math.ceil(ms / 1000) + ' s'
  }

  function showTab(next) {
    tab = tab === next ? null : next
    cards.hidden = !tab
    $('#tasks').setAttribute('aria-expanded', tab === 'tasks')
    $('#upgrades').setAttribute('aria-expanded', tab === 'upgrades')
    $('#current').setAttribute('aria-expanded',tab === 'tasks')
    if (!tab) return
    renderCards()
    cards.querySelector('.card:enabled, .sections button[aria-pressed=true]')?.focus({preventScroll:true})
  }

  function renderCards() {
    const data = tab === 'tasks' ? tasks : section === 'gear' ? upgrades : supplies
    const switcher = tab === 'tasks' ? '' :
      '<div class="sections"><button data-section="gear" aria-pressed="' + (section === 'gear') + '">Ausrüstung</button>' +
      '<button data-section="supplies" aria-pressed="' + (section === 'supplies') + '">Insel & Vorräte</button></div>'
    cards.innerHTML = switcher + Object.entries(data).map(([key, item]) =>
      `<button class="card" data-key="${key}">
        ${icon(item.icon,'large')}
        <span class="info">
          <span class="name">${item.name}<small></small></span>
          ${data === supplies ? '<span class="benefit"></span>' : item.benefit ? '<span class="benefit">' + item.benefit + '</span>' : ''}
          <span class="details"></span>
        </span>
        <span class="progress"></span>
      </button>`).join('')
    lastInventory = null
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
    card.title = full ? fullText : active ? name+' stoppen' : name+' wiederholen'
    card.querySelector('.details').innerHTML = full ? fullText :
      `<span>+${reward(state,key)} ${unit}</span><span class="duration">${glyph('clock')} ${secs} s</span>`
  }

  function upgradeCard(card,key) {
    const max = state.levels[key] >= MAX_LEVEL
    card.disabled = !canBuy(state,key)
    card.querySelector('small').textContent = 'St. ' + state.levels[key]
    card.querySelector('.details').innerHTML = max ? 'Maximale Stufe' : prices(cost(state,key))
    card.title = max ? 'Vollständig ausgebaut' : 'Kosten: ' + cost(state,key)
      .map(([k,n]) => n+' '+labels[k]).join(', ')
  }

  function prices(costs) {
    return costs.map(([k,n]) =>
        `<span class="${state[k]<n?'missing':''}" aria-label="${n} ${labels[k]}">${icon(k)} ${n}</span>`).join('')
  }

  function supplyCard(card,key) {
    const {amount,costs,blocked,available,building} = quote(state,key)
    const item = supplies[key]
    let badge, benefit
    if (key === 'store') {
      badge = 'St. ' + state.store + ' / ' + MAX_STORE
      benefit = state.store === MAX_STORE ? 'Alle Lager ausgebaut' :
        '3× Platz für Holz, Fisch und Münzen'
    } else if (key === 'oil') {
      badge = state.oil + ' / ' + oilSlots[state.plot]
      benefit = blocked ? 'Je Kanne 16 min 40 s Licht' :
        '+' + amount + (amount === 1 ? ' Kanne' : ' Kannen') + ' · je 16 min 40 s Licht'
    } else {
      badge = state.plot >= item.stage ? '✓' : duration(item.duration)
      benefit = oilSlots[item.stage] + ' Kannen · Lager bis St. ' + Math.min(MAX_STORE,item.store + 2)
    }
    const remaining = state.readyAt - state.elapsed
    card.disabled = !available
    card.classList.toggle('active',building)
    card.style.setProperty('--progress',building ? (100 - remaining / item.duration * 100) + '%' : '0%')
    card.querySelector('small').textContent = badge
    card.querySelector('.benefit').textContent = benefit
    card.querySelector('.details').innerHTML = building ? 'Noch ' + duration(remaining) : blocked || prices(costs)
  }

  function update() {
    refreshJournal()
    const time = clock(state)
    // A capped return jumps exactly 20 island days at the same time of day.
    if (time.day !== lastTime?.day || time.time !== lastTime?.time || time.sun !== lastTime?.sun) {
      lastTime = time
      $('#clock').innerHTML = glyph(time.sun ? 'sun' : 'moon') +
        `Tag ${time.day} <i></i> ${time.time}`
    }
    const inventory = [state.wood,state.fish,state.coins,state.store,state.oil,state.plot,
      state.readyAt === null ? '' : Math.ceil((state.readyAt - state.elapsed) / 1000)].join()
    if (inventory !== lastInventory) {
      lastInventory = inventory
      for (const k of resources) {
        const node = $('#' + k)
        node.title = `${state[k]} von ${capacity(state,k)} ${labels[k]}`
        node.classList.toggle('full', isFull(state, k))
        node.setAttribute('aria-label', node.title)
        node.querySelector('b').textContent = count(state[k])
      }
      if (tab === 'upgrades') {
        const refresh = section === 'gear' ? upgradeCard : supplyCard
        for (const card of cards.querySelectorAll('.card')) refresh(card,card.dataset.key)
      }
    }
    const meter = [state.light, state.levels.lens, state.oil, isFull(state, 'coins')].join()
    if (lastMeter !== meter) {
      lastMeter = meter
      $('#percent').textContent = state.light + '%'
      $('.status').setAttribute('aria-label','Leuchtkraft '+state.light+' %, Einnahmen erklären')
      $('.status').classList.toggle('low', state.light <= 20)
      $('.status').title = isFull(state, 'coins') ? 'Geldbeutel voll' :
        state.light ? '+' + income(state) + ' Münzen alle 10 s · ' + state.oil + ' Kannen in Reserve' : 'Lampe warten, um wieder Münzen zu verdienen'
    }
    if (tab === 'tasks') for (const card of cards.children) taskCard(card,card.dataset.key)
    const task = tasks[state.task]
    if (lastTask !== state.task) {
      lastTask = state.task
      $('#current').title = task?.name ?? 'Aufgabe wählen'
      $('#current').classList.toggle('idle',!task)
      $('#work').innerHTML = task ? icon(task.icon)+task.name : 'Keine Aufgabe'
    }
    $('.meter span').style.width = (task ? state.progress/(task.seconds*10) : 0)+'%'
  }

  function audioButton() {
    $('#sound').innerHTML = glyph(state.sound ? 'sound' : 'mute')
    $('#sound').title = state.sound ? 'Ton ausschalten' : 'Ton einschalten'
    $('#sound').setAttribute('aria-label',$('#sound').title)
    $('#audio').checked = state.sound
    $('#muted-hint').hidden = state.sound
  }

  const openMenu = setupMenu(state, actions)
  function openGuide(event) {
    $('#income').textContent = `Du kannst ${capacity(state,'wood')} Holz, ${capacity(state,'fish')} Fisch und ${capacity(state,'coins')} Münzen lagern. Alle 10 Sekunden verliert die Lampe einen Prozentpunkt Leuchtkraft und bringt dir bis zu ${income(state)} Münzen, solange Platz im Geldbeutel ist. „Lampe warten“ endet bei 100 %.`
    openMenu(event.currentTarget.matches('.status'))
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
    if (!e.composedPath().includes(cards) && !e.target.closest('#tasks,#upgrades,#current')) closeMenu()
  })
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape') closeMenu()
  })
  $('#current').onclick = $('#tasks').onclick = $('#upgrades').onclick = event => {
    opener = event.currentTarget
    showTab(opener.id === 'upgrades' ? 'upgrades' : 'tasks')
  }
  cards.onclick = e => {
    const button = e.target.closest('button')
    if (button?.dataset.section) {
      section = button.dataset.section
      renderCards()
      cards.querySelector('[aria-pressed=true]').focus({preventScroll:true})
      return
    }
    const key = button?.dataset.key
    if (!key) return
    if (tab === 'tasks') {
      actions.select(key)
      closeMenu()
    } else if (section === 'supplies') {
      actions.purchase(key)
    } else if (actions.purchase(key)) showMessage(upgrades[key].name + ' · Stufe ' + state.levels[key])
    update()
  }
  $('#settings').onclick = $('.status').onclick = openGuide
  $('#sound').onclick = $('#audio').onchange = async () => {
    if (!await actions.toggleAudio()) showMessage('Ton ist in diesem Browser nicht verfügbar.')
    audioButton()
  }
  function applyMotion() {
    document.documentElement.classList.toggle('still', !state.motion)
    if (!state.motion) for (const effect of $('.wallet').getAnimations({subtree:true})) effect.cancel()
  }
  applyMotion()
  $('#motion').onchange = e => {
    state.motion = e.target.checked
    applyMotion()
    actions.save()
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
  return { update, showGains, showMessage, audioButton }
}
