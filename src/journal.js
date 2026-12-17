import { calendar, fishKey, moons, seasons, species, tides, yearOf } from './game/calendar.js'
import { album, albumStatus, collectFind, findEntries } from './game/collections.js'
import { sketchCoast, surveyChoices, surveySubject } from './game/surveys.js'
import { albumDrawing, collectionLink, collectionPage, surveyCard, surveyPage, surveyShelf } from './album.js'
import { completedPlans, yearLabel, yearSummary } from './workshop.js'
import { isFull, releaseFish } from './game/rules.js'
import { available, nextStep, investigate, plants, traceKey } from './game/chapters.js'
import { button, catchBook, catchLink, chapterHint, conditions, discoveries, drawing, stamp } from './almanac.js'
import { everyday, highWater, nextClue, observe, signals } from './game/watch.js'
import { rainIntensity } from './art/particles.js'

const firstCatches={
  Hering:'Im Wasser sah ich zunächst nur einen silbernen Streifen. Erst als ich den Hering über die Bohlen hob, konnte ich den dunklen Rücken und die feinen Schuppen an den Seiten unterscheiden.',
  Flunder:'Ich meinte schon, der Haken säße am Grund fest. Dann gab die Leine nach, und eine Flunder kam breit und flach durch das Wasser nach oben.',
  Makrele:'Die dunklen Streifen auf dem Rücken meiner ersten Makrele hätte ich gern abgezeichnet. Bei jeder Wendung schimmerte die Haut dazwischen in einem anderen Blau.',
  Hornhecht:'Den langen, schmalen Schnabel des Hornhechts sah ich zuerst aus dem Wasser ragen. Ich musste mich weit über die Kante des Stegs beugen, um die Leine kurz genug zu fassen.',
  Dorsch:'Als ich den Haken löste, strich mir der kleine Bartfaden am Kinn des Dorsches über den Finger. Das hat so gekitzelt, dass mir der Fisch beinahe wieder entglitten wäre.',
  Scholle:'Auf dem braunen Rücken der Scholle sitzen lauter kleine rötliche Flecken. Im Wasser hatte ich sie kaum ausmachen können. Auf den grauen Bohlen fielen sie mir sofort ins Auge.',
  Wittling:'Der Wittling hat die Leine mit lauter kurzen Rucken in Bewegung gehalten. Eine ganze Weile tanzte der Korken auf der Stelle, ehe er endlich unterging.',
  Steinbutt:'Als der Steinbutt flach vor mir lag, habe ich mit der Hand nachgemessen. Er war beinahe so breit wie lang. Über die raue Haut bin ich nur ganz vorsichtig gestrichen.',
}

const entries={
  ...discoveries,
  ...findEntries,
  bench:['Die Werkbank','Das erste Brett sitzt fest in der neuen Werkbank. Beim Hobeln konnte ich endlich beide Hände am Werkzeug lassen, ohne dass mir das Holz davonrutschte. Die erste Kerbe ist schon im Brett. Um die Späne auf dem Boden kümmere ich mich später.'],
  curtains:['Blaues Leinen','Die beiden Messingringe habe ich ein wenig höher gesetzt, als ich zuerst vorhatte. So fällt das blaue Leinen in weiten Falten zu beiden Seiten des Fensters, und vom Felsbogen bleibt auch der äußere Rand zu sehen.'],
  rug:['Das Muster der See','Mit der letzten Reihe ist der blaue Teppich fertig geworden. Beim Weben hatte ich immer nur ein paar Fäden vor Augen. Jetzt liegt er ausgebreitet vor mir, und ich kann die ganze Kette heller Rauten von einem Ende bis zum anderen verfolgen.'],
  ship:['Zwei Masten','Um ein Haar hätte ich die Masten zu hoch gemacht. Zwischen den beiden Regalbrettern bleibt gerade so viel Luft, dass die kleine rote Fahne Platz hat. Ich habe sie aus einem Stoffrest geschnitten, kaum größer als mein Daumennagel.'],
  flowers:['Ein Stück Garten','Auf dem Weg vom Beet hinauf in die Stube ist mir auf fast jeder Stufe ein wenig Erde aus dem Kasten gefallen. Dafür brauche ich jetzt nur vom Schreibtisch aufzusehen, um die Blüten im Kasten am Fenster zu sehen.'],
  ...Object.fromEntries(species.map((name,i)=>[fishKey(i),[name,firstCatches[name],'Fische','Fischersteg',name]])),
  garden:['Die erste Furche','Im Windschatten der Hütte ließ sich die erste Furche gut ziehen. Die Erde ist dort so schwarz, dass mir die beiden grünen Spitzen gleich aufgefallen sind. Als ich mich hinkniete, um sie genauer anzusehen, musste ich sie zwischen den Erdkrümeln erst wieder suchen.'],
  greenhouse:['Hinter Glas','Die letzte Scheibe im Dach hat mich einige Mühe gekostet. Als sie endlich saß, bin ich eine Weile im Gewächshaus geblieben. Durch das Glas konnte ich sehen, wie sich das Gras im Wind flach auf die Erde legte. Hier drinnen rührte sich kein Blatt.'],
  arrival:['Die erste Nacht',`Die Kisten stehen noch im Gang. Eigentlich wollte ich heute Abend wenigstens so viel auspacken, dass ich morgen früh alles zur Hand habe, was ich für die Arbeit brauche. Stattdessen bin ich eine gute Weile draußen auf dem Steg geblieben.

Im Westen ragt ein gewaltiger Bogen aus schwarzem Fels aus dem Wasser. Durch die Öffnung hindurch sieht man ein Stück der offenen See. Vom Fenster der Stube aus habe ich ihn gleich wiedererkannt.

Rechts daneben hängt eine alte Seekarte. Die will ich mir noch ansehen. Mit den Kisten hat es Zeit bis morgen.`],
  wood:['Winterholz','Unter den Kiefern liegen die ersten Scheite ordentlich aufgeschichtet. Für den Anfang bin ich mit dem Vorrat ganz zufrieden. An meinen Händen klebt noch das Harz. Jedes Mal, wenn ich mir übers Gesicht streiche, rieche ich wieder das frisch gespaltene Holz.'],
  fish:['Der erste Fang','Der Korken tauchte so sacht unter, dass ich beinahe zu lange gewartet hätte. Dann spannte sich die Leine, und im Wasser blitzte es silbern auf. Vom ersten Fang hier am Steg ist mir eine Schuppe am Ärmel geblieben.'],
  light:['Ruß am Ärmel','Wie viel Ruß sich in den Ecken der Laternenscheiben sammelt, sieht man erst, wenn man mit einem hellen Lappen darüberfährt. Die Scheiben sind wieder sauber. Unter meinen Fingernägeln sitzt der Ruß noch immer.'],
  pier:['Neue Bohlen','Wo ich früher am Ende des Stegs saß, liegt jetzt die erste der neuen Bohlen. Ich bin bis ganz hinausgegangen und habe eine Weile dem Wasser zugehört, das dicht unter meinen Stiefeln gegen die Pfähle schlug.'],
  axe:['Eine neue Schneide','Der Stiel der neuen Axt liegt schwer in der Hand. Beim ersten Stück Kiefer habe ich noch viel zu weit ausgeholt. Das Holz sprang so sauber auseinander, dass ich die Schneide erst einmal von allen Seiten betrachtet habe.'],
  lens:['Geschliffenes Glas','Die neue Linse habe ich beim Einsetzen nur am Rand angefasst. Einen Fingerabdruck mitten auf dem frisch geputzten Glas hätte ich mir übel genommen. Die Mühe hat sich gelohnt. Der Schein der Laterne zieht jetzt eine breitere Spur über das Wasser.'],
  map:['Die weiße Stelle',`Auf der alten Seekarte habe ich mich rasch zurechtgefunden. Hier ist der Turm, ein Stück weiter der Steg. Selbst die kleine Untiefe im Süden hat der Zeichner sorgfältig eingetragen.

Vom Steg aus bin ich mit dem Finger nach Westen gefahren, bis ich an die Stelle kam, an der der Felsbogen stehen muss. Dort hat der Zeichner nur ein paar feine Wellen eingetragen.

Wie mag ihm ausgerechnet dieser Fels entgangen sein? Ich brauche vom Tisch aus nur den Kopf zu heben, um ihn zu sehen.`,'Karten','Wärterstube','Alte Seekarte'],
  three:['Drei Lichter',`Den Bogen vom Steg aus zu zeichnen war schwieriger, als ich gedacht hatte. Mit der Öffnung bin ich ganz zufrieden. Die drei grünen Lichter darin habe ich zum Schluss eingetragen.

Das unterste steht dicht über den Wellen. Von dort konnte ich den Bleistift gerade nach oben führen, erst zum mittleren Licht und dann zum obersten. Alle drei liegen genau auf einer Linie.

Am Rand der Seekarte ist mir noch eine Notiz aufgefallen. Jemand hat mit Bleistift „Hochwasser um zehn“ dazugeschrieben.`,'Skizzen','Fischersteg','Der Bogen vom Steg'],
  tide:['Hochwasser',`Um zehn Uhr abends reichte das Wasser bis an die oberste Kerbe im Pfahl. Die kleine Notiz am Kartenrand stimmt also.

Auf meiner Zeichnung sitzt das unterste Licht so dicht über den Wellen, dass ich gern wüsste, wie viel bei hohem Wasser davon zu sehen ist. Vom Fenster der Stube aus habe ich den ganzen Bogen gut im Blick.`],
  glass:['Eine Lücke',`Die Zeichnung vom Steg habe ich neben die Fensterscheibe gehalten. Das oberste Licht steht genau dort, wo ich es eingezeichnet habe. Auch das unterste, dicht über dem Wasser, finde ich ohne Mühe wieder.

Nur das mittlere fehlt.

Auf dem Papier sind alle drei deutlich zu erkennen. Ich weiß noch, wie ich den Bleistift von einem zum anderen geführt habe. Sollte ich mich beim Zeichnen wirklich so versehen haben?

Ich gehe noch einmal zum Steg hinunter und zähle nach.`,'Skizzen','Fensterglas','Zwei im Glas'],
  shore:['Zurück am Steg',`Kaum war ich wieder am Steg, da konnte ich das mittlere Licht schon sehen. Es brannte ebenso deutlich wie die beiden anderen.

Zweimal bin ich die Stufen hinauf und wieder hinuntergegangen. Oben am Fenster habe ich zwei Lichter gezählt, unten am Steg jedes Mal drei. Beim letzten Mal habe ich eigens in der Mitte angefangen.

Mit meiner Zeichnung hat es also seine Richtigkeit. Ich hätte nie gedacht, dass ich mir einmal wünschen würde, mich beim Zählen geirrt zu haben.`,'Skizzen','Fischersteg','Gegenprobe bei Flut'],
  cat:['Gespitzte Ohren',`Die Katze saß mit gespitzten Ohren am Fenster. Eine Weile sahen wir beide zum Bogen hinaus. Dann drehte sie den Kopf und schaute zum Schreibtisch hinüber, genau auf den freien Platz rechts neben meiner Öllampe.

Ich habe den Stuhl herangezogen. Gewöhnlich genügt mir ein Blick, um zu sehen, was ihr Interesse geweckt hat. Diesmal kann ich beim besten Willen nichts entdecken.

Sie sitzt noch immer da und wartet.`],
  return:['Ein heller Rand',`Bevor ich hinausging, hatte ich mir die Stelle auf dem Schreibtisch noch genau angesehen. Ich hätte aus dem Kopf sagen können, wo die Bücher lagen und wie weit die Lampe von der Tischkante entfernt stand.

Als ich wieder in die Stube kam, sah ich rechts neben der Lampe einen hellen Rand. Ein dünner Faden Dampf stieg darüber auf. Genau dorthin hatte die Katze geschaut.`],
  cup:['Für wen?',`Meine Tasse steht links bei den Büchern. Wenn ich sie in die Hand nehme, liegt mein Daumen von selbst auf dem kleinen Sprung in der Glasur. Ich kenne die Stelle inzwischen so gut, dass ich kaum noch darauf achte.

Rechts neben der Öllampe steht eine zweite Tasse. Ich habe die Hand darum gelegt und gleich wieder zurückgezogen. Sie ist noch heiß.

Seit ich hier sitze, gehe ich in Gedanken durch, wie ich den Tee aufgegossen habe. So viel gibt es da eigentlich nicht zu überlegen.

Ich habe doch nur für mich aufgegossen.`,'Fundstücke','Schreibtisch','Zweite Teetasse'],
}

const steps={
  map:['Die alte Seekarte','Geh in die Wärterstube und sieh dir die Seekarte rechts vom Fenster an. Findest du den Felsbogen darauf wieder?','Zur Seekarte','map'],
  three:['Unter dem Bogen','Schau vom Steg aus durch den Felsbogen im Westen. Zähle die Lichter für deine erste Skizze.','Zum Felsbogen','arch'],
  tide:['Höchster Wasserstand','Deine Skizze liegt im Archiv. Um 22 Uhr steht das Wasser am höchsten. Du kannst bis dahin weiterarbeiten oder das Spiel schließen. Die Spur bleibt dir auch später erhalten.'],
  glass:['Am Fenster der Stube','Die Katze schaut zum Fenster. Sieh durch die Scheibe und vergleiche die Lichter mit deiner Skizze vom Steg.','Zum Fensterglas','glass'],
  shore:['Die Gegenprobe','Geh zurück zum Steg. Wie viele Lichter kannst du von dort aus im Bogen erkennen?','Zum Steg','arch'],
  cat:['Ein leises Kratzen','Beobachte die Katze am Fenster der Wärterstube. Wohin wandert ihr Blick?','Zur Katze','cat-clue'],
  return:['Ein letzter Gang','Geh noch einmal zum Steg und kehre dann in die Stube zurück. Achte auf die Stelle, die die Katze im Blick hatte.','Hinaus zum Steg','exit'],
  cup:['Neben der Öllampe','Rechts neben der Öllampe steigt Dampf auf. Sieh dir den Schreibtisch genauer an.','Zum Schreibtisch','cup'],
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
  let image=archive?drawing(key)||albumDrawing(key):''
  if(archive && kind==='Karten') image=sketch(key)
  if(archive && kind==='Skizzen' && !image) image='<div class="comparison">'+sketch(key)+
    '<details><summary>Seekarte danebenlegen</summary>'+sketch('map')+'</details></div>'
  const name=key==='herb'?plants[calendar(at).season]:item
  return '<article><small>'+detail+date+'</small><h3>'+(archive?name:title)+'</h3>'+image+'<p>'+text.split('\n\n').join('</p><p>')+'</p></article>'
}

export function createJournal(state,{view,save,bell}) {
  const dialog=$('logbook'), records=$('records')
  const navigation=dialog.querySelector('.book-tabs')
  const tabs=navigation.querySelectorAll('[data-page]')
  let page, last, category='Alle', rang=false, year
  let season, slot, sheet, place='', condition=''
  const story=()=>state.journal??{}
  function times() {
    const dated={arrival:0,...story()}
    const w=state.workshop
    if(w) {
      dated.bench=w.built
      for(const [key,piece] of Object.entries(w.pieces)) dated[key]=piece.at
    }
    return Object.entries(dated).filter(([key])=>Object.hasOwn(entries,key)).reverse().sort((a,b)=>b[1]-a[1])
  }

  function hint() {
    const next=nextClue(state)
    if(!next) return chapterHint(state,view.inside)
    let [title,text,label]=steps[next]
    if(next==='tide') title+=' · '+stamp(highWater(story().three))
    if(next==='return' && !view.inside) {
      label='Zurück in die Stube'
      text='Kehre in die Wärterstube zurück und schau nach, was die Katze entdeckt hat.'
    }
    return '<div class="lead"><h3>'+title+'</h3><p>'+text+'</p>'+(label?button('follow',label):'')+'</div>'
  }

  function notes(work) {
    const isWork=key=>everyday.includes(key) || key==='bench' || Object.hasOwn(state.workshop?.pieces??{},key)
    return times().filter(([key])=>!key.startsWith('catch') && isWork(key)===work)
      .map(([key,at])=>article(key,at,false,story()[traceKey(key)])).join('')
  }

  function crossings() {
    if (!state.cutters && !state.rafts) return ''
    return '<div class="lead"><h3>Küstendienst</h3><p>Für jeden Kutter und jedes Floß, das am Steg anlegt, mache ich einen Strich ins Logbuch.</p>' +
      '<dl class="forecast"><dt>Fischkutter</dt><dd>' + state.cutters +
      '</dd><dt>Holzflöße</dt><dd>' + state.rafts + '</dd></dl></div>'
  }

  function workshopLog() {
    const w=state.workshop
    if (!w) return ''
    return (w.bound.length ? button('volumes','Gebundene Jahrgänge · '+w.bound.length) : '') + completedPlans(w)
  }

  function volume() {
    const w=state.workshop
    const options=[...w.bound].sort((a,b)=>b-a).map(n=>'<option value="'+n+'"'+
      (n===year?' selected':'')+'>'+yearLabel(n)+'</option>').join('')
    const notes=times().filter(([,at])=>yearOf(at)===year).reverse()
      .map(([key,at])=>article(key,at,false,story()[traceKey(key)])).join('')
    const index=state.surveys.findIndex(s=>yearOf(s.at)===year)
    return '<select aria-label="Gebundener Jahrgang" id="volume">'+options+'</select>'+
      yearSummary(w,year)+completedPlans(w,year)+(index<0?'':surveyCard(state,index))+notes
  }

  function readVolume(n) {
    year=n
    open('volumes')
    $('volume').focus()
  }
  records.onchange=e=>{
    const {id,value}=e.target
    if(id==='volume') return readVolume(Number(value))
    if(id==='sheet') sheet=Number(value)
    else if(id==='place') place=value
    else if(id==='condition') condition=value
    else return
    const scroll=dialog.scrollTop
    open(page)
    $(id).focus({preventScroll:true})
    dialog.scrollTop=scroll
  }

  function filter(id,label,values,selected) {
    return '<select id="'+id+'" aria-label="'+label+'"><option value="">'+label+'</option>'+
      values.map(v=>'<option'+(v===selected?' selected':'')+'>'+v+'</option>').join('')+'</select>'
  }

  function archive() {
    const finds=times().filter(([key])=>entries[key][2])
    const kinds=['Alle','Karten','Skizzen','Fundstücke','Fische','Muscheln','Pflanzen','Briefe','Träume','Sternbilder']
    const filters=kinds.map(k=>'<button type="button" aria-pressed="'+(k===category)+'" data-kind="'+k+'">'+k+'</button>').join('')
    const locations=[...new Set(Object.values(entries).map(e=>e[3]).filter(Boolean))].sort()
    const selects=filter('place','Alle Fundorte',locations,place)+
      filter('condition','Alle Bedingungen',[...seasons,...tides,...moons,'Regen','Trocken'],condition)
    function matches(kind,location,seen) {
      if(category!=='Alle' && category!==kind || place && place!==location) return false
      if(!condition) return true
      const c=calendar(seen)
      return [seasons[c.season],tides[c.tide],moons[c.phase],rainIntensity(seen)>0?'Regen':'Trocken'].includes(condition)
    }
    const list=finds.filter(([key,at])=>matches(entries[key][2],entries[key][3],story()[traceKey(key)]??at))
    const indices=state.surveys.flatMap((s,i)=>matches('Skizzen',surveySubject(i,s.side).place,s.seen)?[i]:[]).reverse()
    const articles=list.map(([key,at])=>article(key,at,true,story()[traceKey(key)])).join('')
    return catchLink(state)+collectionLink(state)+'<div class="filters">'+filters+'</div><div class="archive-filter">'+selects+'</div>'+
      (surveyShelf(state,indices,sheet)+articles||'<p class="empty">Zu dieser Auswahl gibt es noch keine Funde.</p>')
  }

  function inspect(id) {
    const next=nextClue(state)
    if(id==='map' && story().coast!==undefined) return '<h3>Die zweite Küste</h3>'+sketch('coast')+hint()
    if(id==='map') return '<h3>Die Westküste · 1893</h3>'+sketch('map')+
      '<p>Hier ist mein Turm, gleich daneben der Steg. Wenn ich von dort auf der Karte nach Westen gehe, komme ich mitten auf die offene See. Dabei müsste hier der große Felsbogen liegen.</p>'+
      (next==='map'?button('map','Die Leerstelle markieren'):hint())
    if(id==='cat-clue') return '<h3>Am Fensterbrett</h3><p>Die Katze spitzt die Ohren. Eben noch hat sie zum Felsbogen hinausgesehen. Jetzt schaut sie an mir vorbei auf den leeren Platz rechts neben der Öllampe.</p>'+button('cat','Ihrem Blick folgen')
    if(id==='cup') return '<h3>Am anderen Ende des Tisches</h3><p>Links bei den Büchern steht meine Tasse. Woher kommt die zweite neben der Lampe? Ich lege die Hand darum und ziehe sie gleich wieder zurück. Die Tasse ist noch heiß.</p>'+(next==='cup'?button('cup','Die zweite Tasse eintragen'):hint())
    const glass=id==='glass', count=signals(state,glass)
    const sight=count===2?'Oben im Bogen leuchtet ein grüner Punkt. Einen zweiten sehe ich dicht über den Wellen. Dazwischen bleibt es dunkel.':'Im Bogen sehe ich ganz oben einen grünen Lichtpunkt, einen in der Mitte und einen dicht über den Wellen.'
    let choice=''
    if(glass && next==='glass') {
      choice='<h3>Meine Skizze vom Steg</h3>'+sketch('three')+'<p>Welches Licht fehlt im Fensterglas?</p>'+button('wrong','Das obere')+button('glass','Das mittlere')+button('wrong','Das untere')
    } else if(!glass && (next==='three'||next==='shore')) {
      choice=(next==='shore'?sketch('glass')+'<p>So sah der Bogen durchs Fenster aus. Wie viele Lichter siehst du jetzt vom Steg aus?</p>':'<p>Wie viele Punkte gehören in die Skizze?</p>')+
        button('wrong','Zwei')+button(next,'Drei')+button('wrong','Vier')
    } else choice=hint()
    return '<h3>'+(glass?'Durch das Fensterglas':'Vom Steg aus')+'</h3><p>'+sight+'</p>'+choice+'<p id="answer" role="status"></p>'
  }

  function open(which) {
    page=which
    const history=page==='history'
    navigation.hidden=history
    const parent=['album','surveys','book'].includes(page)?'archive':page==='volumes'?'log':page
    for(const tab of tabs) tab.setAttribute('aria-pressed',tab.dataset.page===parent)
    $('entries').hidden=!history
    records.hidden=history
    const titles={history:'Inselchronik',diary:'Mein Tagebuch',log:'Logbuch',archive:'Archiv',book:'Fangbuch',volumes:'Gebundene Jahrgänge',album:'Sammelbuch',surveys:'Küstenskizzen'}
    $('logbook-title').lastChild.textContent=titles[page]??'Beobachtung'
    if(page==='diary') records.innerHTML=catchLink(state)+hint()+collectionLink(state)+notes(false)
    else if(page==='album') records.innerHTML=collectionPage(state,view.inside,season,slot,article)
    else if(page==='surveys') records.innerHTML=surveyPage(state,view.inside,sheet)
    else if(page==='book') records.innerHTML=catchBook(state)
    else if(page==='log') records.innerHTML=workshopLog()+crossings()+notes(true)||'<p class="empty">Hier schreibe ich auf, was ich auf der Insel baue und was mir bei der Arbeit zum ersten Mal gelingt.</p>'
    else if(page==='volumes') records.innerHTML=volume()
    else if(page==='archive') records.innerHTML=archive()
    else if(!history) records.innerHTML=inspect(page)
    if(!dialog.open) dialog.showModal()
    dialog.scrollTop=0
  }

  function refresh() {
    const next=nextClue(state)
    if(view.inside && next==='glass' && state.sound && !rang) rang=bell()
    const c=calendar(state.elapsed)
    const key=[next,view.inside,Object.keys(story()).length,c.day,c.tide,c.night,state.levels.pier,state.plot,isFull(state,'fish'),state.cutters,state.rafts,state.workshop?.active,state.surveys.length].join()
    if(key===last) return
    last=key
    const mapped=story().map!==undefined
    $('arch').hidden=!mapped || view.inside
    $('glass').hidden=!mapped
    $('cup').hidden=story().return===undefined || story().cleared===true
    $('cat-clue').hidden=next!=='cat'
    const target=steps[next]?.[3]
    for(const el of document.querySelectorAll('.clue')) el.classList.toggle('marked',el.id===target)
    $('journal').classList.toggle('marked',next ? next!=='tide' : available(state,nextStep(state)) ||
      albumStatus(state).some(p=>p.traces.length) || surveyChoices(state).some(c=>c.seen!==undefined))
    if(dialog.open && (['diary','log','book','archive','album','surveys'].includes(page) || !next && ['map','glass','arch','cup'].includes(page) || page==='glass' && next==='glass')) {
      const scroll=dialog.scrollTop
      const {action,kind}=document.activeElement.dataset
      const focused=records.contains(document.activeElement)?document.activeElement.id:''
      const expanded=[...records.querySelectorAll('details[open]')].map(el=>el.closest('article')?.querySelector('h3').textContent)
      open(page)
      for(const el of records.querySelectorAll('details')) el.open=expanded.includes(el.closest('article')?.querySelector('h3').textContent)
      if(action||kind) records.querySelector(action?'[data-action="'+action+'"]':'[data-kind="'+kind+'"]')?.focus({preventScroll:true})
      else if(focused) $(focused)?.focus({preventScroll:true})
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
    else if(action==='album' || action?.startsWith('season-')) {
      season=action==='album'?calendar(state.elapsed).season:Number(action.at(-1))
      slot=undefined
      open('album')
      records.querySelector('.season-tabs [aria-pressed=true]').focus()
    }
    else if(action==='surveys') {
      open('surveys')
      dialog.querySelector('[data-page=archive]').focus()
    }
    else if(action?.startsWith('slot-')) {
      slot=Number(action.at(-1))
      open('album')
      $('specimen').focus()
    }
    else if(action==='relocate') {
      $('enter').click()
      records.querySelector('[data-action=gather],[data-action^="draw-"],[data-action^="dream-"]')?.focus()
    }
    else if(action==='gather' || action?.startsWith('dream-')) {
      const answer=action==='gather'?undefined:Number(action.at(-1))
      if(collectFind(state,album(story(),season)[slot].key,view.inside,answer)) {
        save()
        refresh()
        $('specimen').focus()
      } else if($('dream-answer')) $('dream-answer').textContent='Die Löcher passen noch nicht zu den Sternen. Ich sehe mir die beiden Zeichnungen noch einmal an.'
    }
    else if(action?.startsWith('draw-') && sketchCoast(state,Number(action.at(-1)),view.inside)) {
      sheet=state.surveys.length-1
      save()
      refresh()
      $('sheet').focus()
      $('sheet').scrollIntoView({block:'start'})
    }
    else if(action==='volumes') readVolume(state.workshop.bound.at(-1))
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
    else if(action==='wrong') $('answer').textContent='Ich sehe noch einmal genau hin, vom oberen Rand des Bogens bis hinunter zu den Wellen.'
    else if(action && (observe(state,action,view.inside) || investigate(state,action,view.inside))) {
      state.journal.inside=view.inside
      save()
      refresh()
      open('diary')
      dialog.querySelector('[data-page=diary]').focus()
    }
  }
  return { refresh, readVolume }
}
