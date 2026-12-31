import { rivet, sprite } from './architecture.js'
import { lanternSnow } from './winter.js'

const ink='#0b1321', copper='#a64c2b', brass='#e69a46', honey='#ffda82'
const teal='#386260', iron='#354253'

// A suspension eye replaces the finial on the two hanging lights.
function housing(p,x,y,lit,hanging=false) {
  const {rect,poly,oval,line}=p
  if(hanging) {
    oval(ink,x,y-9.25,1.75,2)
    oval(brass,x,y-9.25,1.25,1.5)
    oval(iron,x,y-9.25,.75,1)
    rect(ink,x-.5,y-12,1,3)
    rect('#a3b8ad',x-.25,y-11.75,.25,2.25)
    rect(honey,x-1.25,y-9.75,.5,.75)
  } else {
    oval(ink,x,y-8.5,1.25)
    oval(brass,x,y-8.5,.75)
    rect('#fff1b7',x-.5,y-9,.5,.5)
  }
  // Vent slots and the four folded faces of the cap.
  rect(ink,x-2,y-8,4,2.25)
  rect(copper,x-1.75,y-7.75,3.5,1.25)
  for(const a of [-1,0,1]) rect(ink,x+a-.25,y-7.5,.5,1)
  poly(ink,x-5.5,y-3.75,x-2,y-6.75,x+2,y-6.75,x+5.5,y-3.75,x+5,y-3,x-5,y-3)
  poly('#853728',x-4.5,y-4,x-2,y-6.25,x+2,y-6.25,x+4.5,y-4)
  poly('#d87032',x-4.5,y-4,x-1.75,y-6.25,x+.5,y-6.25,x+1.5,y-4)
  for(const d of [-1,1]) {
    line(d<0?honey:brass,x+d*1.75,y-6.25,x+d*4.5,y-4,.5)
    line('#79312b',x+d*.75,y-6.25,x+d*1.75,y-4,.5)
  }
  rect(honey,x-1.75,y-6.5,3.5,.5)
  rect(ink,x-4.25,y-4.25,8.5,9)
  rect(teal,x-5,y-4,10,.75)
  rect('#bae0bd',x-4.75,y-4,6,.25)

  // Keep the centre of the glass clear for the moving light on the shore.
  rect(lit?'#dd6922':'#486479',x-3.5,y-3,7,6.5)
  rect(lit?'#ffb334':'#90afa8',x-2.75,y-2.75,5.5,5.5)
  rect(lit?'#ffdc6b':'#546f77',x-1.75,y-2.75,3.5,6)
  if(lit) {
    oval('#fff1a0',x,y+.5,1.5,2.25)
    poly('#ffffdd',x-1,y+1,x+.5,y-2.5,x+.25,y-1,x+1,y+1,x,y+2)
  }
  for(const d of [-1,1]) {
    const a=x+d*2
    rect('#4c2926',a-.25,y-3,.5,6.5)
    rect(brass,a-.25,y-3,.25,6.5)
    rect(lit?'#fff5b3':'#d6f5ee',x+d*3,y-2.5,.25,3.75)
    line('#5c3025',a,y-2.75,x+d*3.5,y-1.25,.5)
    line('#5c3025',a,y+2.75,x+d*3.5,y+1.25,.5)
    rect(brass,x+d*3.75,y-2.5,.25,5.25)
  }
  line(lit?'#fffbc8':'#d8ebe4',x-1.5,y-.5,x,y-2,.5)
  rect('#723427',x-1.25,y+2.5,2.5,.75)
  rect(ink,x-4.75,y+3.25,9.5,1.75)
  rect(copper,x-4.25,y+3.5,8.5,1)
  rect(honey,x-4.25,y+3.5,6,.25)
  for(const d of [-1,1]) rivet(p,x+d*3.25,y+4)
  rect(ink,x-3,y+5,6,1)
  rect(teal,x-2.5,y+5,5,.5)
  if(hanging) {
    poly(ink,x-2.5,y+5.75,x+2.5,y+5.75,x,y+7.75)
    rivet(p,x,y+6.5)
  }
}

export function lantern4(p,x,y,hanging=false,lit=true) {
  if(lit) p.glow(x,y,21,'#ff912a5c')
  housing(p,x,y,lit,hanging)
  if(lit) p.glow(x,y,8,'#ffb32850')
  // Snow sits on the cap, above the panes and the moving flame.
  lanternSnow(p.snow,x,y)
}

export function pathLamp4(p,x,y,lit=true) {
  const {rect,oval,line}=p
  oval('#131624b3',x,y,3.75,.75)
  rect(ink,x-1.75,y-19,3.5,20)
  rect('#743822',x-1.25,y-18,2.5,18)
  rect('#b76834',x-1.25,y-18,1.5,16)
  rect('#f1b061',x-1.25,y-17,.5,15)
  line('#834227',x-.25,y-12,x-.5,y-9,.25)
  line('#d98843',x-.5,y-8.5,x-.25,y-5.5,.25)
  line('#54291f',x+.5,y-9.75,x+.75,y-7,.25)
  for(const d of [-1,1]) {
    line(ink,x+d*3.25-.5,y-18.5,x+d-.5,y-14,1.25)
    line(brass,x+d*3.25-.25,y-18.5,x+d-.25,y-14,.5)
  }
  for(const h of [-14,-5,-2]) {
    rect(ink,x-2.25,y+h,4.5,2)
    rect(iron,x-2,y+h+.25,4,1.25)
    rect('#98aa9e',x-1.75,y+h+.25,3,.25)
    rivet(p,x,y+h+1)
  }
  lantern4(p,x,y-23,false,lit)
}

// Cross-fade two small cached images instead of redrawing the metal at dusk.
const dark=sprite(12,16,6,10,p=>housing(p,0,0,false))
const bright=sprite(12,16,6,10,p=>housing(p,0,0,true))
const hanging=sprite(12,20,6,12,p=>housing(p,0,0,true,true))

const hangingDark=sprite(12,20,6,12,p=>housing(p,0,0,false,true))

export function harbourLamp(p,x,y,suspended=false,lit=true) {
  if(suspended) p.ctx.drawImage(lit?hanging():hangingDark(),x-3.75,y-7.5,7.5,12.5)
  else p.ctx.drawImage(lit?bright():dark(),x-4.5,y-7.5,9,12)
}

export function stepLantern(p,x,y,on) {
  const {ctx,fine}=p
  fine.rect(iron,x-1.5,y-2,4,2)
  fine.rect('#879887',x-1.5,y-2,3.5,.5)
  rivet(fine,x+.5,y-1)
  ctx.drawImage(dark(),x-3.5,y-16.5,8,12)
  if(on) {
    ctx.globalAlpha=on
    ctx.drawImage(bright(),x-3.5,y-16.5,8,12)
    ctx.globalAlpha=1
  }
}
