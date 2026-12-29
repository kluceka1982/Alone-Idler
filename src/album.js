import { calendar, nextWindow, seasons, yearOf } from './game/calendar.js'
import { hasBook, sightings } from './game/lantern.js'
import { chapterStep } from './game/chapters.js'
import { album, albumStatus, completePage, findEntries, firstTrace, pendingFinds } from './game/collections.js'
import { plates, hasSheet, surveyChoices, surveySubject } from './game/surveys.js'
import { button, conditions, stamp } from './almanac.js'
import { panorama, specimen, starPlate, wonderSketch } from './art/album.js'
import { weatherLabel } from './game/weather.js'
import { wonders } from './game/wonders.js'

const wonderKeys=Object.keys(wonders)

export function wonderPage(state,article) {
  const j=state.journal??{}
  const seen=wonderKeys.filter(key=>j[key]!==undefined).sort((a,b)=>j[b]-j[a])
  const missing=wonderKeys.filter(key=>j[key]===undefined)
  const hints=missing.map(key=>'<li><b>'+wonders[key].name+'</b><small>'+wonders[key].hint+'</small></li>').join('')
  const sketch=key=>{
    const {name,hint}=wonders[key]
    const marked=state.wonderRequests?.[key]!==undefined
    return '<div class="wonder-note">'+article(key,j[key],true,undefined,true)+
      '<div class="wonder-choice"><small>'+hint+'</small>'+
      '<button type="button" class="book-action" data-wonder="'+key+'" aria-pressed="'+marked+'" aria-label="Vormerken · '+name+'">'+
      '<span>Vormerken</span><span>✓ Vorgemerkt</span></button></div></div>'
  }
  return '<div class="album-status"><strong>'+seen.length+' / '+wonderKeys.length+' gesehen</strong>'+button('album','Zum Sammelbuch')+'</div>'+
    '<div class="lead"><p>Vom Steg und vom Fenster aus halte ich Ausschau. Was ich zum ersten Mal sehe, zeichne ich hier ein.</p>'+
    (seen.length?'<p>Merke dir ein oder mehrere Wunder vor. Sobald Zeit und Wetter passen, siehst du sie jeweils einmal wieder. Ein zweiter Klick hebt die Vormerkung auf.</p>':'')+'</div>'+
    seen.map(sketch).join('')+
    (hints?'<h3>Wonach ich Ausschau halte</h3><ul class="wonder-hints">'+hints+'</ul>':'')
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

const anyTime='Ganzjährig · Tag und Nacht · Alle Gezeiten · Jedes Wetter'
const plateConditions={
  three:anyTime, glass:anyTime, shore:anyTime, coast:anyTime,
  ruins:'Ganzjährig · Niedrigwasser · 07–13 Uhr · Jedes Wetter',
  homecoming:anyTime+'<br>Für die vorherige Ausfahrt brauchst du ruhige See.',
  mistShip:'Ganzjährig · Tag und Nacht · Alle Gezeiten · Dichter Seenebel',
}

function findConditions(text) {
  return '<small class="find-conditions"><strong>Fundbedingungen</strong><br>'+text+'</small>'
}

function seasonalConditions(item) {
  if(item.id==='fish') return seasons[item.season]+' · '+item.when+' · Jedes Wetter am Fischersteg<br>Ruderboot · Nur bei ruhiger See'
  return seasons[item.season]+' · '+item.when+' · Jedes Wetter'
}

function search(state,item,inside) {
  const now=state.elapsed, j=state.journal??{}
  const details='<small>'+item.place+'<br>'+seasonalConditions(item)+'</small>'
  if (item.id==='fish') {
    const start=nextWindow(now,item.matches)
    return details+'<p>'+(start===now?'Jetzt ist Fangzeit für diesen Fisch.':'Nächste Fangzeit ab '+stamp(start)+'.')+' Entscheidend ist, wann du die Leine einholst.</p>'+button('book','Zum Fangbuch')
  }
  const first=firstTrace(j,item,state.built)
  if (first===undefined) {
    if (item.id==='bloom') return '<small>'+item.place+' · '+seasons[item.season]+' · Jedes Wetter</small>'+
      '<p>'+item.hint+'</p><small>Weitere Blüten · '+item.when+'</small>'
    if (j.map===undefined && item.needs.some(chapterStep)) return details+'<p>Für diesen Fund ist noch Platz im Buch.</p>'
    return details+'<p>'+item.hint+'</p>'
  }
  const hint=details+'<p class="when">'+chance(first,item.matches(calendar(now)),now)+'</p>'
  if (first>now) return hint
  if (inside!==!!item.inside) return hint+locationButton(inside)
  const others=['bee','bloom','sleep'].includes(item.id)
    ? pendingFinds(state,item.id).filter(f=>f.key!==item.key) : []
  const more=others.length?'<p>Weitere Funde an diesem Ort</p>'+
    others.map(f=>button('find-'+f.key,seasons[f.season]+' · '+f.name)).join(''):''
  return hint+(item.id==='sleep'?dream(item.season):button('gather',item.label))+more
}

export function collectionPage(state,inside,season,slot,article) {
  const j=state.journal??{}, pages=albumStatus(state), slots=album(j,season,state.built)
  const picker=seasons.map((name,i)=>{
    const {count,traces}=pages[i]
    return '<button type="button" data-action="season-'+i+'" aria-pressed="'+(i===season)+'">'+name+
      '<small>'+count+' / '+slots.length+(traces.length?' <b aria-label="Spur verfügbar">◆</b>':'')+'</small></button>'
  }).join('')
  const cells=slots.map((f,i)=>{
    const found=j[f.key]!==undefined
    const ready=!found && firstTrace(j,f,state.built)<=state.elapsed
    const label=found?'✓ Gefunden':ready?'◆ Spur verfügbar':f.kind
    return '<button type="button" '+(found?'data-preview="'+f.key+'" ':'')+'class="'+(found?'kept':ready?'ready':'waiting')+'" aria-pressed="'+(slot===i)+
      '" data-action="slot-'+i+'">'+specimen(f)+'<span>'+f.name+'<small>'+label+'</small></span></button>'
  }).join('')
  const item=slots[slot]
  const detail=item?'<div class="lead" id="specimen" tabindex="-1">'+(j[item.key]!==undefined ?
    article(item.key,j[item.key],true,j[item.key+'Trace'])+findConditions(seasonalConditions(item)) :
    '<h3>'+item.name+'</h3>'+search(state,item,inside))+'</div>':''
  const note=completePage(j,season)?'Für die ersten acht Plätze hängt eine Glasperle dieser Jahreszeit an der Seekarte.':
    'Wähle einen Platz, um zu erfahren, wann und wo du suchen kannst. Eine Raute zeigt dir, welcher Spur du schon folgen kannst.'
  const total=pages.reduce((n,p)=>n+p.count,0)
  const ready=pages.reduce((n,p)=>n+p.traces.length,0)
  const sketches=j.coast!==undefined?button('surveys','Küstenskizzen · '+state.surveys.length+
    (surveyChoices(state).some(c=>c.seen!==undefined)?' ◆':'')):''
  const ship=j.mistShip===undefined?'':'<details class="record" id="mist-ship"><summary data-preview="mistShip"><b>Das Schiff im Nebel</b><span>Seltene Schiffsbeobachtung</span></summary>'+
    article('mistShip',j.mistShip,true,j.mistShipTrace)+findConditions(plateConditions.mistShip)+
    button('remember-ship','Zur Erinnerung auf die Klippen')+'</details>'
  return '<div class="album-status"><strong>'+total+' / '+(4*slots.length)+' gefunden'+
    (ready?' · '+ready+(ready===1?' Spur':' Spuren'):'')+'</strong>'+
    (hasBook(state)?button('horizon','Horizontbeobachtungen · '+Object.keys(sightings).filter(k=>j[k]!==undefined).length+' / 12'):'')+
    button('wonders','Wunder der Insel · '+wonderKeys.filter(key=>j[key]!==undefined).length+' / '+wonderKeys.length)+sketches+'</div>'+
    ship+'<div class="season-tabs">'+picker+'</div>'+detail+
    '<p class="album-note">'+note+'</p><div class="specimens">'+cells+'</div>'
}

export function surveySheets(state) {
  const indices=state.surveys.map((_,i)=>i).reverse()
  if(state.built.chartroom!==undefined) indices.push(...Object.keys(plates).filter(key=>hasSheet(state,key)))
  return indices
}

export const sheetEntry=index=>typeof index==='string'?index:'survey-'+index

export function surveyCard(state,index) {
  const sheet=state.surveys[index]
  const subject=surveySubject(index,sheet.side)
  const date=sheet.seen===sheet.at?stamp(sheet.at):'Spur · '+stamp(sheet.seen)+'<br>Nachgeholt · '+stamp(sheet.at)
  return '<article data-entry="'+sheetEntry(index)+'"><small>Skizzen · '+subject.place+' · '+weatherLabel(sheet.seen)+
    '<br>'+conditions(sheet.seen)+'<br>'+date+'</small><h3>'+subject.name+'</h3>'+
    panorama(sheet,subject)+'<p>'+subject.text+'</p>'+findConditions(subject.when)+'</article>'
}

export function surveyShelf(state,indices,selected,article) {
  if (!indices.length) return ''
  const index=indices.includes(selected)?selected:indices[0]
  const card=typeof index==='string' ? article(index,state.journal[index],true,state.journal[index+'Trace'])+
    findConditions(plateConditions[index]) : surveyCard(state,index)
  return '<select id="sheet" aria-label="Küstenskizze">'+indices.map(i=>{
    const sheet=state.surveys[i]
    const date=sheet?.at ?? state.journal[i]
    const name=sheet?surveySubject(i,sheet.side).name:plates[i]
    return '<option value="'+i+'"'+(i===index?' selected':'')+'>Jahr '+yearOf(date)+' · '+name+'</option>'
  }).join('')+'</select>'+card
}

export function surveyPage(state,inside,selected,chartroom,article) {
  const choices=surveyChoices(state)
  const cards=choices.map(c=>{
    const action=inside!==!!c.side ? locationButton(inside) : button('draw-'+c.side,'Dieses Motiv zeichnen')
    return '<article><h3>'+c.name+'</h3><small>'+c.place+' · '+c.when+'</small><p class="when">'+
      chance(c.first,c.seen===state.elapsed,state.elapsed)+'</p>'+(c.seen!==undefined?action:'')+'</article>'
  }).join('')
  const indices=surveySheets(state)
  const index=indices.includes(selected)?selected:indices[0]
  const wall=state.built.chartroom===undefined || !indices.length ? '' : chartroom?
    button('hang',state.wall.includes(index)?'Von der Wand nehmen':'In der Kartenstube aufhängen'):
    button('visit-wall','Zur Bilderwand in der Kartenstube')
  return '<div class="lead"><h3>An der zweiten Küste</h3><p>Für jedes Inseljahr ist ein Blatt frei. Soll ich vom Steg aus zeichnen oder vom Fenster der Stube? Ich kann mir Zeit lassen. Beide Motive bleiben zur Wahl, bis ich eines davon zeichne.</p></div>'+
    cards+button('album','Zum Sammelbuch')+(indices.length?'<h3>Küstenskizzen</h3>':'')+
    surveyShelf(state,indices,selected,article)+wall
}

export function albumDrawing(key) {
  if(Object.hasOwn(wonders,key)) return wonderSketch(key,wonders[key].name)
  if (/^sky[0-3]$/.test(key)) return starPlate(Number(key.at(-1)))
  if (/^post[0-3]$/.test(key)) return starPlate(Number(key.at(-1)),true)
  return ''
}
