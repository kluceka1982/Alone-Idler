import { calendar, fishKey, species } from './game/calendar.js'
import { isFull, releaseFish } from './game/rules.js'
import { available, nextStep, investigate, plants, traceKey } from './game/chapters.js'
import { button, catchBook, catchLink, chapterHint, conditions, discoveries, drawing, stamp } from './almanac.js'
import { everyday, highWater, nextClue, observe, signals } from './game/watch.js'
import { rainIntensity } from './art/particles.js'

const entries={
  ...discoveries,
  ...Object.fromEntries(species.map((name,i)=>[fishKey(i),[name,'Den ersten Fang dieser Art habe ich im Fangbuch vermerkt.','Fische','Fischersteg',name]])),
  garden:['Die erste Furche','Im Windschatten der Hütte habe ich ein Beet angelegt. Heute früh standen zwei grüne Spitzen in der schwarzen Erde.'],
  greenhouse:['Hinter Glas','Ich habe die letzte Scheibe ins Dach gesetzt. Draußen legt sich das Gras im Wind, drinnen rührt sich kein Blatt.'],
  arrival:['Die erste Nacht','Die Kisten stehen noch im Gang. Vom Steg aus sehe ich im Westen einen Bogen aus schwarzem Stein. An der Wand in der Stube hängt eine alte Seekarte.'],
  wood:['Winterholz','Ich habe die ersten Scheite unter die Kiefern gelegt. An den Händen rieche ich noch das Harz.'],
  fish:['Der erste Fang','Als der Korken unterging, habe ich einen silbernen Fisch aus dem Wasser gezogen. Eine Schuppe klebt noch an meinem Ärmel.'],
  light:['Ruß am Ärmel','Ich habe die Scheiben der Laterne geputzt. Der Ruß ist mir bis unter die Nägel gekrochen.'],
  pier:['Neue Bohlen','Ich habe den Steg ein Stück weiter hinausgebaut. Jetzt höre ich das Wasser unter meinen Stiefeln.'],
  axe:['Eine neue Schneide','Ich habe das erste Stück Kiefer mit der neuen Axt gespalten. Der Stiel liegt schwer in der Hand.'],
  lens:['Geschliffenes Glas','Ich habe die neue Linse eingesetzt. Ihr Licht reicht über eine breitere Spur auf dem Wasser.'],
  map:['Die weiße Stelle','Auf der Karte finde ich den Turm, den Steg und sogar die Untiefe im Süden. Wo der Felsbogen steht, hat der Zeichner nur Wasser gelassen.','Karten','Wärterstube','Alte Seekarte'],
  three:['Drei Lichter','Ich habe den Bogen vom Steg aus gezeichnet. In seiner Öffnung stehen drei grüne Lichter genau übereinander. Am Rand der Seekarte steht in Bleistift „Hochwasser um zehn“.','Skizzen','Fischersteg','Der Bogen vom Steg'],
  tide:['Hochwasser','Die Flut hat die oberste Kerbe am Pfahl erreicht. Ich will den Bogen noch einmal vom Fenster der Stube aus sehen.'],
  glass:['Eine Lücke','Ich habe die Skizze ans Fenster gehalten. Das obere und das untere Licht decken sich mit meinen Strichen. Dazwischen liegt ein Stück schwarzes Glas.','Skizzen','Fensterglas','Zwei im Glas'],
  shore:['Zurück am Steg','Draußen habe ich noch einmal gezählt. Alle drei brennen. Ich bin die Stufen zweimal auf und ab gegangen, bis ich mir sicher war.','Skizzen','Fischersteg','Gegenprobe bei Flut'],
  cat:['Gespitzte Ohren','Die Katze sah erst zum Bogen, dann zum leeren Platz rechts neben meiner Lampe. Ich habe den Stuhl herangezogen. Sie wartet noch immer.'],
  return:['Ein heller Rand','Als ich wieder in die Stube kam, stieg rechts neben der Lampe ein dünner Faden Dampf auf.'],
  cup:['Für wen?','Auf dem Tisch stehen zwei Tassen. Die eine hat den Sprung, den ich mit dem Daumen kenne. Die andere ist noch zu heiß zum Anfassen. Ich habe nur für mich aufgegossen.','Fundstücke','Schreibtisch','Zweite Teetasse'],
}

const steps={
  map:['Die alte Seekarte','Rechts vom Fenster hängt eine Karte. Was hat der Zeichner dort gesehen?','Zur Seekarte','map'],
  three:['Unter dem Bogen','Sieh vom Steg aus nach Westen. Halte die Lichter in einer Skizze fest.','Zum Felsbogen','arch'],
  tide:['Die Flut abwarten','Die Skizze liegt im Archiv. Du kannst weiterarbeiten oder die Insel verlassen. Die Spur bleibt erhalten.'],
  glass:['Die hohe Flut','Die Katze schaut zum Fenster. Vergleiche den Blick durchs Glas mit deiner Skizze vom Steg.','Zum Fensterglas','glass'],
  shore:['Die Gegenprobe','Was siehst du ohne die Scheibe zwischen dir und der See?','Zum Steg','arch'],
  cat:['Ein leises Kratzen','Am Fenster wartet die Katze. Wohin schaut sie?','Zur Katze','cat-clue'],
  return:['Ein letzter Gang','Geh noch einmal hinaus und kehre dann in die Stube zurück.','Hinaus zum Steg','exit'],
  cup:['Ein fremder Duft','Auf dem Tisch dampft etwas rechts von der Öllampe.','Zum Schreibtisch','cup'],
}

const $=id=>document.getElementById(id)

// Small ink drawings on the same sheet let the player compare both bearings.
function sketch(key) {
  const map=key==='map'||key==='coast', gap=key==='glass'
  const drawing=map?
    '<path fill="#94704a" d="M167 0h113v98h-60l-6-14-19-4 9-15-30-8 9-14-22-9 12-10-19-10z"/><path d="M182 50h-42v4h43M188 43l3-22h7l4 22zm1-23 5-6 7 6z"/><circle cx="75" cy="51" r="20" stroke-dasharray="3 4"/><path d="M242 51V9m-17 22h34m-17-19-4 16h8z"/><circle cx="242" cy="31" r="13"/>':
    '<path fill="#534638" d="M51 79l25-14 17-28 15-17 19-9 26 1 11 8 14 18 11 29 22 12h-42l-7-28-9-16-12-5-13 3-10 14-9 32z"/>'+
    [42,56,70].filter(y=>!gap||y!==56).map(y=>'<circle fill="#135940" stroke="#194637" cx="140" cy="'+y+'" r="3.5"/>').join('')
  const coast=key==='coast'?'<path fill="#886745" d="M0 0h46l-5 15 28 11-8 9 25 14-22 8 4 15-35 2 6 10-19 14H0z"/><path stroke-dasharray="3 4" d="M86 49l100-6M64 57l123-14"/>':''
  const alt=coast?'Eine zweite Küste im Westen.':map?'Alte Seekarte mit dem Turm im Osten und offener See im Westen.':gap?'Zwei grüne Punkte, oben und unten.':'Drei grüne Punkte übereinander.'
  return '<svg class="sketch" role="img" aria-label="'+alt+'" viewBox="0 0 280 98" fill="none" stroke="#553e2d" stroke-width="1.5">'+
    '<path opacity=".5" d="M0 79h280M17 86h55m6-2h49m20 1h100M54 91h101m7 1h34M9 35h29m-21 4h13M225 63h30m-25 4h15"/>'+drawing+coast+'</svg>'
}

function article(key,at,archive,trace) {
  const [title,text,kind,place,item]=entries[key]
  const seen=trace??at
  const detail=archive?kind+' · '+place+' · '+(rainIntensity(seen)>0?'Regen':'Trocken')+'<br>'+conditions(seen)+'<br>':''
  const date=trace===undefined?stamp(at):'Spur · '+stamp(trace)+'<br>Nachgeholt · '+stamp(at)
  let image=archive?drawing(key):''
  if(archive && kind==='Karten') image=sketch(key)
  if(archive && kind==='Skizzen' && !image) image='<div class="comparison">'+sketch(key)+
    '<details><summary>Seekarte danebenlegen</summary>'+sketch('map')+'</details></div>'
  const name=key==='herb'?plants[calendar(at).season]:item
  return '<article><small>'+detail+date+'</small><h3>'+(archive?name:title)+'</h3>'+image+'<p>'+text+'</p></article>'
}

export function createJournal(state,{view,save,bell}) {
  const dialog=$('logbook'), records=$('records')
  const navigation=dialog.querySelector('.book-tabs')
  const tabs=navigation.querySelectorAll('[data-page]')
  let page, last, category='Alle', rang=false
  const story=()=>state.journal??{}
  const times=()=>Object.entries({arrival:0,...story()}).filter(([key])=>Object.hasOwn(entries,key)).reverse().sort((a,b)=>b[1]-a[1])

  function hint() {
    const next=nextClue(state)
    if(!next) return chapterHint(state,view.inside)
    let [title,text,label]=steps[next]
    if(next==='tide') title+=' · '+stamp(highWater(story().three))
    if(next==='return' && !view.inside) label='Zurück in die Stube'
    return '<div class="lead"><h3>'+title+'</h3><p>'+text+'</p>'+(label?button('follow',label):'')+'</div>'
  }

  function notes(work) {
    return times().filter(([key])=>!key.startsWith('catch') && everyday.includes(key)===work)
      .map(([key,at])=>article(key,at,false,story()[traceKey(key)])).join('')
  }

  function archive() {
    const finds=times().filter(([key])=>entries[key][2])
    const kinds=['Alle','Karten','Skizzen','Fundstücke','Fische','Muscheln','Pflanzen','Briefe','Träume','Sternbilder']
    const filters=kinds.map(k=>'<button type="button" aria-pressed="'+(k===category)+'" data-kind="'+k+'">'+k+'</button>').join('')
    const list=finds.filter(([key])=>category==='Alle'||entries[key][2]===category)
    const articles=list.map(([key,at])=>article(key,at,true,story()[traceKey(key)])).join('')
    return catchLink(state)+'<div class="filters">'+filters+'</div>'+(articles||'<p class="empty">Noch keine Funde in diesem Fach.</p>')
  }

  function inspect(id) {
    const next=nextClue(state)
    if(id==='map' && story().coast!==undefined) return '<h3>Die zweite Küste</h3>'+sketch('coast')+hint()
    if(id==='map') return '<h3>Die Westküste · 1893</h3>'+sketch('map')+
      '<p>Der Turm ist eingezeichnet. Westlich vom Steg sehe ich auf dem Papier nur Wellen. Draußen steht dort ein gewaltiger Felsbogen.</p>'+
      (next==='map'?button('map','Die Leerstelle markieren'):hint())
    if(id==='cat-clue') return '<h3>Am Fensterbrett</h3><p>Die Katze spitzt die Ohren. Ihr Blick wandert vom Bogen zum leeren Platz rechts neben der Lampe.</p>'+button('cat','Ihrem Blick folgen')
    if(id==='cup') return '<h3>Am anderen Ende des Tisches</h3><p>Meine Tasse steht links bei den Büchern. Ich lege die Hand um die zweite. Sie ist warm.</p>'+(next==='cup'?button('cup','Die zweite Tasse eintragen'):hint())
    const glass=id==='glass', count=signals(state,glass)
    const sight=count===2?'Ein grüner Punkt steht oben im Bogen, ein weiterer dicht über der See. Dazwischen bleibt es dunkel.':'Unter dem Bogen leuchtet es seegrün. Ein Punkt oben, einer in der Mitte, einer kurz über den Wellen.'
    let choice=''
    if(glass && next==='glass') {
      choice='<h3>Meine Skizze vom Steg</h3>'+sketch('three')+'<p>Welches Licht fehlt im Fensterglas?</p>'+button('wrong','Das obere')+button('glass','Das mittlere')+button('wrong','Das untere')
    } else if(!glass && (next==='three'||next==='shore')) {
      choice=(next==='shore'?sketch('glass')+'<p>Meine Skizze am Fenster. Wie viele Lichter siehst du jetzt draußen?</p>':'<p>Wie viele Punkte gehören in die Skizze?</p>')+
        button('wrong','Zwei')+button(next,'Drei')+button('wrong','Vier')
    } else choice=hint()
    return '<h3>'+(glass?'Durch das Fensterglas':'Vom Steg aus')+'</h3><p>'+sight+'</p>'+choice+'<p id="answer" role="status"></p>'
  }

  function open(which) {
    page=which
    const history=page==='history'
    navigation.hidden=history
    for(const tab of tabs) tab.setAttribute('aria-pressed',tab.dataset.page===(page==='book'?'archive':page))
    $('entries').hidden=!history
    records.hidden=history
    const titles={history:'Inselchronik',diary:'Mein Tagebuch',log:'Logbuch',archive:'Archiv',book:'Fangbuch'}
    $('logbook-title').lastChild.textContent=titles[page]??'Beobachtung'
    if(page==='diary') records.innerHTML=catchLink(state)+hint()+notes(false)
    else if(page==='book') records.innerHTML=catchBook(state)
    else if(page==='log') records.innerHTML=notes(true)||'<p class="empty">Hier halte ich meine ersten Arbeiten und den Ausbau der Insel fest.</p>'
    else if(page==='archive') records.innerHTML=archive()
    else if(!history) records.innerHTML=inspect(page)
    if(!dialog.open) dialog.showModal()
    dialog.scrollTop=0
  }

  function refresh() {
    const next=nextClue(state)
    if(view.inside && next==='glass' && state.sound && !rang) rang=bell()
    const c=calendar(state.elapsed)
    const key=[next,view.inside,Object.keys(story()).length,c.day,c.tide,c.night,state.levels.pier,state.plot,isFull(state,'fish')].join()
    if(key===last) return
    last=key
    const mapped=story().map!==undefined
    $('arch').hidden=!mapped || view.inside
    $('glass').hidden=!mapped
    $('cup').hidden=story().return===undefined || story().cleared===true
    $('cat-clue').hidden=next!=='cat'
    const target=steps[next]?.[3]
    for(const el of document.querySelectorAll('.clue')) el.classList.toggle('marked',el.id===target)
    $('journal').classList.toggle('marked',next ? next!=='tide' : available(state,nextStep(state)))
    if(dialog.open && (['diary','log','book','archive'].includes(page) || !next && ['map','glass','arch','cup'].includes(page) || page==='glass' && next==='glass')) {
      const scroll=dialog.scrollTop
      const {action,kind}=document.activeElement.dataset
      const expanded=[...records.querySelectorAll('details[open]')].map(el=>el.closest('article')?.querySelector('h3').textContent)
      open(page)
      for(const el of records.querySelectorAll('details')) el.open=expanded.includes(el.closest('article')?.querySelector('h3').textContent)
      if(action||kind) records.querySelector(action?'[data-action="'+action+'"]':'[data-kind="'+kind+'"]')?.focus({preventScroll:true})
      dialog.scrollTop=scroll
    }
  }

  function follow() {
    const next=nextClue(state)
    if(!steps[next]?.[3]) return
    dialog.close()
    if(next==='return') return $('enter').click()
    const target=steps[next][3]
    if(view.inside!==(target!=='arch')) $('enter').click()
    if(target==='arch') $('zoom').click()
    $(target).focus({preventScroll:true})
  }

  view.onChange(inside=>{
    if(story().map!==undefined) {
      state.journal.inside=inside
      if(!inside && story().cup!==undefined) state.journal.cleared=true
      if(inside) observe(state,'return',true)
      save()
    }
    refresh()
  })
  for(const tab of tabs) tab.onclick=()=>open(tab.dataset.page)
  for(const el of document.querySelectorAll('.clue')) el.onclick=()=>open(el.id)
  $('journal').onclick=()=>open('diary')
  $('version').onclick=()=>open('history')
  records.onclick=e=>{
    const {action,kind}=e.target.closest('button')?.dataset??{}
    if(kind) {
      category=kind
      open('archive')
      records.querySelector('[aria-pressed=true]').focus()
    } else if(action==='follow') follow()
    else if(action==='book' || action==='release' && releaseFish(state)) {
      if(action==='release') save()
      open('book')
      dialog.querySelector('[data-page=archive]').focus()
    }
    else if(action==='move') {
      $('enter').click()
      open('diary')
      records.querySelector('.lead button')?.focus()
    }
    else if(action==='retry') $('attempt').textContent=nextStep(state).retry
    else if(action==='wrong') $('answer').textContent='Das passt noch nicht zu dem, was ich sehe. Ich zähle von oben nach unten.'
    else if(action && (observe(state,action,view.inside) || investigate(state,action,view.inside))) {
      state.journal.inside=view.inside
      save()
      refresh()
      open('diary')
      dialog.querySelector('[data-page=diary]').focus()
    }
  }
  return refresh
}
