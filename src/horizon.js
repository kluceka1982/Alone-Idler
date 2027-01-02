import { directions, sightings, canObserve, hasBook, lanternOpen, observationTime } from './game/lantern.js'
import { surveySubject } from './game/surveys.js'
import { panorama } from './art/album.js'
import { button, stamp } from './almanac.js'
import { calendar } from './game/calendar.js'
import { isFull, tasks } from './game/rules.js'

const comparisons=[
  'Von oben sehe ich den Bug des Wracks. Er weist tatsächlich zum Land.',
  'Vom Steg aus konnte ich die Lücken zwischen den Pfählen zählen. Hier oben schließt sich die Reihe fast ganz.',
  'Das schmale Stück Licht zwischen den Bögen ist auf meinem Blatt gerade eine Bleistiftspitze breit.',
  'Auf meiner Zeichnung steht die Bake rechts von der Pfahlreihe. Von hier oben sehe ich sie links davon.',
  'Das Licht am Kap steht genau dort, wo ich es im Fensterglas gesehen habe.',
  'Ich zähle die Dächer noch einmal. Unter dem dritten fehlt heute das Fenster.',
  'Die Naht im Segel habe ich damals bis zum Mast gezeichnet. Jetzt läuft sie quer durchs Tuch.',
  'Auf dem Blatt steht ein Flügel der Mühle senkrecht. Seit dem letzten Vollmond hat er sich keinen Fingerbreit bewegt.',
]
function compare(s) {
  const sheets=s.surveys.map((sheet,i)=>{
    const subject=surveySubject(i,sheet.side)
    return '<details class="record"><summary><b>'+subject.name+'</b><span>'+stamp(sheet.at)+'</span></summary>'+
      '<article>'+panorama(sheet,subject)+'<p>'+comparisons[4*sheet.side+subject.motif]+'</p></article></details>'
  })
  return sheets.length?'<h3>Mit Küstenskizzen vergleichen</h3>'+sheets.join(''):''
}

function mark(s) {
  const {notch}=s.horizon
  if(!notch.length) return ''
  const clue=notch.length===1 ? (calendar(s.elapsed).day===calendar(notch[0]).day?
    'Im Messing am Westfenster ist eine Kerbe. Morgen will ich dort noch einmal Ausschau halten.':
    'Heute will ich die Kerbe am Westfenster noch einmal betrachten.') :
    notch.length===2?'Unter dem Grünspan sehe ich eine zweite Linie. Beim Polieren will ich mir die Ecke vornehmen.':
    s.journal.brassKey!==undefined?'Unter meinem Lappen kam ein kleiner Anker zum Vorschein. Derselbe Anker sitzt auf dem Messingschlüssel aus der Bucht.':
    'Unter dem Grünspan kam ein kleiner Anker zum Vorschein. Bei Vollmond will ich mit dem Ruderboot noch einmal Treibgut bergen.'
  return '<div class="lead"><h3>Die Kerbe im Fensterrahmen</h3><p>'+clue+'</p>'+
    (notch.length===2?button('polish-frame','Das Glas polieren'):'')+'</div>'
}

export function horizonPage(s,article) {
  const {pins,pending,direction,watch}=s.horizon
  const all=Object.keys(sightings)
  const seen=all.filter(key=>s.journal[key]!==undefined)
  const heading='<div class="album-status"><strong>'+seen.length+' / '+all.length+'</strong>'+button('album','Zum Sammelbuch')+'</div>'
  if(!canObserve(s)) return heading+'<div class="lead"><p>'+(hasBook(s)?'Ab Kapitel VI kannst du am Horizont Ausschau halten.':'Ab Linsenstufe 3 liegt hier das Beobachtungsbuch bereit.')+'</p></div>'
  const ordered=Object.entries(directions).sort(([a],[b])=>Number(!!pending[b])-Number(!!pending[a]))
  const windows=ordered.map(([dir,name])=>{
    const note=pending[dir], pinned=pins[dir]!==undefined
    const list=all.filter(k=>sightings[k][0]===dir)
    const hints=list.map(key=>{
      const [,title,hint]=sightings[key]
      return '<small>'+(seen.includes(key)?'<strong>✓ '+title+'</strong><br>':'')+hint+'</small>'
    }).join('')
    return '<li><b>'+name+'</b>'+hints+
      (note?'<p>'+sightings[note.key][1]+' · '+stamp(note.at)+'</p>'+button('keep-'+dir,'Ins Buch übernehmen'):
        button('observe-'+dir,watch!==null && dir===direction?'Am Fenster ansehen':'Ausschau halten'))+
      '<button class="book-action" data-action="pin-'+dir+'" aria-pressed="'+pinned+'">'+(pinned?'✓ Richtung vorgemerkt':'Bei Abwesenheit vormerken')+'</button></li>'
  }).join('')
  return heading+mark(s)+'<p>Schau zwölf Sekunden lang aus einem Fenster. Für jede vorgemerkte Richtung halte ich auch in deiner Abwesenheit eine Notiz fest, bis du sie ins Buch übernimmst.</p>'+
    '<ul class="wonder-hints horizon-list">'+windows+'</ul>'+
    seen.sort((a,b)=>s.journal[b]-s.journal[a]).map(key=>article(key,s.journal[key],true,undefined,true)).join('')+compare(s)
}

export function setupLantern(s,actions,shop) {
  const $=id=>document.getElementById(id)
  const windows=$('lantern-windows'), book=$('observation-book'), lamp=$('tend-lamp')
  windows.innerHTML=['west','north','east','south'].map(dir=>
    '<button class="spot" data-window="'+dir+'" data-tooltip="'+directions[dir]+'" aria-label="'+directions[dir]+'"><span>'+directions[dir]+'</span></button>').join('')
  $('tower-bench').onclick=()=>shop.open('lantern')
  let last
  return ()=>{
    $('to-lantern').hidden=!lanternOpen(s)
    if(!actions.view.lantern) return
    $('tower-bench').hidden=!s.workshop
    const {pending,direction,watch}=s.horizon
    windows.hidden=!canObserve(s)
    const secs=watch===null?0:Math.ceil((watch+observationTime-s.elapsed)/1000)
    const notes=Object.keys(pending).length
    const label=secs?directions[direction]+' · '+secs+' s':notes?'◆ '+notes+' · Buch':hasBook(s)?'Beobachtungsbuch':'Aussicht'
    const full=isFull(s,'light')
    const tending=s.task==='light'
    const status=[label,direction,actions.view.panorama,full,tending,...Object.keys(pending)].join()
    if(last===status) return
    last=status
    lamp.disabled=full
    lamp.textContent=full?'Leuchtkraft voll':tending?'Wartung beenden':tasks.light.name
    book.textContent=label
    book.toggleAttribute('data-timing',secs>0)
    for(const b of windows.children) {
      const dir=b.dataset.window
      b.setAttribute('aria-pressed',actions.view.panorama && dir===direction)
      b.classList.toggle('marked',!!pending[dir])
    }
  }
}
