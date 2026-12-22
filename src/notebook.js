import { stamp } from './almanac.js'

// Only the next unfinished chapter is revealed, even before its first note.
export function timeline(chapters, journal) {
  const rows=[]
  for (const [index,{title,keys}] of chapters.entries()) {
    const finished=journal[keys.at(-1)]
    const current=finished===undefined
    const status=current ? 'Aktuell' : 'Abgeschlossen'
    const date=current ? 'Zur aktuellen Spur' : stamp(finished)
    rows.push('<li><button type="button" id="jump-'+index+'" data-chapter="'+index+'"'+(current?' aria-current="step"':'')+'>'+
      '<span class="milestone" aria-hidden="true">'+(current?'◆':'✓')+'</span>'+
      '<span class="vignette" aria-hidden="true" style="background-position:0 '+(index*100/9)+'%"></span>'+
      '<span class="chapter-label"><span>'+status+'</span><b>'+title+'</b><small>'+date+'</small></span>'+
      '</button></li>')
    if (current) break
  }
  return '<ol class="timeline" aria-label="Kapitel der Geschichte">'+rows.join('')+'</ol>'
}

export function setRibbon(button,active) {
  button.setAttribute('aria-pressed',active)
  button.title=active?'Lesezeichen entfernen':'Lesezeichen setzen'
}

// Keep the bookmark control outside the summary so it never toggles the note.
export function addRibbons(records,bookmarks) {
  for (const entry of records.querySelectorAll('[data-entry], [data-hint]')) {
    const key=entry.dataset.entry ?? entry.dataset.hint
    const title=entry.querySelector('summary b, h3')?.textContent
    const button=document.createElement('button')
    button.type='button'
    button.id='pin-'+key
    button.dataset.pin=key
    button.setAttribute('aria-label','Lesezeichen für '+title)
    button.innerHTML='<span class="ribbon" aria-hidden="true"></span>'
    setRibbon(button,bookmarks.includes(key))
    if (entry.matches('details')) {
      const row=document.createElement('div')
      row.className='bookmark-row'
      entry.before(row)
      row.append(entry,button)
    } else entry.prepend(button)
  }
}
