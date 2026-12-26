const minute=60000

const lanternFurniture = {
  paddedSeat: { name:'Gepolsterter Hocker', duration:20*minute, price:{wood:4000,coins:6000} },
  lectern: { name:'Beobachtungspult', duration:60*minute, price:{wood:12000,coins:18000} },
  scopeMount: { name:'Fernrohrhalterung', duration:120*minute, price:{wood:8000,coins:24000} },
  wovenMat: { name:'Geflochtener Läufer', duration:30*minute, price:{wood:2000,fish:4000,coins:8000} },
  catPad: { name:'Katzenpolster', duration:15*minute, price:{wood:2000,fish:1000,coins:4000} },
  brassRail: { name:'Messinggeländer', duration:180*minute, price:{wood:10000,coins:30000} },
}
export const lanternPieces=Object.keys(lanternFurniture)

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
