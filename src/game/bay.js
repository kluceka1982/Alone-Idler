import { calendar, DAY } from './calendar.js'
import { weatherAt } from './weather.js'

// One full shift of each coastal service can wait on the wharf.
export const depotLimits={wood:6000,fish:3000}
export const calm = w=>w.wind<=.39 && w.rain<.1 && w.snow<.1 && w.fog<.45 && !w.storm && !w.thunderstorm
export const calmAt=at=>calm(weatherAt(at))
export const fishingCheckInterval=10000
export function nextCalm(at) {
  for(let t=at;t<=at+DAY;t+=10000) if(calmAt(t)) return t
}
export function sunset(date) {
  const end=19+date.extension
  return date.hours>=end-1.5 && date.hours<end+.5
}

export const stayDuration=60000
export const bayNotes={
  rockPool:['Ein Himmel im Stein','Bei Niedrigwasser blieb zwischen den Steinen des Wellenbrechers ein kleines Becken zurück. Eine Garnele schwamm quer durch das Spiegelbild des Turms.','Fundstücke','Alter Wellenbrecher','Gezeitenbecken'],
  sandpipers:['Im Windschatten','Bei Hochwasser saßen die Strandläufer dicht an dicht auf den letzten trockenen Steinen. Einer nach dem anderen zog ein Bein an.','Fundstücke','Alter Wellenbrecher','Strandläufer'],
  flotsam:['Ein Stück vom Festland','Zwischen den Tangblättern trieb ein Stück Birkenholz. Ich habe es mit dem Riemen ans Boot geholt. Unter der nassen Rinde war das Holz fast weiß.','Fundstücke','Kleine Bucht','Birkenholz'],
  seaGlass:['Die Insel im Glas','Im Knoten einer treibenden Leine hing ein grüner Schwimmer aus Glas. Durch die dicke Wand sah ich die Insel kopfüber im Wasser stehen.','Fundstücke','Kleine Bucht','Gläserne Netzkugel'],
  brassKey:['Ein Schlüssel im Kork','An einem Stück Kork hing ein kleiner Schlüssel. Ich habe den Grünspan mit dem Daumen abgerieben. Unter der Kruste kam ein winziger Anker zum Vorschein.','Fundstücke','Kleine Bucht','Messingschlüssel'],
  lastLight:['Die letzte Runde','Beim letzten Ruderschlag glitt ein Streifen Abendrot über die Blätter der Riemen. Ich ließ sie noch eine Weile auf dem Wasser liegen.'],
  afloat:['Vom Wasser aus','Vom Boot aus sehe ich zum ersten Mal, wie schmal die Insel ist. Das Dach meines Hauses verschwindet hinter den Felsen, aber das Licht finde ich mit geschlossenen Augen wieder.'],
}

export function validBayNote(s,key,at) {
  if(key==='rockPool' || key==='sandpipers') return s.built.breakwater<=at && calendar(at).tide===(key==='rockPool'?2:0)
  if (!(s.built.rowboat<=at) || !calmAt(at)) return false
  const date=calendar(at)
  if (key==='lastLight') return sunset(date)
  if (key==='brassKey') return date.phase===3
  if (key==='seaGlass') return date.tide===0
  return true
}

export function bayObservation(s,activity) {
  if (activity.room!=='bay' || s.elapsed-activity.since<12000) return
  let keys=[]
  if (activity.key==='breakwaterWatch') keys=['rockPool','sandpipers']
  if (activity.key==='salvage') keys=['brassKey','seaGlass','flotsam']
  if (activity.key==='sunsetRow') keys=['lastLight']
  if (activity.key==='lookBack') keys=['afloat']
  for(const key of keys) {
    if (s.journal?.[key]!==undefined || !validBayNote(s,key,s.elapsed)) continue
    s.journal??={}
    s.journal[key]=s.elapsed
    return key
  }
}
