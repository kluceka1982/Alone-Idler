import { createJournal } from './journal.js'
import { setupMenu } from './menu.js'
import { glyph, icon } from './art/icons.js'
import { releases } from './releases.js'
import { tasks, upgrades, cost, canBuy, clock, income, reward, MAX_LEVEL, limits, isFull } from './game/rules.js'

const labels = { wood: 'Holz', fish: 'Fisch', coins: 'Münzen' }
const format = new Intl.NumberFormat('de-DE', { notation: 'compact', maximumFractionDigits: 1 })
const count = n => n < 10000 ? n : format.format(n)
const $ = selector => document.querySelector(selector)

export function createUI(state, actions) {
  let tab, lastTask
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

  function showGains(gains, offline) {
    const items = Object.entries(gains).filter(([,n]) => n > 0)
    if (!items.length) return
    const list = items.map(([k,n]) =>
      `<span>+${count(n)} ${k === 'light' ? '% ' + glyph('sun') : icon(k)}</span>`).join('')
    if (offline) showMessage('In deiner Abwesenheit ' + list, 6000)
    else if (items.some(([k]) => k !== 'coins')) showMessage(list, 1400)
    for (const [k] of items) {
      if (k !== 'light') $('#' + k).animate([{ color: '#ffcb65', transform: 'translateY(-3px)' }, {}], 600)
    }
  }

  function showTab(next) {
    tab = tab === next ? null : next
    cards.hidden = !tab
    $('#tasks').setAttribute('aria-expanded', tab === 'tasks')
    $('#upgrades').setAttribute('aria-expanded', tab === 'upgrades')
    $('#current').setAttribute('aria-expanded',tab === 'tasks')
    if (!tab) return
    const data = tab === 'tasks' ? tasks : upgrades
    cards.innerHTML = Object.entries(data).map(([key, item]) =>
      `<button class="card" data-key="${key}">
        ${icon(item.icon,'large')}
        <span class="info">
          <span class="name">${item.name}<small></small></span>
          ${item.benefit ? '<span class="benefit">' + item.benefit + '</span>' : ''}
          <span class="details"></span>
        </span>
        <span class="progress"></span>
      </button>`).join('')
    lastInventory = null
    update()
    cards.querySelector('button:enabled')?.focus({preventScroll:true})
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
    card.querySelector('.details').innerHTML = max ? 'Maximale Stufe' :
      cost(state,key).map(([k,n]) =>
        `<span class="${state[k]<n?'missing':''}" aria-label="${n} ${labels[k]}">${icon(k)} ${n}</span>`).join('')
    card.title = max ? 'Vollständig ausgebaut' : 'Kosten: ' + cost(state,key)
      .map(([k,n]) => n+' '+labels[k]).join(', ')
  }

  function update() {
    refreshJournal()
    const time = clock(state)
    if (time.time !== lastTime) {
      lastTime = time.time
      $('#clock').innerHTML = glyph(time.hour >= 6 && time.hour < 19 ? 'sun' : 'moon') +
        `Tag ${time.day} <i></i> ${time.time}`
    }
    const inventory = resources.map(k=>state[k]).join()
    if (inventory !== lastInventory) {
      lastInventory = inventory
      for (const k of resources) {
        const node = $('#' + k)
        node.title = `${state[k]} von ${limits[k]} ${labels[k]}`
        node.classList.toggle('full', isFull(state, k))
        node.setAttribute('aria-label', node.title)
        node.querySelector('b').textContent = count(state[k])
      }
      if (tab === 'upgrades') for (const card of cards.children) upgradeCard(card,card.dataset.key)
    }
    const meter = [state.light, state.levels.lens, isFull(state, 'coins')].join()
    if (lastMeter !== meter) {
      lastMeter = meter
      $('#percent').textContent = state.light + '%'
      $('.status').setAttribute('aria-label','Leuchtkraft '+state.light+' %, Einnahmen erklären')
      $('.status').classList.toggle('low', state.light <= 20)
      $('.status').title = isFull(state, 'coins') ? 'Geldbeutel voll' :
        state.light ? '+' + income(state) + ' Münzen alle 10 s' : 'Lampe warten, um wieder Münzen zu verdienen'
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
    $('#income').textContent = `Du kannst ${limits.wood} Holz, ${limits.fish} Fisch und ${limits.coins} Münzen lagern. Alle 10 Sekunden verliert die Lampe einen Prozentpunkt Leuchtkraft und bringt dir bis zu ${income(state)} Münzen, solange Platz im Geldbeutel ist. „Lampe warten“ endet bei 100 %.`
    openMenu(event.currentTarget.matches('.status'))
  }

  function closeMenu() {
    if (!tab) return
    const trigger = $('#'+tab)
    if (cards.contains(document.activeElement)) trigger.focus()
    showTab(null)
  }
  document.addEventListener('click',e => {
    if (!e.target.closest('#tasks,#upgrades,#current,#cards')) closeMenu()
  })
  document.addEventListener('keydown',e => {
    if (e.key === 'Escape') closeMenu()
  })
  $('#current').onclick = $('#tasks').onclick = () => showTab('tasks')
  $('#upgrades').onclick = () => showTab('upgrades')
  cards.onclick = e => {
    const key = e.target.closest('button')?.dataset.key
    if (!key) return
    if (tab === 'tasks') {
      actions.select(key)
      closeMenu()
    } else if (actions.purchase(key)) showMessage(upgrades[key].name + ' · Stufe ' + state.levels[key])
    update()
  }
  $('#settings').onclick = $('.status').onclick = openGuide
  $('#sound').onclick = $('#audio').onchange = async () => {
    if (!await actions.toggleAudio()) showMessage('Ton ist in diesem Browser nicht verfügbar.')
    audioButton()
  }
  $('#motion').onchange = e => {
    state.motion = e.target.checked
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
