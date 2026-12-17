import { calendar, moons, seasons, tides } from './game/calendar.js'
import { rainIntensity } from './art/particles.js'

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
      if(![seasons[c.season],tides[c.tide],moons[c.phase],rainIntensity(at)>0?'Regen':'Trocken'].includes(condition)) return false
    }
    if(!words.length) return true
    const haystack=normalize([kind,location,...text].join(' '))
    return words.every(word=>haystack.includes(word))
  }
}
