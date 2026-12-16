import { chimney, door, LAMP_Y } from './anchors.js'
import { random } from './pixels.js'

const ink = '#111724'
const brass = '#e39b53'
const stone = ['#e1c49b','#c4ab90','#ac9886','#91857e','#706d71','#565968']
const paint = ['#b46049','#a04a3a','#893f35','#72342f','#582d30','#432735']

function windowLight(p,x,y,w,h) {
  const {rect,oval,glow} = p
  oval(ink,x+Math.floor(w/2),y,Math.floor(w/2)+2,4)
  rect(ink,x-2,y,w+4,h+1)
  rect('#c16a31',x,y-1,w,h+1)
  rect('#ffbc4c',x+1,y,w-2,h)
  rect('#ffe398',x+1,y+1,w-2,h-2)
  rect('#542f29',x+Math.floor(w/2),y-1,1,h+1)
  for(let i=2;i<h;i+=4) rect('#532f29',x,y+i,w)
  rect(ink,x-3,y+h,w+6,2)
  rect('#ad8965',x-2,y+h,w+3)
  glow(x+w/2,y+h/2,h+6,'#ffb03d48')
}

export function lantern(p,x,y) {
  const {rect,glow,poly} = p
  rect(ink,x-4,y-4,9,10)
  poly(ink,x-6,y-4,x,y-9,x+7,y-4)
  rect(brass,x-3,y-5,6)
  rect('#ff932f',x-3,y-3,7,7)
  rect('#fff4ab',x-2,y-2,5,6)
  for(const i of [-2,2]) rect('#884427',x+i,y-3,1,7)
  glow(x,y,21,'#ff932766')
  glow(x,y,9,'#ffb5368c')
}

export function tower(p) {
  const {rect,line,poly,glow} = p
  const rand = random(864)
  for (let y=-95;y<20;y++) {
    const radius = 20+Math.floor((y+95)*0.092)
    rect(ink,-radius-1,y,2*radius+3)
    for (let x=-radius;x<=radius;x++) {
      const t = x/radius
      const shade = t < -0.91 ? 2 : t < -0.7 ? 1 : t < -0.29 ? 0 : t < 0.1 ? 1 : t < 0.46 ? 2 : t < 0.75 ? 3 : t < 0.92 ? 4 : 5
      const row = y+Math.round(3*t*t)+100
      const colors = row>=32 && row<58 ? paint : stone
      rect(colors[shade],x,y)
      if ((row%5===0 || (x+Math.floor(row/5)*7)%12===0) && rand(0,4)) rect('#201c293d',x,y)
      else if(!rand(0,48)) rect(rand()?'#30293769':'#ffe6b860',x,y,rand(1,3))
    }
  }
  rect('#16182777',-20,-95,41,7)
  for (const [x,y] of [[-12,-82],[7,-52],[14,-23]]) windowLight(p,x,y,5,9)
  rect(ink,-29,16,60,5)
  rect('#796967',-29,16,60)
  const x = door.x
  rect('#e2bd8c',x-9,-6,19,24)
  rect(ink,x-7,-5,15,24)
  rect('#632c27',x-6,-3,13,21)
  for(let i=-5;i<7;i+=3) rect('#391f24',x+i,-3,1,20)
  for(const y of [0,11]) rect('#281f25',x-6,y,13,2)
  rect(brass,x+3,7,2,2)
  rect('#e4bf87',x-10,18,21,2)
  poly(ink,x-15,-6,x,-17,x+16,-6,x+15,-4,x-15,-4)
  poly('#98765a',x-10,-6,x,-13,x+11,-6)
  line('#ffe3a2',x-13,-7,x,-16)
  lantern(p,9,-2)
  glow(8,3,26,'#ff9b3044')
}

export function gallery(p,lit) {
  const {rect,poly,oval,line} = p
  p.ctx.save()
  p.ctx.translate(0,LAMP_Y)
  rect(ink,-18,-12,37,29)
  rect(lit?'#bc5620':'#303547',-16,-10,33,23)
  if (lit) {
    oval('#f49726',0,1,15,10)
    oval('#ffd75d',0,1,10,9)
    oval('#fff9ca',0,0,6,8)
  }
  for(const x of [-16,-11,-5,5,11,16]) rect(ink,x,-11,1,25)
  for(const y of [-7,6]) rect('#5b3325',-17,y,35)
  poly(ink,-22,-12,-15,-20,-4,-25,4,-25,16,-20,23,-12)
  poly('#9c5035',-19,-13,-13,-20,0,-24,14,-19,20,-13)
  poly('#57303a',2,-24,13,-19,20,-13,7,-13)
  for(const x of [-14,-7,0,7,14]) line(ink,x,-13,x*0.45,-22)
  line('#ffba69',-18,-14,-9,-21)
  rect(ink,-21,-13,43,3)
  rect(brass,-19,-12,22)
  rect(ink,-1,-38,3,15)
  oval(ink,0,-29,4,2)
  rect(brass,-3,-30,4)
  for(let x=-26;x<=26;x+=4) rect(ink,x,7,1,10)
  rect(ink,-27,6,55,2)
  rect(ink,-27,11,55)
  rect(ink,-28,15,57,4)
  rect('#63606a',-26,16,48)
  for(let x=-23;x<25;x+=6) poly(ink,x,18,x+5,18,x+2,24)
  p.ctx.restore()
}

export function cottage(p) {
  const {rect,poly,line} = p
  const rand = random(67)
  rect(ink,-136,-28,122,50)
  rect('#a49281',-134,-24,114,43)
  for(let y=-23;y<19;y+=4) {
    for(let x=-133;x<-20;x+=9) {
      rect(rand()?'#d1b894':'#bfa78f',x+(y%8),y,8,3)
    }
  }
  rect('#31263377',-134,-25,114,8)
  poly(ink,-145,-21,-123,-47,-19,-50,-15,-21)
  for(let i=0;i<6;i++) {
    const y=-46+i*4
    for(let x=-121-i*3;x<-21;x+=8) {
      rect(rand()?'#364350':'#2a3646',x,y,8,3)
      rect(rand()?'#64717a':'#505c69',x,y,7)
      if(!rand(0,6)) rect('#bc946e',x,y,3)
    }
  }
  line('#b47e57',-123,-47,-19,-48)
  for(const x of [-111,chimney.x]) {
    const y=x===chimney.x?chimney.y:-53
    rect(ink,x-5,y,11,18)
    for(let i=0;i<5;i++) rect('#887264',x-4,y+2+i*3,9,2)
    rect(ink,x-6,y,13,3)
    rect('#b58866',x-5,y+1,9)
  }
  for(const x of [-120,-91,-62]) {
    for(const dx of [-8,13]) {
      rect(ink,x+dx,-10,6,19)
      rect('#793a33',x+dx+1,-9,4,17)
    }
    windowLight(p,x,-8,11,15)
  }
  for(const x of [-129,-43,-39,-34]) {
    for(let i=0;i<66;i++) {
      const y=rand(-15,18)
      rect(rand()?'#243b37':'#47533c',x+rand(-4,4)+Math.floor(y/4),y,3,3)
    }
  }
  rect(ink,-87,14,31,3)
  for(const x of [-85,-60]) rect(ink,x,11,2,9)
  for(const y of [9,12,14]) rect('#9e6843',-86,y,29,2)
}
