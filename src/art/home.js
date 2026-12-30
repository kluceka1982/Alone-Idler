import { danglingBoot, recliningKeeper } from './keeper4.js'
import { at, ink } from './roomKeeper.js'
import { rocker } from './rocker.js'
import { slingDrop } from './anchors.js'
import { snowTint, winterDepth } from './winter.js'
import { birdWind } from './wildlife.js'

const brass='#e69e45', light='#ffe5a0', oak='#8b4328'
const clamp=t=>Math.max(0,Math.min(1,t))

// Shared drawings for the workbench, the room and the keeper's hands.
export function gramophone(p,t) {
  const {rect,oval,line,poly}=p
  const on=t!=null, lift=on?1-clamp(t/2.4):0
  line(ink,12,-9,14,-24,4)
  line(brass,13,-10,15,-23,2)
  poly(ink,16,-18,8,-17,-9,-18,-15,-36,-5,-42,7,-34,11,-24,16,-23)
  poly('#a04b22',15,-19,8,-18,-9,-20,-12,-36,-5,-41,6,-33,10,-23,15,-22)
  for(const [x,y] of [[-5,-39],[1,-31],[-6,-22]]) line(brass,11,-21,x,y,2)
  line(light,-5,-40,6,-32)
  oval(ink,-8,-30,10,12)
  oval(brass,-8,-30,9,11)
  oval(light,-8,-30,8,10)
  oval('#ba6228',-8,-30,7,9)
  oval('#713224',-6,-30,5,7)
  oval('#351927',-4,-30,3,4)
  for(const y of [-37,-24]) line('#f4a839',-11,y,-6,-30)
  rect(ink,-18,-10,37,11)
  rect(oak,-17,-8,35,7)
  rect('#c56b31',-17,-9,35,2)
  rect('#4a2222',-13,-6,26,4)
  rect(brass,-4,-5,9,2)
  for(const x of [-16,15]) rect(light,x,-8,1,7)
  oval(ink,0,-10,17,4)
  oval('#89705d',0,-11,15,3)
  if(p.density===4) {
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6
      line(i%2?'#f8bc51':'#883d20',-8+6*Math.cos(a),-30+8*Math.sin(a),-8+8*Math.cos(a),-30+10*Math.sin(a),.5)
    }
    line('#fff0ad',-13,-38,-9,-40,.75)
    line('#ffc564',-15,-35,-16,-29,.5)
    line('#532127',2,-32,10,-22,.75)
    line(light,3,-30,10,-22,.5)
    rect('#ee9d4c',-16,-1.75,33,.5)
    rect('#fff5b7',-3,-5,6,.5)
    for(const i of [-11,-7,7,11]) {
      rect('#ca803f',i,-5.75,1,3)
      rect(light,i,-5.5,.5,1.25)
    }
    oval('#32232b',0,-11,13,2.5)
    oval('#a98559',0,-11,10,1.75)
    oval('#534034',0,-11,9,1.25)
    rect(light,-.5,-13,1,2.5)
    line(brass,17,-4,21,-4,1)
    line(brass,21,-4,21,-8,1)
    rect(light,20,-8,4,1.5)
  }
  if(on) {
    const x=-13*lift,y=-12-12*lift
    oval('#151427',x,y,15,4)
    oval('#3d3847',x,y,12,3)
    oval('#171525',x,y,10,2)
    oval('#c1442a',x,y,5,2)
    rect(light,x-1,y,2,1)
    for(const a of [0,Math.PI]) {
      const c=Math.cos(t*3+a),s=Math.sin(t*3+a)
      line('#e9cba0',x+6*c,y+1.6*s,x+14*c,y+3.5*s)
    }
    line(brass,15,-14,8+7*lift,-12-6*lift,2)
  }
}

export function easel(p,stroke=0) {
  const {rect,line,poly}=p
  for(const d of [-1,1]) {
    line(ink,-1,-50,17*d,-2,3)
    line(brass,0,-49,17*d,-1)
  }
  rect(ink,-20,-43,41,32)
  rect('#f6d295',-19,-42,39,30)
  rect('#8ab4bb',-17,-40,35,26)
  rect('#33657d',-17,-24,35,10)
  poly('#43525b',-17,-20,-17,-28,-11,-35,-6,-36,3,-34,9,-29,14,-20,8,-20,4,-28,-3,-30,-7,-28,-8,-21)
  line('#ffe09a',-11,-35,-4,-36)
  line('#687461',-9,-33,4,-32,2)
  for(let i=0;i<5;i++) rect('#cce2d2',-14+(i*7)%23,-22+i*1.6,5)
  rect(ink,-22,-12,45,4)
  rect(brass,-21,-11,43)
  rect(oak,-4,-45,9,5)
  rect(light,-3,-45,7)
  if(p.density===4) {
    for(let i=0;i<38;i++) {
      const a=(i*17%31)-16,b=-23+i%9
      if(b>=-19 || a>13 || a<-14 || Math.abs(a+2)<4)
        rect(i%3?'#7ebcae':'#f1dea8',a,b,1+i%3,.25)
    }
    for(let i=0;i<19;i++) {
      const a=i-10,b=-34+Math.abs(a+6)*.5
      line(i%3?'#293749':'#83938b',a,b,a-1,b+1+i%2,.5)
    }
    for(const a of [-14,-9,6,9]) line('#273748',a,-26,a-1,-21,.5)
    line('#baa273',-12,-34,-6,-35.75,.75)
    for(const a of [7,11]) {
      line(ink,a,-37,a+1,-36,.5)
      line(ink,a+1,-36,a+2,-37,.5)
    }
    rect('#a95c32',-20,-10,42,1)
    rect('#f1b668',-14,-9.75,9,.25)
    p.oval(ink,0,-43,1.25)
    p.oval(light,-.25,-43.25,.75)
    for(const a of [-18,18]) rect('#a46a37',a,-41,.5,28)
  }
  if(stroke) line('#fff0bc',-12,-19,-12+10*stroke,-21,2)
}

export function feeder(p,winter,time,frame) {
  const {line,rect,poly,oval}=p
  const {cover,rime}=frame?winterDepth(frame):{cover:winter?1:0,rime:0}
  for (const x of [-11,10]) {
    rect(ink,x,-18,3,17)
    rect(brass,x,-17,1,15)
  }
  poly(ink,-18,-16,0,-30,18,-16,18,-14,-18,-14)
  poly('#a33c27',-15,-16,0,-28,15,-16)
  const edge=snowTint(light,'#e7f2ef',Math.max(cover,.75*rime))
  for(const d of [-1,1]) line(edge,0,-29,16*d,-17,1+2*cover)
  for(let i=0;i<4;i++) {
    const w=2+i*3
    line('#712929',-w,-25+i*3,w,-25+i*3)
    line('#de6738',-w+1,-24+i*3,0,-24+i*3)
  }
  rect(ink,-18,-16,37,2)
  rect(oak,-14,-14,29,1)
  for(const x of [-10,11]) {
    line(light,x,-13,x,-6)
    rect(oak,x-1,-6,3,3)
  }
  rect(ink,-18,-3,37,5)
  rect('#a95b32',-17,-2,35,3)
  rect(light,-17,-2,35)
  if(p.density===4) {
    for(let i=0;i<4;i++) {
      const b=-25+i*3
      for(let x=-1-i*3;x<2+i*3;x+=4) rect('#64242a',x,b,.5,2.5)
      rect('#ffac50',-2-i*3,b+.25,4+i*6,.25)
    }
    oval(ink,0,-20,3.5)
    oval(brass,0,-20,2.75)
    oval('#352026',0,-20,2)
    for(let i=0;i<22;i++) oval(i%3?brass:light,i*1.25-13,-3.25-i%3*.5,.75,.5)
    for(const a of [-10.5,11]) {
      rect('#894227',a,-13,.75,9)
      line('#deb878',a,-10,a+(a>0?-4:4),-14,.75)
      oval(ink,a,-.25,1)
      oval(brass,a,-.5,.5)
    }
  }
  if(!winter || time==null) return
  const t=time%37
  if(t>18) return
  const flight=clamp(1-t/2)+clamp((t-16)/2)
  const hop=Math.max(0,1-Math.abs(t-6)*2)
  const x=birdX(t,frame), y=-8-4*hop-25*flight
  const fluff=Math.max(cover,rime)*(1-flight)
  const d=t<11?1:-1
  const peck=t>8 && t<11?3*Math.max(0,Math.sin(t*6)):0
  const fine=p.density===4 || p.fine
  if(fine) {
    for(const a of [-2,1]) {
      line(ink,x+a,y+2,x+a+d*.5,y+4.5,.75)
      line('#a86a41',x+a,y+4.25,x+a+d*1.5,y+4.75,.5)
    }
    poly(ink,x-3*d,y+1,x-10*d,y-2,x-10*d,y-4,x-2*d,y-2)
    line('#738fa0',x-9*d,y-3.5,x-3*d,y-1,.75)
    line('#e1e2c6',x-9*d,y-2.25,x-6*d,y-1.25,.5)
    oval(ink,x,y,6+fluff,4+fluff)
    oval('#cb7533',x+d,y+1,4.75+fluff,3+fluff)
    oval('#ffbc4c',x+1.25*d,y+.5,4+fluff,3+fluff)
    oval('#ffde82',x+2*d,y+1,2+fluff,2+fluff)
    for(let i=0;i<4;i++) line('#eb9843',x+(i-1)*d,y+1.5,x+i*d,y+2.25,.5)
    // The primaries fold flat against the flank on landing.
    const lift=flight?6-6*Math.cos(t*21):0
    for(let i=3;i>=0;i--) {
      const a=x-(7-i*.75)*d,b=y-lift-2+i*1.25
      line(ink,x-d,y-2,a,b,1.75)
      line(i%2?'#405473':'#688ca1',x-d,y-1.75,a,b+.25,1)
      line('#d1dccd',a+d,b+.5,a+d*2,b+lift*.2+.5,.5)
    }
    oval('#486581',x-1.5*d,y-1.5,3.5,2)
    line('#9bbbc5',x-4*d,y-1.75,x-d,y-.25,.5)
    const hx=x+4*d,hy=y-3+peck
    oval(ink,hx,hy,3.5,3.25)
    line('#638297',hx-2*d,hy-2,hx+d,hy-2.75,.5)
    oval('#d7d1b4',hx-.5*d,hy+.75,2,1.5)
    oval('#fff6d8',hx-d,hy+.5,1.5,1)
    oval('#997153',hx+d,hy-1,1)
    oval(ink,hx+d,hy-1,.75)
    rect(light,hx+d-.5,hy-1.5,.5,.5)
    poly(ink,hx+2*d,hy-.5,hx+5.5*d,hy+1,hx+2*d,hy+1.5)
    line(brass,hx+2.5*d,hy,hx+4.5*d,hy+.75,.5)
    return
  }
  for (const a of [-2,1]) line(ink,x+a,y+2,x+a,y+5)
  line(ink,x-3*d,y,x-9*d,y-3,2)
  oval(ink,x,y,6+fluff,4+fluff)
  oval('#ffc35e',x+d,y+1,4+fluff,3+fluff)
  oval('#456580',x-2*d,y-1,4,2)
  if(flight) line('#283c53',x,y,x-6*d,y-6+6*Math.cos(t*21),3)
  oval(ink,x+4*d,y-3+peck,3)
  rect(light,x+5*d,y-4+peck)
  rect('#ede5ce',x+2*d,y-2+peck,3,2)
  line(brass,x+7*d,y-2+peck,x+9*d,y-2+peck)
}
export function birdX(t,frame) {
  const perch=-6+10*clamp(t-5.5)
  const shelter=frame?birdWind(frame).gust:0
  return perch*(1-.65*shelter)-32*clamp(1-t/2)-42*clamp((t-16)/2)
}

export function basket(p,front) {
  const {oval,rect,line}=p
  if(!front) {
    oval('#140f2185',0,4,30,6)
    oval(ink,0,-8,28,12)
    oval('#bc7339',0,-8,26,10)
    oval('#532428',0,-7,24,9)
    oval('#9c3942',0,-6,23,7)
    for(let i=-16;i<=17;i+=6) line('#e17c55',i,-11,i+3,-6,2)
    if(p.density===4) {
      for(let i=-21;i<=21;i++) {
        const y=-18+i*i*.015
        line(i%3?'#efad62':'#954526',i,y,i+1,y+1.5,.75)
        rect('#ffd887',i,y,1,.25)
      }
      for(let i=-15;i<=15;i+=6) {
        line('#f8b277',i,-11,i+2.5,-6,.5)
        line('#782b3c',i+2,-11,i+4.5,-6,.5)
      }
      for(const y of [-10,-7]) rect('#ffe5a038',-17,y,35,.5)
    }
    return
  }
  if(p.density===4) {
    // Alternate the willow strips in front of and behind the uprights.
    for(let i=-27;i<28;i+=.25) {
      const y=-4-i*i/100
      rect(ink,i,y,.25,12)
      if(Math.abs(i)>26) continue
      for(let j=0;j<5;j++) {
        const t=(i+27+j*2)%4,b=y+1.75+j*1.75
        rect(t<.5?'#582521':t<2?'#a5552e':'#c47b3e',i,b,.25,1.5)
        rect(t<1?'#8f4427':'#ffc378',i,b,.25,.5)
      }
      const twist=(i+27)%2
      rect('#945027',i,y+.25,.25,1.75)
      rect('#ffc577',i,y+.25+twist*.5,.25,.75)
      rect('#ffebaf',i,y+.25+twist*.5,.25,.25)
    }
    return
  }
  for(let i=-27;i<=27;i++) {
    const y=-4-i*i/100
    rect(ink,i,y,1,12)
    if(Math.abs(i)>25) continue
    for(let j=0;j<3;j++) rect((i+30+j*3)%7<3?'#8f4829':'#c47b3e',i,y+1+j*3,1,3)
    rect(i%4?'#ffc376':'#a05332',i,y+1,1,2)
  }
}

export function sling(p,occupied,t,width=50,sitUp=0,wind=0) {
  const {line,poly,rect}=p
  const span=width/2
  const swing=Math.sin(t*1.35)*Math.abs(wind)*(1-sitUp)
  const shift=Math.round(wind*(occupied?1:2)*(1-sitUp)*(.7+.3*Math.sin(t*1.35)))
  const sag=(occupied?8:5)+swing
  for(const d of [-1,1]) {
    line(ink,d*span,-slingDrop,d*17+shift,-5,2)
    line(light,d*span,-slingDrop,d*17+shift,-5)
    rect(brass,d*span-1,-slingDrop-1,3,3)
    if(p.fine) {
      const q=p.fine,x=d*span,b=d*17+shift
      for(const depth of [0,2,4]) {
        q.line(ink,x,-slingDrop,b,-5+depth,1)
        q.line(depth===4?'#d69856':'#ffe6ac',x,-slingDrop,b,-5+depth,.5)
      }
      q.oval(ink,x,-slingDrop,1.5)
      q.oval(brass,x,-slingDrop,1)
      q.oval('#513436',x,-slingDrop,.5)
      q.rect(light,x-.5,-slingDrop-1,.75,.5)
    }
  }
  p.ctx.save()
  p.ctx.translate(shift,0)
  poly(ink,-18,-6,0,sag-6,18,-6,14,sag-1,0,sag+2,-14,sag-1)
  if(occupied) recliningKeeper(p.fine??p,sag-13,sitUp,t)
  for(let x=-17;x<=17;x++) {
    const y=sag-4-(sag+1)*(x/17)**2
    rect('#1a3444',x,y,1,6)
    rect('#498481',x,y,1,4)
    rect(Math.abs(x)%7<2?brass:light,x,y,1,2)
    if(p.fine || p.density===4) {
      rect('#10283a',x,y+5,.75,1)
      rect('#95b9a2',x,y+2,.5,1.5)
      rect('#f2b352',x,y+4,1,.5)
      rect('#c6eee1',x,y+2,.5,.5)
      if(x%2===0) {
        rect('#905335',x,y+5,.5,1.75)
        rect(light,x+.25,y+5,.25,1.5)
        rect('#f3b35a',x-.25,y+6.5,1,.5)
      }
    }
  }
  if(occupied) {
    if(sitUp>.5) danglingBoot(p.fine??p,1,sag-7,0)
    danglingBoot(p.fine??p,6,sag-7,swing)
  }
  p.ctx.restore()
}

export function homeIcon(p,key) {
  const sizes={gramophone:.6,feeder:.85,easel:.54,rocker:.23,basket:.55,hammock:.62}
  at(p,18,key==='rocker'?27:key==='basket'?21:key==='hammock'?17:30,()=>{
    p.ctx.scale(sizes[key],sizes[key])
    if(key==='gramophone') gramophone(p,3)
    if(key==='feeder') feeder(p,true,5)
    if(key==='easel') easel(p)
    if(key==='rocker') rocker(p)
    if(key==='basket') { basket(p,false); basket(p,true) }
    if(key==='hammock') sling(p,false,0)
  })
}
