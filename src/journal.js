import { calendar, fishKey, moons, seasons, species, tides, yearOf } from './game/calendar.js'
import { album, albumStatus, collectFind, findEntries, fishingPlace, fishingSites, pendingFinds, stoveDream } from './game/collections.js'
import { sketch } from './art/charts.js'
import { plates, sheetId, sketchCoast, surveyChoices, surveySubject } from './game/surveys.js'
import { albumDrawing, collectionPage, sheetEntry, surveyCard, surveyPage, surveySheets, surveyShelf, wonderPage } from './album.js'
import { toggleWonder, wonders } from './game/wonders.js'
import { completedPlans, planEntry, yearLabel, yearSummary, yearTable } from './workshop.js'
import { isFull, releaseFish } from './game/rules.js'
import { chapters, chapterStep, readyStep, nextStep, stepStart, investigate, plants, traceKey } from './game/chapters.js'
import { button, catchBook, chapterHint, chapterReady, chapterWait, conditions, discoveries, drawing, stamp } from './almanac.js'
import { everyday, clueAt, readyClue, nextClue, observe, signals, shortFollowUp } from './game/watch.js'
import { books, readingState } from './game/reading.js'
import { createReader } from './reader.js'
import { addRibbons, setRibbon, timeline } from './notebook.js'
import { archiveMatcher, entryWeather } from './archive.js'
import { weatherSummary } from './game/weather.js'
import { bayNotes } from './game/bay.js'
import { lanternEntries, sightings, observeWindow, pinWindow, enterNote, lanternOpen } from './game/lantern.js'
import { horizonPage } from './horizon.js'
import { sightSketch } from './art/horizon.js'
import { cliffNotes } from './game/cliffs.js'

const firstCatches=[
  'Im Wasser sah ich zunächst nur einen silbernen Streifen. Erst als ich den Hering aus dem Wasser hob, konnte ich den dunklen Rücken und die feinen Schuppen an den Seiten unterscheiden.',
  'Ich meinte schon, der Haken säße am Grund fest. Dann gab die Leine nach, und eine Flunder kam breit und flach durch das Wasser nach oben.',
  'Die dunklen Streifen auf dem Rücken meiner ersten Makrele hätte ich gern abgezeichnet. Bei jeder Wendung schimmerte die Haut dazwischen in einem anderen Blau.',
  'Den langen, schmalen Schnabel des Hornhechts sah ich zuerst aus dem Wasser ragen. Ich musste mich weit vorbeugen, um die Leine dicht über dem Haken zu fassen.',
  'Als ich den Haken löste, strich mir der kleine Bartfaden am Kinn des Dorsches über den Finger. Das hat so gekitzelt, dass mir der Fisch beinahe wieder entglitten wäre.',
  'Auf dem braunen Rücken der Scholle sitzen lauter kleine rötliche Flecken. Im Wasser hatte ich sie kaum ausmachen können. Als ich den Haken löste, fielen sie mir sofort ins Auge.',
  'Der Wittling hat die Leine mit lauter kurzen Rucken in Bewegung gehalten. Eine ganze Weile tanzte der Korken auf der Stelle, ehe er endlich unterging.',
  'Als der Steinbutt flach vor mir lag, habe ich mit der Hand nachgemessen. Er war beinahe so breit wie lang. Über die raue Haut bin ich nur ganz vorsichtig gestrichen.',
]

const entries={
  ...lanternEntries,
  chartroom:['Die erste Rolle','Ich habe die Karte an den vier Ecken mit Messinggewichten beschwert. Eines stand genau auf meinem Turm. Ich habe es ein Stück aufs offene Wasser geschoben.'],
  breakwater:['Hinter den Steinen','Die letzte Reihe Steine liegt fest. Auf dem Rückweg zum Anleger habe ich in den Fugen schon die ersten Muscheln gefunden.'],
  ...cliffNotes,
  fogBell:['Der Glockenstuhl','Als ich den letzten Keil eingeschlagen hatte, legte ich die Hand an den Balken und zog am Seil. Noch lange nach dem Schlag spürte ich den Ton in den Fingerspitzen.'],
  observatory:['Unter der Kupferkuppel','Ich schob die beiden Hälften des Dachs auseinander. Ein Streifen Himmel lag genau über dem Fernrohr. Zum ersten Mal konnte ich meine Blätter einfach bis zur nächsten Nacht liegen lassen.'],
  ...bayNotes,
  plank:['Die lose Planke','Heute steht das Bootshaus ein ganzes Jahr am Wasser. Eine Bohle wippte, wenn ich darauf trat. Ich habe sie noch einmal festgenagelt. Jetzt fehlt mir auf dem Heimweg der kleine Ton.'],
  landing:['Eine Stufe tiefer','Am Ende der neuen Bohlen habe ich einen Ring fürs Tau eingelassen. Von hier unten kann ich über die ganze kleine Bucht sehen.'],
  boathouse:['Die beiden Tore','Als ich zum ersten Mal beide Tore öffnete, strich die Katze an meinen Stiefeln vorbei. Sie hat sich auf die Schwelle gelegt. Zum Schließen musste ich sie ein Stück zur Seite schieben.'],
  rowboat:['Zwei Riemen','Die Riemen habe ich auf der Werkbank glatt geschliffen. Als ich das Boot ins Wasser schob, drehte es sich ganz langsam mit der Nase zur offenen See.'],
  depot:['Hinter dem Steg','Die Flößer haben mir gezeigt, wie ich mit der Winde einen ganzen Stapel Stämme an Land holen kann. Im Schuppen bleibt alles trocken, bis ich oben wieder Platz habe.'],
  ...discoveries,
  ...findEntries,
  ...Object.fromEntries(Object.entries(wonders).map(([key,{name,text,place}])=>[key,[name,text,'Naturwunder',place,name]])),
  bench:['Die Werkbank','Das erste Brett sitzt fest in der neuen Werkbank. Beim Hobeln konnte ich endlich beide Hände am Werkzeug lassen, ohne dass mir das Holz davonrutschte. Die erste Kerbe ist schon im Brett. Um die Späne auf dem Boden kümmere ich mich später.'],
  curtains:['Blaues Leinen','Die beiden Messingringe habe ich ein wenig höher gesetzt, als ich zuerst vorhatte. So fällt das blaue Leinen in weiten Falten zu beiden Seiten des Fensters, und vom Felsbogen bleibt auch der äußere Rand zu sehen.'],
  rug:['Das Muster der See','Mit der letzten Reihe ist der blaue Teppich fertig geworden. Beim Weben hatte ich immer nur ein paar Fäden vor Augen. Jetzt liegt er ausgebreitet vor mir, und ich kann die ganze Kette heller Rauten von einem Ende bis zum anderen verfolgen.'],
  ship:['Zwei Masten','Um ein Haar hätte ich die Masten zu hoch gemacht. Zwischen den beiden Regalbrettern bleibt gerade so viel Luft, dass die kleine rote Fahne Platz hat. Ich habe sie aus einem Stoffrest geschnitten, kaum größer als mein Daumennagel.'],
  flowers:['Ein Stück Garten','Auf dem Weg vom Beet hinauf in die Stube ist mir auf fast jeder Stufe ein wenig Erde aus dem Kasten gefallen. Dafür brauche ich jetzt nur vom Schreibtisch aufzusehen, um die Blüten im Kasten am Fenster zu sehen.'],
  runner:['Fünf Sterne','Beim Weben des kleinen Teppichs habe ich für jeden Stern ein wenig von der hellen Wolle aufgehoben. Für den letzten hat sie gerade noch gereicht.'],
  drapes:['Der breite Saum','In den Saum des Nachtvorhangs habe ich ein paar alte Messingringe eingenäht. Jetzt hebt der Wind den Stoff kaum noch an.'],
  lamp:['Ein warmer Schimmer','Den Fuß der kleinen Lampe habe ich so lange poliert, bis sich die Flamme der Kerze im Messing spiegelte.'],
  picture:['Der schmale Rahmen','Auf meinem Küstenbild ziehen zwei Möwen ihre Kreise. Eine davon wäre beinahe unter dem Rahmen verschwunden. Ich habe ihn noch einmal schmaler gehobelt.'],
  nightstand:['Zwei Schubladen','Der Nachttisch ist fertig. Mit einem Rest Kerzenwachs habe ich die Leisten eingerieben, und nun gleiten beide Schubladen fast lautlos auf.'],
  ...Object.fromEntries(species.map((name,i)=>[fishKey(i),[name,firstCatches[i],'Fische',fishingPlace,name]])),
  shelter:['Unter dem Dach','Vorhin habe ich die letzten Scheite unter das neue Dach am Waldweg geschoben. Eines war zu lang. Jetzt liegt es quer vor den anderen und hält sie an ihrem Platz.'],
  rack:['Silberne Reihe','Die Fische hängen zum Trocknen am Steg. Wenn der Wind vom Land her weht, drehen sie mir alle auf einmal ihre silberne Seite zu.'],
  barrel:['Unter der Traufe','Ich habe das Fass so lange hin und her gerückt, bis die Rinne genau über der Öffnung endete. Jeden Tropfen, der hier vom Dach läuft, kann ich jetzt auffangen.'],
  vane:['Über dem First','Vom Steg aus kann ich den Pfeil auf dem Dach gut erkennen. Heute habe ich auf dem Heimweg dreimal nach oben geschaut.'],
  lamps:['Die letzte Stufe','Von der Tür aus sehe ich die kleinen Laternen an der Treppe. Die unterste steht genau an der Stufe, auf der ich im Dunkeln immer mit der Stiefelspitze hängen blieb.'],
  hut:['Drei freie Plätze','In der kleinen Hütte am Weg habe ich das untere Brett ein Stück versetzt. Nun passen drei Kannen Öl nebeneinander darauf.'],
  arbor:['Ein Dach für zwei','Ich habe die Bank unter dem neuen Dach ein Brett breiter gemacht. Neben mir ist noch Platz für ein Buch und eine zusammengerollte Katze.'],
  hive:['Das Flugbrett','Den hellen Kasten habe ich mit dem Flugloch zum Garten gestellt. Über das kleine Brett davor bin ich noch einmal mit dem Daumen gefahren. Kein Splitter mehr, an dem eine Biene hängen bleiben könnte.'],
  herbs:['Zwei Reihen Grün','In die eine Reihe habe ich Minze gesetzt, in die andere Zitronenmelisse. Ich brauche nur ein Blatt zwischen den Fingern zu reiben, um auch im Dunkeln zu wissen, welche Reihe ich vor mir habe.'],
  wall:['Zwischen den Steinen','Die flachen Steine habe ich so aufeinandergesetzt, dass hier und da eine Handvoll Erde dazwischenpasst. In den kleinen Mulden finden die Blüten Schutz vor dem Wind.'],
  nets:['Die erste Masche','Im Schuppen am Steg hängen die Netze jetzt auf zwei langen Stangen. Beim höchsten Wasserstand um zehn am Abend hole ich den Fang herein.'],
  smokehouse:['Buchenrauch','Ich habe den kleinen Ofen am Hang zum ersten Mal angeheizt. An der Innenseite der Tür duftet das Holz schon nach dem Rauch, den ich von den Proviantkörben der Flößer kenne.'],
  honey:['Der erste Honig','An der Schwelle zum Herbst habe ich einen Löffel Honig aus der ersten Wabe gestrichen. Ein goldener Faden reichte vom Löffel bis in meine Tasse.'],
  pawprints:['Winterspuren','Auf dem Weg zum Holzunterstand fand ich kleine Pfotenabdrücke. Zwischen den Scheiten hatte sich die Katze für den Winter ein Nest aus Kiefernnadeln zurechtgemacht. Ich nahm mein Holz von der anderen Seite.'],
  drySeat:['Ein Platz im Trockenen','Mitten im Schauer kam die Katze unter das Dach der Bank geschlüpft. Sie schüttelte eine Pfote nach der anderen aus und setzte sich auf das trockenste Brett.'],
  glove:['Der alte Handschuh','Zwischen den Scheiten fand ich heute meinen alten Handschuh. Im Daumen steckte noch die Nuss, die ich damals auf dem Waldweg aufgehoben hatte.'],
  birthday:['Ein stiller Geburtstag','Heute vor zehn Jahren habe ich zum ersten Mal die Laterne angezündet. Ich bin eine Weile länger oben geblieben. Den Weg über die schmale Treppe kenne ich inzwischen so gut, dass ich die Stufen im Dunkeln zählen kann.'],
  garden:['Die erste Furche','Im Windschatten der Hütte ließ sich die erste Furche gut ziehen. Die Erde ist dort so schwarz, dass mir die beiden grünen Spitzen gleich aufgefallen sind. Als ich mich hinkniete, um sie genauer anzusehen, musste ich sie zwischen den Erdkrümeln erst wieder suchen.'],
  greenhouse:['Hinter Glas','Die letzte Scheibe im Dach hat mich einige Mühe gekostet. Als sie endlich saß, bin ich eine Weile im Gewächshaus geblieben. In der feuchten Erde unter der Leiter standen noch die Abdrücke meiner Stiefel.'],
  arrival:['Die erste Nacht',`Die Kisten stehen noch im Gang. Eigentlich wollte ich heute Abend wenigstens so viel auspacken, dass ich morgen früh alles zur Hand habe, was ich für die Arbeit brauche. Stattdessen bin ich eine gute Weile draußen auf dem Steg geblieben.

Die Katze hat sich die kleinste Kiste ausgesucht. Von ihrem Schwanz hängt ein Stück über den Rand. Ich habe meine Jacke daneben an den Haken gehängt und die Stiefel zum Trocknen an den Ofen gestellt.`],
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

Mit meiner Zeichnung hat es also seine Richtigkeit. Ich hätte nie gedacht, dass ich mir einmal wünschen würde, mich beim Zählen geirrt zu haben.`,'Skizzen','Fischersteg',plates.shore],
  cat:['Gespitzte Ohren',`Die Katze saß mit gespitzten Ohren am Fenster. Eine Weile sahen wir beide zum Bogen hinaus. Dann drehte sie den Kopf und schaute zum Schreibtisch hinüber, genau auf den freien Platz rechts neben meiner Öllampe.

Ich habe den Stuhl herangezogen. Gewöhnlich genügt mir ein Blick, um zu sehen, was ihr Interesse geweckt hat. Diesmal kann ich beim besten Willen nichts entdecken.

Sie hat länger gewartet als ich.`],
  return:['Ein heller Rand',`Bevor ich hinausging, hatte ich mir die Stelle auf dem Schreibtisch noch genau angesehen. Ich hätte aus dem Kopf sagen können, wo die Bücher lagen und wie weit die Lampe von der Tischkante entfernt stand.

Als ich wieder in die Stube kam, fiel ein heller Streifen Licht auf die Tischkante. Gleich dahinter, neben der Lampe, lag die Stelle, auf die die Katze so lange geschaut hatte.`],
  cup:['Für wen?',`Meine Tasse steht links bei den Büchern. Wenn ich sie in die Hand nehme, liegt mein Daumen von selbst auf dem kleinen Sprung in der Glasur. Ich kenne die Stelle inzwischen so gut, dass ich kaum noch darauf achte.

Rechts neben der Öllampe steht eine zweite Tasse. Ich habe die Hand darum gelegt und gleich wieder zurückgezogen. Sie ist noch heiß.

Seit ich hier sitze, gehe ich in Gedanken durch, wie ich den Tee aufgegossen habe. So viel gibt es da eigentlich nicht zu überlegen.

Ich habe doch nur für mich aufgegossen.`,'Fundstücke','Schreibtisch','Zweite Teetasse'],
}

const steps={
  map:['Die alte Seekarte','Eines Abends saß die Katze am Fenster und schaute lange zur alten Seekarte hinüber. Ich habe sie zweimal gerufen. Nicht einmal ein Ohr hat sie gerührt. Die Karte hängt rechts vom Fenster. Ich will sie mir einmal genauer ansehen.','Zur Seekarte','map'],
  three:['Unter dem Bogen','Schau vom Steg aus durch den Felsbogen im Westen. Zähle die Lichter für deine erste Skizze.','Zum Felsbogen','arch'],
  tide:['Höchster Wasserstand','Deine Skizze liegt im Archiv. Um 22 Uhr steht das Wasser am höchsten. Du kannst bis dahin weiterarbeiten oder das Spiel schließen. Die Spur bleibt dir auch später erhalten.'],
  glass:['Am Fenster der Stube','Die Katze schaut zum Fenster. Sieh durch die Scheibe und vergleiche die Lichter mit deiner Skizze vom Steg.','Zum Fensterglas','glass'],
  shore:['Die Gegenprobe','Geh zurück zum Steg. Wie viele Lichter kannst du von dort aus im Bogen erkennen?','Zum Steg','arch'],
  cat:['Ein leises Kratzen','Beobachte die Katze am Fenster der Wärterstube. Wohin wandert ihr Blick?','Zur Katze','cat-clue'],
  return:['Ein letzter Gang','Geh noch einmal zum Steg und kehre dann in die Stube zurück. Achte auf die Stelle, die die Katze im Blick hatte.','Hinaus zum Steg','exit'],
  cup:['Neben der Öllampe','Rechts neben der Öllampe steigt Dampf auf. Sieh dir den Schreibtisch genauer an.','Zum Schreibtisch','cup'],
}

const $=id=>document.getElementById(id)
const storyChapters=[
  {title:'I · Die erste Wache',keys:['arrival',...Object.keys(steps)]},
  ...chapters.map(({title,steps})=>({title,keys:steps.map(step=>step.key)})),
]
const pauses={
  three:'Den Bogen zeichne ich lieber morgen vom Steg aus. Heute Abend habe ich nur noch den Bleistift gespitzt.',
  tide:'Am Pfahl habe ich eine Kerbe entdeckt. Beim nächsten hohen Wasser will ich sehen, ob die See sie erreicht.',
  glass:'Die Höhe des Wassers habe ich am Rand der Skizze vermerkt. Am nächsten Abend will ich das Blatt ans Fenster halten.',
  shore:'Ich habe die Skizze in die Jackentasche gesteckt. Beim nächsten Abendlicht gehe ich wieder hinunter zum Steg.',
  cat:'Als ich vom Steg zurückkam, fand ich ein paar schwarze Haare auf meinem Stuhl. Die Katze hat sich wohl wieder auf meinem Kissen zusammengerollt.',
  return:'Den Platz rechts neben der Lampe lasse ich heute frei. Morgen sehe ich nach meinem Rundgang noch einmal nach.',
  cup:'Ich hänge erst den Mantel an den Haken neben der Tür. Dann sehe ich nach, was die Katze am Schreibtisch entdeckt hat.',
}

function settlingIn(state) {
  const j=state.journal??{}
  const text=j.wood===undefined ? 'Am Waldweg liegen ein paar Äste. Ich will Holz für den Ofen sammeln.' :
    j.fish===undefined ? 'Die Angel lehnt schon an der Tür. Ich will am Steg fischen und sehen, was hier anbeißt.' :
    j.light===undefined ? 'Oben an der Laterne liegt ein sauberer Lappen bereit. Bei meinem nächsten Gang nach oben will ich die Lampe warten.' :
    calendar(state.elapsed).day===1 ? 'Die ersten Scheite liegen trocken und die Lampe brennt. Für heute genügt mir der Blick vom Steg.' :
    'Die Katze kennt den Weg vom Ofen zum Fenster schon im Schlaf. Ich finde inzwischen auch im Dunkeln die richtige Stufe vor der Tür.'
  return {title:'Ankommen',text}
}

const tools=['timeline','bookmarks']
const fromBooks=key=>key.startsWith('catch') || Object.hasOwn(findEntries,key) || Object.hasOwn(wonders,key) || Object.hasOwn(sightings,key)
const inArchive=(key,filters)=>entries[key][2] && (filters.includeBooks || !fromBooks(key))

function article(key,at,archive,trace,folded=false) {
  const [title,text,kind,place,item]=entries[key]
  const seen=trace??at
  const firstSighting=kind==='Naturwunder'?'Erste Sichtung · ':''
  const detail=archive?(folded?'':kind+' · '+place+' · ')+weatherSummary(entryWeather(key,seen))+'<br>'+firstSighting+conditions(seen)+'<br>':''
  const date=trace===undefined?stamp(at):'Spur · '+stamp(trace)+'<br>Nachgeholt · '+stamp(at)
  let image=archive?sightSketch(key)||drawing(key)||albumDrawing(key):''
  if(archive && kind==='Karten') image=sketch(key)
  if(archive && kind==='Skizzen' && !image) image='<div class="comparison">'+sketch(key)+
    '<details id="compare-'+key+'"><summary>Seekarte danebenlegen</summary>'+sketch('map')+'</details></div>'
  const name=key==='herb'?plants[calendar(at).season]:item
  const heading=archive?name:title
  const body=image+'<p>'+text.split('\n\n').join('</p><p>')+'</p>'
  if(folded) {
    const caption=archive && kind!=='Naturwunder'?kind+' · '+place:stamp(at)
    return '<details class="record" data-entry="'+key+'" id="record-'+key+'"><summary><b>'+heading+'</b><span>'+caption+'</span></summary>'+
      '<article>'+(archive||trace!==undefined?'<small>'+detail+date+'</small>':'')+body+'</article></details>'
  }
  return '<article data-entry="'+key+'"><small>'+detail+date+'</small><h3>'+heading+'</h3>'+body+'</article>'
}

export function createJournal(state,{view,save,bell,fogSignal,openFeeding,relax,leisure,showMessage}) {
  const dialog=$('logbook'), records=$('records')
  const navigation=dialog.querySelector('.book-tabs')
  const tabs=navigation.querySelectorAll('[data-page]')
  let page, last, rang=false
  const reading=state.reading ?? readingState()
  const {filters}=reading
  let {year,season,slot,sheet,archiveSheet}=reading
  if(reading.page==='horizon' && !lanternOpen(state) ||
     reading.page==='volumes' && !state.workshop?.bound.includes(year) ||
     reading.page==='surveys' && state.journal?.coast===undefined) reading.page='diary'
  const reader=createReader(dialog,reading,markTabs,save)
  const story=()=>state.journal??{}
  const arriving=()=>story().map===undefined && readyClue(state)!=='map'
  const activeHint=()=>nextClue(state) ?? nextStep(state)?.key
  function times() {
    const dated={arrival:0,...story(),...state.built}
    const w=state.workshop
    if(w) {
      dated.bench=w.built
      for(const [key,piece] of Object.entries(w.pieces)) dated[key]=piece.at
    }
    return Object.entries(dated).filter(([key])=>Object.hasOwn(entries,key)).reverse().sort((a,b)=>b[1]-a[1])
  }

  function markTabs(unread,mark) {
    const pages=new Set()
    for(const [key] of times()) {
      if(!unread(key)) continue
      if(inArchive(key,filters)) pages.add('archive')
      if(key.startsWith('catch')) pages.add('book')
      else if(!fromBooks(key)) pages.add(isWork(key)?'log':'diary')
    }
    if(state.workshop?.plans.some((p,i)=>p.finished!==null && unread('plan-'+i))) pages.add('log')
    // A catch, pressed flower or sketch can belong to more than one book.
    const journal=story()
    const unreadEntry=key=>journal[key]!==undefined && unread(key)
    const unreadSeasons=seasons.map((_,i)=>album(journal,i,state.built).some(f=>unreadEntry(f.key)))
    const newSketches=surveySheets(state).some(id=>unread(sheetEntry(id)))
    const newWonders=Object.keys(wonders).some(unreadEntry)
    const horizon=Object.keys(sightings).some(unreadEntry)
    const book=records.querySelector('[data-action=horizon]')
    if(book) mark(book,horizon)
    if(horizon || unreadSeasons.some(Boolean) || newSketches || newWonders || unreadEntry('mistShip')) pages.add('album')
    if(state.surveys.some((_,i)=>unread(sheetEntry(i)))) pages.add('archive')
    const sketches=records.querySelector('[data-action=surveys]')
    if(sketches) mark(sketches,newSketches)
    const memories=records.querySelector('[data-action=wonders]')
    if(memories) mark(memories,newWonders)
    const sheets=[...records.querySelectorAll('#sheet option')]
    const unreadSheet=option=>unread(sheetEntry(sheetId(option.value)))
    for(const option of sheets) option.label=(unreadSheet(option)?'• ':'')+option.text
    const shelf=records.querySelector('#archive-sketches > summary')
    if(shelf) mark(shelf,sheets.some(unreadSheet))
    for(const tab of tabs) mark(tab,pages.has(tab.dataset.page))
    for(const tab of records.querySelectorAll('.season-tabs button')) {
      mark(tab,unreadSeasons[Number(tab.dataset.action.at(-1))])
    }
  }

  function hintText(next) {
    const step=chapterStep(next)
    if(step) return (next===activeHint() && chapterWait(state,step)) || {title:step.chapter,text:step.text,condition:step.condition}
    if(next===nextClue(state) && next!==readyClue(state)) {
      if(next==='map') return settlingIn(state)
      const at=clueAt(state,next)
      if (shortFollowUp(state,next)) return {
        title:'Noch in dieser Wache',
        text:next==='three'?'Den Bleistift habe ich schon gespitzt. Ich nehme das Blatt mit hinunter zum Steg.':
          next==='shore'?'Die Skizze steckt noch in meiner Jackentasche. Ich gehe gleich noch einmal zum Steg.':pauses.cup,
        condition:'Ab '+stamp(Math.ceil(at/1000)*1000)+' · In wenigen Augenblicken kannst du weiterschauen.',
      }
      return {title:next==='tide'?'Hochwasser':'Zwischen den Wachen',text:pauses[next],
        condition:'Ab '+stamp(Math.ceil(at/1000)*1000)+' · Die Spur bleibt dir erhalten.'}
    }
    let [title,text,label]=steps[next]
    if(state.sleepSince!=null && next==='glass') {
      text='Sieh durch die Scheibe und vergleiche die Lichter mit deiner Skizze vom Steg.'
    }
    if(state.sleepSince!=null && next==='cat') {
      text='Die Katze schläft im Sessel im Schlafzimmer. Nach dem Aufwachen kannst du sie wieder am Fenster der Wärterstube beobachten.'
      label='Zum Schlafzimmer'
    }
    if(next==='return' && !view.inside) {
      label='Zurück in die Stube'
      text='Kehre in die Wärterstube zurück und schau nach, was die Katze entdeckt hat.'
    }
    return {title,text,label}
  }

  function hint() {
    const next=nextClue(state)
    if(!next) return chapterHint(state,view.inside,view.bay,view.cliffs,view.room)
    const {title,text,label,condition}=hintText(next)
    return '<div class="lead"><h3>'+title+'</h3><p>'+text+'</p>'+
      (condition?'<p class="when">'+condition+'</p>':'')+(label?button('follow',label):'')+'</div>'
  }

  // Only render keys from this watch. Backups never supply markup or titles.
  function bookmarkSources() {
    const sources=new Map()
    for(const [key,at] of times()) {
      sources.set(key,()=>article(key,at,!!entries[key][2],story()[traceKey(key)],true))
    }
    state.surveys.forEach((s,i)=>sources.set('survey-'+i,()=>surveyCard(state,i)))
    state.workshop?.plans.forEach((p,i)=>{
      if(p.finished!==null) sources.set('plan-'+i,()=>planEntry(p,i))
    })
    const next=activeHint()
    for(const {keys} of storyChapters) {
      for(const key of keys) {
        if(key==='arrival') continue
        const current=key===next
        if(!current && story()[key]===undefined) continue
        sources.set('hint-'+key,()=>{
          const {title,text,condition}=hintText(key)
          return '<article data-hint="hint-'+key+'"><small>Hinweis · '+(current?'Aktuell':stamp(story()[key]))+
            '</small><h3>'+title+'</h3><p>'+text+'</p>'+(condition?'<p class="when">'+condition+'</p>':'')+
            (current?button('show-hint','Zur aktuellen Spur'):'')+'</article>'
        })
      }
    }
    return sources
  }
  if(reading.bookmarks.length) {
    const sources=bookmarkSources()
    reading.bookmarks=reading.bookmarks.filter(key=>sources.has(key))
  }

  function bookmarkList() {
    const sources=bookmarkSources()
    return reading.bookmarks.map(key=>sources.get(key)?.()).join('') ||
      '<p class="empty">Hier liegen deine Lesezeichen. Tippe auf das Leseband neben einem Eintrag oder Hinweis, um ihn hier wiederzufinden.</p>'
  }

  function storyNotes() {
    if(arriving()) return article('arrival',0,false)
    const dated={arrival:0,...story()}
    let latest=true
    return storyChapters.slice().reverse().map(({title,keys})=>{
      const notes=keys.filter(key=>dated[key]!==undefined).reverse().map(key=>{
        const note=article(key,dated[key],false,dated[traceKey(key)],!latest)
        latest=false
        return note
      }).join('')
      return notes?'<h3 class="chapter" id="chapter-'+keys[0]+'" tabindex="-1">'+title+'</h3>'+notes:''
    }).join('')
  }

  function isWork(key) {
    return everyday.includes(key) || Object.hasOwn(state.built,key) || key==='bench' || Object.hasOwn(state.workshop?.pieces??{},key)
  }

  function workNotes() {
    return times().filter(([key])=>isWork(key))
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

  let compared
  function compareYears(w,years) {
    if(story().starChart===undefined) return ''
    if(compared===year || !years.includes(compared)) compared=years.find(n=>n!==year)
    const options=years.filter(n=>n!==year).map(n=>'<option value="'+n+'"'+(n===compared?' selected':'')+'>'+yearLabel(n)+'</option>').join('')
    const pair=[year,compared]
    const columns=pair.map(n=>{
      const i=state.surveys.findIndex(s=>yearOf(s.at)===n)
      const notes=times().filter(([,at])=>yearOf(at)===n)
      const memories=notes.map(([key])=>entries[key][0])
      if(i>=0) memories.push(surveySubject(i,state.surveys[i].side).name)
      return '<section><h3>'+yearLabel(n)+'</h3>'+
        (memories.length?'<p>'+memories.join(' · ')+'</p>':'')+completedPlans(w,n)+'</section>'
    }).join('')
    return '<label>Vergleichen mit <select id="compare-year">'+options+'</select></label>'+
      yearTable(w,pair)+'<h3>Erinnerungen</h3><div class="year-pair">'+columns+'</div><hr>'
  }
  function volume() {
    const w=state.workshop
    const years=[...w.bound].sort((a,b)=>b-a)
    const options=years.map(n=>'<option value="'+n+'"'+
      (n===year?' selected':'')+'>'+yearLabel(n)+'</option>').join('')
    const notes=times().filter(([,at])=>yearOf(at)===year).reverse()
      .map(([key,at])=>article(key,at,false,story()[traceKey(key)])).join('')
    const index=state.surveys.findIndex(s=>yearOf(s.at)===year)
    return '<select aria-label="Gebundener Jahrgang" id="volume">'+options+'</select>'+
      (compareYears(w,years) || yearSummary(w,year)+completedPlans(w,year))+(index<0?'':surveyCard(state,index))+notes
  }

  function readVolume(n) {
    const resume=year===n
    year=n
    open('volumes',resume)
    $('volume').focus({preventScroll:true})
  }
  records.onchange=e=>{
    const {id,value,checked}=e.target
    if(id==='compare-year') {
      compared=Number(value)
      open('volumes',false)
      $('compare-year').focus({preventScroll:true})
      return
    }
    if(id==='volume') return readVolume(Number(value))
    if(id==='sheet') {
      if(page==='archive') archiveSheet=Number(value)
      else sheet=sheetId(value)
    }
    else if(Object.hasOwn(filters,id)) {
      filters[id]=id==='includeBooks'?checked:value
      if(!filters.includeBooks && ['Fische','Naturwunder'].includes(filters.category)) filters.category=''
    }
    else return
    refreshPage(true)
  }

  function filter(id,label,values,selected) {
    return '<select id="'+id+'" aria-label="'+label+'"><option value="">'+label+'</option>'+
      values.map(v=>'<option'+(v===selected?' selected':'')+'>'+v+'</option>').join('')+'</select>'
  }

  function archiveControls() {
    const kinds=['Karten','Skizzen','Fundstücke','Muscheln','Pflanzen','Briefe','Träume','Sternbilder','Schiffe','Katze']
    if(filters.includeBooks) kinds.push('Fische','Naturwunder','Bienen','Horizontbeobachtungen')
    const locations=[...new Set(Object.values(entries).flatMap(e=>e[3]===fishingPlace?fishingSites:e[3]).filter(Boolean))].sort()
    const conditions=[...seasons,...tides,...moons,'Regen','Trocken','Nebel','Schneefall','Frost','Sturm','Gewitter','Schneesturm']
    if(!kinds.includes(filters.category)) filters.category=''
    if(!locations.includes(filters.place)) filters.place=''
    if(!conditions.includes(filters.condition)) filters.condition=''
    const {category,place,condition,includeBooks}=filters
    const selects=filter('category','Alle Arten',kinds,category)+filter('place','Alle Fundorte',locations,place)+
      filter('condition','Alle Bedingungen',conditions,condition)
    const active=[category,place,condition,includeBooks?'Alle Bücher':''].filter(Boolean)
    return '<div class="archive-search" role="search" aria-label="Archiv">'+
      '<label><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="6"/><path d="M12 12l6 6"/></svg>'+
      '<input id="archive-search" type="search" maxlength="120" autocomplete="off" enterkeyhint="search" aria-label="Archiv durchsuchen" placeholder="Archiv durchsuchen"></label>'+
      '<button type="button" data-filter="unreadOnly">Ungelesen</button>'+
      '<button type="button" data-filter="bookmarkedOnly"><span class="ribbon" aria-hidden="true"></span>Mit Lesezeichen</button></div>'+
      '<div class="archive-options"><details id="archive-filters"><summary>Filter'+(active.length?' ('+active.length+')':'')+'</summary>'+
      '<div class="archive-filter">'+selects+'</div><label><input id="includeBooks" type="checkbox"'+
      (includeBooks?' checked':'')+'>Fänge und Sammelfunde einbeziehen</label></details>'+
      (active.length?'<div class="archive-criteria">'+active.join(' · ')+'</div>':'')+
      '<div class="archive-tools"><strong id="archive-count" role="status"></strong>'+
      '<button type="button" data-action="reset-filters" aria-label="Zurücksetzen" title="Zurücksetzen">'+
      '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v6h6M3 9a7 7 0 1 1 1 5"/></svg>'+
      '<span>Zurücksetzen</span></button></div></div><div id="archive-results"></div>'
  }

  function renderArchive(keepReading=false) {
    const results=$('archive-results')
    const open=keepReading ? new Set([...results.querySelectorAll('details[open][data-entry], #archive-sketches[open] [data-entry]')]
      .map(el=>el.dataset.entry)) : undefined
    const matches=archiveMatcher(reading,open)
    const list=times().filter(([key,at])=>{
      const [title,text,kind,place,item]=entries[key]
      if(!inArchive(key,filters)) return false
      const name=key==='herb'?plants[calendar(at).season]:item
      return matches(key,kind,place,story()[traceKey(key)]??at,name,title,text)
    })
    const indices=state.surveys.flatMap((s,i)=>{
      const {name,text,place}=surveySubject(i,s.side)
      return matches('survey-'+i,'Skizzen',place,s.seen,'Küstenskizzen',name,text,'Jahr '+yearOf(s.at))?[i]:[]
    }).reverse()
    const count=list.length+indices.length
    const active=Object.values(filters).some(Boolean)
    $('archive-count').textContent=count+(count===1?' Fund':' Funde')
    records.querySelector('[data-action=reset-filters]').hidden=!active
    for(const button of records.querySelectorAll('[data-filter]')) button.setAttribute('aria-pressed',filters[button.dataset.filter])
    const sketches=indices.length?'<details class="record" id="archive-sketches"><summary><b>Küstenskizzen</b><span>'+
      indices.length+(indices.length===1?' Blatt':' Blätter')+'</span></summary>'+surveyShelf(state,indices,archiveSheet,article)+'</details>':''
    const articles=list.map(([key,at])=>article(key,at,true,story()[traceKey(key)],true)).join('')
    const empty=active?'Keine Funde für diese Auswahl.':'Hier bewahre ich Fundstücke aus der Geschichte und meine Küstenskizzen auf.'
    results.innerHTML=sketches+articles||'<p class="empty">'+empty+'</p>'
  }

  // Keep the search field mounted while typing, including on touch keyboards.
  function updateResults(keepReading=false) {
    remember()
    renderArchive(keepReading)
    addRibbons($('archive-results'),reading.bookmarks)
    reader.restore('archive')
    reader.decorate()
  }

  records.oninput=e=>{
    if(e.target.id!=='archive-search') return
    filters.query=e.target.value
    updateResults()
  }
  records.onkeydown=e=>{
    if(e.target.id==='archive-search' && e.key==='Enter' && !e.isComposing) {
      e.preventDefault()
      e.target.blur()
    }
  }
  records.addEventListener('toggle',e=>{
    const el=e.target
    if(page!=='archive' || !filters.unreadOnly || el.open || !el.matches('.record')) return
    const key=el.dataset.entry ?? el.querySelector('[data-entry]')?.dataset.entry
    if(reading.read.includes(key)) updateResults(true)
  },true)

  function inspect(id) {
    const next=readyClue(state)
    if(id==='chart-table') return '<h3>Die Westküste · 1893</h3>'+sketch('map')+
      '<h3>Die zweite Küste</h3>'+sketch('coast')+
      (story().starChart===undefined?'':'<h3>Die Sternenkarte</h3>'+drawing('starChart'))+hint()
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

  function remember() {
    if(!dialog.open || !(books.includes(page) || tools.includes(page) || page==='history')) return
    reader.remember(page)
    Object.assign(reading,{year,season,slot,sheet,archiveSheet})
    state.reading=reading
  }
  // Capture geometry before the native dialog is hidden, including Escape.
  dialog.addEventListener('beforetoggle',event=>{
    if(event.newState==='closed') {
      remember()
      save()
    }
  })
  window.addEventListener('pagehide',remember)
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) remember() })

  function open(which,resume=true) {
    remember()
    page=which
    if(books.includes(page)) reading.page=page
    if(page==='album') season??=calendar(state.elapsed).season
    const history=page==='history'
    navigation.hidden=history
    $('reading-tools').hidden=!(books.includes(page) || tools.includes(page))
    for(const key of tools) $(key).setAttribute('aria-pressed',page===key)
    $('bookmark-count').textContent=reading.bookmarks.length || ''
    const parent=['horizon','surveys','wonders'].includes(page)?'album':page==='volumes'?'log':page
    for(const tab of tabs) tab.setAttribute('aria-pressed',tab.dataset.page===parent)
    $('entries').hidden=!history
    records.hidden=history
    const titles={'chart-table':'Am Zeichentisch',history:'Inselchronik',diary:'Geschichte',log:'Logbuch',archive:'Archiv',book:'Fangbuch',volumes:'Gebundene Jahrgänge',album:'Sammelbuch',horizon:'Beobachtungsbuch',wonders:'Wunder der Insel',surveys:'Küstenskizzen',timeline:'Kapitelübersicht',bookmarks:'Lesezeichen'}
    $('logbook-title').lastChild.textContent=titles[page]??'Beobachtung'
    if(page==='diary') {
      records.innerHTML=hint()+storyNotes()
      const lead=records.querySelector('.lead')
      lead.tabIndex=-1
      const key=activeHint()
      if(key && !arriving()) lead.dataset.hint='hint-'+key
    }
    else if(page==='timeline') {
      const step=nextStep(state)
      const waiting=step && state.elapsed<stepStart(state,step)
      const pending=waiting ? storyChapters.findIndex(c=>c.keys[0]===step.key) : -1
      if (arriving()) records.innerHTML=hint()
      else if (pending>0) records.innerHTML=timeline(storyChapters.slice(0,pending),story())+hint()
      else {
        const visible=step ? storyChapters : storyChapters.filter((chapter,i)=>i===0 || story()[chapter.keys[0]]!==undefined)
        records.innerHTML=timeline(visible,story())
      }
    }
    else if(page==='bookmarks') records.innerHTML=bookmarkList()
    else if(page==='album') records.innerHTML=collectionPage(state,view.inside,season,slot,article)
    else if(page==='horizon') records.innerHTML=horizonPage(state,article)
    else if(page==='wonders') records.innerHTML=wonderPage(state,article)
    else if(page==='surveys') records.innerHTML=surveyPage(state,view.inside,sheet,view.chartroom,article)
    else if(page==='book') records.innerHTML=catchBook(state,firstCatches)
    else if(page==='log') records.innerHTML=workshopLog()+crossings()+workNotes()||'<p class="empty">Hier schreibe ich auf, was ich auf der Insel baue und was mir bei der Arbeit zum ersten Mal gelingt.</p>'
    else if(page==='volumes') records.innerHTML=volume()
    else if(page==='archive') {
      records.innerHTML=archiveControls()
      $('archive-search').value=filters.query
      renderArchive()
    }
    else if(!history) records.innerHTML=inspect(page)
    if(!history) addRibbons(records,reading.bookmarks)
    if(!dialog.open) dialog.showModal()
    dialog.scrollTop=0
    if(resume) reader.restore(page)
    remember()
    reader.decorate()
  }

  // Time and inventory changes should not close a note or move the reader.
  function refreshPage(controlsChanged=false) {
    const focused=document.activeElement
    const inside=records.contains(focused)
    if(page==='archive' && !controlsChanged) updateResults(true)
    else open(page)
    if(inside && !focused.isConnected) {
      const {action}=focused.dataset
      const target=focused.matches('summary')?$(focused.parentElement.id)?.querySelector('summary'):
        action?records.querySelector('[data-action="'+action+'"]'):$(focused.id)
      target?.focus({preventScroll:true})
    }
  }

  function openDream() {
    const dream=view.room==='study' && stoveDream(state)
    if(!dream) return false
    openFind(dream.key)
    return true
  }

  function focusAlbum(target) {
    target.focus({preventScroll:true})
    records.querySelector('.season-tabs').scrollIntoView({block:'start'})
  }

  function openFind(key) {
    season=Number(key.at(-1))
    slot=album(story(),season,state.built).findIndex(item=>item.key===key)
    open('album',false)
    focusAlbum($('specimen'))
  }

  function refresh() {
    const next=readyClue(state)
    const step=nextStep(state)
    const sleeping=state.sleepSince!=null
    const storyReady=next ? !(next==='cat' && sleeping) : chapterReady(state,step)
    if(view.inside && next==='glass' && state.sound && !rang) rang=bell()
    const c=calendar(state.elapsed)
    const key=[state.levels.lens,state.horizon.notch.length,Object.keys(state.horizon.pending).join(),state.horizon.watch,next,step?.key,storyReady,stepStart(state,step)<=state.elapsed,view.room,state.manualLeisure,sleeping,Object.keys(story()).length,Object.keys(state.built).length,c.day,c.tide,c.night,state.levels.pier,state.plot,isFull(state,'fish'),state.cutters,state.rafts,state.workshop?.active,state.workshop?.bound.length,state.surveys.length].join()
    if(key===last) return
    last=key
    const mapped=story().map!==undefined
    const dream=view.room==='study' && stoveDream(state,c)
    const stove=$('ofen')
    $('kettle').hidden=!dream
    if(dream) stove.dataset.discovery=dream.key
    else delete stove.dataset.discovery
    stove.dataset.tooltip=dream?'Traum im Sammelbuch':'Stubenofen'
    stove.setAttribute('aria-label',dream?'Traum am Stubenofen entdecken':'Hände am Stubenofen wärmen')
    stove.setAttribute('aria-controls',dream?'logbook':'cards')
    stove.setAttribute('aria-haspopup',dream?'dialog':'false')
    $('map').hidden=!mapped && next!=='map'
    $('arch').hidden=view.inside || (story().three===undefined && next!=='three')
    $('glass').hidden=story().glass===undefined && next!=='glass'
    $('cup').hidden=next!=='cup'
    $('cat-clue').hidden=next!=='cat' || sleeping
    const target=storyReady && steps[next]?.[3]
    for(const el of document.querySelectorAll('.clue')) el.classList.toggle('marked',el.id===target)
    const albumReady=albumStatus(state).some(p=>p.traces.length) || surveyChoices(state).some(c=>c.seen!==undefined)
    $('journal').classList.toggle('marked',storyReady || albumReady)
    navigation.querySelector('[data-page=diary]').classList.toggle('marked',storyReady)
    navigation.querySelector('[data-page=album]').classList.toggle('marked',albumReady)
    if(dialog.open && sleeping && page==='cat-clue') return open('diary',false)
    if(dialog.open && (books.includes(page) || tools.includes(page) || ['map','glass','arch','cup','chart-table'].includes(page))) {
      refreshPage()
    }
  }

  function follow() {
    const next=readyClue(state)
    if(!steps[next]?.[3]) return
    dialog.close()
    if(view.bay || view.cliffs || view.lantern) view.showCoast()
    if(next==='return') return $('enter').click()
    if(next==='cat' && state.sleepSince!=null) return $('to-bedroom').click()
    const target=steps[next][3]
    if(view.bedroom) $('to-study').click()
    if(view.inside!==(target!=='arch')) $('enter').click()
    if(target==='arch') $('zoom').click()
    $(target).focus({preventScroll:true})
  }

  view.onChange(inside=>{
    if(story().map!==undefined) {
      state.journal.inside=inside
      if(!inside && story().cup!==undefined) state.journal.cleared=true
      if(inside) observe(state,'return',true)
    }
    save()
    refresh()
  })
  for(const tab of tabs) tab.onclick=()=>open(tab.dataset.page)
  for(const key of tools) $(key).onclick=()=>open(page===key?reading.page:key)
  for(const el of document.querySelectorAll('.clue')) el.onclick=()=>open(el.id)
  $('view').addEventListener('click',event=>{
    const {storyRoom,discovery}=event.target.dataset
    if(storyRoom===view.room && readyStep(state,discovery)) open('diary',false)
  })
  $('world').addEventListener('click',event=>{
    const key=event.target.dataset.discovery
    if(!key || view.room!=='coast' || story()[key]!==undefined) return
    if(Object.hasOwn(findEntries,key)) {
      const type=key.slice(0,-1)
      if((type==='bee' || type==='bloom') && pendingFinds(state,type).length>1) return openFind(key)
      if(!collectFind(state,key,false)) return
      showMessage('Sammelbuch · '+findEntries[key][4])
    } else {
      const step=readyStep(state,key)
      if(!step) return
      // The gate still needs an answer in the diary.
      if(step.other || !investigate(state,key,false)) return open('diary',false)
      state.journal.inside=false
      showMessage('Tagebuch · '+entries[key][4])
    }
    save()
    refresh()
  })
  $('chart-table').onclick=()=>open('chart-table')
  $('wall-papers').onclick=()=>open('surveys',false)
  $('wall-books').onclick=()=>readVolume(state.workshop.bound.at(-1))
  $('observation-book').onclick=()=>open('horizon',false)
  function look(dir) {
    if(state.horizon.watch===null || state.horizon.direction!==dir) {
      if(!observeWindow(state,dir)) return
      save()
    }
    dialog.close()
    if(!view.lantern) view.showLantern()
    view.showPanorama(true)
  }
  $('lantern-windows').onclick=e=>{
    const dir=e.target.closest('button')?.dataset.window
    if(!dir) return
    if(view.panorama && state.horizon.pending[dir] && state.horizon.direction===dir) open('horizon',false)
    else look(dir)
  }
  $('journal').onclick=()=>open(reading.page)
  $('version').onclick=()=>open('history',!$('entries').contains($('update')))
  records.onclick=e=>{
    const target=e.target.closest('button')
    const {action,pin,chapter,filter,wonder}=target?.dataset??{}
    if(page==='horizon' && action) {
      const [verb,dir]=action.split('-')
      if(verb==='observe') return look(dir)
      if(action==='polish-frame') {
        dialog.close()
        if(view.panorama) view.showPanorama(false)
        if(!state.task && relax('polish')) return
        view.showLantern()
        $('laterne').click()
        return
      }
      if(verb==='pin' && pinWindow(state,dir)) {
        save()
        refreshPage(true)
        return
      }
      const note=state.horizon.pending[dir]
      if(verb==='keep' && enterNote(state,dir)) {
        save()
        refreshPage(true)
        const entry=$('record-'+note.key)
        entry.open=true
        entry.querySelector('summary').focus()
        entry.scrollIntoView({block:'center'})
        return
      }
    }
    if(wonder && page==='wonders' && toggleWonder(state,wonder)) {
      target.setAttribute('aria-pressed',state.wonderRequests?.[wonder]!==undefined)
      save()
      return
    }
    if(filter) {
      filters[filter]=!filters[filter]
      updateResults()
      return
    }
    if(pin) {
      const list=reading.bookmarks
      const index=list.indexOf(pin)
      if(index<0) list.unshift(pin)
      else list.splice(index,1)
      if(page==='bookmarks') {
        open(page)
        const next=list[index] ?? list.at(-1)
        const focus=next?$('pin-'+next):$('bookmarks')
        focus.focus()
      } else {
        setRibbon(target,index<0)
        $('bookmark-count').textContent=list.length || ''
        if(page==='archive' && filters.bookmarkedOnly && index>=0) {
          updateResults(true)
          records.querySelector('[data-filter=bookmarkedOnly]').focus()
        }
      }
      remember()
      save()
      return
    }
    if(chapter!==undefined || action==='show-hint') {
      const current=action==='show-hint' || target.hasAttribute('aria-current')
      open('diary')
      const destination=current?records.querySelector('.lead'):$('chapter-'+storyChapters[chapter].keys[0])
      destination.focus({preventScroll:true})
      destination.scrollIntoView({block:'start'})
      return
    }
    if(action==='reset-filters') {
      Object.assign(filters,readingState().filters)
      open('archive',false)
      $('archive-filters').querySelector('summary').focus()
    } else if(action==='follow') follow()
    else if(action==='album') {
      open('album')
      dialog.querySelector('[data-page=album]').focus({preventScroll:true})
    }
    else if(action?.startsWith('season-')) {
      season=Number(action.at(-1))
      slot=undefined
      open('album',false)
      focusAlbum(records.querySelector('.season-tabs [aria-pressed=true]'))
    }
    else if(action==='hang' && view.chartroom) {
      sheet=sheetId($('sheet').value)
      const index=state.wall.indexOf(sheet)
      if(index<0) state.wall.push(sheet)
      else state.wall.splice(index,1)
      view.updateWall(Math.floor(Math.max(0,index<0?state.wall.length-1:index)/4))
      save()
      refreshPage(true)
      records.querySelector('[data-action=hang]').focus({preventScroll:true})
    }
    else if(action==='go-chartroom' || action==='visit-wall') {
      $('to-chartroom').click()
      open(action==='visit-wall'?'surveys':'diary',false)
    }
    else if(action==='go-study') {
      if(!view.inside) $('enter').click()
      if(view.bedroom) $('to-study').click()
      if(view.chartroom) $('from-chartroom').click()
      open('diary',false)
    }
    else if(action==='surveys' || action==='wonders' || action==='horizon') {
      open(action)
      dialog.querySelector('[data-page=album]').focus({preventScroll:true})
    }
    else if(action?.startsWith('find-')) openFind(action.slice(5))
    else if(action?.startsWith('slot-')) {
      slot=Number(action.at(-1))
      open('album',false)
      focusAlbum($('specimen'))
    }
    else if(action==='relocate') {
      $('enter').click()
      records.querySelector('[data-action=gather],[data-action^="draw-"],[data-action^="dream-"]')?.focus()
    }
    else if(action==='gather' || action?.startsWith('dream-')) {
      const answer=action==='gather'?undefined:Number(action.at(-1))
      if(collectFind(state,album(story(),season,state.built)[slot].key,view.inside,answer)) {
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
    else if(action==='volumes') readVolume(state.workshop.bound.includes(year)?year:state.workshop.bound.at(-1))
    else if(action==='feed') openFeeding()
    else if(action==='book' || action==='release' && releaseFish(state)) {
      if(action==='release') save()
      open('book')
      dialog.querySelector('[data-page=book]').focus({preventScroll:true})
    }
    else if(action==='voyage') {
      const step=nextStep(state)
      if(step?.activity && relax(step.activity)) {
        dialog.close()
        refresh()
      }
    }
    else if(action==='remember-ship' && story().mistShip!==undefined) {
      dialog.close()
      view.showShip()
      fogSignal(true)
    }
    else if(action==='go-bay' || action==='go-cliffs') {
      if(action==='go-bay') view.showBay()
      else view.showCliffs()
      open('diary',false)
    }
    else if(action==='move') {
      $('enter').click()
      open('diary',false)
      records.querySelector('.lead [data-action]')?.focus()
    }
    else if(action==='retry') $('attempt').textContent=nextStep(state).retry
    else if(action==='wrong') $('answer').textContent='Ich sehe noch einmal genau hin, vom oberen Rand des Bogens bis hinunter zu den Wellen.'
    else if(action && (observe(state,action,view.inside) || investigate(state,action,view.inside,view.bay,undefined,view.cliffs,view.room))) {
      if(action==='homecoming') leisure.stop()
      state.journal.inside=view.inside
      save()
      refresh()
      if(['reply','bearing','soundings','mistShip'].includes(action)) fogSignal(action!=='soundings')
      if(action==='mistShip') {
        dialog.close()
        view.showShip()
        return
      }
      open('diary',false)
      dialog.querySelector('[data-page=diary]').focus()
    }
  }
  return { refresh, readVolume, openDream }
}
