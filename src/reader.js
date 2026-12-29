// Only the text of an entry counts as read. Summaries and album tiles are previews.
export function createReader(dialog, reading, updateTabs, save) {
  const records = dialog.querySelector('#records')
  const tabs = dialog.querySelector('.book-tabs')
  const tools = dialog.querySelector('#reading-tools')
  const read = new Set(reading.read)
  const readingDelay=900
  const pause=document.getElementById('pause-dialog')
  let timer,frame
  let progress=new Map()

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
    if (tabs.hidden) return top
    const edge=Math.max(top,(tools.hidden ? tabs : tools).getBoundingClientRect().bottom)
    // The ship's log above the seasons remains readable until the season tabs stick.
    const bar=records.querySelector('.archive-search, .season-tabs')?.getBoundingClientRect()
    return bar && bar.top<=edge+7 ? bar.bottom+6 : edge+4
  }

  function canRead() {
    return dialog.open && !records.hidden && !document.hidden && !pause.open
  }

  function suspend() {
    clearTimeout(timer)
    if (!dialog.open || records.hidden) return progress.clear()
    // Pausing or hiding the game interrupts a line, not the pages already read.
    for (const note of progress.values()) for (const part of note) part.since=undefined
  }

  // Track the actual lines of text, excluding headings, drawings and the
  // part of the scroll area covered by the sticky tabs.
  function checkVisible() {
    frame=undefined
    clearTimeout(timer)
    if (!canRead()) return suspend()
    const now=performance.now()
    const viewport=window.visualViewport
    const bounds=dialog.getBoundingClientRect()
    const top=Math.max(textTop(),bounds.top+dialog.clientTop,viewport?.offsetTop??0)
    const bottom=Math.min(bounds.top+dialog.clientTop+dialog.clientHeight,
      viewport ? viewport.offsetTop+viewport.height : innerHeight)
    const current=new Map()
    const range=document.createRange()
    let delay=Infinity
    let changed=false
    for (const el of records.querySelectorAll('article[data-entry], details[open][data-entry]')) {
      const key=el.dataset.entry
      if (read.has(key) || el.closest('details:not([open])')) continue
      const box=el.getBoundingClientRect()
      if (box.bottom<=top || box.top>=bottom) continue
      const lines=[]
      for (const p of el.querySelectorAll('p')) {
        range.selectNodeContents(p)
        for (const rect of range.getClientRects()) if (rect.height && rect.width) lines.push(rect)
      }
      if (!lines.length) continue
      // Keep completed lines while scrolling. A line briefly passing through
      // the viewport does not get credit for time spent reading other lines.
      const previous=progress.get(key)
      const note=previous?.length===lines.length ? previous : lines.map(()=>({}))
      for (const [index,line] of lines.entries()) {
        const part=note[index]
        if (part.done) continue
        if (Math.min(bottom,line.bottom)-Math.max(top,line.top)<line.height*.8) {
          part.since=undefined
          continue
        }
        part.since??=now
        const remaining=readingDelay-(now-part.since)
        if (remaining<=0) part.done=true
        else delay=Math.min(delay,remaining)
      }
      if (!note.every(part=>part.done)) {
        current.set(key,note)
        continue
      }
      read.add(key)
      changed=true
    }
    progress=current
    if (delay<Infinity) timer=setTimeout(schedule,delay)
    if (changed) {
      reading.read=[...read]
      decorate()
      save()
    }
  }

  function schedule() {
    if (!canRead()) return suspend()
    frame??=requestAnimationFrame(checkVisible)
  }
  dialog.addEventListener('scroll',schedule)
  dialog.addEventListener('toggle',schedule,true)
  document.addEventListener('visibilitychange',schedule)
  pause.addEventListener('toggle',schedule)
  window.addEventListener('resize',schedule)
  window.visualViewport?.addEventListener('resize',schedule)
  window.visualViewport?.addEventListener('scroll',schedule)
  new ResizeObserver(schedule).observe(records)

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
