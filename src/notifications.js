import { glyph } from './art/icons.js'

// Messages live outside the moving world. Measure the actual rows, including
// wrapped labels and the second row of controls in the chart room.
export function setupNotifications() {
  const $ = selector => document.querySelector(selector)
  const toast = $('#toast'), cards = $('#cards'), panel = $('#panel')
  const top = document.querySelectorAll('header, #trial, #lantern-windows')
  const bottom = document.querySelectorAll('#bed-tools, #tower-tools, #bay-controls, #cliff-controls, .room-links button, .wall-links button')
  const pending = []
  let current, timer

  function layout() {
    if (toast.hidden) return
    let start = 0, end = panel.getBoundingClientRect().top
    for (const node of top) start = Math.max(start, node.getBoundingClientRect().bottom)
    for (const label of document.querySelectorAll('#lantern-windows span')) {
      start = Math.max(start, label.getBoundingClientRect().bottom)
    }
    for (const node of bottom) {
      const box = node.getBoundingClientRect()
      if (box.height) end = Math.min(end, box.top)
    }
    toast.style.bottom = window.innerHeight - end + 6 + 'px'
    toast.style.maxHeight = Math.max(0, end - start - 12) + 'px'
    toast.classList.toggle('scrollable', toast.scrollHeight > toast.clientHeight)
  }

  function blocked() {
    return document.hidden || !cards.hidden ||
      $('dialog[open], #light-switches:popover-open, header #update:not([hidden]), #decor:not([hidden]), #leave-diorama:not([hidden])')
  }

  function schedule() {
    clearTimeout(timer)
    timer = setTimeout(() => {
      current = pending.shift()
      render()
    }, current.delay)
  }

  function sync() {
    if (!current || blocked()) {
      clearTimeout(timer)
      toast.hidden = true
      return
    }
    // Give the player the full reading time after closing a covering dialog.
    if (toast.hidden) {
      toast.hidden = false
      schedule()
    }
    layout()
  }

  function render() {
    if (current) {
      toast.dataset.kind = current.kind
      const note = current.kind === 'message' || current.kind === 'warning'
      toast.innerHTML = note ? glyph(current.kind === 'warning' ? 'warning' : 'info') +
        '<div>' + current.html + '</div>' : current.html
      toast.scrollTop = 0
      const details = toast.querySelector('details')
      if (details) {
        details.querySelector('summary').insertAdjacentHTML('afterbegin',glyph('ledger'))
        details.open = !matchMedia('(max-height: 600px), (max-width: 550px)').matches
        details.ontoggle = () => {
          if (!details.isConnected || toast.hidden) return
          layout()
          schedule()
        }
      }
      toast.hidden = true
    }
    sync()
  }

  // Observe only the controls that affect the available space. Camera motion
  // and inventory ticks do not require a new measurement.
  const resize = new ResizeObserver(layout)
  for (const node of [...top, ...bottom, panel, $('#view')]) resize.observe(node)
  // The scene sets the height of the horizon after the room opens. This
  // moves the compass labels without resizing their container.
  new MutationObserver(layout).observe($('#lantern-windows'), {attributeFilter:['style','hidden']})
  const covers = new MutationObserver(sync)
  for (const node of document.querySelectorAll('dialog, #update, #decor, #cards, #leave-diorama')) {
    covers.observe(node, {attributeFilter:['hidden','open','data-layout']})
  }
  // "Later" moves the update from the header into the chronicle.
  covers.observe($('header'), {childList:true})
  $('#light-switches').addEventListener('toggle', sync)
  document.addEventListener('visibilitychange', sync)
  toast.addEventListener('scroll', () => { if (!toast.hidden) schedule() })

  return function showMessage(html, delay = 2800, kind = 'message') {
    const next = {html, delay, kind}
    if (kind === 'gain' && (current || blocked())) return
    if (current && current.kind !== 'gain' && current.html !== html) {
      // Keep the latest absence report. Preserve warnings that arrive while
      // the player is reading it or while the game is covered.
      if (kind === 'report') {
        if (current.kind !== 'report') pending.unshift(current)
      } else if (current.kind === 'report' && !cards.hidden) {
        pending.unshift(current)
      } else if (current.kind === 'report' || toast.hidden) {
        if (!pending.some(item => item.html === html)) pending.push(next)
        return
      }
    }
    current = next
    render()
  }
}
