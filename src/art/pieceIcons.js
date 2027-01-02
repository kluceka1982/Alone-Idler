import { ink, oak, brass, gold, cream, red, blue, pale, steel, silver, green, mint, wine, navy, plank, star, dial } from './iconPalette.js'
import { activityIcons, chair } from './activityIcons.js'
import { menuIcons } from './menuIcons.js'

function curtains({rect,poly},cloth,light) {
  rect(brass,1,2,30,3)
  for(const d of [-1,1]) {
    const x=16+d*13
    poly(ink,x,4,16,4,x-5*d,17,x-9*d,30,x,30)
    poly(cloth,x-d,4,16+d*2,4,x-4*d,17,x-7*d,29,x-d,29)
    poly(light,x-d,4,x-6*d,4,x-2*d,17)
    rect(gold,x-3*d-4,16,8,3)
  }
}

function rug(p,colour,edge) {
  for(const [i,c] of [ink,brass,edge,colour].entries()) p.rect(c,i+1,i+5,30-i*2,22-i*2)
  for(const x of [8,16,24]) star(p,x,16,x===16?6:4,cream)
  for(const x of [3,27]) for(let y=8;y<26;y+=4) p.rect(gold,x,y,2,2)
}

function ship({rect,poly},sail) {
  rect(brass,14,2,2,22)
  rect(red,16,2,7,3)
  poly(cream,13,5,13,20,1,20)
  poly(sail,17,6,29,20,17,20)
  poly(ink,0,21,32,21,26,29,6,29)
  poly(oak,3,22,29,22,25,27,7,27)
  rect(gold,3,22,26,2)
  rect(blue,8,29,16,2)
}

function painting({rect,oval,poly},sky) {
  rect(ink,1,5,30,22)
  rect(gold,2,6,28,20)
  rect(oak,3,7,26,18)
  rect(sky,5,9,22,14)
  oval(cream,20,13,3)
  rect(blue,5,17,22,6)
  poly(green,5,11,14,16,17,22,5,23)
  rect(silver,18,19,7)
}

function basket({oval,poly,rect},cloth) {
  poly(ink,1,14,31,14,26,29,6,29)
  poly(oak,3,15,29,15,25,27,7,27)
  for(const x of [9,15,21]) rect(brass,x,18,3,9)
  oval(ink,16,14,15,8)
  oval(gold,16,14,13,6)
  oval(cloth,16,14,11,4)
  rect(cream,10,11,8,2)
}

function lamp({rect,poly,oval},shade) {
  rect(brass,14,9,4,19)
  rect(cream,14,13,1,13)
  oval(oak,16,27,10,3)
  oval(gold,16,26,8,2)
  poly(ink,8,2,24,2,30,17,2,17)
  poly(shade,9,4,23,4,27,15,5,15)
  poly(cream,11,4,14,4,13,14,8,14)
  rect(brass,4,15,24,2)
  rect(gold,22,17,2,5)
}

function drawers(p,width) {
  const x=16-width/2
  for(const a of [x+2,27-x]) p.rect(oak,a,15,3,15)
  plank(p,x-2,4,width+4)
  for(const y of [9,17]) {
    plank(p,x,y,width,9)
    p.rect(gold,13,y+3,6,3)
  }
}

function flowers({rect,oval,line},inJug) {
  for(const [x,y,c] of [[6,9,red],[16,5,gold],[25,10,cream]]) {
    line(green,x,y,inJug?15:x,20,3)
    oval(c,x,y,5)
    oval(brass,x,y,2)
  }
  if(inJug) {
    oval(gold,24,21,6)
    oval(ink,24,21,4)
    oval(blue,15,23,9,7)
    rect(pale,10,19,4,8)
    rect(cream,7,15,16,3)
  } else {
    rect(wine,4,18,24,10)
    rect(red,6,18,20,8)
    rect(gold,2,17,28,3)
  }
}

function clock(p,barometer) {
  dial(p,16,16,15)
  for(const [x,y] of [[15,6],[15,24],[6,15],[24,15]]) p.rect(oak,x,y,2,2)
  if(barometer) {
    p.oval(blue,11,11,3,2)
    p.oval(brass,21,11,3)
    p.line(red,13,19,19,10,3)
  } else {
    p.line(navy,15,15,15,8,3)
    p.line(navy,15,15,21,18,3)
  }
  p.oval(ink,16,16,2)
}

export const pieceIcons = {
  bench:menuIcons['menu-bench'],
  curtains(p) { curtains(p,brass,cream) },
  drapes(p) { curtains(p,navy,blue) },
  rug(p) { rug(p,blue,navy) },
  runner(p) { rug(p,red,wine) },
  wovenMat(p) { rug(p,oak,gold) },
  ship(p) { ship(p,pale) },
  towerShip(p) { ship(p,red) },
  flowers(p) { flowers(p,false) },
  towerJug(p) { flowers(p,true) },
  picture(p) { painting(p,pale) },
  towerPhoto(p) { painting(p,brass) },
  lamp(p) { lamp(p,gold) },
  deskLamp(p) { lamp(p,green) },
  basket(p) { basket(p,red) },
  towerBasket(p) { basket(p,blue) },
  nightstand(p) { drawers(p,20) },
  chartDesk(p) { drawers(p,28) },
  towerChair(p) { chair(p,green,navy) },
  towerClock(p) { clock(p,false) },
  barometer(p) { clock(p,true) },
  deskJournal:menuIcons['menu-ledger'],
  towerBooks:menuIcons['menu-volumes'],
  deskChart:activityIcons.chart,
  deskQuill:activityIcons.write,
  teaLight:activityIcons.lantern,
  towerCup(p) {
    activityIcons.tea(p)
    p.rect(cream,2,27,27,2)
  },
  gramophone(p) {
    plank(p,3,21,26,9)
    p.oval(ink,13,19,10,3)
    p.oval(steel,13,18,7,2)
    p.line(brass,23,18,23,12,3)
    p.poly(brass,7,3,25,10,26,15,8,17)
    p.oval(gold,8,10,6,9)
    p.oval(oak,8,10,4,7)
    p.rect(cream,6,4,2,5)
  },
  easel(p) {
    for(const x of [3,26]) p.line(brass,x,28,14,1,3)
    painting(p,navy)
    plank(p,1,22,30)
  },
  feeder(p) {
    p.rect(oak,14,10,4,21)
    p.rect(brass,7,10,18,13)
    p.oval(ink,16,15,4)
    p.poly(red,1,12,16,1,31,12)
    plank(p,4,20,24)
  },
  hammock({line,poly}) {
    for(const x of [2,27]) line(brass,x,4,x,26,3)
    poly(cream,3,9,16,16,29,9,23,23,11,23)
    poly(red,4,10,16,17,28,10,22,20,10,20)
    poly(blue,7,17,16,21,25,17,21,25,11,25)
  },
  rocker(p) {
    p.line(brass,4,2,10,24,4)
    p.line(oak,21,13,24,24,4)
    plank(p,7,15,21,6)
    p.rect(gold,7,10,17,3)
    for(const x of [2,27]) p.line(brass,x,24,14,28,3)
  },
  paddedSeat(p) {
    for(const x of [7,21]) p.rect(brass,x,12,4,17)
    plank(p,4,13,24,6)
    p.oval(wine,16,11,14,6)
    p.oval(red,16,9,12,5)
    p.rect(cream,9,6,9,2)
  },
  lectern(p) {
    p.rect(brass,13,12,6,17)
    plank(p,5,25,22)
    p.poly(gold,6,3,26,3,31,20,1,20)
    p.poly(cream,8,5,24,5,27,16,5,16)
    for(const y of [8,12]) p.rect(steel,10,y,12)
    plank(p,1,17,30)
  },
  scopeMount({line,oval}) {
    for(const x of [5,15,25]) line(brass,15,13,x,28,3)
    line(ink,2,15,22,3,8)
    line(blue,3,16,23,4,6)
    line(pale,3,16,23,4,2)
    oval(gold,24,7,6)
    oval(navy,25,7,4,5)
    oval(pale,26,6,2,3)
  },
  catPad({oval,rect}) {
    oval(wine,16,18,15,9)
    oval(red,16,16,14,8)
    oval(cream,16,17,4,3)
    for(const x of [11,16,21]) rect(gold,x-1,11,3,3)
  },
  brassRail({rect,oval}) {
    for(const x of [4,12,20,28]) {
      rect(brass,x-2,6,4,23)
      rect(gold,x-2,6,2,21)
      oval(cream,x,6,3)
    }
    for(const y of [8,21]) rect(gold,1,y,30,3)
  },
  towerThrow({rect}) {
    rect(wine,4,3,24,24)
    for(const a of [7,17]) {
      rect(red,4,a,24,5)
      rect(brass,a,3,5,24)
      rect(cream,a,3,1,24)
      rect(gold,4,a,24)
    }
    for(let x=5;x<28;x+=5) rect(gold,x,26,3,4)
  },
  towerRug({oval}) {
    for(const [i,c] of [ink,brass,wine,cream,red].entries()) oval(c,16,16,15-i*2,11-i*2)
  },
  slippers({oval,rect}) {
    for(const [x,y] of [[9,11],[23,14]]) {
      oval(oak,x,y+4,7,12)
      oval(cream,x,y+4,5,10)
      oval(red,x,y-3,6,6)
      rect(gold,x-5,y,11,3)
    }
  },
  teaTable({oval,rect}) {
    rect(oak,13,11,6,16)
    rect(gold,14,12,2,14)
    oval(oak,16,27,10,3)
    oval(brass,16,26,8,2)
    oval(oak,16,12,15,8)
    oval(brass,16,9,15,6)
    oval(gold,16,8,12,4)
  },
  towerYarn({oval,line}) {
    oval(wine,14,15,13)
    oval(red,14,14,12)
    for(let x=4;x<=12;x+=4) line(gold,x,20,x+9,6,2)
    line(cream,11,8,24,21,2)
    line(brass,18,24,29,28,2)
  },
  deskCompass(p) {
    dial(p,16,16,14)
    p.poly(red,23,7,19,18,13,14)
    p.poly(navy,13,14,19,18,9,25)
    p.oval(ink,16,16,2)
  },
  chartCase({rect,line,oval}) {
    for(const x of [9,15,21]) {
      line(cream,x,5,x<16?14:18,16,4)
      oval(gold,x+1,x===15?3:6,3,2)
    }
    rect(oak,8,12,17,18)
    rect(brass,10,12,5,17)
    for(const y of [11,25]) rect(gold,7,y,19,3)
  },
  towerShelf(p) {
    p.rect(oak,3,6,26,21)
    for(const [i,c] of [red,gold,green,cream,blue].entries()) {
      const x=6+i*4
      p.rect(c,x,9+i%3*2,4,15-i%3*2)
      p.rect(ink,x,18,3,2)
    }
    for(const y of [3,24]) plank(p,1,y,30)
  },
  towerHat({oval,rect,poly}) {
    poly(brass,7,12,24,12,30,28,18,26)
    oval(gold,15,15,11,10)
    rect(oak,5,15,21,4)
    oval(gold,15,20,14,3)
    rect(cream,9,9,6,2)
  },
  towerHerbs({oval,line,rect}) {
    for(const x of [6,15,24]) {
      line(green,x,21,15,3,3)
      oval(brass,x,21,4,6)
      oval(gold,x,19,3,4)
    }
    rect(red,10,7,12,3)
  },
  towerIvy({line,rect,oval}) {
    for(const x of [7,16,25]) {
      line(gold,x,10,16,1,2)
      for(let y=15;y<(x===16?30:24);y+=5) oval(y%2?mint:green,x+y%2*3-2,y,4,3)
    }
    rect(oak,5,9,22,6)
    rect(brass,4,9,24,3)
  },
  towerTools(p) {
    menuIcons['menu-hammer'](p)
    plank(p,2,17,28,13)
    p.rect(gold,13,19,6,7)
  },
  coil({oval,line}) {
    for(const r of [14,10,6]) {
      oval(oak,16,16,r,r-3)
      oval(gold,16,15,r-1,r-4)
      oval(ink,16,15,r-3,Math.max(1,r-6))
    }
    line(brass,4,13,26,24,3)
  },
  stairLight(p) {
    p.rect(brass,3,3,4,26)
    p.rect(oak,5,24,21,4)
    dial(p,18,15,12,gold)
    p.oval(cream,18,15,6)
  },
  towerChains({oval}) {
    for(const x of [9,23]) for(const y of [6,16,26]) {
      oval(gold,x,y,6,5)
      oval(ink,x,y,3,3)
      oval(brass,x,y-4,2,3)
    }
  },
  towerWeights({rect,oval}) {
    for(const [x,y] of [[9,13],[22,19]]) {
      rect(gold,x-1,2,3,y)
      oval(brass,x,y,4)
      rect(steel,x-5,y,11,10)
      rect(silver,x-4,y,3,9)
      rect(gold,x-5,y+7,11,3)
    }
  },
  polishingRoll({oval,rect}) {
    rect(blue,3,4,21,18)
    rect(pale,4,6,20,5)
    rect(cream,2,20,27,7)
    oval(navy,23,13,8,9)
    oval(silver,23,13,6,7)
    oval(blue,23,13,4,4)
    oval(pale,23,13,2)
  },
}
