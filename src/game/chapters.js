import { calendar, fishKey, nextWindow, species } from './calendar.js'

export const plants = ['Schlüsselblume', 'Strandnelke', 'Strandaster', 'Schneerose']
export const patterns = {
  ladder: [[0,18],[10,18],[10,9],[20,9],[20,0],[30,0]],
  keel: [[0,0],[8,12],[18,16],[30,4]],
}

export function catchSeasons(journal, at) {
  return new Set(species.flatMap((_, i) =>
    journal[fishKey(i)] <= at ? [Math.floor(i / 2)] : []))
}

const high = c => c.tide === 0
const low = c => c.tide === 2
const night = c => c.night
const conditions = {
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
        text: 'Am äußeren Pfahl treibt etwas im Tang. Mit der langen Leine vom neuen Steg könnte ich es heranziehen.',
        needs: (s, at) => !s.levels.pier || s.journal.pier > at ? 'Baue den Fischersteg auf Stufe 1 aus.' :
          !catchSeasons(s.journal, at).size ? 'Fange eine Art für das Fangbuch.' : '',
        since: j => Math.max(j.pier ?? 0, j.fish ?? 0),
      },
      {
        key: 'shell', window: 'low', label: 'Die Muschel aus dem Schlick lösen',
        text: 'Im Brief steht „Wo die Leine den Grund berührt, liegt ein weißes Ohr.“ Bei niedrigem Wasser sehe ich bis auf den Grund.',
      },
    ],
  },
  {
    title: 'III · Zwei Handschriften',
    steps: [
      {
        key: 'herb', label: 'Blüte in die Presse legen',
        text: 'Zwischen den Hälften der Muschel steckt ein Blatt Papier. Im Beet wächst eine Blume mit demselben Duft.',
        needs: (s, at) => !s.plot || s.journal.garden > at ? 'Lege unter „Insel & Vorräte“ ein Gartenbeet an.' : '',
      },
      {
        key: 'dream', inside: true, window: 'night', label: 'Am Ofen die Augen schließen',
        text: 'Die Blüte liegt zwischen zwei Seiten. Über dem Knistern höre ich eine Feder kratzen.',
      },
      {
        key: 'copies', inside: true, label: 'Die Lichtzahl',
        text: 'Auf beiden Blättern steht „22 Uhr, West“. Darunter lese ich „drei Lichter“ und „zwei Lichter“. Was hat sich zwischen den Abschriften geändert?',
        other: ['Die Uhrzeit', 'Die Richtung'], retry: 'Zeit und Richtung stimmen überein. Ich lese die letzte Zeile noch einmal.',
      },
    ],
  },
  {
    title: 'IV · Unter den Bohlen',
    steps: [
      {
        key: 'steps', window: 'low', label: 'Die Stufen freilegen',
        text: 'Durch beide Blätter hindurch erkenne ich den Umriss einer Treppe. Ihre oberste Stufe liegt genau unter dem Steg.',
      },
      {
        key: 'rubbing', window: 'low', label: 'Mit Kohle durchreiben',
        text: 'Auf dem letzten Stein unter dem Tang sitzen sechs kleine Vertiefungen. Mit Papier und Kohle kann ich sie mit nach oben nehmen.',
      },
    ],
  },
  {
    title: 'V · Der Himmel im Stein',
    steps: [
      {
        key: 'scope', inside: true, label: 'Den Teilkreis am Fernrohr richten',
        text: 'Die Wasserstände im Fangbuch helfen mir, den schiefen Teilkreis auszurichten. Im Gewächshaus kann ich das beschlagene Glas trocknen.',
        needs: (s, at) => s.plot < 2 || s.journal.greenhouse > at ? 'Stelle das Gewächshaus fertig.' :
          catchSeasons(s.journal, at).size < 2 ? 'Trage Fänge aus zwei verschiedenen Jahreszeiten ins Fangbuch ein.' : '',
      },
      {
        key: 'ladder', window: 'dark', label: 'Die Himmelstreppe zeichnen',
        text: 'Wenn der Mond dunkel bleibt, stehen über dem Bogen sechs Sterne wie die Punkte auf dem Stein.',
      },
      {
        key: 'keel', window: 'full', label: 'Den Kiel einpeilen',
        text: 'Im vollen Mondlicht suche ich nach den vier Sternen, die sich wie der Kiel eines Bootes unter die Treppe legen.',
      },
    ],
  },
  {
    title: 'VI · Die zweite Küste',
    steps: [
      {
        key: 'echo', inside: true, window: 'night', label: 'Mit der Muschel am Ohr einschlafen',
        text: 'Ich habe beide Himmelszeichnungen unter mein Kopfkissen geschoben. In der Muschel schlägt Wasser gegen Stein.',
      },
      {
        key: 'ruins', window: 'low', label: 'Die Himmelstreppe',
        text: 'Ein Tor zwischen zwei Mauerresten. Sechs Mulden führen paarweise aufwärts. Welches Sternbild passt auf den Türstein?',
        other: ['Der Kiel'], retry: 'Der Kiel hat nur vier Sterne. Auf dem Stein zähle ich sechs Mulden.',
      },
      {
        key: 'coast', inside: true, label: 'Die zweite Küste einzeichnen',
        text: 'Durch das Tor habe ich den Kiel angepeilt. Lege die beiden Peilungen auf die weiße Stelle der alten Seekarte.',
      },
    ],
  },
]

const ordered = chapters.flatMap(chapter => chapter.steps.map(step => ({ ...step, chapter: chapter.title })))
const sequence = ordered.map((step, index) => {
  const [condition, matches] = conditions[step.window] ?? ['', () => true]
  return { ...step, previous: ordered[index-1]?.key ?? 'cup', condition, matches, inside: !!step.inside }
})
export const traceKey = key => key + 'Trace'

export function nextStep(state) {
  if (state.journal?.cup === undefined) return
  return sequence.find(step => state.journal[step.key] === undefined)
}

// Reconstruct the first eligible window from the saved dates, even for old
// watches. Only the player's action starts the search for the following step.
export function firstWindow(state, step, at = state.elapsed) {
  const j = state.journal
  if (!step?.window || j?.[step.previous] === undefined || step.needs?.(state, at)) return
  const start = Math.max(j[step.previous], step.since?.(j) ?? 0)
  if (start <= at) return nextWindow(start, step.matches)
}

export function observationTime(state, step, at = state.elapsed) {
  if (!step) return
  const previous = state.journal?.[step.previous]
  if (previous === undefined || previous > at) return
  if (step.matches(calendar(at))) return step.needs?.(state, at) ? undefined : at
  const first = firstWindow(state, step, at)
  if (first <= at) return first
}

export function available(state, step, at = state.elapsed) {
  return observationTime(state, step, at) !== undefined
}

export function investigate(state, key, inside) {
  const step = nextStep(state)
  if (!step || key !== step.key || inside !== step.inside) return false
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
    const time = observationTime(state, step, at)
    if (time === undefined) break
    const trace = traceKey(step.key)
    if (time !== at) {
      if (saved[trace] !== time) break
      j[trace] = time
    }
    j[step.key] = at
  }
}
