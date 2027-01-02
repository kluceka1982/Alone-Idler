// Menu headings and toolbar buttons share the same 32-pixel artwork.
import { ink, oak, brass, gold, cream, red, blue, pale, steel, silver } from './iconPalette.js'

function log({poly,oval,line,rect},x,y) {
  poly(ink,x-4,y-5,x+6,y-12,x+11,y-12,x+14,y-8,x+14,y-3,x+4,y+5)
  poly(oak,x-2,y-5,x+6,y-10,x+10,y-10,x+12,y-7,x+12,y-4,x+3,y+3)
  line('#6c3426',x+4,y,x+10,y-5,2)
  line(brass,x,y-5,x+7,y-10,2)
  line('#ffbc6c',x+1,y-5,x+7,y-9)
  line('#c87940',x+6,y-3,x+10,y-6)
  oval(ink,x,y,6)
  oval(brass,x,y,5)
  oval('#ffd18c',x,y-1,4)
  oval(oak,x,y,2)
  rect('#ffb865',x,y)
  line(cream,x-3,y-3,x-1,y-4,2)
}

function speaker({rect,poly}) {
  poly(ink,1,9,7,9,17,1,17,31,7,23,1,23)
  poly(brass,2,11,8,11,15,5,15,27,8,21,2,21)
  poly(gold,8,11,15,5,15,22,8,18)
  rect(cream,13,7,2,16)
  rect(oak,3,13,4,7)
  rect(gold,3,11,5,3)
}

export const menuIcons = {
  wood(p) {
    p.poly(ink,10,14,23,8,27,13,16,24)
    p.poly(oak,12,16,23,10,26,13,15,22)
    log(p,7,23)
    log(p,18,23)
    log(p,12,14)
  },
  fish({poly,rect,oval}) {
    poly(ink,1,6,9,12,14,9,11,3,20,5,23,9,28,11,32,16,30,21,24,24,16,24,11,29,12,22,9,20,1,26,3,16)
    poly(blue,14,5,19,7,21,10,16,11)
    poly(blue,14,21,18,22,13,26)
    poly(blue,3,10,9,14,16,10,23,10,28,13,30,17,28,20,23,22,16,22,9,18,3,22,5,16)
    poly('#56c4db',4,12,10,15,17,12,25,12,30,17,26,21,17,22,9,17,4,20,6,16)
    poly(silver,9,17,19,18,29,17,27,20,23,22,17,22)
    poly(blue,12,19,14,15,19,15,16,18)
    rect(pale,16,11,6,2)
    oval(cream,24,15,3)
    rect(ink,23,14,3,3)
  },
  coins({rect,oval,poly}) {
    rect(ink,1,8,21,17)
    oval(ink,11,24,10,5)
    for (const y of [20,14,8]) {
      oval(oak,11,y+3,8,4)
      rect(brass,3,y,16,5)
      rect(gold,5,y+1,3,5)
      rect(cream,5,y+2,2,3)
      oval(ink,11,y,9,2)
    }
    oval(ink,11,8,10,5)
    oval(gold,11,8,8,3)
    oval(brass,11,8,5,2)
    rect(cream,5,6,6,2)
    oval(ink,21,19,10)
    oval(oak,21,19,9)
    oval(gold,21,18,8)
    oval(oak,21,18,6)
    oval(brass,21,19,5)
    poly(cream,21,13,25,18,21,24,17,18)
    rect(cream,17,11,6,2)
  },
  'menu-sun'({rect,oval,line}) {
    for (const d of [-1,1]) {
      rect(gold,14,16+d*13-2,4,5)
      rect(gold,16+d*13-2,14,5,4)
      for (const x of [-1,1]) {
        line(gold,15+x*8,15+d*8,15+x*10,15+d*10,3)
      }
    }
    oval(ink,16,16,10)
    oval(brass,16,16,9)
    oval(gold,16,15,8)
    oval(cream,15,14,6)
    rect('#fffde5',12,11,5,2)
  },
  'menu-moon'({poly,rect}) {
    poly(ink,16,1,13,9,16,16,23,20,31,18,28,25,20,30,11,30,4,25,1,17,3,9,8,4)
    poly('#df9e4b',15,3,12,10,15,17,22,21,29,20,25,26,18,29,10,27,4,22,3,14,7,7)
    poly(cream,15,3,11,11,15,18,22,22,28,20,23,25,15,26,8,22,5,16,7,8)
    rect(pale,23,3,2,11)
    rect(pale,19,7,10,2)
    rect(silver,22,6,4,4)
    rect(gold,16,11,2,2)
  },
  'menu-sound'(p) {
    speaker(p)
    for (const [x,y,w] of [[19,11,2],[23,6,4]]) {
      p.line(cream,x,y,x+w,y+w,2)
      p.line(cream,x+w,y+w,x+w,30-y-w,2)
      p.line(cream,x+w,30-y-w,x,30-y,2)
    }
  },
  'menu-mute'(p) {
    speaker(p)
    p.line('#ff8863',19,10,28,19,3)
    p.line('#ff8863',28,10,19,19,3)
  },
  'menu-door'({rect,poly}) {
    rect(ink,4,4,24,26)
    rect(brass,5,5,22,24)
    rect(cream,7,7,18,21)
    poly(ink,6,6,21,1,21,31,6,28)
    poly(oak,7,7,19,3,19,29,7,27)
    rect(brass,9,8,2,18)
    rect(brass,13,7,2,19)
    rect(gold,15,16,3,3)
    rect(gold,3,28,26,2)
  },
  'menu-exit'({rect,poly}) {
    rect(ink,13,3,16,26)
    rect(oak,14,4,14,24)
    rect(brass,15,5,12,22)
    rect(ink,14,7,10,18)
    poly(ink,0,16,13,4,13,11,23,11,23,21,13,21,13,28)
    poly(gold,2,16,11,8,11,13,21,13,21,19,11,19,11,24)
    rect(cream,7,14,14,2)
  },
  'menu-tasks'({rect,line}) {
    rect(ink,4,4,24,27)
    rect(oak,5,5,22,25)
    rect(cream,7,7,18,21)
    rect(ink,10,3,12,6)
    rect(brass,11,4,10,4)
    rect(gold,13,2,6,4)
    for (const y of [12,18,24]) {
      rect(steel,16,y,7,2)
      line('#167464',8,y,10,y+2,2)
      line('#167464',10,y+2,13,y-2,2)
    }
  },
  'menu-hammer'({rect,poly,line}) {
    line(ink,4,24,18,7,6)
    line(oak,5,25,19,8,4)
    line(gold,5,25,19,8,1)
    poly(ink,6,9,10,3,16,2,30,12,24,20,19,16,19,14,12,9)
    poly(steel,8,8,12,4,16,4,28,12,24,18,21,15,21,13,13,7)
    line(silver,11,5,15,4,2)
    line(silver,15,4,25,11,2)
    line(pale,27,12,23,17,2)
    rect(gold,23,23,2,7)
    rect(gold,20,22,8,2)
  },
  'menu-bench'({rect,line}) {
    for (const x of [6,22]) {
      rect(ink,x-1,15,6,15)
      rect(oak,x,16,4,13)
      rect(brass,x,16,1,13)
    }
    rect(brass,10,22,12,3)
    rect(ink,1,10,30,8)
    rect(oak,2,11,28,6)
    rect(gold,2,11,28,2)
    rect(steel,6,4,3,11)
    rect(silver,4,3,7,3)
    rect(gold,4,15,7,1)
    line(silver,14,9,24,4,3)
    rect(red,23,3,6,5)
    rect(cream,24,4,3,1)
    rect(steel,19,14,7,4)
    rect(silver,21,15,3,2)
  },
  'menu-anchor'({rect,line,oval,poly}) {
    oval(ink,16,6,6)
    oval(gold,16,6,5)
    oval(ink,16,6,2)
    rect(ink,13,10,7,18)
    rect(brass,14,10,5,17)
    rect(cream,15,10,2,17)
    rect(oak,6,12,21,4)
    rect(gold,6,12,21,2)
    for (const d of [-1,1]) {
      line(brass,15,27,15+d*11,20,3)
      line(cream,16,26,16+d*11,19)
      poly(gold,16+d*15,16,16+d*6,20,16+d*13,25)
    }
  },
  'menu-pin'({oval,poly,rect}) {
    oval(blue,16,25,15,4)
    oval(pale,16,24,13,3)
    oval('#509569',16,24,9,2)
    poly(ink,6,12,26,12,16,27)
    oval(ink,16,11,10)
    poly(red,7,12,25,12,16,25)
    oval(red,16,11,9)
    rect('#ffad62',12,4,8,2)
    oval(ink,16,11,5)
    oval(cream,16,11,4)
  },
  'menu-gear'({rect,oval}) {
    for(const [x,y] of [[13,1],[13,24],[1,13],[24,13],[5,5],[21,5],[5,21],[21,21]]) {
      rect(ink,x-1,y-1,8,8)
      rect(brass,x,y,6,6)
      rect(gold,x,y,6,3)
    }
    oval(brass,16,16,12)
    oval(gold,16,15,11)
    oval(oak,16,16,8)
    oval(ink,16,17,6)
    rect(cream,13,4,6,2)
  },
  'menu-calendar'({rect}) {
    rect(ink,2,4,28,26)
    rect(cream,3,6,26,22)
    rect(red,3,5,26,7)
    for (const x of [8,21]) {
      rect(ink,x-1,1,5,8)
      rect(gold,x,2,3,6)
    }
    for (const x of [6,12,18,24]) for (const y of [14,19,24]) {
      rect(blue,x,y,3,3)
    }
    rect(red,17,18,5,5)
  },
  'menu-info'({rect,oval}) {
    oval(ink,16,16,15)
    oval(brass,16,16,14)
    oval(gold,16,15,13)
    oval('#235078',16,16,11)
    rect(cream,14,8,4,4)
    rect(cream,12,14,6,2)
    rect(cream,14,14,4,10)
    rect(cream,11,22,10,2)
  },
  'menu-ledger'({rect}) {
    rect(ink,4,2,24,29)
    rect(oak,5,3,22,26)
    rect('#bc5135',8,3,18,21)
    rect(gold,8,3,2,21)
    rect(cream,12,8,12,7)
    rect(oak,14,11,8,1)
    rect(cream,7,25,19,3)
    rect(red,19,25,4,6)
  },
  'menu-volumes'({rect}) {
    for(const [x,y,c] of [[3,21,blue],[5,13,red],[2,5,'#408575']]) {
      rect(ink,x-1,y-1,26,10)
      rect(c,x,y,24,8)
      rect(cream,x+6,y+2,18,4)
      rect(gold,x+2,y,2,8)
    }
  },
  'menu-index'({rect}) {
    rect(ink,3,2,24,28)
    rect(oak,4,3,22,26)
    rect(cream,6,4,19,23)
    for (const [i,c] of [red,blue,brass].entries()) {
      const y=6+i*7
      rect(c,22,y,7,5)
      rect(c,8,y,3,3)
      rect(steel,13,y+1,7,2)
    }
  },
  'menu-pause'({rect}) {
    for(const x of [6,19]) {
      rect(ink,x-1,4,9,25)
      rect(brass,x,5,7,22)
      rect(gold,x,5,6,20)
      rect(cream,x,5,6,2)
    }
  },
  'menu-warning'({rect,poly}) {
    poly(ink,16,1,32,29,0,29)
    poly(gold,16,4,30,27,2,27)
    rect(ink,14,12,4,8)
    rect(ink,14,22,4,3)
  },
}
