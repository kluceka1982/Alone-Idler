import { yearEnd, DAY, calendar, DAYS_PER_YEAR, fishKey, nextWindow, species } from './calendar.js'
import { calmAt, nextCalm, stayDuration } from './bay.js'
import { cliffWeather, firstWeather } from './cliffs.js'
import { weatherAt } from './weather.js'

export const plants = ['Schlüsselblume', 'Strandnelke', 'Strandaster', 'Schneerose']
export const patterns = {
  ladder: [[0,18],[10,18],[10,9],[20,9],[20,0],[30,0]],
  keel: [[0,0],[8,12],[18,16],[30,4]],
}

export function catchSeasons(journal, at) {
  return new Set(species.flatMap((_, i) =>
    journal[fishKey(i)] <= at ? [Math.floor(i / 2)] : []))
}

function secondSeason(j) {
  const dates=Array.from({length:species.length/2},(_,i)=>
    Math.min(j[fishKey(2*i)] ?? Infinity,j[fishKey(2*i+1)] ?? Infinity))
  return dates.sort((a,b)=>a-b)[1]
}

const high = c => c.tide === 0
const low = c => c.tide === 2
const night = c => c.night
const conditions = {
  spring:['Im Frühling',c=>c.season===0],
  autumn:['Im Herbst',c=>c.season===2],
  morning:['Morgen · 05–07 Uhr',c=>c.hours>=5 && c.hours<7],
  day: ['07–19 Uhr', c=>c.hours>=7 && c.hours<19],
  high: ['Hochwasser · 19–01 Uhr', high],
  low: ['Niedrigwasser · 07–13 Uhr', low],
  night: ['Nacht · 21–05 Uhr', night],
  dark: ['Neumond · 21–05 Uhr', c => night(c) && c.phase === 1],
  full: ['Vollmond · 21–05 Uhr', c => night(c) && c.phase === 3],
}
export const chapters = [
  {
    title: 'II · Post aus dem Westen',
    steps: [
      {
        key: 'bottle', window: 'high', label: 'Flaschenpost bergen',
        text: 'Am äußeren Pfahl treibt etwas im Tang. Bei Hochwasser müsste ich es vom ausgebauten Steg aus mit der langen Leine heranziehen können.',
        needs: (s, at) => !s.levels.pier || s.journal.pier > at ? 'Baue den Fischersteg auf Stufe 1 aus.' :
          !catchSeasons(s.journal, at).size ? 'Angle am Steg deinen ersten Fisch für das Fangbuch.' : '',
        since: j => Math.max(j.pier ?? 0, j.fish ?? 0),
      },
      {
        key: 'shell', window: 'low', label: 'Die Muschel aus dem Schlick lösen',
        text: 'Was mag mit dem „weißen Ohr“ im Brief gemeint sein? Bei Niedrigwasser kann ich im Watt nachsehen, wo meine Leine den Grund berührt.',
      },
    ],
  },
  {
    title: 'III · Zwei Handschriften',
    steps: [
      {
        key: 'herb', since:j=>j.garden ?? 0, label: 'Blüte in die Presse legen',
        text: 'Zwischen den Schalen der Muschel steckt ein Stück Papier. Es duftet nach Blumen. Ob ich im Gartenbeet eine Blüte finde, die genauso riecht?',
        needs: (s, at) => !s.plot || s.journal.garden > at ? 'Lege unter „Ausbau“ → „Insel & Vorräte“ ein Gartenbeet an.' : '',
      },
      {
        key: 'dream', inside: true, window: 'night', label: 'Am Ofen die Augen schließen',
        text: 'Die Blüte liegt in der Presse. Wenn ich am Ofen sitze und die Augen schließe, höre ich zwischen dem Knistern der Scheite wieder das Kratzen einer Feder.',
      },
      {
        key: 'copies', inside: true, label: 'Die Zahl der Lichter',
        text: 'Beide Abschriften beginnen mit „22 Uhr, Westen“. Auf einem Blatt folgt „drei Lichter“, auf dem anderen „zwei Lichter“. Was unterscheidet die beiden Abschriften?',
        other: ['Die Uhrzeit', 'Die Richtung'], retry: 'Auf beiden Blättern steht „22 Uhr, Westen“. Ich vergleiche noch einmal die Zeilen darunter.',
      },
    ],
  },
  {
    title: 'IV · Unter den Bohlen',
    steps: [
      {
        key: 'steps', window: 'low', label: 'Die Stufen freilegen',
        text: 'Halte ich die Abschriften übereinander ans Licht, erkenne ich eine Treppe. Ihre oberste Stufe liegt genau unter dem Steg. Bei Niedrigwasser will ich dort nachsehen.',
      },
      {
        key: 'rubbing', window: 'low', label: 'Einen Abdruck mit Kohle machen',
        text: 'Die sechs Mulden im untersten Stein möchte ich so festhalten, wie sie liegen. Dazu brauche ich nur ein Blatt Papier und ein Stück Kohle.',
      },
    ],
  },
  {
    title: 'V · Der Himmel im Stein',
    steps: [
      {
        key: 'scope', since:j=>Math.max(j.greenhouse ?? 0,secondSeason(j)), inside: true, label: 'Das Fernrohr ausrichten',
        text: 'Der Messingring an meinem Fernrohr sitzt schief. Zum Ausrichten brauche ich die Wasserstände aus dem Fangbuch. Das beschlagene Glas lässt sich im Gewächshaus trocknen.',
        needs: (s, at) => s.plot < 2 || s.journal.greenhouse > at ? 'Stelle unter „Ausbau“ → „Insel & Vorräte“ das Gewächshaus fertig.' :
          catchSeasons(s.journal, at).size < 2 ? 'Angle in zwei verschiedenen Jahreszeiten je mindestens einen Fisch für das Fangbuch.' : '',
      },
      {
        key: 'ladder', window: 'dark', label: 'Die Himmelstreppe zeichnen',
        text: 'Über dem Felsbogen sind mir ein paar Sterne aufgefallen. Bei Neumond will ich ihre Lage mit den sechs Punkten auf meinem Abdruck vergleichen.',
      },
      {
        key: 'keel', window: 'full', label: 'Den Kiel einpeilen',
        text: 'Unter der Himmelstreppe stehen vier Sterne, die mich an den Kiel eines Bootes erinnern. Bei Vollmond will ich vom Steg aus peilen, wohin er weist.',
      },
    ],
  },
  {
    title: 'VI · Die zweite Küste',
    steps: [
      {
        key: 'echo', inside: true, window: 'night', label: 'Mit der Muschel am Ohr einschlafen',
        text: 'Beide Sternzeichnungen liegen unter meinem Kopfkissen. Halte ich die weiße Muschel ans Ohr, höre ich jetzt Wasser gegen Stein schlagen.',
      },
      {
        key: 'ruins', window: 'low', label: 'Die Himmelstreppe',
        text: 'Im Watt steht das Tor aus meinem Traum. Die sechs Mulden im Stein führen paarweise aufwärts. Welches meiner beiden Sternbilder passt dazu?',
        other: ['Der Kiel'], retry: 'Auf der Zeichnung des Kiels zähle ich vier Sterne. Im Stein sind es sechs Mulden.',
      },
      {
        key: 'coast', inside: true, label: 'Die zweite Küste einzeichnen',
        text: 'Durch das Westtor konnte ich den Kiel anpeilen. Jetzt will ich beide Peilungen auf die alte Seekarte übertragen. Wohin führen die Linien auf der weißen Fläche im Westen?',
      },
    ],
  },
  {
    title: 'VII · Das Boot ohne Namen',
    steps: [
      { key:'boatMark', bay:true, activity:'boatshed', label:'Im Bootshaus bleiben',
        text:'Ich möchte mich eine Weile im Bootshaus umsehen.' },
      { key:'notches', bay:true, window:'day', label:'Kerben untersuchen',
        text:'Unter der Sitzbank liegt eine Reihe heller Kerben. Ich will ihnen mit der Fingerspitze folgen, um zu spüren, wo sie enden.' },
      { key:'boatPrint', bay:true, label:'Die Zeichen auf Papier abreiben',
        text:'Das Holz ist trocken. Ich habe dünnes Papier und einen Rest Kohle ins Bootshaus gebracht.' },
      { key:'boatChart', inside:true, label:'Die Zeichnung vom Westtor', other:['Die Himmelstreppe','Der Kiel'],
        retry:'Die Spitzen liegen auf gleicher Höhe. Auf welcher Küstenzeichnung stehen zwei Pfeiler nebeneinander?',
        text:'Zwischen den langen Strichen liegt eine schmale Lücke. Ich breite meine alten Zeichnungen aus. Wo habe ich diesen Zwischenraum schon einmal gesehen?' },
      { key:'depart', bay:true, activity:'drift', label:'Mit dem Boot hinausfahren',
        text:'Ich will die Riemen einlegen und ein Stück vor der Küste treiben. Vielleicht stehen die Pfeiler vom Wasser aus wieder nebeneinander.' },
      { key:'islandView', bay:true, activity:'lookBack', label:'Vom Boot zur Insel schauen',
        text:'Wenn ich mich auf der Bank umdrehe, sehe ich den Turm zwischen den beiden Pfeilern. Ich will mir seinen Umriss merken.' },
      { key:'homecoming', bay:true, label:'Anlegen und die Zeichnung aufhängen',
        text:'Beim Anlegen will ich noch einmal unter die Sitzbank schauen. Auf meinem Abdruck ist ein feiner Strich, der mir draußen auf dem Wasser bekannt vorkam.' },
    ],
  },
  {
    title:'VIII · Ein Licht im Nebel',
    steps:[
      { key:'reply', cliffs:true, weather:'fog', label:'Die Glocke anschlagen und lauschen',
        text:'Wenn der Nebel den Anleger verschluckt, gehe ich hinauf zur Glocke. Gestern schien mir, als klänge sie noch einmal, als ich den Klöppel längst festhielt.' },
      { key:'soundings', cliffs:true, weather:'clear', label:'Den Abstand der Schläge messen',
        text:'Bei freier Sicht will ich den Widerhall am nahen Felsen mit dem zweiten Schlag vergleichen. Ich nehme die Taschenuhr mit.' },
      { key:'bearing', cliffs:true, weather:'fog', label:'Die Richtung auf dem Geländer markieren',
        text:'Wieder Nebel. Diesmal stelle ich mich zwischen die beiden Pfosten. Wenn ich den Kopf drehe, höre ich vielleicht, woher die Antwort kommt.' },
      { key:'course', inside:true, label:'Westlich des Felsbogens', other:['Am Bootsanleger','Hinter dem Waldweg'],
        retry:'Die Kerbe weist zur untergehenden Sonne, über den Bogen hinaus.',
        text:'Auf dem Schreibtisch liegt die Karte. Verlängere ich den Strich vom Glockenstuhl zur Kerbe, läuft er durch den Felsbogen der Abendsonne entgegen. Wo muss ich Ausschau halten?' },
      { key:'mistShip', cliffs:true, weather:'fog', label:'Durch die Lücke im Nebel schauen',
        text:'Sobald der Nebel wiederkommt, richte ich mein Glas auf die Stelle jenseits des Bogens. Diesmal warte ich nach dem zweiten Schlag noch ein wenig.' },
    ],
  },
  {
    title:'IX · Die Jahre dazwischen',
    steps:[
      { key:'oldBooks', inside:true, label:'Zwei Jahrgänge aufschlagen',
        text:'Zwei der gebundenen Bücher sind an derselben Stelle dicker. Ich fahre mit dem Daumen über die Schnittkanten. Da steckt etwas zwischen den Blättern.' },
      { key:'springInk', inside:true, window:'spring', label:'Die gepresste Blüte danebenlegen',
        text:'Im ersten Band liegt ein Blütenstiel. Im Frühling will ich die Seite gegen das Licht halten und den Abdruck mit meiner gepressten Blüte vergleichen.' },
      { key:'autumnInk', cliffs:true, window:'autumn', label:'Die beiden Sternzeichnungen übereinanderlegen',
        text:'In der Sternwarte will ich die Himmelstreppe und den Kiel über das alte Blatt legen. Im Herbst steht der Bogen genau in der Kerbe am Fenster.' },
      { key:'sameHand', inside:true, label:'Der offene Bogen am Ende', other:['Die Farbe der Tinte','Die Neigung der Schrift'],
        retry:'Die Tinte ist längst braun geworden. Wie endet das Wort „Westen“ auf beiden Blättern?',
        text:'Ich hole die zwei Abschriften aus der Schublade. Die eine Hand schreibt steil, die andere schräg. Bei „Westen“ bleibt das letzte n auf beiden Blättern unten offen. Was erkenne ich in meiner heutigen Zeile wieder?' },
      { key:'starChart', cliffs:true, window:'night', label:'Die Sternenkarte unter der Kuppel befestigen',
        text:'Die Löcher am Rand passen auf die Messingstifte neben dem Fernrohr. In der Stille der Nacht will ich die beiden Zeichnungen dort zusammenfügen.' },
    ],
  },
  {
    title:'X · Der Platz am Fenster',
    steps:[
      { key:'oldMap', inside:true, room:'chartroom', label:'Die erste Seekarte ausrollen',
        text:'In der Kartenstube ist der Tisch breit genug für die ganze Seekarte. Zum ersten Mal kann ich auch den schmalen Rand glatt streichen, der immer unter dem Messingstab verschwand.' },
      { key:'thirdLight', inside:true, room:'study', window:'night', label:'Die Lampe vom Fenster nehmen',
        text:'Zwei Lichter sah ich damals durchs Glas, drei vom Steg aus. Ich will die Lampe im Dunkeln ein Stück zur Seite rücken.' },
      { key:'twoPlaces', inside:true, room:'chartroom', label:'Die beiden Blätter an der Falte zusammenlegen',
        text:'Auf jeder Abschrift ist ein halber brauner Ring. Ich lege sie so auf die Seekarte, dass der Knick zwischen den beiden Schriften genau auf der alten Falte liegt.' },
      { key:'twoCups', inside:true, room:'study', window:'morning', label:'Am Fenster Platz nehmen',
        text:'Zum Frühstück will ich mich ans Fenster der Wärterstube setzen, ehe ich zum Steg hinuntergehe.' },
    ],
  },
]

// Absolute chapter targets overlap ongoing construction. Relative delays
// always start at the actual investigation, never at an earlier missed tide.
const hour = 3600000, year = DAYS_PER_YEAR*DAY
const pacing = {
  oldBooks:[year,300*hour,'Ich lasse die gebundenen Bücher über den Winter im Regal stehen.'],
  springInk:[year,0,'Die Blätter lösen sich nur langsam voneinander.'],
  autumnInk:[year,0,'Ich zeichne die Stellung des Bogens zu jeder Jahreszeit ein.'],
  sameHand:[year,0,'Ein Jahr lang schreibe ich jede Peilung auf ein frisches Blatt.'],
  starChart:[year,0,'Ich übertrage die Punkte Nacht für Nacht auf blaues Leinen.'],
  oldMap:[year,450*hour,'Die Seekarte liegt noch fest zusammengerollt in ihrer Hülse. Ich lasse das Papier in der trockenen Stube ruhen.'],
  thirdLight:[year,0,'Ich halte die Lichter am Bogen ein Jahr lang auf der Karte fest.'],
  twoPlaces:[year,0,'Die Abschriften sind brüchig. Diesen Winter ziehe ich sie auf feines Tuch.'],
  twoCups:[DAY,0,'Ich bleibe noch ein wenig am Zeichentisch sitzen. Die beiden Blätter lasse ich nebeneinander liegen.'],
  reply:[4*DAY,210*hour,'Das Seil der Nebenglocke ist noch steif. Ich lasse es ein paar Tage im Seewind hängen.'],
  soundings:[3*DAY,0,'Ich habe die Uhr aufgezogen. In ein paar Tagen will ich bei klarer Sicht noch einmal hinauf.'],
  bearing:[year,0,'Ein Jahr lang werde ich die Echos am Felsen zählen. Dann kenne ich seinen Klang auch im Nebel.'],
  course:[4*DAY,0,'Die Kerbe ist tief genug. In ein paar Tagen übertrage ich die Richtung auf die Karte.'],
  mistShip:[year,0,'Ich will den Strich bei jedem Sonnenuntergang überprüfen, bis die Sonne wieder an derselben Stelle steht.'],
  boatMark:[4*DAY,150*hour,'Ich möchte mir das Bootshaus einmal in Ruhe ansehen.'],
  notches:[DAY/4,0,'Den Staub habe ich mit einem trockenen Tuch abgewischt. Die feinen Kerben unter der Bank will ich mir in Ruhe ansehen.'],
  boatPrint:[3*DAY,0,'Unter der Bank ist das Holz noch feucht. Ein paar Tage lasse ich das Tor offen.'],
  boatChart:[year,0,'Den Abdruck habe ich in die Mappe gelegt. Ich will ein Jahr lang die Umrisse der Küste mit ihm vergleichen.'],
  depart:[year,0,'Ich habe mir die Stellung der Pfeiler eingezeichnet. Wenn die Jahreszeit wiederkehrt, will ich sie vom Wasser aus suchen.'],
  islandView:[DAY/4,0,'Ein paar Ruderschläge noch, bis ich die Insel ganz vor mir habe.'],
  homecoming:[DAY/4,0,'Ich zeichne den Turm und den schmalen Streifen Land darunter auf die Rückseite des Abdrucks.'],
  bottle: [3*DAY, 12*DAY-30000, 'Ich muss immer wieder an die zweite Tasse denken. In ein paar Tagen sehe ich wieder nach der Leine am Steg.'],
  shell: [2*DAY, 0, 'Der Brief aus der Flasche ist noch feucht. Ich habe ihn zum Trocknen zwischen zwei Löschblätter gelegt.'],
  herb: [4*DAY, 18*hour, 'Die Schalen liegen auf der Fensterbank. Wenn das Salz getrocknet ist, will ich sie im Tageslicht noch einmal ansehen.'],
  dream: [2*DAY, 0, 'Die Blüte liegt zwischen zwei schweren Büchern. Ich lasse ihr ein paar Tage Zeit, bevor ich das Papier wieder anhebe.'],
  copies: [DAY/2, 0, 'Die Schrift aus dem Traum geht mir noch im Kopf herum. Nach der nächsten Wache will ich die beiden Blätter nebeneinanderlegen.'],
  steps: [4*DAY, 35*hour, 'Die Abschriften hängen am Fenster. Ich warte, bis die See den Sand unter dem Steg wieder fortgetragen hat.'],
  rubbing: [DAY, 0, 'Die sechs Mulden auf der untersten Stufe will ich mir einprägen. Wenn ich bei Niedrigwasser wieder hinuntersteige, nehme ich Papier und Kohle mit.'],
  scope: [5*DAY, 65*hour, 'Der Kohleabdruck hängt über dem Tisch. Ich will noch ein paar Wasserstände ins Fangbuch eintragen, bevor ich die Punkte vergleiche.'],
  ladder: [2*DAY, 0, 'Ich habe den Messingring festgezogen. In einer dunklen Nacht will ich prüfen, ob das Rohr die Richtung hält.'],
  keel: [DAY, 0, 'Die erste Zeichnung ist fertig. Bei hellem Mond will ich noch einmal über den Bogen peilen.'],
  echo: [year, 100*hour, 'Die beiden Sternzeichnungen liegen unter meinem Kopfkissen. Abends nehme ich die Muschel mit hinauf.'],
  ruins: [2*DAY, 0, 'Im Traum konnte ich jede Mulde im Stein fühlen. Ich will warten, bis der Sand im Watt wieder fest ist.'],
  coast: [year, 0, 'Mit dem Einzeichnen warte ich noch. Ein Inseljahr lang will ich meine Peilungen bei wechselndem Licht überprüfen.'],
}

const ordered = chapters.flatMap(chapter => chapter.steps.map(step => ({ ...step, chapter: chapter.title })))
const legacyCount=ordered.findIndex(item=>item.key==='boatMark')
const sequence = ordered.map((step, index) => {
  const [condition, matches] = conditions[step.window] ?? ['', () => true]
  const [delay,earliest,wait] = pacing[step.key]
  return { ...step, legacy:index<legacyCount, delay, earliest, wait, previous: ordered[index-1]?.key ?? 'cup', condition, matches, inside: !!step.inside }
})
export const traceKey = key => key + 'Trace'

// A late visit may cover a pair of closely related observations. Each
// still needs its own action, one island hour apart, even after days away.
export const followUpDelay=DAY/24
export function lateObservation(at,due,earliest) {
  return at>=earliest && at>=due+DAY/4
}

export function chapterStep(key) {
  return sequence.find(step => step.key === key)
}

export function bayOpening(s) {
  const coast=s.journal?.coast
  if(coast===undefined || s.built?.boathouse===undefined || s.built.rowboat===undefined) return
  const [delay,earliest]=pacing.boatMark
  return Math.max(s.built.rowboat,s.trial?coast:Math.max(coast+delay,earliest))
}

export function nextStep(state) {
  if (state.journal?.cup === undefined) return
  const step=sequence.find(step => state.journal[step.key] === undefined)
  if (['reply','oldBooks','oldMap'].includes(step?.key) && stepStart(state,step)===undefined) return
  if (step?.key!=='boatMark') return step
  if (bayOpening(state)<=state.elapsed) return step
}

export function stepStart(state,step) {
  if (!step) return
  const previous=state.journal?.[step.previous]
  if (previous===undefined) return
  if(['reply','oldBooks','oldMap'].includes(step.key)) {
    let ready=step.key==='reply'?state.built?.fogBell:state.built?.chartroom
    if(step.key==='oldBooks') {
      const books=state.workshop?.bound
      if(!Array.isArray(books) || books.length<2 || books[0]===books[1]) return
      ready=Math.max(state.built?.observatory,state.workshop.built,yearEnd(books[0]),yearEnd(books[1]))
    }
    if(!Number.isFinite(ready)) return
    return Math.max(ready,state.trial?previous:Math.max(previous+step.delay,step.earliest))
  }
  if (step.key==='boatMark') {
    const opening=bayOpening(state)
    return opening===undefined ? undefined : opening+stayDuration
  }
  if (state.trial) return previous
  if (step.key==='copies') {
    const dream=firstWindow(state,chapterStep('dream'))
    if (lateObservation(previous,dream,dream+step.delay)) return previous+followUpDelay
  }
  // An uncollected tide or moon that already occurred before the update
  // remains in the diary. A fresh investigation starts its own full delay.
  const cutoff=state.legacyChaptersUntil
  if (step.legacy && previous<cutoff && step.window && !step.needs?.(state,cutoff)) {
    const first=nextWindow(Math.max(previous,step.since?.(state.journal) ?? 0),step.matches)
    if (first<=cutoff) return previous
  }
  return Math.max(previous+step.delay,step.earliest)
}

// Compute the first valid opportunity, including for steps without a tide.
// Earlier catches and construction still count when the waiting period ends.
export function firstWindow(state,step,at=state.elapsed) {
  const start=stepStart(state,step)
  if (start===undefined || step.needs?.(state,at)) return
  if (step.weather) return firstWeather(start,step.weather)
  if (step.activity && step.key!=='boatMark') return nextCalm(start)
  return nextWindow(Math.max(start,step.since?.(state.journal) ?? 0),step.matches)
}

export function observationTime(state,step,at=state.elapsed) {
  const start=stepStart(state,step)
  if (start===undefined || start>at || step.needs?.(state,at)) return
  if(step.weather) {
    if(cliffWeather[step.weather].matches(weatherAt(at))) return at
    const first=firstWindow(state,step,at)
    return first<=at?first:undefined
  }
  if (step.activity && step.key!=='boatMark' && !calmAt(at)) return
  if (step.matches(calendar(at))) return at
  const first=firstWindow(state,step,at)
  if (first<=at) return first
}

export function available(state, step, at = state.elapsed) {
  return observationTime(state, step, at) !== undefined
}

export function readyStep(state,key) {
  if (state.journal?.[key] !== undefined) return
  const step = nextStep(state)
  if (step?.key === key && available(state,step)) return step
}

export function investigate(state, key, inside, bay=false, activity, cliffs=false, room) {
  const step = nextStep(state)
  if (!step || key !== step.key || inside !== step.inside) return false
  if (step.bay && !bay || step.activity && step.activity!==activity) return false
  if (step.room && step.room!==room || step.cliffs && !cliffs) return false
  const time = observationTime(state, step)
  if (time === undefined) return false
  if (time !== state.elapsed) state.journal[traceKey(key)] = time
  state.journal[key] = state.elapsed
  return true
}

export function restoreChapters(state, saved, valid) {
  const j = state.journal
  // The original diary already dated the first catch, even before the catch book.
  if (j.fish !== undefined) j[fishKey(calendar(j.fish).fish)] = j.fish
  for (const [i] of species.entries()) {
    const key = fishKey(i), at = saved?.[key]
    if (valid(at) && j.fish <= at && calendar(at).fish === i) j[key] ??= at
  }
  if (j.cup === undefined) return
  for (const step of sequence) {
    const at = saved[step.key]
    if (!valid(at)) break
    const trace = traceKey(step.key)
    const historical=step.legacy && at<=state.legacyChaptersUntil
    // Until 0.35 the two observations on the same voyage were only 15 seconds apart.
    const shortVoyage=at<=state.legacyVoyageUntil && ['islandView','homecoming'].includes(step.key)
    const time=observationTime(historical?{...state,trial:true}:state,shortVoyage?{...step,delay:15000}:step,at)
    if (time===undefined) break
    if (time !== at) {
      if (saved[trace] !== time) break
      j[trace] = time
    }
    j[step.key] = at
  }
}
