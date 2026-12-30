import { flagstone } from './ground.js'
import { random } from './pixels.js'
import { snowTint } from './winter.js'
import { bolt, flax, ink, iron, zinc } from './harbour.js'
import { postBand } from './pierFittings.js'
import { ashlar } from './shoreStone.js'

// A few cut blocks survive among the tumbled granite. The top has
// weathered away at the corners, leaving a bright lip above the split.
export function capstone(p,x,y,w,snow,seed) {
  const {poly,rect,line}=p,r=random(834+seed)
  const a=x-w,b=x+w,j=x+r(-3,4)
  const ridge=snowTint('#beab8d','#dce9ef',snow),edge=snowTint('#ffdda0','#ffffff',snow)
  poly(ink,a-1,y+5,a,y,a+3,y-2,b-2,y-2,b+1,y,b-1,y+5,x-2,y+6)
  poly('#565a68',a,y+4,a+1,y,b-2,y,b-4,y+4,j,y+5)
  poly('#353c51',b-2,y,b,y,b-2,y+4,b-4,y+4)
  poly(ridge,a,y+.5,a+3,y-2,b-2,y-2,b,y-.5,b-3,y,x,y+1)
  line(edge,a+3,y-2,b-2,y-2,.5)
  line('#c4ac87',a,y+.5,j-1,y+.75,.5)
  line('#1f293b',j,y+1,j-1,y+2.5,.75)
  line('#1f293b',j-1,y+2.5,j-1,y+5,.75)
  line('#ae9980',j+.75,y+1,j,y+2,.5)
  if(p.fine) flagstone(p.fine,a+1,y+1,b-a-5,3.75,seed)
  if(p.fine) for(let i=0;i<2*w;i++) {
    const u=x+r(2-w,w-4),v=y+r(-5,15)/4
    rect(i%3?'#17233b70':'#fff0c580',u,v,r(2,9)/4,.25)
    if(i%5===0) rect('#dfcb9959',u,y+1,.5,r(2,8)/4)
  }
}

function eye(p,x,y) {
  const {rect,oval}=p
  rect(ink,x-2,y-1.25,4,2.75)
  rect('#39615f',x-1.75,y-1,3.5,2)
  rect('#a8b598',x-1.5,y-1,3,.5)
  oval(ink,x,y+2,2.5,2.75)
  oval('#ba6b3f',x,y+1.75,2,2.25)
  oval(flax,x-.25,y+1.5,1.75,1.75)
  oval(ink,x,y+1.75,1.5,1.5)
  oval('#434b58',x,y+1.75,1,1)
  bolt(p,x,y)
}

export function marker(p,snow) {
  const {rect,oval,line}=p
  capstone(p,0,-6,9,snow,231)
  ashlar(p,-8,-6,7,5,21)
  ashlar(p,-1,-6,8,5,22)
  oval('#15152899',1,-7,6,1)
  rect(ink,-4,-9,8,2.5)
  rect('#44706b',-3.5,-8.5,7,1.25)
  for(const a of [-3,3]) bolt(p,a,-8)
  rect(ink,-2.5,-21,5,14)
  rect('#84422d',-2,-20,4,12)
  rect('#c0753c',-1.75,-20,2,12)
  rect('#ffa854',-1.75,-20,.5,12)
  if(p.fine) {
    rect('#4c2b2c',1,-17,.5,7)
    line('#85452e',-.75,-16,-.5,-11,.25)
  }
  for(const y of [-19.5,-10.5]) postBand(p,0,y)
  for(const b of [-15.5,-14,-12.5]) {
    rect(ink,-2.75,b,5.5,1.5)
    rect('#ae6236',-2.5,b,5,1)
    for(let i=-2.5;i<2;i+=1.25) line(flax,i,b+.75,i+.75,b,.5)
  }
  rect(snowTint('#d99956','#e5f1fc',snow),-3,-20,6,.5)
  eye(p,-1,-4)
}

// Iron stanchions with a slack chain along the landward end of the wall.
export function chain(p,x,y,end,snow) {
  const {oval,rect,line}=p
  for(const [a,b] of [[x,y],[x+36,end]]) {
    capstone(p,a,b,8,snow,a)
    oval(ink,a,b-1,4,.75)
    rect(ink,a-2.25,b-10,4.5,10)
    rect('#3a5b5e',a-1.75,b-9,3.5,8)
    rect('#828f85',a-1.5,b-9,.75,8)
    rect(iron,a+.75,b-9,1,8)
    if(p.fine) {
      rect('#aec2a6',a-1.5,b-8,.25,4)
      rect('#152634',a+.5,b-7,.25,3)
      rect('#bf7142',a-2,b-8,4,.5)
    }
    postBand(p,a,b-3)
    rect(ink,a-3,b-11,6,2.75)
    rect('#a96036',a-2.5,b-10.5,5,1.5)
    rect(snowTint(flax,'#f4fcff',snow),a-2.25,b-10.5,4.5,.75)
    bolt(p,a,b-6.75)
  }
  const sag=t=>y+(end-y)*t-7+17*t*(1-t)
  for(let i=0;i<18;i++) {
    const a=x+i*2,b=sag(i/18),v=sag((i+1)/18)
    line(ink,a-.75,b-.75,a+1.25,v-.75,1.75)
    line(i%2?zinc:'#bc885b',a,b,a+2,v,.75)
    if(p.fine) {
      line(i%2?'#ece7c7':flax,a,b-.25,a+1,(b+v)/2-.25,.25)
      if(i%2) rect(ink,a+.5,(b+v)/2,.75,.5)
    }
  }
}

// The wrack hangs from cracks. Mussels and limpets cling to the damp
// side, below the ledge where the snow settles.
export function rockLife(p,x,y,seed) {
  const {oval,line,rect}=p,r=random(762+seed*1499)
  const side=r()?1:-1,blades=r(3,8),shells=r(2,9)
  for(let i=0;i<blades;i++) {
    const a=x+r(-3,3),b=y+r(-4,6)/4
    const length=r(5,16)/4,u=a+r(-7,1)/4
    line('#102b30',a,b,u,b+length,1.5)
    line(i%2?'#527143':'#838738',a,b,u,b+length*.8,1)
    rect(i%3?'#bcc260':'#ebad41',a,b,.75,.75)
    if(p.fine) line('#a2ac50',a,b,u,b+length*.6,.25)
  }
  for(let i=0;i<shells;i++) {
    const a=x+side*r(13,28)/4,b=y+r(1,15)/4
    oval('#11192a',a,b,1,1)
    oval(i%3?'#484964':'#c6a579',a,b-.25,.75,.75)
    if(p.fine) {
      line(i%3?'#89b0be':'#ffdfaa',a-.5,b-.25,a,b-.75,.25)
      rect(ink,a,b-.25,.5,.5)
    }
  }
}
