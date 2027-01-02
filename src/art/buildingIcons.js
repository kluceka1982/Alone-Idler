import { ink, oak, brass, gold, cream, red, blue, pale, steel, silver, green, mint, wine, navy, plank, star, dial, sea } from './iconPalette.js'
import { destinationIcons } from './destinations.js'

function jetty(p,rope) {
  const {rect,line}=p
  if(rope) for(const x of [4,26]) line(cream,x,7,15,12,2)
  for(const x of rope?[3,25]:[3,14,25]) {
    rect(ink,x-1,6,6,22)
    rect(oak,x,7,4,19)
    rect(brass,x,7,2,18)
    rect(gold,x,7,4,3)
  }
  plank(p,1,14,30,7)
  sea(p)
}

function shed(p,c=red) {
  const {rect,poly}=p
  rect(ink,4,12,24,17)
  rect(oak,6,13,20,14)
  for(const x of [7,12,17,22]) rect(brass,x,13,2,14)
  poly(ink,0,14,16,2,32,14,32,16,0,16)
  poly(c,2,14,16,4,30,14)
  p.line(gold,3,13,15,4,2)
  rect(cream,13,10,6,3)
}

function bed(p,colour) {
  const {rect,line,oval}=p
  for(const [x,y] of [[7,9],[16,5],[25,10]]) {
    rect(green,x-1,y,3,21-y)
    line(mint,x-4,y+6,x-1,y+9,3)
    line(green,x+1,y+6,x+3,y+4,3)
    oval(colour,x,y,4)
    oval(cream,x-1,y-1,1)
  }
  plank(p,2,20,28,9)
  for(const x of [6,23]) rect(gold,x,23,2,4)
}

function stone({poly,rect},x,y) {
  poly(ink,x,y+9,x+1,y+2,x+7,y,x+11,y+4,x+11,y+9)
  poly(steel,x+1,y+8,x+2,y+3,x+7,y+1,x+10,y+5,x+9,y+8)
  rect(silver,x+3,y+3,5,2)
}

export const buildingIcons = {
  pier(p) { jetty(p,false) },
  landing(p) { jetty(p,true) },
  chartroom: destinationIcons['place-chartroom'],
  lens(p) {
    dial(p,16,16,15,navy)
    p.oval(blue,16,16,9)
    p.oval(pale,15,15,7)
    p.oval(blue,16,16,4)
    p.line(cream,8,15,15,8,3)
    p.line(silver,17,24,23,18,2)
  },
  store(p) {
    const {rect,line}=p
    rect(ink,2,6,28,24)
    for(const y of [10,16,22]) {
      rect(oak,4,y,24,5)
      rect(brass,4,y,24)
    }
    for(const x of [4,24]) rect(brass,x,8,4,20)
    line(ink,6,24,22,10,4)
    line(gold,6,23,22,9,3)
    plank(p,1,3,30,7)
    for(const x of [5,24]) rect(cream,x,5,3,2)
  },
  oil({rect,poly,line}) {
    line(ink,10,14,3,4,5)
    line(gold,11,14,4,5,3)
    rect(brass,1,3,7,3)
    rect(pale,16,2,12,12)
    rect(ink,19,5,6,7)
    rect(brass,12,4,6,8)
    rect(gold,11,4,8,2)
    rect(ink,6,10,24,20)
    rect(navy,8,12,20,16)
    rect(blue,9,13,15,14)
    rect(pale,10,14,2,11)
    for(const y of [11,27]) {
      rect(brass,7,y,22,2)
      rect(cream,9,y,13)
    }
    poly(ink,18,13,23,21,22,24,18,26,14,24,13,21)
    poly(gold,18,15,21,20,21,23,18,24,15,23,15,20)
  },
  barrel({rect,oval}) {
    oval(ink,16,26,12,4)
    rect(ink,4,8,25,19)
    rect(oak,6,8,21,19)
    for(const x of [7,13,19]) rect(brass,x,10,3,17)
    for(const y of [13,22]) {
      rect(steel,4,y,25,4)
      rect(silver,5,y,19,2)
    }
    oval(ink,16,8,12,5)
    oval(gold,16,8,10,4)
    oval(blue,16,8,8,3)
    rect(pale,11,7,8,2)
  },
  vane({rect,poly,oval}) {
    rect(ink,13,4,6,26)
    rect(brass,14,4,4,25)
    rect(cream,14,6,1,20)
    oval(gold,16,5,4)
    rect(gold,4,12,20,4)
    poly(red,1,6,10,10,10,18,1,22,4,14)
    poly(gold,20,6,32,14,20,22)
    rect(cream,10,12,15)
    rect(oak,8,26,16,4)
  },
  garden(p) { bed(p,red) },
  herbs(p) { bed(p,mint) },
  greenhouse({poly,rect,line}) {
    poly(ink,1,13,16,1,31,13,31,29,1,29)
    poly(blue,3,13,16,3,29,13,29,27,3,27)
    for(const x of [4,19]) line(pale,x,21,x+5,16,2)
    rect(green,3,23,26,4)
    for(const x of [3,14,26]) rect(gold,x,13,3,15)
    for(const y of [12,26]) rect(brass,1,y,30,3)
    for(const x of [1,28]) line(cream,x,12,15,2,2)
  },
  arbor(p) {
    shed(p,green)
    p.rect(navy,9,16,14,13)
    plank(p,6,19,20)
    plank(p,4,24,24)
  },
  hive(p) {
    for(const y of [9,15,21]) {
      plank(p,5,y,22,8)
      p.rect(gold,7,y+2,18,3)
    }
    p.poly(ink,1,11,16,1,31,11)
    p.poly(red,4,10,16,3,28,10)
    p.rect(ink,12,22,8,4)
    p.rect(cream,9,26,14,2)
  },
  wall(p) {
    for(const [x,y] of [[6,10],[16,10],[1,18],[11,18],[21,18]]) stone(p,x,y)
    p.rect(mint,3,26,26,3)
    p.oval(red,9,8,4)
    p.oval(cream,9,8,2)
  },
  nets(p) {
    shed(p,blue)
    p.rect(navy,8,15,16,12)
    for(const x of [7,12,17]) {
      p.line(pale,x,15,x+7,26,2)
      p.line(silver,x+7,15,x,26)
    }
  },
  smokehouse(p) {
    shed(p,wine)
    p.rect(ink,11,17,10,12)
    p.rect(red,13,20,6,7)
    p.rect(gold,15,22,3,5)
    p.rect(brass,22,6,5,6)
    for(const [x,y] of [[24,3],[27,1]]) p.oval(silver,x,y,3,1)
  },
  boathouse(p) {
    shed(p,red)
    p.rect(navy,8,15,16,12)
    p.poly(gold,9,19,23,19,20,24,12,24)
    sea(p)
  },
  depot(p) {
    shed(p,blue)
    for(const x of [1,13]) {
      plank(p,x,19,13,11)
      p.line(gold,x+2,26,x+9,21,2)
    }
  },
  rowboat(p) {
    sea(p)
    p.poly(ink,0,12,31,12,27,22,21,25,8,25)
    p.poly(oak,3,14,29,14,25,21,20,23,9,23)
    p.rect(gold,3,14,26,3)
    p.line(ink,7,4,23,22,4)
    p.line(cream,8,5,24,23,2)
    p.line(brass,20,19,25,24,4)
  },
  fogBell({oval,rect,poly}) {
    oval(brass,16,26,4)
    oval(gold,16,5,4)
    poly(ink,2,26,7,18,8,9,16,4,24,9,25,18,30,26)
    poly(brass,5,24,9,18,10,10,16,6,22,10,23,18,27,24)
    poly(gold,8,22,11,11,16,7,20,10,20,21)
    rect(cream,12,11,3,8)
    rect(gold,3,23,26,3)
    for(const x of [1,28]) rect(cream,x,10,3,7)
  },
  observatory(p) {
    p.oval(ink,15,17,13,14)
    p.oval(blue,15,17,11,12)
    p.oval(pale,13,16,7,10)
    p.rect(ink,2,17,27,13)
    p.rect(oak,4,19,23,9)
    p.rect(gold,2,17,27,3)
    for(const x of [7,14,21]) p.rect(cream,x,22,3,5)
    p.line(ink,14,10,24,3,6)
    p.line(brass,15,11,25,4,4)
    star(p,26,5,5)
  },
  breakwater(p) {
    for(const [x,y] of [[4,10],[14,8],[1,17],[11,16],[21,16]]) stone(p,x,y)
    sea(p)
    p.line(pale,25,14,28,8,2)
    p.rect(silver,23,6,2,4)
  },
  buoy(p) {
    sea(p)
    p.poly(ink,3,24,10,12,22,12,29,24)
    p.poly(red,6,23,11,14,21,14,26,23)
    p.rect(cream,10,17,12,3)
    p.rect(ink,10,3,12,12)
    p.rect(gold,12,5,8,8)
    p.rect(cream,14,6,4,6)
    for(const x of [2,24]) p.rect(gold,x,8,6,2)
  },
  raft(p) {
    sea(p)
    p.rect(oak,14,2,3,21)
    p.poly(cream,13,3,13,18,2,18)
    p.poly(red,18,5,29,17,18,17)
    plank(p,1,19,30,7)
    for(const x of [5,12,19,26]) {
      p.oval(oak,x,23,4)
      p.oval(gold,x,23,3)
      p.oval(brass,x,23,1)
    }
  },
}
