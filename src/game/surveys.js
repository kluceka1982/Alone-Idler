import { calendar, nextWindow, yearEnd, yearOf } from './calendar.js'

// Numbered annual sheets keep their original indices. Named plates come
// from completed journal entries and do not consume the year's blank page.
export const plates={
  three:'Der Bogen vom Steg', glass:'Zwei im Glas', shore:'Gegenprobe am Steg',
  ruins:'Das Westtor', coast:'Die zweite Küste', homecoming:'Die Insel vom Boot',
  mistShip:'Das Schiff im Nebel',
}
export const hasSheet=(s,id)=>typeof id==='string'
  ? Object.hasOwn(plates,id) && s.journal?.[id]!==undefined
  : Number.isInteger(id) && id>=0 && id<s.surveys.length
export const sheetId=value=>Object.hasOwn(plates,value)?value:Number(value)

// One sheet per island year. The pair changes only when the keeper uses
// the sheet, so returning late never replaces an unexamined view.
const subjects = [
  [
    ['Das Wrack','Bei Niedrigwasser kommen die Spanten des Wracks aus dem Sand. Ich habe sie aus dem Gedächtnis gezeichnet, einen nach dem anderen. Erst als ich das Blatt vor mich hielt, fiel mir auf, dass der Bug landeinwärts zeigt.'],
    ['Die Pfahlreihe','Die Pfähle in der Bucht kenne ich inzwischen auswendig. Beim Zeichnen habe ich besonders auf die Lücken geachtet. Über die Pfähle könnte man gut ein paar Bohlen legen. Vielleicht stand dort einmal ein Steg wie meiner.'],
    ['Der Torbogen','Heute habe ich beide Felsbögen auf ein Blatt gezeichnet. Am längsten brauchte ich für den schmalen Streifen Papier dazwischen. Ein Strich zu viel, und die Bögen wären zu einem geworden.'],
    ['Die Bake','Die Flutmarke am Fuß der Bake habe ich mit einem kurzen Strich auf mein Blatt übertragen. Dann zog ich die Wasserlinie bei Niedrigwasser darunter. Zwischen die beiden Striche passt genau mein Daumen.'],
  ],
  [
    ['Das Licht am Kap','Ich weiß noch, wie das Licht vom Kap einmal über meine Fensterbank strich. Der Bleistift in meiner Hand warf einen langen Schatten quer über das Blatt. Heute habe ich den Turm dazugezeichnet.'],
    ['Die drei Dächer','Ich begann mit den drei hellen Fenstern, die ich vom Hang her kenne. Über jedes setzte ich ein Dach. Beim letzten musste ich den Giebel ein Stück versetzen, damit die Häuser auf dem Papier Platz hatten.'],
    ['Das Segel','Heute fiel mir das helle Segel wieder ein, das einmal so lange vor der Landzunge stand. Damals hatte ich Zeit, jede Naht zu zählen. Auf meiner Zeichnung fehlt noch eine.'],
    ['Die Windmühle','Einmal sah ich den vollen Mond durch das Tuch eines Mühlenflügels scheinen. So habe ich die Mühle heute Nacht gezeichnet. Für den Mond ließ ich das Papier frei und zog nur die schmalen Streben nach.'],
  ],
]
export function surveySubject(index,side) {
  const motif=(index+(side?Math.floor(index/4):0))%4
  const [name,text]=subjects[side][motif]
  return {name,text,motif,place:side?'Fensterglas':'Fischersteg',when:bearings[side].when}
}

const bearings=[
  {when:'Ganzjährig · Niedrigwasser · 07–13 Uhr · Jedes Wetter', matches:c=>c.tide===2},
  {when:'Ganzjährig · Vollmond · 21–05 Uhr · Jedes Wetter', matches:c=>c.night && c.phase===3},
]

function opportunity(start,side,at) {
  const {matches}=bearings[side]
  const first=nextWindow(start,matches)
  return {first,seen:first<=at ? (matches(calendar(at))?at:first) : undefined}
}

export function surveyChoices(state) {
  if (state.journal?.coast===undefined) return []
  const last=state.surveys.at(-1)
  const start=last ? yearEnd(yearOf(last.at)) : state.journal.coast
  return bearings.map((_,side)=>({
    ...surveySubject(state.surveys.length,side),side,...opportunity(start,side,state.elapsed)
  }))
}

export function sketchCoast(state,side,inside) {
  if ((side!==0 && side!==1) || inside!==!!side) return false
  const choice=surveyChoices(state)[side]
  if (choice?.seen===undefined) return false
  state.surveys.push({side,at:state.elapsed,seen:choice.seen})
  return true
}

export function validSurveys(state) {
  if (!Array.isArray(state.surveys)) return false
  let start=state.journal?.coast
  for (const sheet of state.surveys) {
    if (!sheet || start===undefined) return false
    const {at,side,seen}=sheet
    if (!Number.isSafeInteger(at) || at<start || at>state.elapsed || (side!==0 && side!==1) ||
        !Number.isSafeInteger(seen) || opportunity(start,side,at).seen!==seen) return false
    start=yearEnd(yearOf(at))
  }
  return true
}
