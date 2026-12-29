import { calendar, moons, seasons, tides } from './game/calendar.js'
import { weatherConditions } from './game/weather.js'
import { fishingPlace, fishingSites } from './game/collections.js'

// Keep the fog that made the ship visible in the record and in each filter,
// even when frost or snowfall takes precedence in the usual weather label.
export function entryWeather(key,at) {
  return weatherConditions(at,key==='mistShip')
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
    if(category && category!==kind) return false
    if(place && place!==location && !(location===fishingPlace && fishingSites.includes(place))) return false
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
