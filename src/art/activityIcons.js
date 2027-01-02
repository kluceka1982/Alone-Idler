import { ink, oak, brass, gold, cream, red, blue, pale, steel, silver, green, mint, wine, navy, plank, star, sea } from './iconPalette.js'
import { menuIcons } from './menuIcons.js'

function flame({poly}) {
  poly(red,6,23,5,11,10,14,16,1,19,12,24,7,27,19,23,25,11,25)
  poly(gold,8,21,11,14,13,17,16,7,19,18,24,13,22,23,13,25)
  poly(cream,12,23,16,14,20,23)
}

export function chair({rect,oval},fabric,shade) {
  oval(ink,16,10,11,9)
  oval(fabric,16,10,9,7)
  rect(shade,7,10,18,12)
  rect(fabric,9,9,14,9)
  rect(ink,3,17,26,10)
  rect(fabric,5,19,22,6)
  rect(gold,9,19,14,2)
  for(const x of [5,26]) {
    oval(ink,x,17,4)
    oval(fabric,x,17,3)
    rect(cream,x-1,15,3)
    rect(oak,x-1,26,3,4)
    rect(shade,x<16?11:19,10,2,2)
  }
}

export const activityIcons = {
  axe(p) {
    const {rect,poly,oval,line}=p
    rect(ink,3,19,23,11)
    rect(oak,5,19,19,10)
    for(const x of [7,15,21]) rect(brass,x,21,2,7)
    oval(ink,14,19,12,5)
    oval(brass,14,19,10,4)
    oval(cream,14,18,8,2)
    line(ink,10,13,26,1,5)
    line(brass,11,14,27,2,3)
    line(gold,11,14,27,2)
    poly(ink,2,10,11,2,19,11,15,19,9,22)
    poly(steel,5,10,11,5,17,11,14,17,10,19)
    poly(silver,7,13,14,8,17,11,14,17,10,19)
    line(cream,10,19,16,13)
    star(p,24,14,4,gold)
  },
  catch(p) {
    sea(p)
    const {ctx,rect}=p
    ctx.save()
    ctx.translate(-3,9)
    ctx.rotate(-.43)
    ctx.scale(.91,.91)
    menuIcons.fish(p)
    ctx.restore()
    rect(pale,4,8,3,3)
    rect(silver,9,4,2,2)
    rect(pale,27,18,3,3)
  },
  lantern({rect,oval,line,poly}) {
    oval(ink,16,7,7)
    oval(gold,16,7,5)
    oval(ink,16,7,3)
    rect(ink,6,8,21,22)
    rect(oak,8,10,17,18)
    rect(gold,10,13,13,12)
    poly(cream,12,24,16,14,21,24)
    for(const y of [9,26]) {
      rect(ink,4,y-1,25,6)
      rect(brass,6,y,21,3)
      rect(gold,6,y,20)
      rect(cream,9,y,8)
    }
    for(const d of [-1,1]) {
      rect(gold,15+13*d,18,3,2)
      line(cream,15+13*d,13,15+15*d,11,2)
      line(gold,15+13*d,23,15+15*d,25,2)
    }
  },
  campfire(p) {
    flame(p)
    for(const d of [-1,1]) {
      p.line(ink,13-10*d,21,13+10*d,26,5)
      p.line(brass,14-10*d,22,14+10*d,27,3)
      p.oval(cream,15+10*d,28,2)
    }
  },
  gull({poly,oval,rect}) {
    poly(ink,1,19,10,16,3,4,15,8,20,14,21,9,28,9,31,16,28,18,22,26,11,26,6,23,1,25)
    poly(silver,2,21,13,17,21,16,22,11,27,11,28,16,21,24,12,24)
    poly(steel,6,7,13,9,20,18,13,20)
    poly(cream,10,10,14,11,20,18,16,19)
    oval(ink,25,14,1)
    rect(gold,27,15,5,3)
    rect(brass,15,26,4,3)
  },
  lookout({rect,poly}) {
    poly(ink,6,31,10,10,22,10,26,31)
    poly(cream,8,30,11,11,21,11,24,30)
    poly(red,10,20,22,23,23,28,9,25)
    rect(ink,7,7,18,12)
    rect(gold,9,9,14,7)
    rect(cream,13,9,6,7)
    poly(ink,3,9,16,0,29,9)
    poly(red,6,8,16,2,26,8)
    for(const x of [4,10,20,26]) rect(ink,x,13,2,7)
    rect(brass,3,13,26,2)
    rect(ink,3,18,26,2)
    for(const x of [0,26]) rect(cream,x,10,6,2)
  },
  binoculars({rect,oval,poly}) {
    rect(brass,9,11,14,5)
    for(const x of [8,23]) {
      const a=x===8?11:20
      rect(ink,a-4,3,9,10)
      poly(steel,a-3,5,a+3,5,x+6,21,x-6,21)
      rect(gold,a-4,8,9,2)
      oval(ink,x,21,8)
      oval(gold,x,21,6)
      oval(navy,x,21,5)
      oval(pale,x-1,20,3)
      rect(cream,x-3,18,3,2)
    }
  },
  stars(p) {
    star(p,11,13,11,gold)
    star(p,11,13,6)
    star(p,23,22,8,pale)
    star(p,25,6,4)
    p.rect(silver,5,25,3,3)
  },
  harmonica({rect,line,oval}) {
    rect(ink,1,13,30,15)
    rect(brass,3,14,26,12)
    for(const y of [14,23]) {
      rect(silver,2,y,28,3)
      rect(steel,3,y+2,26)
    }
    for(let x=4;x<28;x+=4) rect(ink,x,17,2,5)
    line(gold,10,4,21,2,2)
    for(const x of [10,21]) {
      rect(gold,x,x===10?4:2,2,6)
      oval(cream,x-1,x===10?10:8,3,2)
    }
  },
  walk({rect,poly,line}) {
    for(const [x,y] of [[2,2],[11,8]]) {
      poly(ink,x,y,x+12,y,x+12,y+11,x+19,y+15,x+19,y+22,x,y+22)
      rect(oak,x+2,y+2,9,17)
      rect(brass,x+3,y+14,13,5)
      rect(gold,x+1,y+2,10,3)
      line(brass,x+9,y+12,x+15,y+16,2)
      rect(gold,x+1,y+18,16,2)
      for(const b of [7,10]) rect(cream,x+6,y+b,5)
    }
  },
  carve({poly,line,rect,oval}) {
    poly(ink,1,22,14,7,31,2,19,18,7,30)
    poly(steel,13,10,29,5,17,17)
    poly(silver,17,13,29,5,17,17)
    line(oak,4,23,13,12,5)
    line(brass,4,23,13,12,2)
    for(const x of [7,13]) rect(cream,x,30-x,2,2)
    for(const x of [19,26]) oval(gold,x,x===19?26:22,3,2)
  },
  blossoms({rect,oval}) {
    rect(green,15,12,3,18)
    oval(mint,21,24,5,3)
    oval(green,10,22,6,3)
    for(const [x,y] of [[16,6],[9,11],[23,11],[12,16],[20,16]]) oval(red,x,y,5)
    oval(gold,16,11,5)
    oval(cream,15,10,3)
  },
  shower({rect,line,poly}) {
    poly(ink,1,14,16,2,31,14,31,17,1,17)
    poly(red,2,13,16,4,30,13)
    rect(gold,2,13,28,2)
    for(let x=6;x<31;x+=7) {
      line(blue,x,19,x-3,26,3)
      line(pale,x,20,x-2,25,2)
    }
  },
  warm(p) {
    p.rect(ink,4,5,24,22)
    p.rect(wine,6,7,20,18)
    flame(p)
    for(const x of [8,15,22]) p.rect(ink,x,9,2,15)
    for(const y of [4,24]) plank(p,2,y,28)
  },
  paw({oval}) {
    for(const [x,y,r] of [[5,13,3],[12,7,3],[20,7,3],[27,13,3],[16,21,7],[11,24,4],[21,24,4]]) {
      oval(ink,x,y,r+1)
      oval(brass,x,y,r)
      oval(gold,x,y-1,r-1)
      oval(cream,x-1,y-2,1)
    }
  },
  write({poly,line,rect}) {
    rect(ink,2,18,14,12)
    rect(blue,4,20,10,8)
    rect(pale,5,22,3,5)
    rect(brass,3,17,12,4)
    poly(gold,11,19,14,9,23,3,30,2,26,12,19,17)
    poly(cream,11,19,14,9,23,3,30,2)
    line(oak,9,22,25,6,2)
  },
  letters({rect,line,oval}) {
    rect(ink,1,5,30,23)
    rect(cream,3,7,26,19)
    for(const x of [3,27]) {
      line(brass,x,24,15,15)
      line(oak,x,7,15,17,2)
    }
    oval(wine,16,18,5)
    oval(red,16,17,4)
    rect(gold,14,15,4,3)
  },
  chart({poly,line,rect}) {
    poly(cream,2,4,11,7,21,3,30,6,30,28,21,25,11,29,2,26)
    for(const x of [10,20]) rect(brass,x,7,2,18)
    line(blue,5,21,16,14,3)
    line(blue,16,14,24,16,3)
    rect(red,22,9,5,4)
  },
  watch({rect,oval}) {
    rect(ink,2,2,28,28)
    rect(brass,3,3,26,26)
    rect(blue,5,5,22,22)
    oval(cream,21,10,3)
    rect(navy,5,19,22,8)
    rect(pale,6,21,7,2)
    rect(pale,19,24,5)
    rect(oak,15,4,2,24)
    rect(oak,4,14,24,2)
  },
  doze(p) { chair(p,red,wine) },
  seat(p) {
    for(const x of [6,23]) {
      p.rect(ink,x,6,5,23)
      p.rect(oak,x+1,7,3,21)
    }
    for(const y of [4,11,18]) {
      plank(p,2,y,28,7)
      for(const x of [7,24]) p.rect(cream,x,y+2,2,2)
    }
  },
  pipe({rect,line,oval}) {
    line(ink,2,12,16,22,5)
    line(brass,3,13,17,23,3)
    line(gold,3,13,17,23)
    oval(ink,22,21,7)
    rect(ink,14,12,16,10)
    oval(oak,22,20,6)
    rect(brass,16,14,12,7)
    rect(oak,17,14,10,3)
    rect(red,19,14,6,2)
    line(silver,21,10,24,7,2)
    line(silver,24,7,21,2,2)
  },
  tea({rect,line}) {
    rect(gold,20,13,10,10)
    rect(ink,21,15,7,5)
    rect(ink,3,10,21,18)
    rect(blue,5,12,17,14)
    rect(gold,4,11,19,4)
    rect(oak,6,11,15,2)
    rect(pale,6,15,3,9)
    rect(navy,18,15,4,11)
    for(const x of [9,15]) line(silver,x,7,x+2,2,2)
  },
  read({poly,line,rect}) {
    rect(wine,1,6,30,22)
    for(const s of [-1,1]) {
      poly(cream,16,9,16+6*s,5,16+13*s,5,16+13*s,23,16+6*s,23,16,26)
      for(const y of [10,14,18]) line(oak,16+s*3,y+1,16+s*10,y)
    }
    rect(brass,15,9,2,17)
    rect(red,20,5,3,12)
  },
}
