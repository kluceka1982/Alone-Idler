import { flagstone } from './ground.js'
import { random } from './pixels.js'
import { sprite } from './architecture.js'

const ink='#111829', shadow='#2b3041', shell='#ffe5ad'

// One rough-hewn face, with a chipped sunlit arris and a darker return.
export function ashlar({rect,line},x,y,w,h,seed) {
  const rand=random(3001+seed*179)
  const [stone,rim,edge]=[
    ['#796e68','#b29a7a','#e9ca92'],['#596476','#8b9290','#ccc5a9'],
    ['#716b67','#a69580','#dac398'],['#526070','#808b8e','#bfbbb0'],
    ['#8c7865','#bba487','#fbe3ab']
  ][rand(0,4)]
  rect(ink,x,y,w,h)
  rect(stone,x+.25,y+.25,w-.75,h-.75)
  rect('#26243877',x+.5,y+h-1.25,w-1,.75)
  rect('#171c3188',x+w-1.25,y+.5,.75,h-1)
  rect(rim,x+.25,y+.25,w-1.25,.75)
  rect(edge,x+.5,y+.25,rand(3,Math.floor(w*3))*.25,.25)
  rect(rim,x+.25,y+1,.5,h-2)
  for(let i=0;i<w*1.35;i++) {
    const a=x+rand(3,4*w-6)/4,b=y+rand(4,4*h-5)/4
    rect(rand()?'#201e326b':'#f5dab96b',a,b,rand(1,4)*.25,.25)
  }
  const corner=x+rand(4,4*w-6)*.25
  rect(shadow,corner,y,.75,.5)
  if(rand(0,3)===0) {
    line(shadow,corner,y+.5,corner+.75,y+1.5,.5)
    line(shadow,corner+1,y+1.5,corner+.5,y+2.25)
    rect(edge,corner+.5,y+.5,.5,.25)
  }
}

function weed({line,rect},x,y,length) {
  for(let i=0;i<3;i++) {
    const a=x+i,b=y+length*(i===1?1:.6)
    line('#1b3336',a,y,a-.75,b,1)
    line(i===1?'#668547':'#486651',a,y,a-.75,b,.5)
    const d=i%2?1:-1
    line('#587348',a-.5,b-1,a+d*.75,b-.5,.5)
    line('#aec166',a-.5,b-1.25,a+d*.75,b-.75,.25)
    rect('#b6b967',a,y,.75,.5)
    rect('#90a353',a-.75,b-.5,.75,.5)
  }
}

// Keep the stone texture fixed while snow and flowers change above it.
export const foundation=sprite(44,11,0,0,(p,width)=>{
  const {rect}=p,rand=random(728)
  rect(ink,0,0,width,8)
  for(let row=0;row<2;row++) {
    const y=row*4
    for(let i=0;i<width;) {
      let w=!i && row?4:rand(6,9)
      if(width-i-w<4) w=width-i
      ashlar(p,i,y,w,4,i+11*row)
      if(rand()) {
        rect('#39463c',i+.5,y+3,w*.5,.75)
        rect('#809152',i+.75,y+3,.75,.25)
      }
      i+=w
    }
  }
  rect('#10172c66',0,4,width,4)
  rect('#181427a3',0,0,width,1.5)
  for(const a of [1,width-5]) weed(p,a,5.75,3.25)
})

// The masonry stays put. The wet stones at the foot follow the tide.
const gate=sprite(60,42,30,6,(p,depth,lit)=>{
  const {rect,poly,oval,line,glow}=p
  const rand=random(619)
  oval('#132338ad',0,depth,28,2)
  for(const d of [-1,1]) {
    const x=10*d
    for(let i=0;3+i*3.5<depth-1;i++) {
      const y=3+i*3.5
      ashlar(p,x-4.25,y,8.5,Math.min(3.75,depth-y),35+i+9*d)
    }
    rect('#17192e8c',x+2.25,4,2,depth-4)
    rect('#101b3180',x-4.25,depth-5,8.5,5)
    rect('#10192d99',x-4.25,4,8.5,2)
    ashlar(p,x-5,2.25,10,2.75,11+d)
    rect('#a18c6c',x-4,5,8,.5)
    for(const j of [-3,3]) rect('#4a4651',x+j,3,.5,1.75)
    if(lit) rect('#ffcc7288',x-4*d-.25,5.5,.5,depth-6)
    weed(p,x+(d<0?-4:1),d<0?8:12,3.75)
    // Slabs at different angles break up the two feet of the ruin.
    for(let i=0;i<6;i++) {
      const u=x+d*(i*3-3),v=depth-(i%3)*.5
      const h=[3,5,4,3.5,1.75,1][i]
      poly(ink,u-4,v,u-2,v-h,u+1,v-h-.5,u+4,v-1,u+4,v)
      poly('#364459',u-3.5,v,u-2,v-h,u+1,v-h,u+2,v)
      poly('#647278',u-3,v-1,u-2,v-h,u+1,v-h-.25,u,v-h*.55)
      line('#abb6a3',u-2,v-h,u+1,v-h-.25,.5)
    }
    weed(p,x+2*d,depth-3.5,2)
    for(let i=0;i<22;i++) {
      const a=x+d*rand(-20,62)*.25,b=depth+rand(-2,15)*.25
      rect(i%3?'#82aebe':'#d5e6d9',a,b,rand(1,14)*.25,.25)
    }
  }
  // Broken top course, lintel and the bronze socket in the centre.
  for(const [x,y,w] of [[-13,-4,6],[-7,-3.5,4],[5,-3,5]]) ashlar(p,x,y,w,3,x+51)
  rect(ink,-15.5,-2,31,5.5)
  for(let i=0;i<5;i++) ashlar(p,-15+i*6,-2,6,4.75,17+i)
  rect('#d3b184',-15,-2,30,.5)
  rect('#473c40',-15,1.5,30,.75)
  rect('#9d8269',-15,2.25,30,.5)
  for(const d of [-1,1]) {
    for(let j=1;j<=3;j++) {
      const a=d*(3+3*j)
      line('#403638',a-1,0,a,.75,.5)
      line('#ebc489',a,.75,a+1,0,.5)
    }
  }
  weed(p,-13.75,-2.5,3.25)
  poly(ink,-4,-3.25,4,-3.25,2.5,4.5,-2.5,4.5)
  poly('#a36c41',-3.5,-2.75,3.5,-2.75,2,4,-2,4)
  line('#ffe09a',-3.25,-2.75,-2,3.5,.5)
  oval(ink,0,.25,2.5)
  oval('#e8ad61',0,.25,2)
  oval('#263947',0,.25,1.5)
  poly(lit?shell:'#be9767',0,-1.25,1,.25,0,1.75,-1,.25)
  if(lit) {
    glow(0,12,15,'#ffc16880')
    rect('#ffb45c55',-1.5,4.5,3,depth-4.5)
    rect('#ffcc77',-.75,4.5,1.5,depth-4.5)
    rect('#fffde5',-.25,4.5,.5,depth-4.5)
    for(let i=0;i<9;i++) {
      const w=rand(5,19)*.25
      rect(i%3?'#e4ab6c':'#fff0bb',-w*.5+rand(-6,6)*.25,depth+1+i,w,.5)
    }
  }
})

export function westGate(p,x,top,base,lit) {
  p.ctx.drawImage(gate(base-top,lit),x-30,top-6,60,42)
}

const stairs=sprite(50,22,27,9,(p,exposed)=>{
  const {rect,line,oval}=p
  const rand=random(626)
  for(let i=0;i<3;i++) {
    // Both hollows on the upper tread must clear the first jetty post.
    const x=-13-4*i,y=-8+5*i
    ashlar(p,x,y,21,6.75,96+i)
    rect('#12334988',x+.5,y+3.25,20,2.75)
    rect('#9c937d',x+.25,y+.25,20.25,2)
    rect('#d5c09a',x+.75,y+.25,16,1.5)
    rect(shell,x+1,y+.25,8,.5)
    rect('#f1d09a',x+.5,y+2,18,.5)
    flagstone(p,x+.25,y+2.5,20.25,2.5,45+i)
    for(let j=0;j<20;j++) {
      rect(j%2?'#87654d99':'#ffe6b4',x+rand(4,73)*.25,y+rand(2,7)*.25,rand(1,5)*.25,.25)
    }
    const crack=x+[6.25,14.75,8][i],d=i===0?1:-1
    line('#363449',crack,y+.25,crack+1.25*d,y+2.5,.5)
    line('#29323e',crack+1.25*d,y+2.5,crack+.25*d,y+4.5,.5)
    line('#a49d86',crack+1.25*d+.5,y+2.5,crack+.25*d+.5,y+4.5)
    for(let j=0;j<4;j++) {
      const a=x+rand(1,16),b=y+rand(13,19)*.25
      rect('#31536a',a,b,3,.75)
      rect('#91b3bb',a+.25,b,rand(2,9)*.25,.25)
    }
    if(exposed) for(const dx of [4,10]) {
      oval('#ffeeaf',x+dx,y+1.5,1.75,1)
      oval('#724d39',x+dx,y+1,1.75,1)
      oval('#162639',x+dx,y+1.25,1.25,.5)
      rect('#88a9b5',x+dx-.75,y+1.5,.75,.25)
    }
    else for(let j=0;j<5;j++) weed(p,x+1+3.5*j,y+.5,3+j%3)
    weed(p,x+.25,y+1.75,[2.5,1.25,3][i])
    if(i===2) weed(p,x+17.5,y+2.75,2.75)
    rect('#b7d6df',x+1,y+5,4,.5)
  }
  for(const [x,y,w] of [[-24,8,7],[-18,9,13],[-10,8.25,8],[-4,9,6],[-20,10,8],[-9,10.5,3]]) {
    rect('#85b7c8',x,y,w,.5)
    rect('#deedea',x+1,y,w*.35,.25)
  }
})

export function tidalSteps(p,x,y,exposed) {
  p.ctx.drawImage(stairs(exposed),x-27,y-9,50,22)
}
