import { ink, oak, brass, gold, cream, red, blue, pale, steel, silver, green, mint, navy, dial } from './iconPalette.js'
import { menuIcons } from './menuIcons.js'
import { pieceIcons } from './pieceIcons.js'

function candle({rect,poly},lit) {
  rect(ink,8,11,16,19)
  rect(lit?gold:steel,10,13,12,15)
  rect(lit?cream:silver,10,13,7,14)
  rect(lit?brass:navy,6,26,20,4)
  rect(lit?gold:pale,6,26,20,2)
  rect(oak,15,8,3,7)
  if(lit) {
    poly(gold,10,8,17,0,22,8,19,12,13,12)
    poly(cream,13,11,17,5,19,11)
  } else {
    rect(steel,13,5,5,2)
    rect(silver,16,2,6,2)
  }
}

function phase({ctx,oval},side) {
  oval(ink,16,16,15)
  oval(gold,16,16,14)
  oval(navy,16,16,12)
  if(side==='new') return
  ctx.save()
  ctx.beginPath()
  ctx.rect(side==='right'?16:0,0,side==='full'?32:16,32)
  ctx.clip()
  oval(cream,16,16,12)
  oval(gold,10,12,2)
  oval(gold,21,21,3)
  ctx.restore()
}

export const controlIcons = {
  'menu-waning'(p) { phase(p,'left') },
  'menu-new'(p) { phase(p,'new') },
  'menu-waxing'(p) { phase(p,'right') },
  'menu-full'(p) { phase(p,'full') },
  'menu-next'({poly}) {
    poly(ink,6,1,16,1,30,16,16,31,6,31,17,16)
    poly(gold,9,3,15,3,27,16,15,29,9,29,20,16)
    poly(cream,9,3,15,3,27,16,20,16)
  },
  'menu-clock':pieceIcons.towerClock,
  'menu-book':menuIcons['menu-ledger'],
  'menu-settings':menuIcons['menu-gear'],
  'menu-candle'(p) { candle(p,true) },
  'menu-wick'(p) { candle(p,false) },
  'menu-play'({poly}) {
    poly(ink,5,0,31,16,5,32)
    poly(brass,7,4,27,16,7,28)
    poly(cream,8,5,24,15,8,23)
  },
  'menu-close'({line}) {
    for(const [colour,offset,width] of [[ink,1,9],[brass,3,6],[cream,3,4]]) {
      line(colour,offset,offset,offset+20,offset+20,width)
      line(colour,offset+20,offset,offset,offset+20,width)
    }
  },
  'menu-sprout'({poly,rect}) {
    poly(green,15,21,5,17,1,6,12,8,16,15,20,6,31,3,27,15)
    poly(mint,15,18,3,8,12,10)
    poly(mint,17,17,21,7,29,5)
    rect(gold,14,18,4,9)
    rect(brass,6,26,20,4)
  },
  'menu-leaf'({poly,line}) {
    poly(red,6,24,5,13,14,5,30,2,27,18,17,26)
    poly(gold,6,23,6,13,15,6,28,3)
    line(cream,2,27,22,8,3)
    line(brass,12,17,12,10,2)
  },
  'menu-snowflake'({line,rect}) {
    for(const [x,y,a,b] of [[14,1,14,27],[1,14,27,14],[4,4,24,24],[4,24,24,4]]) line(pale,x,y,a,b,4)
    for(const d of [4,24]) {
      rect(silver,d,10,3,12)
      rect(silver,10,d,12,3)
    }
    rect(cream,12,12,8,8)
  },
  'menu-search'(p) {
    p.line(ink,16,16,25,25,7)
    p.line(brass,17,17,26,26,5)
    p.line(gold,17,17,26,26,2)
    dial(p,12,12,12,blue)
    p.line(silver,6,12,12,6,3)
  },
  'menu-reset'({oval,poly,rect}) {
    oval(gold,16,16,14)
    oval(navy,16,16,9)
    rect(navy,0,13,13,11)
    poly(cream,1,1,16,15,1,15)
  },
}
