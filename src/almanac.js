import { calendar, clock, fishKey, moons, nextWindow, seasons, species, tides } from './game/calendar.js'
import { nextStep, observationTime, patterns, plants } from './game/chapters.js'
import { capacity } from './game/supplies.js'

export const discoveries = {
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
  ladder: ['Die Himmelstreppe',`In der Neumondnacht habe ich den Abdruck vom Steg mit hinausgenommen. Über dem Felsbogen fand ich zwei Sterne, die auf gleicher Höhe standen. Ein Stück weiter rechts und etwas höher stand das nächste Paar.

Beim dritten Paar wusste ich schon, wo ich suchen musste.

Ich habe die sechs Sterne in die weißen Stellen auf dem Papier gezeichnet. Von links unten nach rechts oben führen sie in denselben Stufen über den Himmel wie die Mulden über den Stein. Unter die Zeichnung habe ich „Himmelstreppe“ geschrieben.`,'Sternbilder','Fischersteg','Himmelstreppe'],
  keel: ['Ein Boot aus Licht',`Bei Vollmond konnte ich unterhalb der Himmelstreppe vier helle Sterne gut ausmachen. Zwei davon stehen so tief, dass ich beim Verbinden der Punkte unwillkürlich an ein Boot denken musste, wie man es von der Seite sieht.

Mit dem Bleistift bin ich der Linie des Kiels über den Rand meiner Zeichnung hinaus gefolgt. Dann habe ich vom Steg aus in dieselbe Richtung gepeilt.

Der Kiel weist nach Westen, gerade durch die Öffnung im Felsbogen.`,'Sternbilder','Fischersteg','Kiel'],
  echo: ['Hinter der Mauer',`Mit der Muschel am Ohr bin ich eingeschlafen. Im Traum ging ich die breiten Stufen unter dem Steg hinunter. Ich hörte das Wasser gegen den Stein schlagen, ganz so, wie ich es eben noch in der Muschel gehört hatte.

Auf der anderen Seite des Wassers stand ein Tor zwischen zwei Mauerresten. Als ich die Hand auf den Stein legte, spürte ich unter den Fingern die kleinen Mulden. Ich zählte alle sechs ab.

Dann hörte ich einen langen, hohen Ton. So klingt es, wenn sich ein schweres Tor langsam in einer rostigen Angel dreht.`,'Träume','Wärterstube','Das Tor im Watt'],
  ruins: ['Das Westtor',`Vom Tor im Watt stehen noch zwei Pfeiler und ein Stück der Mauer. Ich kannte den Abstand zwischen ihnen aus meinem Traum. Sogar die Stelle, an der ich die Hand auf den Stein gelegt hatte, fand ich gleich wieder.

Ich folgte mit dem Finger den sechs Sternen der Himmelstreppe, von einer Mulde zur nächsten. Dann sah ich durch den schmalen Spalt zwischen den Pfeilern nach Westen.

Draußen vor mir lag die Spitze einer Landzunge. Durch das Tor hindurch konnte ich den Kiel anpeilen.`,'Fundstücke','Watt','Ruinen des Westtors'],
  coast: ['Die zweite Küste',`Beim Ausbreiten der alten Seekarte auf dem Tisch fiel mein Blick auf die kleine Bleistiftnotiz am Rand. „Hochwasser um zehn.“ Damals hatte ich auf diesem Blatt vergeblich nach dem Felsbogen gesucht. Jetzt habe ich meine beiden Peilungen darauf übertragen. Beide Linien führen zu der weißen Stelle im Westen.

Mit der Spitze des Bleistifts bin ich dem Umriss der Landzunge gefolgt. Immer wieder musste ich zum Fenster gehen und nachsehen, wie die Küste hinter dem nächsten Vorsprung weiterlief. Schließlich war ich am Rand des Blattes angelangt.

Jetzt hängt die Karte wieder an der Wand. Am Horizont erkenne ich jeden einzelnen Vorsprung der zweiten Küste wieder. Ich stehe vor demselben Fenster, von dem aus ich damals die Lichter gezählt habe.`,'Karten','Wärterstube','Die zweite Küste'],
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
  let html = '<div class="lead"><small>' + conditions(at) + '</small><h3>Jetzt am Steg · ' +
    species[c.fish] + '</h3><p>Welche Art du fängst, entscheidet sich beim Einholen der Leine. Dein erster Fang jeder Art bleibt im Buch, auch wenn du den Fisch freilässt oder verfütterst.</p></div>'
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
      i === c.fish ? 'Jetzt am Steg' : 'Ab ' + stamp(nextWindow(at, x => x.fish === i))
    const row = '<b>' + (found !== undefined ? '✓ ' : '') + name + '</b> · ' + seasons[Math.floor(i/2)] +
      ' · <span class="hours">' + (i%2 ? '01–13 Uhr' : '13–01 Uhr') + '</span><small>' + when + '</small>'
    const style = ' class="species' + (i === c.fish ? ' biting' : '') + '"'
    html += found === undefined ? '<div' + style + '>' + row + '</div>' :
      '<details data-entry="' + fishKey(i) + '" id="first-' + i + '"' + style + '><summary>' + row + '</summary><p>' + firstCatches[name] + '</p></details>'
  }
  return html
}

function stars(key) {
  const points = patterns[key === 'rubbing' ? 'ladder' : key].map(([x,y]) => [65+x*5, 15+y*3.7])
  return '<svg class="sketch" role="img" aria-label="' + discoveries[key][4] + '" viewBox="0 0 280 98">' +
    (key === 'rubbing' ? '' : '<polyline fill="none" stroke="#664531" stroke-dasharray="4 3" points="' + points.join(' ') + '"/>') +
    points.map(([x,y]) => '<circle fill="#453534" cx="' + x + '" cy="' + y + '" r="4"/>').join('') + '</svg>'
}

export function drawing(key) {
  if (key === 'rubbing') return stars(key)
  if (patterns[key]) return stars(key) + '<details id="compare-' + key + '"><summary>Mit dem Abdruck vergleichen</summary>' + stars('rubbing') + '</details>'
  return ''
}

export function chapterHint(state, inside) {
  const step = nextStep(state)
  if (!step) return '<div class="lead"><h3>Die zweite Küste</h3><p>Seit die zweite Küste auf meiner Karte steht, sehe ich sie auch vom Steg und vom Fenster aus. Für jedes Inseljahr halte ich ein Blatt frei, um eine Ansicht von ihr zu zeichnen.</p>'+button('surveys','Küstenskizzen · '+state.surveys.length)+'</div>'
  const blocked = step.needs?.(state, state.elapsed)
  const time = observationTime(state, step)
  let html = '<div class="lead"><h3>' + step.chapter + '</h3><p>' + step.text + '</p>'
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
    if (inside !== step.inside) html += button('move', inside ? 'Hinaus zum Steg' : 'In die Stube')
    else {
      if (step.key === 'ruins') html += stars('rubbing') + '<details id="both-stars"><summary>Die beiden Sternbilder ansehen</summary>Himmelstreppe' +
        stars('ladder') + 'Kiel' + stars('keel') + '</details>'
      if (step.other) html += button('retry',step.other[0])
      html += button(step.key, step.key === 'herb' ? plants[calendar(state.elapsed).season] + ' pressen' : step.label)
      if (step.other?.[1]) html += button('retry',step.other[1])
      if (step.other) html += '<p id="attempt" role="status"></p>'
    }
  }
  return html + '</div>'
}
