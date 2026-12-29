import { calendar, DAY, DAYS_PER_YEAR } from './calendar.js'
import { weatherAt } from './weather.js'

export const cliffsOpen=s=>s.store>=5 || s.journal?.scope!==undefined
export const denseFog=w=>w.fog>=.65
const clear=w=>w.fog<.12 && w.clouds<.55 && !w.rain && !w.snow
export const nightSky=(date,w)=>date.night && clear(w)
export const cliffWeather={
  fog:{label:'Dichter Seenebel',matches:denseFog},
  clear:{label:'Freie Sicht über die See',matches:clear},
}

// Weather changes independently of calendar boundaries. Remember the first
// opportunity, so reopening the diary years later never scans the whole save.
const forecasts=new Map()
export function firstWeather(start,kind) {
  const cached=forecasts.get(kind)
  if(cached?.start===start) return cached.at
  const matches=cliffWeather[kind].matches
  for(let at=start;at<=start+DAYS_PER_YEAR*DAY;at+=10000) {
    if(!matches(weatherAt(at))) continue
    forecasts.set(kind,{start,at})
    return at
  }
}

export const constellations={
  tern:{name:'Die Seeschwalbe',points:[[0,4],[5,7],[9,14],[14,9],[22,4],[30,5]]},
  anchor:{name:'Der Anker',points:[[8,7],[10,14],[16,18],[22,14],[24,7],[22,14],[16,18],[16,2],[16,6],[12,6],[20,6]]},
  skiff:{name:'Die Jolle',points:[[1,12],[7,18],[23,18],[29,12],[1,12],[16,1],[16,12]]},
}
export const starAt=date=>date.hours>=21?'tern':date.hours<3?'anchor':'skiff'
export const cliffNotes={
  tern:['Die Seeschwalbe','Die Sterne im Fernrohr erinnerten mich an eine Seeschwalbe, die ich einmal über dem Steg hatte gleiten sehen. Den Stern an der Flügelspitze musste ich zweimal einzeichnen.','Sternbilder','Sternwarte','Die Seeschwalbe'],
  anchor:['Der Anker','Nach Mitternacht stand ein kleiner Anker über dem Dach. Ich habe ihn auf dem Papier am Ring aufgehängt, damit ich morgen noch weiß, wo oben war.','Sternbilder','Sternwarte','Der Anker'],
  skiff:['Die Jolle','Eine Handbreit über der See lag eine Jolle mit einem einzigen Segel. Als ich die Kuppel zuschob, verschwand zuerst der Kiel. Durch den letzten Spalt sah ich noch den Stern an der Mastspitze.','Sternbilder','Sternwarte','Die Jolle'],
  fogCutter:['Drei kurze Schläge','Noch bevor ich den Kutter sah, klopfte der Fischer dreimal gegen den Mast. Ich zog am Seil der Nebelglocke. Beim Anlegen rief er mir zu, dass er das Ufer erst am letzten Pfahl erkannt hatte.'],
  fogRaft:['Die Leine im Weiß','Auf den Schlag meiner Glocke kam ein Pfiff aus dem Weiß. Ich warf die Leine weit hinaus. Als ich wieder anzog, kam das Floß langsam mit ihr ans Ufer.'],
}

export function validCliffNote(s,key,at) {
  if(Object.hasOwn(constellations,key)) {
    const date=calendar(at)
    return s.built.observatory<=at && starAt(date)===key && nightSky(date,weatherAt(at))
  }
  return s.built.fogBell<=at && s[key==='fogRaft'?'rafts':'cutters']>0 && denseFog(weatherAt(at))
}
