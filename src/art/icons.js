import { garden as drawGarden } from './garden.js'
import { terraceIcons } from './terrace.js'
import { bayIcons } from './bay.js'
import { cliffIcons } from './cliffs.js'
import { buoy, raft } from './shipping.js'
import { surface, weatherSurface } from './pixels.js'
import { gull } from './gulls.js'
import { fire } from './campfire.js'
import { furnishingSource } from './furnishings.js'
import { detailedIcon } from './iconDetails.js'

const ink = '#0c1027'
const brown = '#7f3e32'
const rust = '#ad542e'
const amber = '#e88a32'
const yellow = '#ffcb52'
const cream = '#fff2aa'
const silver = '#d1e4ff'

function log(p,x,y) {
  p.poly(ink,x-4,y-2,x+4,y-6,x+8,y-5,x+9,y,x+1,y+4,x-2,y+4)
  p.line(brown,x,y-1,x+5,y-4,4)
  p.line('#dc8444',x,y-2,x+5,y-5,2)
  p.line('#f9ad58',x,y-2,x+5,y-5)
  p.oval(ink,x,y,4)
  p.oval('#dd8040',x,y,3)
  p.oval('#ffca70',x,y,2)
  p.oval(rust,x,y,1)
  if(p.fine) {
    p.oval('#9c4c23',x,y,1.75,1.5)
    p.oval('#ffd48c',x,y,1.25,1)
    p.rect('#7c3718',x-.5,y-.25,1,.75)
    p.line('#ffe1a3',x-2,y-2.5,x+4,y-6,.5)
    p.line('#813721',x+3,y,x+8,y-4,.5)
  }
}

function coin(p,x,y) {
  p.oval(ink,x,y,7)
  p.oval(amber,x,y,6)
  p.oval(yellow,x,y-1,5)
  p.oval(rust,x,y,4)
  p.oval(amber,x,y+1,3)
  p.rect(yellow,x-1,y-2,3,5)
  p.rect(cream,x-3,y-5,5)
  p.rect(cream,x-5,y-3,1,2)
  if(p.fine) {
    p.oval('#a8551c',x,y,3.75)
    p.oval('#f9ad2a',x,y,3.25)
    p.poly('#fff4ab',x,y-3,x+.75,y-.75,x+2.5,y,x+.75,y+.75,x,y+3,x-.75,y+.75,x-2.5,y,x-.75,y-.75)
    p.line('#fffaca',x-3,y-3,x-1,y-4,.75)
  }
}

function fish(p) {
  p.poly(ink,0,3,6,6,10,3,14,3,20,8,19,12,15,14,7,13,5,11,0,15,1,9)
  p.poly('#3587c5',2,5,7,8,10,4,14,4,19,9,17,12,8,12,5,10,2,12)
  p.rect('#62d8f6',9,6,7,3)
  p.rect('#b7f4ff',8,10,10,2)
  p.rect('#e4ffef',11,11,5,2)
  p.rect(ink,15,7,2,2)
  p.rect('#2460ab',8,8,3,2)
  if(p.fine) {
    p.oval('#fffcd7',15.5,7.5,.5)
    for(let i=0;i<4;i++) p.line('#b8f5fb',6+i*2,9,7+i*2,8,.5)
    p.line('#b6fcff',7,7,10,5,.75)
    p.line('#c7f7ff',1,5,4,8,.5)
  }
}

function axe(p) {
  const {rect,poly,oval,line} = p
  poly(ink,4,16,24,16,25,24,28,28,22,31,5,31,1,28,4,24)
  rect('#9c4734',5,18,18,11)
  rect('#662f2a',16,19,7,10)
  for(const x of [6,10,14,19]) {
    rect('#482337',x,20,1,8)
    rect('#d46a35',x+1,21,1,6)
  }
  oval(ink,14,17,11,5)
  oval('#e58243',14,17,9,4)
  oval('#ffa657',14,17,7,3)
  oval(rust,14,17,5,2)
  oval('#ffbc67',14,17,4,1)
  line(ink,8,13,26,0,5)
  line('#ab532e',9,14,27,1,3)
  line('#ffb15e',10,13,28,1)
  poly(ink,4,10,11,4,17,10,17,14,12,19,7,20)
  poly('#7084ad',5,10,11,6,16,11,15,14,11,17,8,18)
  poly('#bdddf1',6,10,10,9,15,14,11,17,8,18)
  line('#fff9dc',8,18,15,14)
  rect(cream,3,6,2,2)
  rect(yellow,0,11,3)
  if(p.fine) {
    for(let i=0;i<5;i++) line('#edf8ff',7+i,14-i,9+i*1.25,16-i*.6,.5)
    line('#ffe3a2',15,10,27,1,.75)
    line('#7589a8',7,17,13,12,.5)
  }
}

function lantern(p) {
  const {rect,oval,line} = p
  oval(ink,16,7,6)
  oval('#d4893c',16,7,5)
  oval('#232541',16,7,4)
  rect(ink,10,7,13,23)
  rect(ink,7,10,19,4)
  rect(ink,6,26,21,4)
  rect(ink,8,29,17,2)
  rect(rust,8,11,17,2)
  rect(yellow,10,10,13)
  rect(amber,12,8,9,2)
  rect('#ff9325',11,14,11,11)
  rect(yellow,12,15,9,9)
  oval(cream,16,20,3,4)
  rect('#fffde1',15,18,3,5)
  rect(rust,8,27,17,2)
  rect(yellow,10,26,13)
  rect('#fda63a',9,27,8)
  for (const x of [7,24]) {
    rect(ink,x,13,2,13)
    rect('#d68135',x,15,1,9)
  }
  for(const sign of [-1,1]) {
    line(yellow,16+sign*12,18,16+sign*15,18)
    line(cream,16+sign*12,13,16+sign*14,11)
    line(amber,16+sign*12,23,16+sign*14,25)
    if(p.fine) {
      line('#804326',16+sign*4,14,16-sign*4,24,.5)
      line('#fffac4',16+sign*8,13,16+sign*8,25,.75)
    }
  }
  if(p.fine) p.glow(16,19,12,'#ffb12b99')
}

function catchFish(p) {
  const {line,rect,ctx} = p
  for (let i=0;i<3;i++) {
    line('#539cd8',i*9,24,i*9+5,28,3)
    line('#98ebff',i*9,23,i*9+4,26,2)
    rect('#3076bb',i*8+5,29,6)
  }
  ctx.save()
  const sprite = iconSurface(20,!!p.fine)
  fish(sprite)
  ctx.translate(-3,12)
  ctx.rotate(-0.49)
  ctx.drawImage(sprite.canvas,0,0,29,29)
  ctx.restore()
  rect('#8ce8fb',4,8,3,3)
  rect('#6bb6f6',28,18,2,3)
  rect('#cffaff',9,4,2,2)
}

function pier(p) {
  for (const x of [3,14,25]) {
    p.rect(ink,x,9,5,20)
    p.rect(brown,x+1,10,3,17)
    p.rect(yellow,x+1,9,3,2)
  }
  p.rect(ink,0,14,32,8)
  p.rect(rust,1,15,30,5)
  p.rect('#ffa651',1,15,30,2)
  for(let i=0;i<4;i++) p.rect('#64c7e9',i*7+2,26+i%2*3,8,2)
  if(p.fine) for(const x of [3,14,25]) {
    p.line('#623027',x+2,11,x+2,25,.75)
    p.rect('#ffce78',x,9,4,.75)
    p.oval('#ffe4a3',x+2,17,.75)
  }
}

function lens(p) {
  p.oval(ink,16,16,15)
  p.oval(amber,16,16,13)
  p.oval(yellow,16,15,12)
  p.oval(ink,16,16,11)
  p.oval('#497cba',16,16,10)
  p.oval('#79cee9',16,15,8)
  p.line('#ecfff7',9,16,16,9,3)
  p.line(silver,13,21,21,13,2)
  if(p.fine) for(const r of [5,7,9]) {
    for(let i=0;i<64;i++) {
      const a=i*Math.PI/32
      p.rect(i>32?'#e1ffffae':'#276aa5ac',16+r*Math.cos(a),16+r*Math.sin(a),.75,.75)
    }
  }
}

const painters = {
  chartroom({rect,line,oval}) {
    rect(ink,3,6,25,22)
    rect(cream,4,7,23,20)
    for(const x of [3,26]) {
      rect(ink,x-1,4,5,26)
      rect('#d09048',x,5,3,24)
      rect(cream,x,5,1,23)
    }
    oval('#966031',16,17,7)
    oval(cream,16,17,6)
    line(ink,16,8,16,25)
    line(ink,9,17,23,17)
    line('#b4442b',16,16,19,11,2)
  },
  breakwater({rect,poly}) {
    rect('#448394',1,21,30,7)
    for(const x of [2,12,22,7,17]) {
      const y=x%2?17:24
      poly(ink,x-1,y,x+1,y-9,x+7,y-10,x+10,y-3,x+10,y)
      poly('#877f79',x,y-2,x+2,y-8,x+6,y-9,x+9,y-2)
      rect(cream,x+3,y-8,4)
    }
  },
  ...cliffIcons,
  ...bayIcons,
  ...terraceIcons,
  lookout({rect,poly,line}) {
    poly(ink,7,30,10,9,22,9,25,30)
    poly(cream,9,30,11,11,21,11,23,30)
    rect(ink,8,7,16,11)
    rect(yellow,10,8,12,8)
    poly(rust,5,8,16,1,27,8)
    rect(ink,15,8,2,9)
    for(let x=4;x<30;x+=6) rect(brown,x,13,2,7)
    for(const y of [12,18]) rect(ink,3,y,26,2)
    line(rust,10,22,20,25,4)
  },
  binoculars({rect,oval,poly}) {
    rect(amber,10,11,12,4)
    for(const x of [8,24]) {
      const a=x===8?11:21
      rect(ink,a-4,4,8,10)
      poly(ink,a-4,9,a+4,9,x+7,21,x-7,21)
      rect(amber,a-4,8,8,2)
      oval(ink,x,21,8)
      oval(yellow,x,21,6)
      oval('#295279',x,21,5)
      oval('#89d8ec',x-1,20,3)
      rect(cream,x-3,18,2,2)
    }
  },
  stars({rect,oval}) {
    oval(ink,16,16,15)
    for(const [x,y,r] of [[11,12,7],[20,21,5],[23,8,3]]) {
      rect(yellow,x-r,y-1,r*2+1,3)
      rect(yellow,x-1,y-r,3,r*2+1)
      rect(cream,x-2,y-2,5,5)
    }
  },
  harmonica({rect,line}) {
    rect(ink,1,12,30,14)
    rect(brown,3,14,26,10)
    for(const y of [12,22]) {
      rect(silver,2,y,28,3)
      rect('#6984a1',3,y+2,26)
    }
    for(let x=4;x<28;x+=4) rect(ink,x,16,2,5)
    line(yellow,6,9,11,4,2)
    line(yellow,19,8,23,3,2)
  },
  walk({rect,poly,line}) {
    for(const [x,y] of [[2,3],[11,8]]) {
      poly(ink,x,y,x+12,y,x+12,y+11,x+18,y+15,x+18,y+21,x,y+21)
      rect(rust,x+2,y+2,8,16)
      rect(brown,x+3,y+14,12,5)
      rect(yellow,x+1,y+2,10,2)
      line(amber,x+10,y+13,x+15,y+16,2)
      rect(amber,x+1,y+18,16,1)
    }
  },
  carve({poly,line,rect}) {
    poly(ink,2,22,14,7,30,4,18,18,7,29)
    poly(silver,14,10,28,6,17,17)
    line(cream,18,15,26,8)
    line(rust,4,23,13,12,5)
    rect(yellow,7,23,2,2)
    for(const x of [16,23]) line(amber,x,26,x+5,23,2)
  },
  blossoms(p) { painters.garden(p) },
  shower({rect,line,poly}) {
    poly(ink,1,14,14,3,30,14,30,17,1,17)
    poly(rust,1,13,14,2,30,13)
    rect(amber,2,13,28,2)
    for(let x=7;x<31;x+=7) {
      line('#649cce',x,19,x-3,26,3)
      rect(silver,x-2,24,2,2)
    }
  },
  warm({rect,oval,poly}) {
    rect(ink,5,6,22,22)
    rect(rust,3,4,26,3)
    oval(brown,16,17,9)
    poly(amber,10,21,15,10,17,16,21,12,22,21)
    oval(cream,16,20,4,3)
    for(const x of [8,15,22]) rect(ink,x,10,2,14)
    rect(yellow,5,25,22,2)
  },
  paw({oval}) {
    for (const [x,y,r] of [[5,13,3],[12,7,3],[20,7,3],[27,13,3],[16,21,7],[11,24,4],[21,24,4]]) {
      oval(ink,x,y,r+1)
      oval(amber,x,y,r)
      oval(cream,x,y-1,r-1)
    }
  },
  write({poly,line,rect}) {
    rect(ink,3,19,12,10)
    rect('#6086af',5,21,8,6)
    rect(amber,4,18,10,3)
    poly(cream,11,19,14,9,23,3,29,2,26,10,19,16)
    line(brown,9,22,26,5,2)
    line(yellow,10,22,26,6)
  },
  letters({rect,line}) {
    rect(ink,2,6,28,21)
    rect(cream,3,7,26,18)
    for (const x of [3,28]) line(rust,x,7,15,17,2)
    rect('#bc3c2b',13,14,6,6)
  },
  chart({poly,line,rect}) {
    poly(cream,2,4,11,7,21,3,30,6,30,28,21,25,11,29,2,26)
    for (const x of [10,20]) rect('#c79059',x,7,2,18)
    line('#22526c',5,21,16,14,3)
    line('#22526c',16,14,24,16,3)
    rect(rust,22,9,5,4)
  },
  watch({rect,oval,line}) {
    rect(ink,2,2,28,28)
    rect('#5687ac',4,4,24,24)
    oval(cream,21,10,3)
    rect('#204467',4,19,24,9)
    line(silver,6,22,12,22)
    rect(brown,15,3,2,26)
    rect(brown,3,14,26,2)
  },
  doze({rect,oval}) {
    oval(ink,16,11,12,10)
    rect(ink,2,13,28,16)
    oval('#b44438',16,12,10,9)
    rect('#842735',4,15,24,12)
    rect(amber,8,19,16,4)
    for (const x of [6,25]) oval('#da6333',x,17,4)
  },
  seat({rect}) {
    for (const x of [6,23]) {
      rect(ink,x,6,4,22)
      rect(brown,x+1,7,2,20)
    }
    for (const y of [5,11,18]) {
      rect(ink,2,y,28,6)
      rect(rust,3,y+1,26,4)
      rect(amber,3,y+1,26)
      for (const x of [7,24]) rect(yellow,x,y+2,1,1)
    }
  },
  pipe({rect,line,oval}) {
    line(ink,3,13,16,22,4)
    line('#c68c50',4,14,17,23,2)
    oval(ink,22,21,6,6)
    rect(ink,15,13,15,9)
    oval(rust,22,20,5,5)
    rect(amber,17,15,11,6)
    rect(brown,18,14,9,3)
    rect('#ff763e',19,14,5,2)
    line(silver,21,11,24,8,2)
    line(silver,24,8,21,4,2)
    line(cream,21,4,23,1)
  },
  tea({rect,line}) {
    rect(cream,20,13,10,9)
    rect(ink,21,15,7,5)
    rect(ink,3,10,21,18)
    rect('#6097ab',5,12,17,14)
    rect(cream,4,11,19,3)
    rect(brown,6,11,15,2)
    rect(silver,6,15,3,9)
    rect('#325068',18,14,4,12)
    for (const x of [9,15]) line(silver,x,7,x+2,2,2)
  },
  read({poly,line,rect}) {
    rect(rust,1,7,30,20)
    for(const s of [-1,1]) {
      poly(cream,16,9,16+6*s,5,16+13*s,5,16+13*s,23,16+6*s,23,16,26)
      for(const y of [10,14,18]) line('#b58761',16+s*3,y+1,16+s*11,y)
    }
    rect(amber,15,9,2,17)
  },
  campfire(p) { p.ctx.translate(16,25); fire(p,0,0.2) },
  gull(p) { gull(p,3,20,1) },
  buoy(p) {
    p.ctx.scale(2,2)
    buoy(p,8,13,true)
    p.rect('#75c8e8',2,15,12)
  },
  raft(p) {
    raft(p,14,22)
    p.rect('#75c8e8',6,26,21,2)
    p.rect('#419aca',10,29,14)
  },
  wood(p) { log(p,5,13); log(p,12,14); log(p,8,8) },
  coins(p) { coin(p,12,8); coin(p,7,11) },
  store(p) {
    p.rect(ink,2,7,28,23)
    for (const y of [9,14,19,24]) {
      p.rect(brown,4,y,24,4)
      p.rect(amber,4,y,24)
    }
    for (const x of [4,25]) p.rect('#dd8e44',x,8,3,20)
    p.line(ink,6,26,26,10,3)
    p.line(yellow,6,25,25,10,2)
    p.rect(ink,0,4,32,6)
    p.rect(amber,2,6,28,2)
    p.rect(cream,3,5,26)
    if(p.fine) {
      for(const x of [5,26]) for(const y of [6,12,24]) {
        p.oval('#623125',x,y,1)
        p.rect('#ffdf9a',x-.5,y-.5,.75,.75)
      }
      for(let y=10;y<28;y+=5) p.rect('#723126',10,y,6,.5)
      p.line('#fff5b4',6,25,25,10,.5)
    }
  },
  barrel(p) {
    p.rect(ink,5,7,23,21)
    for (let x=6;x<27;x+=4) {
      p.rect(x<18?rust:brown,x,9,3,18)
      p.rect(amber,x,10,1,16)
    }
    for (const y of [14,23]) {
      p.rect(ink,4,y,25,3)
      p.rect('#89a8b7',5,y,17,1)
    }
    p.oval(ink,16,8,11,5)
    p.oval(amber,16,8,10,4)
    p.oval('#30638c',16,8,9,3)
    p.rect('#96ebed',10,8,8,1)
  },
  vane(p) {
    p.rect(ink,15,4,4,25)
    p.rect(amber,16,4,2,24)
    p.oval(yellow,16,5,3)
    p.rect(ink,3,12,25,4)
    p.rect(amber,4,13,24,2)
    p.poly(ink,1,14,12,6,12,22)
    p.poly(yellow,3,14,11,9,11,19)
    p.poly(rust,22,10,30,7,28,14,30,21,22,18)
    p.rect(cream,11,24,11,1)
  },
  garden(p) { p.ctx.scale(0.59,0.72); drawGarden(p,1) },
  greenhouse(p) { p.ctx.translate(0,3); p.ctx.scale(0.59,0.67); drawGarden(p,2) },
  fish, axe, lantern, catch: catchFish, pier, lens,
}

function iconSurface(n,fine) {
  return fine?weatherSurface(n,n):surface(n,n)
}

const original={}, detailed={}
function source(name) {
  const fine=document.documentElement.classList.contains('art4')
  const icons=fine?detailed:original
  if (!icons[name]) {
    const n = ['wood','coins','fish'].includes(name) ? 20 : 32
    const p = iconSurface(n,fine)
    if(fine) detailedIcon(p,name,painters[name])
    else painters[name](p)
    icons[name] = p.canvas.toDataURL()
  }
  return icons[name]
}

export function icon(name, size = '') {
  return `<img class="icon ${size}" alt="" data-icon="${name}" src="${source(name)}">`
}

// Keep focus, scroll position and live progress on the existing elements.
export function stylePreview(scale) {
  document.documentElement.classList.toggle('art4',scale==='4')
  for(const image of document.querySelectorAll('img[data-icon]')) image.src=source(image.dataset.icon)
  for(const image of document.querySelectorAll('img[data-piece-icon]')) image.src=furnishingSource(image.dataset.pieceIcon)
}

// Monochrome HUD symbols inherit their button's active color.
const symbols = {
  candle: 'M7 1H9V3H10V6H6V4H7ZM5 7H11V13H13V15H3V13H5Z',
  wick: 'M8 3H10V4H8V5H7V6H6V4H8ZM5 7H11V13H13V15H3V13H5Z',
  calendar: 'M1 3H4V1H6V3H10V1H12V3H15V15H1ZM3 7V13H13V7ZM4 8H6V10H4ZM7 8H9V10H7ZM10 8H12V10H10ZM4 11H6V12H4ZM7 11H9V12H7Z',
  sprout: 'M7 15V10H4V9H2V7H1V4H5V5H7V7H8V5H9V3H11V2H15V6H14V8H12V9H10V10H9V15Z',
  leaf: 'M1 14H3V11H4V10H3V6H5V4H8V3H12V2H15V6H14V10H13V12H11V13H6V12H5V14H4V16H1ZM5 10H7V9H8V8H9V7H10V6H11V5H9V6H8V7H7V8H6V9H5Z',
  snowflake: 'M7 0H9V3H11V5H9V7H11V6H13V4H15V7H13V9H15V12H13V10H11V9H9V11H11V13H9V16H7V13H5V11H7V9H5V10H3V12H1V9H3V7H1V4H3V6H5V7H7V5H5V3H7Z',
  info: 'M4 0H12V1H14V2H15V4H16V12H15V14H14V15H12V16H4V15H2V14H1V12H0V4H1V2H2V1H4ZM7 3V5H9V3ZM6 7V8H7V12H6V13H10V12H9V7Z',
  door: 'M2 14H4V2H7V1H13V14H15V16H1V14ZM6 14H7V4H6ZM9 8V10H11V8Z',
  exit: 'M0 8L6 2V6H14V10H6V14Z',
  pause: 'M3 2H7V14H3ZM9 2H13V14H9Z',
  play: 'M4 1H6V2H8V4H10V5H12V7H14V9H12V11H10V12H8V14H6V15H4Z',
  book: 'M1 2H2V1H14V15H2V14H1ZM3 3V10H4V3ZM6 4V5H12V4ZM6 7V8H10V7ZM3 12V13H12V12Z',
  moon: 'M6 1H10V2H8V4H7V8H9V10H13V9H15V11H14V13H12V14H5V13H3V11H2V5H3V3H5V2H6Z M12 2H13V3H14V4H13V5H12V4H11V3H12Z',
  sun: 'M7 0H9V3H7ZM7 13H9V16H7ZM0 7H3V9H0ZM13 7H16V9H13ZM2 2H4V4H2ZM12 2H14V4H12ZM2 12H4V14H2ZM12 12H14V14H12ZM6 4H10V5H11V6H12V10H11V11H10V12H6V11H5V10H4V6H5V5H6Z',
  sound: 'M1 6H4V5H5V4H6V3H8V13H6V12H5V11H4V10H1ZM10 5H11V6H12V10H11V11H10ZM12 2H13V3H14V5H15V11H14V13H13V14H12V11H13V5H12Z',
  mute: 'M0 6H3V5H4V4H5V3H7V13H5V12H4V11H3V10H0ZM9 5H11V6H12V7H13V6H14V5H16V7H15V8H14V9H15V10H16V12H14V11H13V10H12V11H11V12H9V10H10V9H11V8H10V7H9Z',
  settings: 'M6 1H10V3H12V2H14V4H13V6H15V10H13V12H14V14H12V13H10V15H6V13H4V14H2V12H3V10H1V6H3V4H2V2H4V3H6ZM6 5V6H5V10H6V11H10V10H11V6H10V5Z',
  tasks: 'M5 1H11V2H14V15H2V2H5ZM5 4H4V13H12V4H11V5H5ZM6 2V3H10V2ZM5 7H7V9H5ZM8 7H11V9H8ZM5 10H7V12H5ZM8 10H11V12H8Z',
  hammer: 'M3 3H5V2H9V3H10V4H11V5H12V6H14V7H15V9H14V10H13V11H11V10H10V8H9V7H8V6H7V5H6V4H3ZM7 7H8V8H9V9H8V10H7V11H6V12H5V13H4V14H3V15H1V13H2V12H3V11H4V10H5V9H6V8H7Z',
  clock: 'M5 1H11V2H13V4H15V12H13V14H11V15H5V14H3V12H1V4H3V2H5ZM5 3V4H4V5H3V11H4V12H5V13H11V12H12V11H13V5H12V4H11V3ZM7 5H9V8H11V10H7Z',
  close: 'M2 2H5V4H7V6H9V4H11V2H14V5H12V7H10V9H12V11H14V14H11V12H9V10H7V12H5V14H2V11H4V9H6V7H4V5H2Z',
}

export function glyph(name) {
  return `<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd"><path d="${symbols[name]}"/></svg>`
}
