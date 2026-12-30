import { amber, bolt, flax, ink, iron, zinc } from './harbour.js'

const teal='#3a6866',copper='#b66938'

// Spliced eye above a woven rope fender, clear of the water at high tide.
export function fender(p,x,y,ring=3) {
  const {oval,rect,line}=p
  rect(ink,x-1.5,ring-4,3,4)
  rect(teal,x-1,ring-3.5,2,2.75)
  bolt(p,x,ring-2.75)
  oval(ink,x,ring,1.75,2)
  oval(amber,x,ring,1.25,1.5)
  oval(iron,x,ring,.75,1)
  rect(ink,x-.75,ring,1.5,y-ring-3)
  rect(flax,x-.25,ring,.5,y-ring-3)
  oval(ink,x,y,3.25,5)
  oval('#7d442e',x,y,2.75,4.5)
  for(let i=0;i<5;i++) {
    const b=y-3+i*1.5,w=i===0 || i===4?1.75:2.5
    rect('#ba743d',x-w,b-.5,w*2,1.25)
    if(p.fine) {
      for(let j=0;j<3;j++) {
        const a=x-w+j*w*.65,d=i%2?1:-1
        line('#673729',a,b+.5*d,a+w*.5,b-.25*d,.75)
        line(j===2?amber:flax,a,b+.5*d,a+w*.5,b-.25*d,.5)
      }
    } else rect(flax,x-w,b-.5,w,1)
  }
  for(const b of [y-4,y+3]) {
    rect(ink,x-2.25,b,4.5,1.5)
    rect(teal,x-1.75,b+.25,3.5,.75)
    rect('#a4c7a6',x-1.5,b+.25,1.5,.5)
  }
}

// The tide covers the bottom rung without moving the fittings.
export function ladder(p,x,water) {
  const {rect,oval,line}=p
  oval('#17273888',x,water,8,1.25)
  for(let y=2;y+1.5<water;y+=4) {
    rect(ink,x-4.5,y,9,2.5)
    rect(y>=16?'#6c5343':'#ab6038',x-4,y+.25,8,1.5)
    rect(y>=16?'#719b93':flax,x-4,y+.25,8,.5)
    rect('#613629',x+1,y+1,2.5,.25)
  }
  for(const a of [x-4.5,x+4.5]) {
    rect(ink,a-1.5,-3,3,water+3)
    rect(teal,a-1,-2,2,water+2)
    rect('#95bbaa',a-.75,-2,.5,water+2)
    line(ink,a-1.5,-3,a,-5.5,2.75)
    line(copper,a-1,-3,a+.5,-5,1.75)
    line(flax,a-.75,-3,a+.75,-5,.5)
    for(const y of [0,6]) {
      rect(ink,a-2,y-1.25,4,2.5)
      rect(iron,a-1.75,y-1,3.5,1.75)
      rect(zinc,a-1.5,y-1,3,.5)
      bolt(p,a,y)
    }
    rect('#15313c88',a-1,15,2,water-15)
    rect('#91c5b2',a-2,water,4,.5)
  }
}

export function postCap(p,x,y) {
  const {oval,rect}=p
  oval(ink,x,y,3,1.5)
  oval(amber,x,y,2.5,1)
  oval('#833e27',x+.25,y,1.5,.75)
  rect('#ffe3a1',x-2,y-.5,1.5,.5)
  rect('#d99347',x-.5,y,1.5,.5)
}

export function postBand(p,x,y) {
  p.rect(ink,x-3,y,6,2.25)
  p.rect(teal,x-2.5,y+.25,5,1.5)
  p.rect('#93b2a1',x-2.5,y+.25,3,.5)
  p.rect('#213a43',x+1.5,y+.5,1,1.25)
  bolt(p,x,y+1.25)
}
