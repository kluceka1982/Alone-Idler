import { archX } from './anchors.js'

const ink = '#141d32'

export function buoy({rect, oval, line, glow}, x, y, lit) {
  oval(ink,x,y,6,2)
  oval('#ba462d',x,y-1,5,2)
  rect('#fa8045',x-4,y-2,5)
  for (const sign of [-1,1]) line(ink,x+sign*3,y-2,x+sign,y-10)
  rect('#ffdda3',x-2,y-5,5)
  rect(ink,x-2,y-12,5,5)
  rect(lit?'#ffba47':'#84726e',x-1,y-11,3,3)
  if (lit) {
    glow(x,y-10,9,'#ffb13777')
    rect('#fffad4',x-1,y-11,2,2)
  }
}

export function raft({rect, line, oval, poly}, x, y) {
  for (let i=0;i<4;i++) {
    const left=x-12+i*2, top=y-6+i*2
    rect(ink,left,top,21,4)
    rect(i%2?'#965235':'#b97645',left+1,top+1,19,2)
    rect('#ffbd6a',left+2,top+1,14)
    oval('#603b32',left+19,top+1,1)
  }
  for (const dx of [-8,5]) line(ink,x+dx,y-6,x+dx+6,y+3,2)
  rect(ink,x-2,y-16,2,15)
  poly('#d85a36',x,y-16,x+9,y-14,x,y-11)
  rect('#ffe0a2',x,y-15,4)
  rect(ink,x+2,y-9,6,5)
  rect('#ce8445',x+3,y-8,4,3)
  rect('#ffdc94',x+3,y-8,4)
}

function fishingBoat({rect, poly, line, glow}, x, y, lit) {
  poly(ink,x-11,y-5,x+12,y-5,x+7,y+1,x-8,y+1)
  rect('#c45f39',x-8,y-3,16,2)
  rect('#ffce80',x-10,y-5,20)
  line(ink,x-1,y-6,x-1,y-21)
  poly('#c08058',x-2,y-20,x-2,y-7,x-10,y-7)
  poly('#ffd99c',x-3,y-18,x-3,y-9,x-9,y-8)
  poly('#ede2c6',x,y-18,x+8,y-7,x,y-8)
  if (lit) {
    glow(x+6,y-6,5,'#ffb95588')
    rect('#fff0ae',x+5,y-7,2,2)
  }
}

// Keep the channel below the arch and the western ruin, clear of the pier.
export function shipping(p, {w,horizon}, {time, date, swell}, state) {
  const x = archX(w), y = horizon + Math.round(date.drop * 0.6)
  const lit = state.light > 0
  const bob = phase => Math.round(Math.sin(time*1.6+phase)*(0.6+swell))
  if (state.buoys) {
    for (const sign of [-1,1]) {
      const left = x + sign*17, top = y+52-sign*3+bob(sign)
      buoy(p,left,top,lit)
      p.rect('#a3d8e6',left-6,top+2,9)
      if (lit) for (let i=0;i<6;i++) {
        p.rect(i<3?'#ed9a4c':'#db763888',left-2+Math.sin(i+time*2)*2,top+3+i*2,5-i%3)
      }
    }
    const narrow = w < 450
    const drift = Math.sin(time*0.08)
    const bx = Math.round(narrow ? Math.max(14,x-39)+drift*2 : w*0.245+6*drift)
    const by = y+(narrow?24:34)+bob(2)
    fishingBoat(p,bx,by,lit)
    p.rect('#a3d8e6',bx-10,by+1,17)
  }
  if (state.provisions) {
    const rx = x-5+Math.round(4*Math.sin(time*0.13)), ry = y+75+bob(3)
    p.oval('#12203699',rx,ry+3,16,2)
    raft(p,rx,ry)
    p.rect('#a3d8e6',rx-7,ry+4,18)
  }
}
