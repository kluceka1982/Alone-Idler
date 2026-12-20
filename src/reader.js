// Only the text of an entry counts as read. Summaries and album tiles are previews.
export function createReader(dialog, reading, updateTabs, save) {
  const records = dialog.querySelector('#records')
  const tabs = dialog.querySelector('.book-tabs')
  const read = new Set(reading.read)
  let timer

  function mark(element, unread) {
    element.classList.toggle('unread',unread)
    if (unread) element.setAttribute('aria-description','Ungelesen')
    else element.removeAttribute('aria-description')
  }

  function decorate() {
    updateTabs(key=>!read.has(key),mark)
    for (const el of records.querySelectorAll('[data-entry], [data-preview]')) {
      const label = el.querySelector(':scope > summary, :scope > h3') ?? el
      mark(label,!read.has(el.dataset.entry ?? el.dataset.preview))
    }
    schedule()
  }

  function textTop() {
    const top=dialog.getBoundingClientRect().top
    return getComputedStyle(tabs).position==='sticky' && !tabs.hidden ? Math.max(top,tabs.getBoundingClientRect().bottom) : top
  }

  function checkVisible() {
    if (!dialog.open || document.hidden || records.hidden || document.getElementById('pause-dialog').open) return
    const top=textTop(), bottom=dialog.getBoundingClientRect().bottom
    let changed=false
    for (const el of records.querySelectorAll('[data-entry]')) {
      const key=el.dataset.entry
      if (read.has(key) || el.matches('details:not([open])')) continue
      const visible=[...el.querySelectorAll('p')].some(p=>{
        const rect=p.getBoundingClientRect()
        return rect.height>0 && Math.min(bottom,rect.bottom)-Math.max(top,rect.top)>=Math.min(40,rect.height*.8)
      })
      if (!visible) continue
      read.add(key)
      changed=true
    }
    if (changed) {
      reading.read=[...read]
      decorate()
      save()
    }
  }

  function schedule() {
    clearTimeout(timer)
    if (dialog.open && !document.hidden && !records.hidden) timer=setTimeout(checkVisible,900)
  }
  dialog.addEventListener('scroll',schedule)
  dialog.addEventListener('toggle',schedule,true)
  document.addEventListener('visibilitychange',schedule)
  document.getElementById('pause-dialog').addEventListener('close',schedule)
  window.addEventListener('resize',schedule)

  function anchors() {
    return dialog.querySelectorAll(records.hidden?'#entries [data-version]':'#records [data-entry]')
  }

  // Store the first visible entry as well as a pixel fallback. A new catch or
  // another day's notes can push the same passage farther down the page.
  function remember(page) {
    const top=dialog.scrollTop
    const open=records.hidden ? [] : [...records.querySelectorAll('details[open]')].map(el=>el.id)
    const edge=textTop()
    const anchor=top>0 && [...anchors()].find(el=>{
      const rect=el.getBoundingClientRect()
      return rect.bottom>edge && rect.top<=edge+32
    })
    // The latest story is an article until a newer discovery folds it away.
    if (page==='diary' && anchor?.tagName==='ARTICLE') open.push('record-'+anchor.dataset.entry)
    reading.positions[page]={
      top, open, anchor:anchor ? anchor.dataset.entry ?? anchor.dataset.version : '',
      offset:anchor ? anchor.getBoundingClientRect().top-edge : 0,
    }
  }

  function restore(page) {
    const mark=reading.positions[page]
    if (!mark) return
    if (!records.hidden) {
      for (const el of records.querySelectorAll('details')) el.open=mark.open.includes(el.id)
    }
    dialog.scrollTop=mark.top
    if (!mark.anchor) return
    const anchor=[...anchors()].find(el=>(el.dataset.entry ?? el.dataset.version)===mark.anchor)
    if (anchor) dialog.scrollTop+=anchor.getBoundingClientRect().top-textTop()-mark.offset
  }

  return {remember,restore,decorate}
}
