import { fadeTab } from './menuTabs.js'
import { english, locale } from './language.js'
import { exportStatus } from './closeWarning.js'
import { buildingPlot } from './game/construction.js'
import { MAX_STORE, oilCapacity, plots, supplies } from './game/supplies.js'
import { exportProgress, importProgress } from './game/state.js'
import { dioramaOptions } from './game/diorama.js'
import { clock, upgrades, MAX_LEVEL } from './game/rules.js'
import { icon, stylePreview, setMenuTitle } from './art/icons.js'

const $ = selector => document.querySelector(selector)

export function setupMenu(state, actions) {
  const returnStart = $('#return-start'), returnError = $('#return-error')
  returnStart.hidden = false
  returnStart.onclick = () => {
    if (actions.returnToStart()) return
    returnError.hidden = false
    returnError.scrollIntoView({ block:'nearest' })
  }
  const shared = $('#time-shared'), wait = $('#wait-on-return')
  function showTime() {
    shared.checked = state.sharedTime
    $('#time-away').checked = !state.sharedTime
    wait.checked = state.waitOnReturn
    $('#wait-option').hidden = !state.sharedTime
  }
  $('#island-time').onchange = () => {
    state.sharedTime = shared.checked
    state.waitOnReturn = wait.checked
    showTime()
    actions.save()
  }
  showTime()
  const tabs = [...document.querySelectorAll('#guide [role=tab]')]
  const timeFormat = new Intl.DateTimeFormat(locale, { timeStyle:'medium' })
  const levels = Object.entries(upgrades).map(([key, upgrade]) => {
    const label = document.createElement('dt')
    label.textContent = upgrade.name
    const value = document.createElement('dd')
    $('#game-stats').append(label, value)
    return { key, value }
  })
  $('#game-stats').insertAdjacentHTML('beforeend',
    '<dt>Vorratslager</dt><dd id="store-level"></dd><dt>Ölkannen</dt><dd id="oil-stock"></dd><dt>Garten</dt><dd id="plot-name"></dd>')
  function updateStats() {
    $('#last-export').textContent = exportStatus(state)
    $('#store-level').textContent = 'Stufe ' + state.store + ' / ' + MAX_STORE
    $('#oil-stock').textContent = state.oil + ' / ' + oilCapacity(state)
    $('#plot-name').textContent = buildingPlot(state) ? 'Im Bau' :
      state.plot ? supplies[plots[state.plot-1]].name : 'Unbebaut'
    const { lastSuccess, failed } = actions.storage
    const age = Math.max(0, Math.floor((Date.now() - lastSuccess) / 1000))
    const elapsed = age < 60 ? age + ' s' : Math.floor(age / 60) + ' min'
    const relative = age === 0 ? 'gerade eben' : english ? elapsed + ' ago' : 'vor ' + elapsed
    $('#last-save').textContent = lastSuccess === null ? 'Seit dem Öffnen noch nicht gespeichert' :
      timeFormat.format(lastSuccess) + ' Uhr · ' + relative
    $('#storage').classList.toggle('failed', failed)
    $('#storage').textContent = failed ?
      'Speichern fehlgeschlagen. Wähle „Exportieren“, um eine Sicherung auf deinem Gerät zu speichern.' :
      'Automatisch gespeichert. Dein Spielstand bleibt in diesem Browser.'
    const seconds = Math.floor(state.elapsed / 1000)
    const duration = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    $('#play-time').textContent = duration.map(n => String(n).padStart(2,'0')).join(':')
    $('#island-day').textContent = clock(state).day
    for (const { key, value } of levels) value.textContent = 'Stufe ' + state.levels[key] + ' / ' + MAX_LEVEL
  }
  let statsTimer
  $('#guide').addEventListener('close', () => clearInterval(statsTimer))
  const positions=new Map()
  function selectTab(selected) {
    const guide=$('#guide')
    const previous=tabs.find(tab=>tab.getAttribute('aria-selected')==='true')
    if (guide.open && previous) positions.set(previous,guide.scrollTop)
    for (const tab of tabs) {
      const active = selected === tab
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
    }
    if (guide.open && previous!==selected) {
      guide.scrollTop=positions.get(selected) ?? 0
      fadeTab(document.getElementById(selected.getAttribute('aria-controls')))
    }
    clearInterval(statsTimer)
    if (selected === $('#save-tab')) {
      updateStats()
      statsTimer = setInterval(updateStats, 1000)
    }
  }
  tabs.forEach((tab, index) => {
    tab.onclick = () => selectTab(tab)
    tab.onkeydown = event => {
      const target = { ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:tabs.length-1 }[event.key]
      if (target === undefined) return
      event.preventDefault()
      const next = tabs.at(target % tabs.length)
      selectTab(next)
      next.focus({preventScroll:true})
    }
  })

  const ask = imported => confirmReplacement(actions.trial, actions.replace, imported)
  $('#reset-save').onclick = () => ask()
  function exportWatch() {
    $('#save-error').textContent = ''
    // Include untouched defaults even when the destination has different settings.
    const backup = exportProgress({
      ...state, language:$('#language').value, artScale:Number($('#art-preview').value),
      lightning:state.lightning !== false, nightMode:state.nightMode === true,
      autoLeisure:state.autoLeisure !== false, diorama:dioramaOptions(state.diorama),
      volumes:state.volumes ?? {},
    }, actions.trial)
    const blob = new Blob([backup], { type:'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = (actions.trial ? 'Alone-Probewache-' : 'Alone-') + new Date().toISOString().replaceAll(':','-') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
    // Browsers report the request, not whether the player kept the download.
    state.lastExportAt = Date.now()
    actions.save()
    $('#last-export').textContent = exportStatus(state)
  }
  $('#export-save').onclick = exportWatch
  $('#remind-export').onclick = exportWatch
  const input = $('#save-file')
  $('#import-save').onclick = () => input.click()
  input.onchange = async () => {
    const file = input.files[0]
    if (!file) return
    input.value = ''
    $('#save-error').textContent = ''
    let imported
    try {
      if (file.size <= 1024 * 1024) imported = importProgress(await file.text(), actions.trial)
    } catch { /* Invalid JSON or unreadable file. */ }
    if (!imported) {
      $('#save-error').textContent = 'Die Datei lässt sich nicht laden. Du brauchst eine gültige Sicherung für ' + (actions.trial ? 'die Probewache.' : 'das Hauptspiel.')
    } else if ($('#guide').open) ask(imported)
  }

  return function openMenu(selected) {
    actions.diorama.refresh()
    returnError.hidden = true
    $('#save-error').textContent = ''
    $('#motion').checked = state.motion
    if (selected === $('#help-tab')) $('#income').parentElement.open = true
    positions.clear()
    selectTab(selected)
    $('#guide').show()
    selected.focus()
    $('#guide').scrollTop = 0
  }
}

export function confirmReplacement(trial, replace, imported) {
  const confirm = $('#confirm-save')
  const slot = trial ? 'Probewache' : english ? 'watch' : 'Wache'
  setMenuTitle($('#confirm-title'), 'menu-warning', imported ? 'Sicherung laden?' : 'Neue ' + slot + (english ? '?' : ' beginnen?'))
  $('#confirm-text').textContent = imported ?
    'Wenn du die Sicherung lädst, ersetzt sie den gesamten Spielstand deiner aktuellen ' + slot + '.' :
    'Alle Vorräte, Ausbauten, Entdeckungen und Tagebucheinträge deiner aktuellen ' + slot + ' gehen dauerhaft verloren.'
  $('#confirm-error').textContent = ''
  $('#replace-save').textContent = imported ? 'Spielstand ersetzen' : 'Spielstand löschen'
  $('#replace-save').onclick = () => {
    if (!replace(imported)) $('#confirm-error').textContent = 'Speichern fehlgeschlagen. Dein Spielstand bleibt unverändert.'
  }
  confirm.showModal()
  $('#cancel-save').onclick = () => confirm.close()
}

export function setupPreferences(state, { audio, save }, showMessage) {
  const preview=$('#art-preview')
  if ([1,4].includes(state.artScale)) preview.value = String(state.artScale)
  stylePreview(preview.value)
  preview.onchange = () => {
    state.artScale = Number(preview.value)
    stylePreview(preview.value)
    save()
  }
  function audioButton() {
    $('#sound').innerHTML = icon(state.sound ? 'menu-sound' : 'menu-mute')
    $('#sound').dataset.tooltip = state.sound ? 'Ton ausschalten' : 'Ton einschalten'
    $('#sound').setAttribute('aria-label',$('#sound').dataset.tooltip)
    $('#audio').checked = state.sound
    $('#muted-hint').hidden = state.sound
  }

  async function setAudio(on) {
    try {
      await audio.enable(on, state.volumes)
      state.sound = on
    } catch {
      state.sound = false
      showMessage('Ton ist in diesem Browser nicht verfügbar.',2800,'warning')
    }
    audioButton()
  }
  $('#sound').onclick = $('#audio').onchange = async () => {
    await setAudio(!state.sound)
    save()
  }
  const motionOptions = [$('#parallax'), $('#lightning')]
  function applyMotion() {
    document.documentElement.classList.toggle('still', !state.motion)
    for (const option of motionOptions) {
      option.disabled = !state.motion
      option.checked = state.motion && state[option.id] !== false
    }
    if (!state.motion) for (const effect of $('.wallet').getAnimations({subtree:true})) effect.cancel()
  }
  applyMotion()
  $('#motion').checked = state.motion
  $('#motion').onchange = e => {
    state.motion = e.target.checked
    applyMotion()
    save()
  }
  for (const option of motionOptions) option.onchange = () => {
    state[option.id] = option.checked
    save()
  }
  for (const channel of document.querySelectorAll('[data-channel]')) {
    const key=channel.dataset.channel+'Muted'
    channel.checked=state.volumes?.[key]!==true
    channel.onchange=()=>{
      state.volumes={...state.volumes,[key]:!channel.checked}
      audio.setLevels(state.volumes)
      save()
    }
  }
  for (const slider of document.querySelectorAll('[data-volume]')) {
    const key=slider.dataset.volume
    const percent=slider.nextElementSibling ?? document.createElement('span')
    percent.setAttribute('aria-hidden','true')
    slider.after(percent)
    function displayLevel() {
      slider.style.setProperty('--level',slider.value+'%')
      percent.textContent=slider.value+' %'
      slider.setAttribute('aria-valuetext',percent.textContent)
    }
    slider.value=100*(state.volumes?.[key] ?? 1)
    displayLevel()
    slider.oninput=()=>{
      displayLevel()
      state.volumes={...state.volumes,[key]:Number(slider.value)/100}
      audio.setLevels(state.volumes)
      save()
    }
    if (key==='feedback') slider.onchange=()=>{
      if (state.sound && slider.valueAsNumber>0) audio.effect('select')
    }
  }
  audioButton()
  return () => setAudio(true)
}
