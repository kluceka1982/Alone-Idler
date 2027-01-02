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
