const minute=60000

const lanternFurniture = {
  paddedSeat: { name:'Gepolsterter Hocker', duration:20*minute, price:{wood:4000,coins:6000} },
  lectern: { name:'Beobachtungspult', duration:60*minute, price:{wood:12000,coins:18000} },
  scopeMount: { name:'Fernrohrhalterung', duration:120*minute, price:{wood:8000,coins:24000} },
  wovenMat: { name:'Geflochtener Läufer', duration:30*minute, price:{wood:2000,fish:4000,coins:8000} },
  catPad: { name:'Katzenpolster', duration:15*minute, price:{wood:2000,fish:1000,coins:4000} },
  brassRail: { name:'Messinggeländer', duration:180*minute, price:{wood:10000,coins:30000} },
  towerChair: { name:'Grüner Lesesessel', duration:40*minute, price:{wood:4400,fish:1600,coins:7400}, support:'paddedSeat' },
  towerThrow: { name:'Karierte Wolldecke', duration:15*minute, price:{fish:1800,coins:2900}, support:'towerChair' },
  towerRug: { name:'Runder Wollteppich', duration:20*minute, price:{fish:2400,coins:4600} },
  slippers: { name:'Hausschuhe', duration:5*minute, price:{fish:600,coins:900} },
  teaTable: { name:'Runder Beistelltisch', duration:20*minute, price:{wood:2400,coins:3500} },
  teaLight: { name:'Kleine Sturmlaterne', duration:20*minute, price:{wood:500,coins:3900}, support:'teaTable' },
  towerCup: { name:'Teetasse mit Untertasse', duration:5*minute, price:{fish:400,coins:850}, support:'teaTable' },
  towerBooks: { name:'Bücherstapel', duration:10*minute, price:{wood:650,coins:1400}, support:'teaTable' },
  towerBasket: { name:'Geflochtener Katzenkorb', duration:15*minute, price:{wood:1400,fish:600,coins:2300}, support:'catPad' },
  towerYarn: { name:'Wollknäuel', duration:5*minute, price:{fish:400,coins:650}, support:'towerBasket' },
  chartDesk: { name:'Kartentisch mit Schubladen', duration:40*minute, price:{wood:5300,coins:7600}, support:'lectern' },
  deskChart: { name:'Seekarte mit Kurslinie', duration:10*minute, price:{wood:400,coins:1450}, support:'chartDesk' },
  deskJournal: { name:'Ledergebundenes Logbuch', duration:15*minute, price:{wood:700,fish:400,coins:1950}, support:'chartDesk' },
  deskLamp: { name:'Grüne Schreibtischlampe', duration:25*minute, price:{wood:1000,coins:4500}, support:'chartDesk' },
  deskQuill: { name:'Schreibfeder und Tintenfass', duration:5*minute, price:{wood:250,coins:850}, support:'chartDesk' },
  deskCompass: { name:'Taschenkompass', duration:10*minute, price:{wood:300,coins:1900}, support:'chartDesk' },
  chartCase: { name:'Kartenköcher mit Seekarten', duration:15*minute, price:{wood:1200,coins:1800} },
  towerShelf: { name:'Niedriges Bücherregal', duration:30*minute, price:{wood:4300,coins:5800} },
  towerShip: { name:'Kleiner Modellsegler', duration:25*minute, price:{wood:1800,fish:400,coins:3200}, support:'towerShelf' },
  towerPhoto: { name:'Gerahmtes Foto', duration:5*minute, price:{wood:350,coins:750}, support:'towerShelf' },
  towerJug: { name:'Blumenkrug', duration:10*minute, price:{wood:400,coins:1200}, support:'towerShelf' },
  towerClock: { name:'Schiffsuhr', duration:35*minute, price:{wood:1400,coins:5500} },
  barometer: { name:'Messingbarometer', duration:30*minute, price:{wood:850,coins:4900} },
  towerHat: { name:'Südwester', duration:10*minute, price:{fish:950,coins:1250} },
  towerHerbs: { name:'Trockenblumen', duration:5*minute, price:{wood:100,fish:150,coins:500} },
  towerIvy: { name:'Hängender Efeu', duration:10*minute, price:{wood:400,fish:200,coins:750} },
  towerTools: { name:'Werkzeugkiste', duration:25*minute, price:{wood:2200,coins:3100} },
  coil: { name:'Aufgeschossenes Tau', duration:10*minute, price:{fish:950,coins:1100} },
  stairLight: { name:'Treppenlicht', duration:15*minute, price:{wood:500,coins:2100} },
  towerChains: { name:'Messingketten', duration:20*minute, price:{wood:300,coins:3300} },
  towerWeights: { name:'Seilzüge mit Gegengewichten', duration:25*minute, price:{wood:1100,fish:950,coins:2450} },
  polishingRoll: { name:'Gerolltes Poliertuch', duration:5*minute, price:{fish:350,coins:650} },
}
export const lanternPieces=Object.keys(lanternFurniture)

// Keep accessories on their supports, including multi-step upgrades such as
// the blanket on the chair made from the padded stool.
export function placePiece(pieces,key,shown) {
  const support=recipes[key].support
  if(shown && support && !pieces[support]?.shown) placePiece(pieces,support,true)
  pieces[key].shown=shown
  if(!shown) for(const child of lanternPieces) {
    if(recipes[child].support===key && pieces[child]?.shown) placePiece(pieces,child,false)
  }
}

export const recipes = {
  ...lanternFurniture,
  bench: { name: 'Werkbank', duration:60*minute, price: { wood: 32000, coins: 48000 } },
  curtains: { name: 'Leinenvorhänge', duration:15*minute, price: { fish: 8000, coins: 24000 } },
  rug: { name: 'Blauer Webteppich', duration:30*minute, price: { fish: 16000, coins: 36000 } },
  ship: { name: 'Modellschoner', duration:120*minute, price: { wood: 28000, coins: 42000 } },
  flowers: { name: 'Blumenkasten', duration:10*minute, price: { wood: 12000, coins: 18000 } },
  gramophone: { name: 'Grammophon', duration:60*minute, price: { wood: 9000, coins: 24000 } },
  easel: { name: 'Staffelei', duration:15*minute, price: { wood: 6000, coins: 8000 } },
  feeder: { name: 'Vogelhäuschen', duration:10*minute, price: { wood: 2400, coins: 3600 } },
  hammock: { name: 'Hängematte', duration:20*minute, price: { fish: 6000, coins: 8000 } },
  runner: { name: 'Sternenteppich', duration:20*minute, price: { fish: 4500, coins: 7200 } },
  drapes: { name: 'Nachtvorhang', duration:15*minute, price: { fish: 3000, coins: 5400 } },
  lamp: { name: 'Messinglampe', duration:30*minute, price: { wood: 1200, coins: 6400 } },
  picture: { name: 'Küstenbild', duration:5*minute, price: { wood: 1600, coins: 3200 } },
  nightstand: { name: 'Nachttisch', duration:45*minute, price: { wood: 5200, coins: 4500 } },
  rocker: { name: 'Schaukelstuhl', duration:60*minute, price: { wood: 8500, coins: 9600 } },
  basket: { name: 'Katzenkorb', duration:5*minute, price: { wood: 2200, fish: 1500, coins: 3200 } },
  binding: { name: 'Jahrgang binden', price: { wood: 4000, fish: 2000, coins: 12000 } },
}
export const furniture = ['curtains','rug','ship','flowers','gramophone','easel','feeder']
export const outdoor = ['hammock']
export const bedroomPieces = ['runner','drapes','lamp','picture','nightstand','rocker','basket']
export const pieces = [...furniture,...outdoor,...bedroomPieces,...lanternPieces]
