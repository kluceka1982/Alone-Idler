import { calendar, clock, fishKey, moons, nextWindow, seasons, species, tides } from './game/calendar.js'
import { nextStep, observationTime, patterns, plants } from './game/chapters.js'
import { capacity } from './game/supplies.js'

export const discoveries = {
  bottle: ['Ein Korken im Tang','Die Flasche schlug bei jeder Welle gegen den Pfahl. Auf dem Brief steht das kleine Kreuz vom Rand meiner Karte. Darunter lese ich „Wo die Leine den Grund berührt, liegt ein weißes Ohr.“','Briefe','Fischersteg','Brief aus der Flasche'],
  shell: ['Das weiße Ohr','Ich habe eine weiße Muschel aus dem Schlick gewaschen. Als ich sie ans Ohr hielt, hörte ich das Kratzen einer Feder.','Muscheln','Watt','Gerippte Herzmuschel'],
  herb: ['Ein Blatt dazwischen','Ich habe eine Blüte gepresst. Der Duft ist derselbe wie der des feuchten Papiers aus der Muschel.','Pflanzen','Gartenbeet','Gepresste Blüte'],
  dream: ['Die linke Hand','Im Traum saß ich mir gegenüber am Schreibtisch. Mein Gegenüber schrieb mit links. Als ich aufwachte, lagen zwei Abschriften neben der Lampe.','Träume','Ofen','Der zweite Schreiber'],
  copies: ['Eine Zeile zu viel','Ich lege beide Blätter gegen das Fenster. Um zehn Uhr abends habe ich drei Lichter vermerkt, die linke Hand nur zwei. Wo die Tinte sich deckt, sehe ich Stufen.','Briefe','Schreibtisch','Zwei Abschriften'],
  steps: ['Unter dem Tang','Ich bin vom Steg auf drei breite Stufen hinuntergestiegen. Im letzten Stein hat sich Regenwasser in sechs kleinen Mulden gesammelt.','Fundstücke','Fischersteg','Steintreppe'],
  rubbing: ['Kohlestaub','Ich habe das Papier auf den Stein gedrückt und mit Kohle darübergestrichen. Sechs weiße Punkte blieben frei, immer zwei auf gleicher Höhe.','Skizzen','Steintreppe','Abdruck der Mulden'],
  scope: ['Der Messingring','Ich habe den Ring am Fernrohr gerichtet. Die Kerbe steht wieder auf dem Horizont, bei hohem wie bei tiefem Wasser.','Fundstücke','Fensterbrett','Gerichteter Teilkreis'],
  ladder: ['Die Himmelstreppe','Ich habe sechs Sterne in die weißen Stellen meiner Zeichnung gesetzt. Mein Finger wandert von links unten nach rechts oben.','Sternbilder','Fischersteg','Himmelstreppe'],
  keel: ['Ein Boot aus Licht','Ich habe unter der Treppe vier helle Sterne verbunden. Der Kiel weist nach Westen, genau durch den Bogen.','Sternbilder','Fischersteg','Kiel'],
  echo: ['Hinter der Mauer','Im Traum ging ich die Stufen hinunter. Jenseits des Wassers stand ein Tor. Ich legte die Hand in sechs kleine Mulden und hörte die Angel eines Tores singen.','Träume','Wärterstube','Das Tor im Watt'],
  ruins: ['Das Westtor','Ich habe die Sterne auf dem Stein nachgezogen. Zwischen den Pfeilern der Ruine sehe ich durch einen schmalen Spalt das Ende einer Landzunge.','Fundstücke','Watt','Ruinen des Westtors'],
  coast: ['Die zweite Küste','Ich habe die beiden Peilungen auf die Karte übertragen. Wo gestern nur Wasser war, zieht sich eine zweite Küste bis an den Rand des Blattes. Am Horizont erkenne ich jeden ihrer Vorsprünge.','Karten','Wärterstube','Die zweite Küste'],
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

export function catchLink(state) {
  return '<button type="button" class="catch-link" data-action="book"><span>' + conditions(state.elapsed) +
    '</span><strong>Fangbuch ›</strong></button>'
}

export function catchBook(state) {
  const at = state.elapsed, c = calendar(at)
  const next = nextWindow(at, x => x.tide !== c.tide)
  const midnight = nextWindow(at, x => x.phase !== c.phase)
  const season = nextWindow(at, x => x.season !== c.season)
  const count = species.filter((_, i) => state.journal?.[fishKey(i)] !== undefined).length
  let html = '<div class="lead"><small>' + conditions(at) + '</small><h3>Jetzt am Steg · ' +
    species[c.fish] + '</h3><p>Beim Fischen zählt der Moment, in dem du den Fang einholst. Der erste jeder Art bleibt im Buch.</p></div>'
  if (state.fish === capacity(state,'fish')) html += '<p>Der Korb ist voll. Für eine weitere Angelrunde kannst du einen Fisch freilassen.</p>' + button('release','1 Fisch freilassen')
  html += '<dl class="forecast">' + [
    [tides[calendar(next).tide], next], [moons[calendar(midnight).phase], midnight], [seasons[calendar(season).season], season],
  ].map(([label, t]) => '<dt>' + label + '</dt><dd>' + stamp(t) + '</dd>').join('') + '</dl>' +
    '<p>Hochwasser von 19 bis 1 Uhr, dann Ebbe. Niedrigwasser von 7 bis 13 Uhr, dann Flut. Der Mond wechselt um Mitternacht, die Jahreszeit alle fünf Tage.</p>' +
    '<h3>Meine Fänge · ' + count + ' / ' + species.length + '</h3>'
  for (const [i, name] of species.entries()) {
    const found = state.journal?.[fishKey(i)]
    const when = found !== undefined ? 'Erster Fang · ' + stamp(found) :
      i === c.fish ? 'Jetzt am Steg' : 'Ab ' + stamp(nextWindow(at, x => x.fish === i))
    html += '<div class="species' + (i === c.fish ? ' biting' : '') + '"><b>' + (found !== undefined ? '✓ ' : '') +
      name + '</b> · ' + seasons[Math.floor(i/2)] + (i%2 ? ' · 01–13 Uhr' : ' · 13–01 Uhr') + '<small>' + when + '</small></div>'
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
  if (patterns[key]) return stars(key) + '<details><summary>Mit dem Abdruck vergleichen</summary>' + stars('rubbing') + '</details>'
  return ''
}

export function chapterHint(state, inside) {
  const step = nextStep(state)
  if (!step) return '<div class="lead"><h3>Die zweite Küste</h3><p>Die neue Küstenlinie bleibt am Horizont und auf der Seekarte. Im Fangbuch findest du die noch fehlenden Arten.</p></div>'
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
      if (!blocked) html += '<br>Die Spur bleibt danach erhalten.'
    }
    html += '</p>'
  }
  if (blocked) html += '<p>' + blocked + '</p>'
  else if (time !== undefined) {
    if (inside !== step.inside) html += button('move', inside ? 'Hinaus zum Steg' : 'In die Stube')
    else {
      if (step.key === 'ruins') html += stars('rubbing') + '<details><summary>Die beiden Sternbilder ansehen</summary>Himmelstreppe' +
        stars('ladder') + 'Kiel' + stars('keel') + '</details>'
      if (step.other) html += button('retry',step.other[0])
      html += button(step.key, step.key === 'herb' ? plants[calendar(state.elapsed).season] + ' pressen' : step.label)
      if (step.other?.[1]) html += button('retry',step.other[1])
      if (step.other) html += '<p id="attempt" role="status"></p>'
    }
  }
  return html + '</div>'
}
