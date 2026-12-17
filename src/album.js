import { calendar, nextWindow, seasons, yearOf } from './game/calendar.js'
import { album, albumStatus, findEntries, firstTrace } from './game/collections.js'
import { surveyChoices, surveySubject } from './game/surveys.js'
import { button, conditions, stamp } from './almanac.js'
import { panorama, specimen, starPlate } from './art/album.js'
import { rainIntensity } from './art/particles.js'

export function collectionLink(state) {
  const pages=albumStatus(state)
  const total=pages.reduce((n,p)=>n+p.count,0)
  const ready=pages.reduce((n,p)=>n+p.traces.length,0)
  const sketch=surveyChoices(state).some(c=>c.seen!==undefined)
  return '<button type="button" class="catch-link album-link" data-action="album"><strong>Sammelbuch ›</strong><span>'+
    total+' / 32'+(ready?' · '+ready+(ready===1?' Spur':' Spuren'):'')+(sketch?' · Küstenskizze':'')+'</span></button>'
}

function locationButton(inside) {
  return button('relocate',inside?'Hinaus zum Steg':'In die Stube')
}

function chance(first,live,now) {
  if (first>now) return 'Ab '+stamp(first)+' · Die Spur bleibt dir danach erhalten.'
  return live?'Jetzt möglich':'Spur · '+stamp(first)+' · Jetzt nachholen'
}

function dream(season) {
  const other=(season+1)%4
  const options=season%2 ? [other,season] : [season,other]
  return '<p>Am Ofen halte ich die Post gegen das Licht. Welches Sternbild passt zu den kleinen Löchern?</p>'+
    starPlate(season,true)+'<div class="dream-options">'+options.map(i=>
      '<button type="button" data-action="dream-'+i+'">'+starPlate(i)+findEntries['sky'+i][4]+'</button>').join('')+
    '</div><p id="dream-answer" role="status"></p>'
}

function search(state,item,inside) {
  const now=state.elapsed, j=state.journal??{}
  const details='<small>'+item.place+' · '+seasons[item.season]+'<br>'+item.when+'</small>'
  if (item.id==='fish') {
    const start=nextWindow(now,item.matches)
    return details+'<p>'+(start===now?'Diesen Fisch kannst du jetzt am Steg angeln.':'Nächste Fangzeit ab '+stamp(start)+'.')+' Entscheidend ist, wann du die Leine einholst.</p>'+button('book','Zum Fangbuch')
  }
  const first=firstTrace(j,item)
  if (first===undefined) return details+'<p>'+item.hint+'</p>'
  const hint=details+'<p class="when">'+chance(first,item.matches(calendar(now)),now)+'</p>'
  if (first>now) return hint
  if (inside!==!!item.inside) return hint+locationButton(inside)
  return hint+(item.id==='sleep'?dream(item.season):button('gather',item.label))
}

export function collectionPage(state,inside,season,slot,article) {
  const j=state.journal??{}, pages=albumStatus(state), slots=album(j,season)
  const picker=seasons.map((name,i)=>{
    const {count,traces}=pages[i]
    return '<button type="button" data-action="season-'+i+'" aria-pressed="'+(i===season)+'">'+name+
      '<small>'+count+' / 8'+(traces.length?' <b aria-label="Spur verfügbar">◆</b>':'')+'</small></button>'
  }).join('')
  const cells=slots.map((f,i)=>{
    const found=j[f.key]!==undefined
    const ready=!found && firstTrace(j,f)<=state.elapsed
    const label=found?'✓ Gefunden':ready?'◆ Spur verfügbar':f.kind
    return '<button type="button" class="'+(found?'kept':ready?'ready':'waiting')+'" aria-pressed="'+(slot===i)+
      '" data-action="slot-'+i+'">'+specimen(f)+'<span>'+f.name+'<small>'+label+'</small></span></button>'
  }).join('')
  const item=slots[slot]
  const detail=item?'<div class="lead" id="specimen" tabindex="-1">'+(j[item.key]!==undefined ?
    article(item.key,j[item.key],true,j[item.key+'Trace']) :
    '<h3>'+item.name+'</h3>'+search(state,item,inside))+'</div>':''
  const note=pages[season].count===8?'Die Seite ist vollständig. An der Seekarte hängt jetzt eine Glasperle für diese Jahreszeit.':
    'Wähle einen Platz, um zu erfahren, wann und wo du suchen kannst. Eine Raute zeigt dir, welcher Spur du schon folgen kannst.'
  return '<div class="season-tabs">'+picker+'</div>'+detail+
    '<p class="album-note">'+note+'</p><div class="specimens">'+cells+'</div>'+
    (j.coast!==undefined?button('surveys','Küstenskizzen · '+state.surveys.length):'')
}

export function surveyCard(state,index) {
  const sheet=state.surveys[index]
  const subject=surveySubject(index,sheet.side)
  const date=sheet.seen===sheet.at?stamp(sheet.at):'Spur · '+stamp(sheet.seen)+'<br>Nachgeholt · '+stamp(sheet.at)
  return '<article><small>Skizzen · '+subject.place+' · '+(rainIntensity(sheet.seen)>0?'Regen':'Trocken')+
    '<br>'+conditions(sheet.seen)+'<br>'+date+'</small><h3>'+subject.name+'</h3>'+
    panorama(sheet,subject)+'<p>'+subject.text+'</p></article>'
}

export function surveyShelf(state,indices,selected) {
  if (!indices.length) return ''
  const index=indices.includes(selected)?selected:indices[0]
  return '<h3>Küstenskizzen</h3><select id="sheet" aria-label="Küstenskizze">'+indices.map(i=>{
    const sheet=state.surveys[i]
    return '<option value="'+i+'"'+(i===index?' selected':'')+'>Jahr '+yearOf(sheet.at)+' · '+surveySubject(i,sheet.side).name+'</option>'
  }).join('')+'</select>'+surveyCard(state,index)
}

export function surveyPage(state,inside,selected) {
  const choices=surveyChoices(state)
  const cards=choices.map(c=>{
    const action=inside!==!!c.side ? locationButton(inside) : button('draw-'+c.side,'Dieses Motiv zeichnen')
    return '<article><h3>'+c.name+'</h3><small>'+c.place+' · '+c.when+'</small><p class="when">'+
      chance(c.first,c.seen===state.elapsed,state.elapsed)+'</p>'+(c.seen!==undefined?action:'')+'</article>'
  }).join('')
  return '<div class="lead"><h3>An der zweiten Küste</h3><p>Für jedes Inseljahr ist ein Blatt frei. Soll ich vom Steg aus zeichnen oder vom Fenster der Stube? Ich kann mir Zeit lassen. Beide Motive bleiben zur Wahl, bis ich eines davon zeichne.</p></div>'+
    cards+button('album','Zum Sammelbuch')+surveyShelf(state,state.surveys.map((_,i)=>i).reverse(),selected)
}

export function albumDrawing(key) {
  if (/^sky[0-3]$/.test(key)) return starPlate(Number(key.at(-1)))
  if (/^post[0-3]$/.test(key)) return starPlate(Number(key.at(-1)),true)
  return ''
}
