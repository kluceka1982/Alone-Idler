import { sketch } from './art/charts.js'
import { actionLabel } from './language.js'
import { calendar, clock, fishKey, moons, nextWindow, seasons, species, tides } from './game/calendar.js'
import { nextStep, available, observationTime, firstWindow, stepStart, patterns, plants, bayOpening, followUpDelay, traceKey } from './game/chapters.js'
import { capacity } from './game/supplies.js'
import { nextCalm } from './game/bay.js'
import { cliffWeather, constellations } from './game/cliffs.js'
import { unavailable } from './game/leisure.js'

export const discoveries = {
  oldBooks:['Lesezeichen','Aus dem einen Buch fiel ein dünner Stiel, aus dem anderen ein Stück blaues Papier mit winzigen Löchern. Beide Male hatte jemand an den Rand geschrieben, wo im Westen die Sonne unterging.'],
  springInk:['Im Gegenlicht','Durch die Blätter schimmerte die feine Gabelung des Stiels. Ich hatte die Blüte damals mit einem Stück Papier festgeklebt. Unter dem Klebestreifen stand noch einmal das Wort „Westen“, in einer mir fremden Hand.'],
  autumnInk:['Zwei Reihen Löcher','Durch die obere Reihe schien das Licht genau auf die Sterne der Himmelstreppe. Als ich das Papier um die unterste Nadel drehte, kam der Kiel zum Vorschein. Auf der Rückseite stand eine Peilung in meiner Schrift.'],
  sameHand:['Ein offenes n','Am Ende von „Westen“ hebe ich die Feder immer ein wenig zu früh vom Papier. Auf der linken Abschrift, auf der rechten und unter der Blüte fehlt derselbe kleine Strich. Ich habe versucht, das Wort anders zu schreiben. Schon in der nächsten Zeile war der Bogen wieder offen.','Briefe','Schreibtisch','Drei Schriftproben'],
  starChart:['Die Jahre dazwischen','Ich habe die Himmelstreppe mit hellem Garn auf das blaue Leinen gestickt, den Kiel mit kupfernem. An einem Stern laufen die Fäden zusammen. Jetzt lasse ich beim Lesen zwei Jahrgänge nebeneinander offen.','Skizzen','Sternwarte','Die Sternenkarte'],
  oldMap:['Unter dem Messingstab','Auf dem Rand der ersten Seekarte ist das Fenster meiner Stube gezeichnet. Vor der Scheibe stehen drei grüne Punkte übereinander. Der mittlere ist nur ganz leicht mit dem Bleistift umfahren.'],
  thirdLight:['Der andere Platz','Als ich die Lampe anhob, sah ich im Glas die Spiegelung meiner Hand. Dahinter blieben die drei grünen Lichter stehen. Ich ging um den Tisch herum und setzte mich auf die andere Seite. Von dort aus sah ich nur zwei.'],
  twoPlaces:['An der Falte','Die beiden Ränder passten aneinander. Der braune Ring war so groß wie der Fuß meiner Tasse. Ich stellte sie darauf, an den Platz, von dem aus man alle drei Lichter sah. Gegenüber, unter der Zeile mit den zwei Lichtern in der anderen Schrift, war das Papier von einem zweiten Ring ganz dünn geworden.'],
  twoCups:['Der Platz am Fenster','Ich habe heute zwei Tassen auf den Tisch gestellt.\n\nErst als ich mich gesetzt hatte, fiel mir auf, dass ich gar nicht darüber nachgedacht hatte.'],
  reply:['Der zweite Ton','Ich habe die Glocke einmal angeschlagen und das Seil um den Pfosten gelegt. Dann kam aus dem Nebel ein zweiter Ton, tiefer und ein wenig rau. Unter meiner Hand war die Bronze schon ganz still.'],
  soundings:['Vier Schläge der Uhr','Vom Felsen kommt der Klang zurück, ehe der Zeiger einen Strich weitergerückt ist. Bei der fremden Glocke hatte ich vier Schläge der Uhr gezählt. Sie muss weit draußen sein.'],
  bearing:['Die Kerbe im Geländer','Mit geschlossenen Augen drehte ich den Kopf, bis ich den zweiten Ton ganz deutlich hörte. Ich legte den Daumen in dieser Richtung auf das Geländer und schnitt mit dem Taschenmesser eine kleine Kerbe ins Holz.'],
  course:['Der Strich nach Westen','Ich habe das Lineal an die Kerbe auf meiner Skizze gelegt. Der Strich geht westlich des Bogens genau durch die Stelle, an der der alte Kartenzeichner ein Stück Papier aufgeklebt hat.'],
  mistShip:['Das geflickte Segel','Für einen Augenblick riss der Nebel auf. Unter einer gelben Laterne schob sich ein Segel vorbei, mit einem roten Flicken in Form einer Schwalbe. Ich kenne jede Naht. Als Kind durfte ich den Stoff halten, während mein Vater ihn auf das Segel nähte.\n\nIch hatte die Hand schon zum Gruß gehoben, da war das Wasser wieder weiß.','Schiffe','Obere Klippen','Das Schiff im Nebel'],
  boatMark:['Unter der Sitzbank','Ich hatte mich im Bootshaus auf den Boden gesetzt, um das Ende der Leine zu verspleißen. Von da unten konnte ich unter die Sitzbank sehen. Jemand hat dort ein paar Zeichen eingeritzt. Am Bug habe ich nach einem Namen gesucht. Da ist keiner.'],
  notches:['Eine feine Linie','Ich bin mit dem Zeigefinger über das Holz unter der Bank gefahren. Zwei lange Striche laufen fast parallel. Dazwischen windet sich eine feine Linie, kaum breiter als ein Haar. Ich habe sie zuerst für einen Riss im Holz gehalten.','Fundstücke','Bootshaus','Kerben im Holz'],
  boatPrint:['Kohle auf den Fingern','Ich habe das Papier mit dem Handballen festgehalten und die Kohle flach darübergezogen. Die Kerben sind weiß geblieben. Die schmale Linie dazwischen macht unten einen Haken nach links.','Fundstücke','Bootshaus','Abdruck der Sitzbank'],
  boatChart:['Zwei Pfeiler','Auf meiner Zeichnung vom Westtor stehen die Pfeiler genau so weit auseinander wie die beiden Striche auf dem Abdruck. Ich habe die Blätter ans Fenster gehalten. Zwischen den Pfeilern läuft der feine Strich geradewegs auf meinen Turm zu.'],
  depart:['Eine Bootslänge','Ich habe die Leine losgeworfen und mich mit dem Riemen vom Pfahl abgestoßen. Die See lag so still, dass ich das Knarren der losen Dolle noch von der Felswand zurückhören konnte.'],
  islandView:['Der Blick zurück','Vom Boot aus sehe ich die beiden Pfeiler und mitten zwischen ihnen den weißen Turm. Auf meinem Blatt endet der Strich genau an der Stufe vor meiner Tür. Ich habe lange gebraucht, bis ich die Riemen wieder in die Hand nahm.'],
  homecoming:['Der kleine Sprung','Wieder im Bootshaus habe ich die Tasse auf die Bank gestellt und mich nach der Leine gebückt. Da sah ich es. Unter den beiden Kerben sitzt derselbe kleine Sprung wie in der Glasur meiner Tasse. Sogar der Haken am Ende geht nach links.\n\nIch habe den Abdruck in einen schmalen Rahmen gelegt und neben das Tor gehängt. Die Zeichnung vom Wasser aus nehme ich mit hinauf in die Stube.','Skizzen','Kleine Bucht','Meine Insel vom Wasser aus'],
  bottle: ['Ein Korken im Tang',`Bei jeder Welle schlug etwas gegen den äußeren Pfahl des Stegs. Zwischen den langen Streifen Tang kam hin und wieder ein Korken zum Vorschein. Mit der Leine gelang es mir schließlich, die Flasche heranzuziehen.

Der Brief darin ist kurz genug, dass ich ihn hier ganz abschreiben kann.

„Wo die Leine den Grund berührt, liegt ein weißes Ohr.“

Über diesen Worten steht ein kleines Kreuz. Ich wusste gleich, wo ich nachsehen musste. Am Rand meiner alten Seekarte steht genau so ein Kreuz.`,'Briefe','Fischersteg','Brief aus der Flasche'],
  shell: ['Das weiße Ohr',`Bei niedrigem Wasser konnte ich die Stelle gut sehen, an der die Leine auf dem Grund lag. Im Schlick steckte etwas Weißes. Erst als ich den Schlamm abgespült hatte, kamen die feinen Rippen einer Herzmuschel zum Vorschein.

Nun verstand ich die seltsame Zeile aus dem Brief. Ich musste schmunzeln, als ich mir die Muschel ans Ohr hielt.

Es klang, als schriebe jemand mit einer Feder auf rauem Papier. Ein paar rasche Striche, eine kurze Pause, dann setzte die Feder wieder an.`,'Muscheln','Watt','Gerippte Herzmuschel'],
  herb: ['Ein Blatt dazwischen',`Zwischen den beiden Hälften der Muschel klemmte ein Stück feuchtes Papier. Ich musste es ganz behutsam lösen, damit es mir unter den Fingern nicht zerriss. Es roch nach einer Blume, deren Namen ich zuerst nicht wusste.

Im Gartenbeet habe ich den Duft wiedererkannt. Ich pflückte eine Blüte und legte sie neben das Papier. Selbst aus der Nähe konnte ich mit geschlossenen Augen kaum sagen, auf welcher Seite die Blume lag.

Nun liegt die Blüte in der Presse. Ein wenig von dem Duft wird sie hoffentlich behalten.`,'Pflanzen','Gartenbeet','Gepresste Blüte'],
  dream: ['Die linke Hand',`Beim Knistern des Ofens bin ich eingeschlafen. Im Traum saß ich am Schreibtisch und sah zu, wie jemand am anderen Ende des Tisches über ein Blatt Papier gebeugt schrieb.

Es war ein seltsamer Anblick, denn der Mann, der mir gegenübersaß, war ich selbst.

Wie langsam er die Feder über das Papier führte, sehe ich noch deutlich vor mir. Er schrieb mit der linken Hand. Das Kratzen der Spitze kannte ich schon. Ich hatte es gehört, als ich die weiße Muschel ans Ohr hielt.

Als ich aufwachte, lagen neben der Lampe zwei Abschriften.`,'Träume','Ofen','Der zweite Schreiber'],
  copies: ['Die letzte Zeile',`Bis zur letzten Zeile hätte ich geschworen, auf beiden Blättern stünde Wort für Wort dasselbe. Um zehn Uhr abends, mit Blick nach Westen, habe ich drei Lichter vermerkt. Auf dem Blatt, das mit der linken Hand beschrieben wurde, stehen an derselben Stelle nur zwei.

Ich legte die Blätter übereinander und hielt sie gegen das Fenster. So konnte ich am besten sehen, wo die Schriftzüge voneinander abwichen.

Dabei fiel mir etwas auf, das auf keinem der Blätter allein zu erkennen ist. Wo sich die Tinte deckt, zeichnen sich die Stufen einer Treppe ab.`,'Briefe','Schreibtisch','Zwei Abschriften'],
  steps: ['Unter dem Tang',`Ich weiß kaum noch, wie oft ich von den Bohlen hinunter ins Wasser geschaut habe. Dass unter dem Steg eine Treppe liegt, wäre mir nie in den Sinn gekommen.

Bei niedrigem Wasser ließ sich der Tang in langen Strähnen vom Stein ziehen. Darunter kamen drei breite Stufen zum Vorschein. Ich bin sie vorsichtig hinuntergestiegen.

Auf der untersten Stufe hatte sich in sechs kleinen Mulden Regenwasser gesammelt. Als ich mich darüberbeugte, sah ich in jeder ein winziges Stück Himmel.`,'Fundstücke','Fischersteg','Steintreppe'],
  rubbing: ['Kohlestaub',`Ich wollte die Mulden erst aus freier Hand abzeichnen. Schon bei der zweiten war ich mir über den Abstand zur ersten unsicher. Also habe ich ein Blatt auf den Stein gedrückt und mit der flachen Seite eines Stücks Kohle darübergestrichen.

Auf dem dunklen Papier blieben sechs weiße Punkte frei, immer zwei auf gleicher Höhe. Lege ich den Finger auf den ersten links unten und folge den übrigen, steige ich auf dem Blatt noch einmal die Treppe hinauf.`,'Skizzen','Steintreppe','Abdruck der Mulden'],
  scope: ['Der Messingring',`Der Messingring am Fernrohr saß schief. Wie oft habe ich wohl schon das Glas ein wenig höher oder tiefer gestellt, um das auszugleichen?

Zum Trocknen habe ich das beschlagene Glas ins Gewächshaus gebracht. Beim Ausrichten des Rings halfen mir die Wasserstände, die ich über die Jahreszeiten hinweg im Fangbuch vermerkt hatte.

Jetzt liegt die Kerbe wieder genau auf der Linie des Horizonts, bei hohem wie bei tiefem Wasser.`,'Fundstücke','Fensterbrett','Messingring am Fernrohr'],
  ladder: ['Die Himmelstreppe',`In der Neumondnacht habe ich den Abdruck vom Steg auf meinen Knien ausgebreitet. Die beiden Sterne über dem Felsbogen kannte ich gut. Sie stehen auf gleicher Höhe, das nächste Paar ein Stück weiter rechts und etwas höher.

Für das dritte Paar brauchte ich nur mit dem Finger eine Stufe höher zu gehen.

Ich habe die sechs Sterne in die weißen Stellen auf dem Papier gezeichnet. Von links unten nach rechts oben führen sie in denselben Stufen über den Himmel wie die Mulden über den Stein. Unter die Zeichnung habe ich „Himmelstreppe“ geschrieben.`,'Sternbilder','Fischersteg','Himmelstreppe'],
  keel: ['Ein Boot aus Licht',`In der Vollmondnacht habe ich unter der Himmelstreppe die vier Sterne eingezeichnet, die ich mir bei meinen Wachen gemerkt hatte. Zwei davon stehen so tief, dass ich beim Verbinden der Punkte unwillkürlich an ein Boot denken musste, wie man es von der Seite sieht.

Mit dem Bleistift bin ich der Linie des Kiels über den Rand meiner Zeichnung hinaus gefolgt. Dann habe ich vom Steg aus in dieselbe Richtung gepeilt.

Der Kiel weist nach Westen, gerade durch die Öffnung im Felsbogen.`,'Sternbilder','Fischersteg','Kiel'],
  echo: ['Hinter der Mauer',`Mit der Muschel am Ohr bin ich eingeschlafen. Im Traum ging ich die breiten Stufen unter dem Steg hinunter. Ich hörte das Wasser gegen den Stein schlagen, ganz so, wie ich es eben noch in der Muschel gehört hatte.

Auf der anderen Seite des Wassers stand ein Tor zwischen zwei Mauerresten. Als ich die Hand auf den Stein legte, spürte ich unter den Fingern die kleinen Mulden. Ich zählte alle sechs ab.

Dann hörte ich einen langen, hohen Ton. So klingt es, wenn sich ein schweres Tor langsam in einer rostigen Angel dreht.`,'Träume','Wärterstube','Das Tor im Watt'],
  ruins: ['Das Westtor',`Vom Tor im Watt stehen noch zwei Pfeiler und ein Stück der Mauer. Ich kannte den Abstand zwischen ihnen aus meinem Traum. Sogar die Stelle, an der ich die Hand auf den Stein gelegt hatte, fand ich gleich wieder.

Ich folgte mit dem Finger den sechs Sternen der Himmelstreppe, von einer Mulde zur nächsten. Dann sah ich durch den schmalen Spalt zwischen den Pfeilern nach Westen.

Ich nahm die Zeichnung des Kiels aus der Tasche. Seine Spitze wies genau durch den Spalt. Für diese zweite Peilung machte ich einen kleinen Strich am Blattrand.`,'Fundstücke','Watt','Ruinen des Westtors'],
  coast: ['Die zweite Küste',`Beim Ausbreiten der alten Seekarte auf dem Tisch fiel mein Blick auf die kleine Bleistiftnotiz am Rand. „Hochwasser um zehn.“ Damals hatte ich auf diesem Blatt vergeblich nach dem Felsbogen gesucht. Jetzt habe ich meine beiden Peilungen darauf übertragen. Beide Linien führen zu der weißen Stelle im Westen.

Mit der Spitze des Bleistifts bin ich dem Umriss der Landzunge gefolgt. Für die kleinen Vorsprünge nahm ich meine alten Skizzen zu Hilfe. Schließlich war ich am Rand des Blattes angelangt.

Jetzt hängt die Karte wieder an der Wand. Die zweite Küste reicht fast bis an den Fensterrahmen. Genau hier habe ich damals die Lichter gezählt.`,'Karten','Wärterstube','Die zweite Küste'],
}

export function stamp(elapsed) {
  const { day, time } = clock({ elapsed })
  return 'Tag ' + day + ' · ' + time
}

export const button = (action, label) => '<button type="button" class="book-action" data-action="' + action + '">' + label + '</button>'

export function conditions(at) {
  const c = calendar(at)
  return [seasons[c.season], moons[c.phase], tides[c.tide]].join(' · ')
}

export function catchBook(state, firstCatches) {
  const at = state.elapsed, c = calendar(at)
  const next = nextWindow(at, x => x.tide !== c.tide)
  const midnight = nextWindow(at, x => x.phase !== c.phase)
  const season = nextWindow(at, x => x.season !== c.season)
  const count = species.filter((_, i) => state.journal?.[fishKey(i)] !== undefined).length
  let html = '<div class="lead"><small>' + conditions(at) + '</small><h3>Jetzt fangbar · ' +
    species[c.fish] + '</h3><p>Am Fischersteg kannst du bei jedem Wetter angeln, vom Ruderboot aus nur bei ruhiger See.</p>'+
    '<p>Welche Art du fängst, entscheidet sich beim Einholen der Leine. Dein erster Fang jeder Art bleibt im Buch, auch wenn du den Fisch freilässt oder verfütterst.</p></div>'
  if (state.fish === capacity(state,'fish')) html += '<p>Dein Korb ist voll. Schaffe Platz für den nächsten Fang.</p>' +
    button('feed','Möwen füttern …') + button('release','1 Fisch freilassen')
  html += '<details id="fishing-calendar"><summary>Gezeiten, Mond und Jahreszeiten</summary><dl class="forecast">' + [
    [tides[calendar(next).tide], next], [moons[calendar(midnight).phase], midnight], [seasons[calendar(season).season], season],
  ].map(([label, t]) => '<dt>' + label + '</dt><dd>' + stamp(t) + '</dd>').join('') + '</dl>' +
    '<p>Von 19 bis 1 Uhr herrscht Hochwasser. Um 22 Uhr steht das Wasser am höchsten. Um 1 Uhr setzt die Ebbe ein. Von 7 bis 13 Uhr ist Niedrigwasser, dann setzt die Flut ein.</p><p>Die Mondphase wechselt um Mitternacht. Jede Jahreszeit dauert fünf Inseltage.</p>' +
    '</details><h3>Meine Fänge · ' + count + ' / ' + species.length + '</h3>'
  for (const [i, name] of species.entries()) {
    const found = state.journal?.[fishKey(i)]
    const when = found !== undefined ? 'Erster Fang · ' + stamp(found) :
      i === c.fish ? 'Jetzt ist Fangzeit' : 'Ab ' + stamp(nextWindow(at, x => x.fish === i))
    const row = '<b>' + (found !== undefined ? '✓ ' : '') + name + '</b> · ' + seasons[Math.floor(i/2)] +
      ' · <span class="hours">' + (i%2 ? '01–13 Uhr' : '13–01 Uhr') + '</span><small>' + when + '</small>'
    const style = ' class="species' + (i === c.fish ? ' biting' : '') + '"'
    html += found === undefined ? '<div' + style + '>' + row + '</div>' :
      '<details data-entry="' + fishKey(i) + '" id="first-' + i + '"' + style + '><summary>' + row + '</summary><p>' + firstCatches[i] + '</p></details>'
  }
  return html
}

function stars(key) {
  const sky=constellations[key]
  const points = (sky?.points??patterns[key === 'rubbing' ? 'ladder' : key]).map(([x,y]) => [65+x*5, 15+y*3.7])
  return '<svg class="sketch" role="img" aria-label="' + (sky?.name??discoveries[key][4]) + '" viewBox="0 0 280 98">' +
    (key === 'rubbing' ? '' : '<polyline fill="none" stroke="#664531" stroke-dasharray="4 3" points="' + points.join(' ') + '"/>') +
    points.map(([x,y]) => '<circle fill="#453534" cx="' + x + '" cy="' + y + '" r="4"/>').join('') + '</svg>'
}

export function drawing(key) {
  if(Object.hasOwn(constellations,key)) return stars(key)
  if(key==='starChart') return '<svg class="sketch" role="img" aria-label="Himmelstreppe und Kiel mit einem gemeinsamen Stern" viewBox="0 0 280 98">'+
    '<rect width="280" height="98" fill="#243855"/><circle cx="140" cy="49" r="44" stroke="#887755" fill="none"/>'+
    [patterns.ladder,patterns.keel].map((points,i)=>{
      const coords=points.map(([x,y])=>[i?140+x*4:20+x*4,i?16+y*4:16+y*3.6])
      return '<g fill="#ffefc3" stroke="'+(i?'#dd9258':'#f4e3ba')+'"><polyline fill="none" points="'+coords.join(' ')+'"/>'+
        coords.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.5"/>').join('')+'</g>'
    }).join('')+'</svg>'
  if(['mistShip','ruins','homecoming'].includes(key)) return sketch(key)
  if(key==='boatPrint' || key==='notches') return '<svg class="sketch" role="img" aria-label="Zwei Kerben und ein feiner Strich" viewBox="0 0 280 98" fill="none" stroke="#523b2b"><path stroke-width="5" d="M94 14l-6 69m99-66 7 66"/><path d="M142 10l-2 24 6 11-7 16 4 12-9 10-4-3M48 22h42m26 5h20m15 17h92M55 64h21m27 6h29m44 1h65"/></svg>'
  if (key === 'rubbing') return stars(key)
  if (patterns[key]) return stars(key) + '<details id="compare-' + key + '"><summary>Mit dem Abdruck vergleichen</summary>' + stars('rubbing') + '</details>'
  return ''
}

export function chapterWait(state,step) {
  const start=stepStart(state,step)
  if (start===undefined || start<=state.elapsed) return
  const at=firstWindow(state,step) ?? nextWindow(start,step.matches)
  if (step.key==='copies' && start===state.journal.dream+followUpDelay) return {
    title:'Noch in dieser Wache',text:'Ich habe beide Blätter vor mir ausgebreitet. Gleich vergleiche ich die Zeilen.',
    condition:'Frühestens ab '+stamp(Math.ceil(at/1000)*1000),
  }
  return {title:'Zwischen den Wachen',text:step.wait,condition:'Frühestens ab '+stamp(Math.ceil(at/1000)*1000)}
}

function voyageBlock(state,step) {
  if(step.key==='boatMark' && state.manualLeisure==='boatshed') return 'Ich sitze schon im Bootshaus.'
  return unavailable(state,step.activity)
}

// Mark the action when it can be started. The observation itself is only
// recorded after a minute in the boathouse.
export function chapterReady(state,step) {
  if(!step?.activity) return available(state,step)
  return (step.key==='boatMark' || stepStart(state,step)<=state.elapsed) && !voyageBlock(state,step)
}

export function chapterHint(state, inside, bay=false, cliffs=false, room) {
  const step = nextStep(state)
  if (state.journal?.twoCups!==undefined) return '<div class="lead"><h3>Der Platz am Fenster</h3><p>Die Bücher liegen noch offen. Nach dem Frühstück gehe ich hinunter zum Steg.</p>'+button('volumes','Jahrgänge vergleichen')+button('surveys','Küstenskizzen')+button('remember-ship','Das Schiff noch einmal sehen')+'</div>'
  if (!step && state.journal?.starChart!==undefined) return '<div class="lead"><h3>Die Jahre dazwischen</h3><p>Für die große Seekarte fehlt mir noch der Zeichentisch in der Kartenstube. Neben der Sternwarte ist Platz für sie.</p>'+button('volumes','Jahrgänge vergleichen')+'</div>'
  if (!step && state.journal?.mistShip!==undefined) return '<div class="lead"><h3>Ein Licht im Nebel</h3><p>Die Schwalbe habe ich ins Sammelbuch gezeichnet. Manchmal höre ich draußen im Nebel noch die andere Glocke.</p><p>Für den Vergleich meiner alten Aufzeichnungen brauche ich die fertige Sternwarte und mindestens zwei an der Werkbank gebundene Jahrgänge.</p>'+button('remember-ship','Das Schiff noch einmal sehen')+button('surveys','Küstenskizzen · '+state.surveys.length)+'</div>'
  if (!step && state.journal?.homecoming!==undefined) return '<div class="lead"><h3>Das Boot ohne Namen</h3><p>Der Abdruck hängt im Bootshaus. Meine Zeichnung vom Wasser aus liegt im Archiv. Für die Schiffe im Nebel möchte ich oben an den Klippen eine Nebelglocke errichten. Dafür brauche ich Lagerstufe 5.</p>'+button('surveys','Küstenskizzen · '+state.surveys.length)+'</div>'
  if (!step && state.journal?.coast!==undefined) {
    const opening=bayOpening(state)
    const next=opening===undefined ? 'Für eine Fahrt vor der Küste brauche ich den Bootsanleger, das Bootshaus und ein Ruderboot von der Werkbank.' :
      'Ab '+stamp(opening)+' will ich mir etwas Zeit für das Bootshaus nehmen.'
    return '<div class="lead"><h3>Die zweite Küste</h3><p>Für jedes Inseljahr halte ich ein Blatt frei, um eine Ansicht der zweiten Küste zu zeichnen.</p><p>'+next+'</p>'+button('surveys','Küstenskizzen · '+state.surveys.length)+'</div>'
  }
  if (!step) return ''
  const blocked = step.needs?.(state, state.elapsed)
  const waiting=step.key!=='boatMark' && chapterWait(state,step)
  if (waiting) return '<div class="lead"><h3>'+waiting.title+'</h3><p>'+waiting.text+'</p>'+
    '<p class="when">'+waiting.condition+'</p>'+(blocked?'<p>'+blocked+'</p>':'')+'</div>'
  const time = observationTime(state, step)
  let html = '<div class="lead"><h3>' + step.chapter + '</h3><p>' + step.text + '</p>'
  if(step.weather) {
    const first=firstWindow(state,step)
    const when=time===state.elapsed?'Jetzt':time!==undefined?'Spur · '+stamp(time)+' · Jetzt nachholen':
      first===undefined?'Ich warte auf einen Wetterwechsel.':'Voraussichtlich ab '+stamp(Math.ceil(first/1000)*1000)
    html+='<p class="when">'+cliffWeather[step.weather].label+' · '+when+'</p>'
  }
  if(step.activity) {
    const reason=voyageBlock(state,step)
    const forecast=reason==='Bei ruhiger See'?nextCalm(state.elapsed):undefined
    const note=step.key==='boatMark'?'Eine Minute im Bootshaus genügt.':
      forecast?'Ruhige See ab '+stamp(forecast)+'. Erst dann kann ich hinausfahren.':'Für die Ausfahrt brauche ich ruhige See.'
    return html+'<p class="when">'+note+'</p>'+(reason?'<p>'+reason+'</p>':button('voyage',step.label))+'</div>'
  }
  if (step.condition) {
    html += '<p class="when">' + step.condition + '<br>'
    if (time !== undefined && time < state.elapsed) {
      html += 'Spur · ' + stamp(time) + '<br>Du kannst die Beobachtung jetzt nachholen.'
    } else {
      const at = nextWindow(state.elapsed, step.matches)
      const until = nextWindow(at, c => !step.matches(c))
      html += (at === state.elapsed ? 'Jetzt' : 'Ab ' + stamp(at)) + ' bis ' + stamp(until)
      if (!blocked) html += '<br>Wenn du die Zeit verpasst, kannst du der Spur später nachgehen.'
    }
    html += '</p>'
  }
  if (blocked) html += '<p>' + blocked + '</p>'
  else if (time !== undefined) {
    if(step.room==='chartroom' && room!=='chartroom') html+=button('go-chartroom','In die Kartenstube')
    else if(step.room==='study' && room!=='study') html+=button('go-study','In die Wärterstube')
    else if (step.cliffs && !cliffs) html+=button('go-cliffs','Zu den oberen Klippen')
    else if (step.bay && !bay) html+=button('go-bay','Zur kleinen Bucht')
    else if (inside !== step.inside) html += button('move', inside ? 'Hinaus zum Steg' : 'In die Stube')
    else {
      if(step.key==='oldBooks') html+='<p>Jahr '+state.workshop.bound.slice(0,2).join(' und Jahr ')+'</p>'
      if(step.key==='springInk') html+='<p>'+plants[calendar(state.journal.herb).season]+' · '+stamp(state.journal.herb)+'</p>'
      if(step.key==='autumnInk') {
        for(const key of ['ladder','keel']) {
          const seen=state.journal[traceKey(key)] ?? state.journal[key]
          html+='<p>'+discoveries[key][0]+' · '+stamp(seen)+'</p>'+stars(key)
        }
      }
      if(step.key==='starChart') {
        const notes=Object.keys(constellations).filter(k=>state.journal[k]!==undefined)
        if(notes.length) html+='<details><summary>Meine Zeichnungen aus der Sternwarte</summary>'+
          notes.map(k=>'<p>'+constellations[k].name+' · '+stamp(state.journal[k])+'</p>'+stars(k)).join('')+'</details>'
      }
      if (step.key === 'ruins') html += stars('rubbing') + '<details id="both-stars"><summary>Die beiden Sternbilder ansehen</summary>Himmelstreppe' +
        stars('ladder') + 'Kiel' + stars('keel') + '</details>'
      if (step.key==='boatChart') html+=drawing('boatPrint')+'<details id="compare-boat"><summary>Die alte Küstenzeichnung danebenlegen</summary>'+drawing('ruins')+'</details>'
      if (step.other) html += button('retry',step.other[0])
      html += button(step.key, step.key === 'herb' ? actionLabel(plants[calendar(state.elapsed).season], 'pressen') : step.label)
      if (step.other?.[1]) html += button('retry',step.other[1])
      if (step.other) html += '<p id="attempt" role="status"></p>'
    }
  }
  return html + '</div>'
}
