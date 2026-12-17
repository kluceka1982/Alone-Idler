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
        key: 'herb', label: 'Blüte in die Presse legen',
        text: 'Zwischen den Schalen der Muschel steckt ein Stück Papier. Es duftet nach Blumen. Ob ich im Gartenbeet eine Blüte finde, die genauso riecht?',
        needs: (s, at) => !s.plot || s.journal.garden > at ? 'Lege unter „Ausbau“ → „Insel & Vorräte“ ein Gartenbeet an.' : '',
      },
      {
        key: 'dream', inside: true, window: 'night', label: 'Am Ofen die Augen schließen',
        text: 'Die Blüte liegt in der Presse. Wenn ich am Ofen sitze und die Augen schließe, höre ich zwischen dem Knistern der Scheite wieder das Kratzen einer Feder.',
      },
      {
        key: 'copies', inside: true, label: 'Die Zahl der Lichter',
        text: 'Beide Abschriften beginnen mit „22 Uhr, West“. Auf einem Blatt folgt „drei Lichter“, auf dem anderen „zwei Lichter“. Was unterscheidet die beiden Abschriften?',
        other: ['Die Uhrzeit', 'Die Richtung'], retry: 'Auf beiden Blättern steht „22 Uhr, West“. Ich vergleiche noch einmal die Zeilen darunter.',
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
        key: 'scope', inside: true, label: 'Das Fernrohr ausrichten',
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
]

const ordered = chapters.flatMap(chapter => chapter.steps.map(step => ({ ...step, chapter: chapter.title })))
const sequence = ordered.map((step, index) => {
  const [condition, matches] = conditions[step.window] ?? ['', () => true]
  return { ...step, previous: ordered[index-1]?.key ?? 'cup', condition, matches, inside: !!step.inside }
})
export const traceKey = key => key + 'Trace'

export function chapterStep(key) {
  return sequence.find(step => step.key === key)
}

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
