import { buildingPlot } from './game/construction.js'
import { MAX_STORE, oilCapacity, plots, supplies } from './game/supplies.js'
import { exportProgress, importProgress } from './game/state.js'
import { clock, upgrades, MAX_LEVEL } from './game/rules.js'

const $ = selector => document.querySelector(selector)

export function setupMenu(state, actions) {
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
  const timeFormat = new Intl.DateTimeFormat('de-DE', { timeStyle:'medium' })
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
    $('#store-level').textContent = 'Stufe ' + state.store + ' / ' + MAX_STORE
    $('#oil-stock').textContent = state.oil + ' / ' + oilCapacity(state)
    $('#plot-name').textContent = buildingPlot(state) ? 'Im Bau' :
      state.plot ? supplies[plots[state.plot-1]].name : 'Unbebaut'
    const { lastSuccess, failed } = actions.storage
    const age = Math.max(0, Math.floor((Date.now() - lastSuccess) / 1000))
    const relative = age === 0 ? 'gerade eben' : age < 60 ? 'vor ' + age + ' s' : 'vor ' + Math.floor(age / 60) + ' min'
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
  function selectTab(selected) {
    for (const tab of tabs) {
      const active = selected === tab
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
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
      next.focus()
    }
  })

  const confirm = $('#confirm-save')
  function ask(imported) {
    const slot = actions.trial ? 'Probewache' : 'Wache'
    $('#confirm-title').textContent = imported ? 'Sicherung laden?' : 'Neue ' + slot + ' beginnen?'
    $('#confirm-text').textContent = imported ?
      'Wenn du die Sicherung lädst, ersetzt sie den gesamten Spielstand deiner aktuellen ' + slot + '.' :
      'Alle Vorräte, Ausbauten, Entdeckungen und Tagebucheinträge deiner aktuellen ' + slot + ' gehen dauerhaft verloren.'
    $('#confirm-error').textContent = ''
    $('#replace-save').textContent = imported ? 'Spielstand ersetzen' : 'Spielstand löschen'
    $('#replace-save').onclick = () => {
      if (!actions.replace(imported)) $('#confirm-error').textContent = 'Speichern fehlgeschlagen. Dein Spielstand bleibt unverändert.'
    }
    confirm.showModal()
  }
  $('#cancel-save').onclick = () => confirm.close()
  $('#reset-save').onclick = () => ask()
  $('#export-save').onclick = () => {
    $('#save-error').textContent = ''
    const blob = new Blob([exportProgress(state, actions.trial)], { type:'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = (actions.trial ? 'Alone-Probewache-' : 'Alone-') + new Date().toISOString().replaceAll(':','-') + '.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }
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
    $('#save-error').textContent = ''
    $('#motion').checked = state.motion
    if (selected === $('#help-tab')) $('#income').parentElement.open = true
    selectTab(selected)
    $('#guide').showModal()
    selected.focus()
    $('#guide').scrollTop = 0
  }
}
