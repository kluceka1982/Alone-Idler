import { calendar, moons, seasons, tides } from './game/calendar.js'
import { weatherAt, weatherLabel } from './game/weather.js'

// Keep the fog that made the ship visible in the record and in each filter,
// even when frost or snowfall takes precedence in the usual weather label.
export function entryWeather(key,at) {
  if(key!=='mistShip') return [weatherLabel(at)]
  const {fog,snow,rain,frost}=weatherAt(at)
  const labels=[]
  if(fog>=.5) labels.push('Nebel')
  if(snow) labels.push('Schneefall')
  if(rain) labels.push('Regen')
  if(frost>=.5) labels.push('Frost')
  return labels.length ? labels : ['Trocken']
}

// Accept both "Küste" and "Kueste", also on keyboards without umlauts.
function normalize(text) {
  return text.normalize('NFC').toLowerCase().replaceAll('ß','ss')
    .replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue')
}

export function archiveMatcher({filters,read,bookmarks},open=new Set()) {
  const {category,place,condition,unreadOnly,bookmarkedOnly,query}=filters
  const words=normalize(query).split(/\s+/).filter(Boolean)
  const seen=new Set(read), saved=new Set(bookmarks)
  return (key,kind,location,at,...text)=>{
    if(category && category!==kind || place && place!==location) return false
    if(bookmarkedOnly && !saved.has(key)) return false
    // Let the reader finish an open note even after its feather disappears.
    if(unreadOnly && seen.has(key) && !open.has(key)) return false
    if(condition) {
      const c=calendar(at)
      if(![seasons[c.season],tides[c.tide],moons[c.phase],...entryWeather(key,at)].includes(condition)) return false
    }
    if(!words.length) return true
    const haystack=normalize([kind,location,...text].join(' '))
    return words.every(word=>haystack.includes(word))
  }
}
