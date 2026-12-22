import { calendar, nextWindow, yearEnd, yearOf } from './calendar.js'

// Numbered annual sheets keep their original indices. Named plates come
// from completed journal entries and do not consume the year's blank page.
export const plates={
  three:'Der Bogen vom Steg', glass:'Zwei im Glas', shore:'Gegenprobe bei Flut',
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
    ['Das Wrack','Bei Niedrigwasser ragen die Spanten eines Bootes aus dem Sand. Vom Steg aus konnte ich sie einzeln abzählen und dann einzeichnen. Als ich das Blatt vor mich hielt, fiel mir auf, dass der Bug landeinwärts zeigt.'],
    ['Die Pfahlreihe','Quer durch die Bucht zieht sich eine Reihe von Pfählen. Beim Zeichnen habe ich besonders auf die Lücken geachtet. Über die Pfähle könnte man gut ein paar Bohlen legen. Vielleicht stand dort einmal ein Steg wie meiner.'],
    ['Der Torbogen','Vom Steg aus sehe ich hinter dem ersten Felsbogen einen zweiten. Am längsten habe ich für das schmale Stück Licht zwischen den beiden Schatten gebraucht. Ein Strich zu viel, und auf dem Papier wäre nur ein einziger Bogen zu sehen.'],
    ['Die Bake','Am Fuß der Bake ist die Flutmarke gut zu erkennen. Auf meiner Skizze habe ich die Höhe am Rand mit einem kurzen Strich vermerkt. So sehe ich auf einen Blick, wie weit sich das Wasser zurückgezogen hat.'],
  ],
  [
    ['Das Licht am Kap','Ich war gerade mit der Spitze des Turms am Kap beschäftigt, als sein Licht für einen Augenblick auf meine Fensterbank fiel. Der Bleistift in meiner Hand warf einen langen Schatten quer über das Blatt.'],
    ['Die drei Dächer','Drei helle Fenster konnte ich am Hang zählen. Von den Häusern selbst sah ich zunächst wenig. Erst als ich die Scheibe mit dem Ärmel abgewischt hatte, erkannte ich im Mondlicht die Umrisse der drei Dächer.'],
    ['Das Segel','Vor der Landzunge stand ein helles Segel. Ich beeilte mich mit der Zeichnung, weil ich dachte, es würde gleich hinter der Spitze verschwinden. Als ich die letzte Naht eingezeichnet hatte, rührte es sich zum ersten Mal.'],
    ['Die Windmühle','Die Flügel der alten Mühle standen still. Durch das Tuch eines Flügels konnte ich den vollen Mond sehen. Beim Zeichnen habe ich das Papier dort freigelassen und nur die schmalen Streben mit dem Bleistift nachgezogen.'],
  ],
]
export function surveySubject(index,side) {
  const motif=(index+(side?Math.floor(index/4):0))%4
  const [name,text]=subjects[side][motif]
  return {name,text,motif,place:side?'Fensterglas':'Fischersteg'}
}

const bearings=[
  {when:'Niedrigwasser · 07–13 Uhr', matches:c=>c.tide===2},
  {when:'Vollmond · 21–05 Uhr', matches:c=>c.night && c.phase===3},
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
  return bearings.map(({when},side)=>({
    ...surveySubject(state.surveys.length,side),side,when,...opportunity(start,side,state.elapsed)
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
