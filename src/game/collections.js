import { calendar, fishKey, nextWindow, seasons, species, yearEnd, yearOf } from './calendar.js'
import { plants, traceKey } from './chapters.js'

// All six rows belong to the same season. The letter and the stars meet
// again in a dream. The first pressed plant already lives in chapter III.
export const constellations = [
  [[0,12],[8,6],[15,11],[22,2],[30,4]],
  [[1,3],[8,13],[15,17],[23,13],[29,3],[15,7],[15,17]],
  [[0,10],[9,9],[15,0],[22,9],[30,10],[15,17],[0,10]],
  [[0,17],[6,9],[13,13],[17,4],[25,8],[30,0]],
]

const pages = [
  [
    ['Baltische Plattmuschel','Rosa im Sand','Nur ein schmaler rosa Rand schaute aus dem Sand. Mit dem Fingernagel habe ich die Schale ringsum freigelegt und vorsichtig herausgehoben. Gegen das Licht kann ich jede der feinen Rillen bis zum Wirbel verfolgen.'],
    ['Goldene Kammmuschel','Ein goldener Fächer','Unter einem großen Stein im Watt lag ein kleiner goldener Fächer. Ich habe mit dem Daumen die Rippen der Schale abgezählt und dann zur Sicherheit noch einmal von vorn angefangen. So geht das nun schon eine Weile. Jedes Mal komme ich auf eine Rippe mehr.'],
    [plants[0],'Der erste gelbe Fleck','Die Schlüsselblume habe ich zwischen zwei saubere Löschblätter gelegt. Als ich nach der Blüte sah, war ein Teil des Gelbs auf das obere Blatt übergegangen. Sogar die kleinen Einbuchtungen am Rand der Blütenblätter lassen sich darauf erkennen.'],
    ['Brief vom Deich','Eine Feder im Brief',`Beim Ausschütteln der Flasche fiel mir zuerst eine Feder in den Schoß. Das zusammengerollte Papier dahinter bekam ich erst beim zweiten Versuch zu fassen.

„Wo die Schwalbe im Frühling wendet, steht unser Haus.“

Darunter hat jemand fünf Punkte miteinander verbunden. Halte ich das Blatt ans Fenster, schimmert durch jeden der fünf Punkte ein wenig Licht. Die Feder habe ich mit in den Brief gelegt.`],
    ['Die Schwalbe','Die erste Rückkehr','Die fünf Sterne der Schwalbe habe ich mit der Bleistiftspitze aufs Papier getupft. Beim Knick im Flügel drückte ich so fest auf, dass ich den Stern auf der Rückseite mit dem Finger ertasten kann.'],
    ['Das Haus am Deich','Ein Nest über der Tür',`Im Traum ging ich über den Deich nach Hause. Ich wusste schon von Weitem, welche Tür ich nehmen musste. Über dem Eingang, dicht unter dem Dach, saß ein Schwalbennest.

Als ich hineingriff, lagen darin fünf glatte Steine. Sie waren noch warm. Einen drehte ich in der Hand um. Auf der Unterseite stand die Nummer meines Turms.`],
  ],
  [
    ['Blaue Miesmuschel','Tinte am Pfahl','Die Miesmuschel saß so fest am Pfahl, dass ich mit dem Fingernagel kaum unter den Rand kam. Innen ist die Schale von einem tiefen Blau. Wenn ich sie neige, verläuft der Schimmer darin wie Tinte auf nassem Papier.'],
    ['Perlmutt-Auster','Ein heller Splitter','Im flachen Wasser fiel mir ein heller Splitter auf. Er gehörte zur Schale einer Auster. In ihrer Wölbung sehe ich meinen Turm so deutlich, dass ich ihn gleich erkannt habe. Ich sehe ihn auch dann noch, wenn ich der Insel den Rücken kehre.'],
    [plants[1],'Salz am Stiel','Am Stiel der Strandnelke saß ein weißer Rand. Ein leichtes Klopfen genügte, und schon lagen die Salzkörnchen auf dem Papier. Ich habe sie mit der Handkante weggestrichen und die rosa Blüte für die Presse glattgelegt.'],
    ['Brief vom Fährmann','Kein Fahrgeld',`Ein Stück Schnur, schwarz vom Teer, klebte so fest zwischen den Zeilen, dass ich fürchtete, beim Ablösen die Schrift mit abzureißen. Beide Zeilen sind zum Glück gut zu lesen.

„Die Fähre nimmt kein Geld. Häng deine Laterne an den Anker.“

Im Papier sind kleine Löcher. Ich musste das Blatt gegen das Licht halten, um alle zu finden.`],
    ['Der Anker','Ein Halt im Himmel','Beim Anker habe ich die beiden Arme zuerst gezeichnet. Als ich den Schaft dazwischen setzte, fiel mir auf, wohin die Spitze zeigt. Genau auf die Fahrrinne, die ich vom Steg aus so gut kenne.'],
    ['Die leere Fähre','Am anderen Ufer',`Im Schlaf trug ich meine Laterne an Bord einer Fähre. Sie war leer. Während der Überfahrt sah ich zu, wie sich der Schein der Laterne auf dem Wasser wiegte.

Als ich am anderen Ufer anlegte, kam mir von dort ein Licht entgegen. Ich erkannte mein eigenes Licht, noch ehe ich den Fuß an Land gesetzt hatte.`],
  ],
  [
    ['Gestreifte Tellmuschel','Rote Striche','In einer schmalen Furche, die das ablaufende Wasser im Sand hinterlassen hatte, lag eine gestreifte Schale. Ihre roten Linien laufen zum Rand hin so fein aus wie ein Federstrich, wenn ich die Spitze vom Papier hebe.'],
    ['Bernsteinfarbene Steckmuschel','Im Tang','Zwischen den Tangblättern steckte eine lange, schmale Schale. Ihr Rand ist dünn genug, um Licht durchzulassen. Darin zeichnet sich der Schatten eines winzigen Bootes ab. Mit bloßem Auge kann ich sogar den Bug vom Heck unterscheiden.'],
    [plants[2],'Zwischen den Seiten','Die schmalen violetten Blütenblätter der Strandaster lagen so dicht übereinander, dass ich sie mit der Spitze meines Messers einzeln auseinanderlegen musste. Auf dem Papier ist von der Mitte schon ein kleiner gelber Fleck zu sehen.'],
    ['Brief aus der Segelmacherei','Ein Stück Segeltuch',`Zusammen mit dem Brief habe ich ein Stück Segeltuch aus der Flasche gezogen. Der Stoff lag in so engen Falten, dass ich ihn unter der flachen Hand glätten musste. Im Brief steht nur eine Zeile.

„Näh den Drachen vor dem ersten Sturm.“

Durch das Segeltuch schimmert Licht. Sechs Nadelstiche kann ich erkennen, weit genug voneinander entfernt, um jeden einzeln zu zählen.`],
    ['Der Papierdrache','Hoch über dem Kap','Sechs Sterne genügen für einen Papierdrachen. Ich habe sie mit feinen Strichen verbunden und unten ein Stück Schnur angezeichnet. Sie reicht gerade bis zum Kap am Rand meiner Karte.'],
    ['Die lange Schnur','Gegen den Wind',`Im Traum ließ ich einen Drachen steigen. Ich gab ihm nach und nach mehr Schnur, bis ich die Arme weit ausstrecken musste, um ihn noch halten zu können.

Dann spürte ich den Zug nach unten. Die Schnur lief vor meinen Füßen ins Wasser. Als ich mich darüberbeugte, sah ich tief unter mir ein Kind. Es hielt das andere Ende in der Hand.`],
  ],
  [
    ['Weiße Sandklaffmuschel','Kreide im Watt','Ich hatte das weiße Stück im Watt für Kreide gehalten. Erst als ich es aufhob, sah ich den schmalen Spalt zwischen den Schalen. Daraus rieselte mir feiner, ganz trockener Sand auf den nassen Handschuh.'],
    ['Silberne Bohrmuschel','Im alten Balken','Der alte Balken war innen hohl. Als ich das Holz aufbrach, kam zwischen den dunklen Fasern eine silberne Schale zum Vorschein. Darin lag ein einziger heller Span, fein eingerollt und so frisch, als wäre er eben erst vom Hobel gefallen.'],
    [plants[3],'Weiß auf Weiß','Am Rand des Beets habe ich eine Schneerose gefunden. Auf dem weißen Papier der Presse konnte ich die Blütenblätter kaum auseinanderhalten. Erst auf einem Stück blauem Papier sah ich, wie fein sich ihre Ränder wellen.'],
    ['Brief vom Pass','Sechs Stufen',`Die Schrift auf dem Brief ist so klein, dass ich das Blatt dicht vor die Augen nehmen musste. Dabei besteht die ganze Nachricht aus einem einzigen Satz.

„Nimm im Winter den Weg über den Grat.“

Auf der Rückseite führt eine zackige Linie durch sechs winzige Löcher. Mit dem Finger kann ich ihren Verlauf sogar auf der Vorderseite spüren.`],
    ['Der Grat','Ein Weg im Schnee','Beim Zeichnen des Grats bin ich mit dem Bleistift von einem Stern zum nächsten gestiegen. Beim letzten Anstieg ging mir der Platz aus. Ein kleiner Strich auf dem Tisch zeigt mir jetzt, wo die Spitze meines Stifts gelandet ist.'],
    ['Die Spur im Schnee','Vor mir',`Im Schlaf ging ich über einen schmalen, verschneiten Grat. Vor mir verlief eine Reihe tiefer Stiefelspuren. Ich war froh, dass schon jemand den Weg durch den Schnee gefunden hatte.

An einer der Spuren blieb ich stehen. Der Absatz hatte sich auf einer Seite tiefer in den Schnee gedrückt als auf der anderen. Ich hob den Fuß und sah unter meinen Stiefel. Mein eigener Absatz war auf genau derselben Seite abgelaufen.`],
  ],
]

const rows = [
  { id:'beach', kind:'Muscheln', place:'Watt', label:'Schale aufheben', needs:['fish'],
    hint:'Angle deinen ersten Fisch.', when:'Ebbe · 01–07 Uhr', test:c=>c.tide===1 },
  { id:'rare', kind:'Muscheln', place:'Watt', label:'Im Watt suchen', needs:['beach'],
    hint:'Finde zuerst die Muschel, die du in dieser Jahreszeit bei Ebbe aufheben kannst.', when:'Vollmond · Niedrigwasser · 07–13 Uhr', test:c=>c.phase===3 && c.tide===2 },
  { id:'bloom', kind:'Pflanzen', place:'Gartenbeet', label:'Blüte pressen', needs:['herb'],
    hint:'Die erste Blüte aus dem Gartenbeet kannst du in Kapitel III zu jeder Tageszeit und bei jeder Gezeit pressen. Sie zählt für die Jahreszeit, in der du sie pflückst.', when:'Flut · 13–19 Uhr', test:c=>c.tide===3 },
  { id:'post', kind:'Briefe', place:'Fischersteg', label:'Flaschenpost öffnen', needs:['bottle'],
    hint:'Hole in Kapitel II die erste Flaschenpost an den Steg.', when:'Hochwasser · 19–01 Uhr', test:c=>c.tide===0 },
  { id:'sky', kind:'Sternbilder', place:'Fischersteg', label:'Sterne zeichnen', needs:['scope'],
    hint:'Richte in Kapitel V das Fernrohr aus.', when:'Zunehmender Mond · 21–05 Uhr', test:c=>c.phase===2 && c.night },
  { id:'sleep', kind:'Träume', place:'Ofen', needs:['post','sky','dream'], inside:true,
    hint:'Lies den Brief und zeichne das Sternbild dieser Jahreszeit. Du musst auch den ersten Traum in Kapitel III erlebt haben.', when:'Neumond · 21–05 Uhr', test:c=>c.phase===1 && c.night },
]

export const finds = pages.flatMap((page,season)=>page.map(([name,title,text],i)=>{
  const row=rows[i]
  const needs=row.needs.map(k=>['beach','post','sky'].includes(k)?k+season:k)
  return {...row, key:row.id+season, name, title, text, season, needs,
    matches:c=>c.season===season && row.test(c)}
}))
// These extra leaves never take away a glass bead earned for the original eight.
const bees = [
  ['Gelbe Höschen','Am Flugloch','Am Flugloch musste ich an die Biene mit den dicken gelben Höschen denken. Ich hatte schon gemeint, sie würde stecken bleiben. Dabei war sie glatt hineingeschlüpft.'],
  ['Blütenbesuch','Von Blüte zu Blüte','Ich erinnere mich noch an den winzigen rosa Fleck auf dem Flugbrett. Eine Biene hatte sich dort den Blütenstaub vom Rücken gestrichen. Ich hielt die Fingerspitze daneben.'],
  ['Ein Tropfen Wachs','Am Deckel','Ein kleiner Wachstropfen hielt den Deckel fest. Ich habe ihn zwischen den Fingern gerollt. Noch beim Abendessen rochen meine Hände nach Honig.'],
  ['Wintertraube','Hinter dem Holz','Am Flugloch regte sich nichts. Ich legte das Ohr an die Wand des Kastens. Hinter dem Holz summten die Bienen leise, dicht an dicht.'],
].map(([name,title,text],season)=>({
  id:'bee',key:'bee'+season,name,title,text,season,kind:'Bienen',place:'Bienenstock',
  label:'Am Bienenstock nachsehen',when:'Tagsüber · 07–19 Uhr',needs:[],
  matches:c=>c.season===season && c.hours>=7 && c.hours<19,
}))
const allFinds=[...finds,...bees]
const byKey = Object.fromEntries(allFinds.map(f=>[f.key,f]))
export const findEntries = Object.fromEntries(allFinds.map(f=>[f.key,[f.title,f.text,f.kind,f.place,f.name]]))

function originalFlower(j,season) {
  return j.herb!==undefined && calendar(j.herb).season===season
}

// A first catch records the time, not which of these places it came from.
export const fishingPlace='Fischersteg oder Ruderboot'
export const fishingSites=['Fischersteg','Ruderboot']

export function album(j,season,built) {
  const fish = [season*2,season*2+1].map(i=>({
    key:fishKey(i), name:species[i], id:'fish', kind:'Fische', place:fishingPlace, season,
    when:i%2?'Ebbe oder Niedrigwasser · 01–13 Uhr':'Flut oder Hochwasser · 13–01 Uhr', matches:c=>c.fish===i,
  }))
  return [...fish,...finds.filter(f=>f.season===season).map(f=>
    f.id==='bloom' && originalFlower(j,season) ? {...f,key:'herb',when:'Erste Blüte aus Kapitel III · Tag und Nacht · Alle Gezeiten'} : f),
    ...(built?.hive!==undefined?[bees[season]]:[])]
}

export function completePage(j,season) {
  if (j[fishKey(2*season)]===undefined || j[fishKey(2*season+1)]===undefined) return false
  return rows.every(row=>j[row.id+season]!==undefined || (row.id==='bloom' && originalFlower(j,season)))
}

// The saved dates of prerequisites are the starting point, including those
// from old saves. A trace never advances the following search by itself.
function searchStart(j,find,built) {
  if (find.id==='bee') return built?.hive
  if (find.id==='bloom' && originalFlower(j,find.season)) return
  if (find.id==='fish' || find.needs.some(k=>j[k]===undefined)) return
  return Math.max(...find.needs.map(k=>j[k]))
}

// A fixed prerequisite date gives the same first window on every frame.
const windows=new WeakMap()
export function firstTrace(j,find,built) {
  const start=searchStart(j,find,built)
  if(start===undefined) return
  const cached=windows.get(find)
  if(cached?.start===start) return cached.at
  const at=nextWindow(start,find.matches)
  windows.set(find,{start,at})
  return at
}

export function pendingFinds(state,id) {
  const j=state.journal??{}, pending=[]
  for(let season=0;season<4;season++) {
    const find=byKey[id+season]
    if(j[find.key]===undefined && firstTrace(j,find,state.built)<=state.elapsed) pending.push(find)
  }
  return pending
}

export function stoveDream(state,date=calendar(state.elapsed)) {
  const dreams=pendingFinds(state,'sleep')
  return dreams.find(f=>f.season===date.season) ?? dreams[0]
}

function seenAt(j,find,at,built) {
  const first=firstTrace(j,find,built)
  if (first<=at) return find.matches(calendar(at)) ? at : first
}

export function collectFind(state,key,inside,answer) {
  const j=state.journal??{}
  if (!Object.hasOwn(byKey,key) || j[key]!==undefined) return false
  const find=byKey[key]
  if (inside!==!!find.inside) return false
  if (find.id==='sleep' && answer!==find.season) return false
  const seen=seenAt(j,find,state.elapsed,state.built)
  if (seen===undefined) return false
  state.journal=j
  if (seen!==state.elapsed) j[traceKey(key)]=seen
  j[key]=state.elapsed
  return true
}

export function restoreFinds(j,saved,valid,built) {
  for (const find of allFinds) {
    const {key}=find, at=saved?.[key]
    if (!valid(at)) continue
    const seen=seenAt(j,find,at,built)
    if (seen===undefined) continue
    if (seen!==at) {
      if (saved[traceKey(key)]!==seen) continue
      j[traceKey(key)]=seen
    }
    j[key]=at
  }
}

export function albumStatus(state) {
  const j=state.journal??{}
  return seasons.map((_,season)=>{
    const slots=album(j,season,state.built)
    const missing=slots.filter(f=>j[f.key]===undefined)
    const traces=missing.map(f=>firstTrace(j,f,state.built)).filter(at=>at<=state.elapsed)
    return { count:slots.length-missing.length, traces }
  })
}
