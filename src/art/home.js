import { at, ink } from './roomKeeper.js'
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
  if(!winter || time==null) return
  const t=time%37
  if(t>18) return
  const flight=clamp(1-t/2)+clamp((t-16)/2)
  const hop=Math.max(0,1-Math.abs(t-6)*2)
  const x=birdX(t,frame), y=-8-4*hop-25*flight
  const fluff=Math.max(cover,rime)*(1-flight)
  const d=t<11?1:-1
  const peck=t>8 && t<11?3*Math.max(0,Math.sin(t*6)):0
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

export function rocker(p,front) {
  const {rect,oval,line}=p
  if(!front) {
    for(let i=-3;i<=3;i++) {
      line(ink,i*10,-94,i*9,-34,5)
      line(oak,i*10+1,-93,i*9+1,-33,3)
      line(brass,i*10+1,-92,i*9+1,-37)
      for(const y of [-83,-78,-53,-48]) {
        const x=i*(9+(-y-34)/60)+2
        oval(ink,x,y,3,2)
        oval('#a65732',x,y,2,2)
        rect(brass,x-1,y-1,2)
      }
    }
    oval(ink,1,-93,35,8)
    oval(oak,1,-94,33,6)
    line(brass,-24,-97,25,-97,2)
    line('#562424',-22,-91,24,-91,2)
    for(const x of [-12,0,12]) {
      p.poly('#683028',x-6,-94,x,-98,x+6,-94,x,-90)
      p.poly('#e59849',x-4,-94,x,-97,x+4,-94,x,-91)
      rect(light,x-1,-95,2,2)
    }
    for(const x of [-28,28]) oval(light,x,-94,2)
    for(const d of [-1,1]) {
      line(ink,d*23,-34,d*30,3,6)
      line(oak,d*23+1,-33,d*30+1,3,4)
      line(brass,d*23+1,-29,d*30+1,4)
      line(ink,d*32,-31,d*40,1,4)
      line(oak,d*32+1,-30,d*40+1,2,2)
    }
    rect(ink,-30,-12,62,7)
    rect(oak,-30,-11,62,4)
    rect(brass,-30,-11,62)
    rect(ink,-31,-40,65,11)
    rect('#2f6465',-29,-39,61,7)
    rect('#81a682',-28,-39,59,2)
    for(let i=-25;i<=26;i+=5) rect('#95b88c',i,-35,2)
    rect(brass,-27,-31,56)
    return
  }
  for(const d of [-1,1]) {
    line(ink,29*d,-50,28*d,-30,5)
    line(oak,29*d+1,-50,28*d+1,-30,3)
    oval(ink,30*d,-51,9,4)
    oval('#b26030',30*d,-52,8,3)
    rect(light,30*d-5,-54,10)
    for(let i=0;i<23;i++) {
      const x=d*(11+i*1.6), y=7-(i-8)**2*.052
      rect(ink,x,y,3,6)
      rect(oak,x,y+1,3,4)
      rect(brass,x,y+1,3)
    }
  }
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
  const {line,poly,oval,rect}=p
  const span=width/2
  const swing=Math.sin(t*1.35)*Math.abs(wind)*(1-sitUp)
  const shift=Math.round(wind*(occupied?1:2)*(1-sitUp)*(.7+.3*Math.sin(t*1.35)))
  const sag=(occupied?8:5)+swing
  for(const d of [-1,1]) {
    line(ink,d*span,-slingDrop,d*17+shift,-5,2)
    line(light,d*span,-slingDrop,d*17+shift,-5)
    rect(brass,d*span-1,-slingDrop-1,3,3)
  }
  p.ctx.save()
  p.ctx.translate(shift,0)
  poly(ink,-18,-6,0,sag-6,18,-6,14,sag-1,0,sag+2,-14,sag-1)
  if(occupied) {
    const y=sag-13
    p.ctx.save()
    p.ctx.translate(4,y+4)
    p.ctx.rotate(1.05*sitUp)
    p.ctx.translate(-4,-y-4)
    line(ink,-9,y,5,y+5,6)
    line('#bd6925',-9,y,5,y+4,4)
    if(p.fine) p.fine.line('#ffbb65',-4,y+2,2,y+4,.75)
    // Keep his eyes level as his shoulders come up from the canvas.
    p.ctx.translate(-10,y-2)
    p.ctx.rotate(-.97*sitUp)
    p.ctx.translate(10,2-y)
    oval(ink,-10,y-2,4,5)
    oval('#eeae70',-8,y-2,3,3)
    rect(ink,-8,y-3,3)
    oval('#e2d5b6',-6,y+1,3,2)
    line(ink,-14,y-6,-4,y-6,2)
    rect('#394050',-13,y-8,7,3)
    line(brass,-12,y-7,-7,y-7)
    if(p.fine) {
      p.fine.line('#f9c77f',-13,y-8,-7,y-8,.5)
      p.fine.line('#bd884c',-12,y-5,-6,y-5,.5)
      p.fine.line('#ffe1a0',-8,y-4,-6,y-4,.5)
      p.fine.line('#967869',-10,y,-7,y+3,.75)
    }
    p.ctx.restore()
    if(sitUp>0) {
      const shoulder=-7+8*sitUp
      line(ink,shoulder,y+1-8*sitUp,6,y+4,3)
      line('#e59b3e',shoulder,y+1-8*sitUp,6,y+4,2)
      oval('#eeae70',7,y+4,1.5)
    }
    line('#30394b',3,y+4,12-9*sitUp,y+1+8*sitUp,4)
    line(ink,12-9*sitUp,y+1+8*sitUp,16-12*sitUp,y-2+13*sitUp,3)
  }
  for(let x=-17;x<=17;x++) {
    const y=sag-4-(sag+1)*(x/17)**2
    rect('#1a3444',x,y,1,6)
    rect('#498481',x,y,1,4)
    rect(Math.abs(x)%7<2?brass:light,x,y,1,2)
    if(p.fine) {
      p.fine.rect('#10283a',x,y+5,.75,1)
      p.fine.rect('#95b9a2',x,y+2,.5,1.5)
    }
  }
  if(occupied) {
    if(sitUp>.5) {
      line('#30394b',3,sag-5,2,sag+3,4)
      line(ink,2,sag+3,5,sag+4,3)
    }
    line('#2b3546',5,sag-6,8,sag+3,4)
    line(ink,8,sag+3,12+swing,sag+4,3)
    line('#a87449',9,sag+3,13+swing,sag+4)
  }
  p.ctx.restore()
}

export function homeIcon(p,key) {
  const sizes={gramophone:.6,feeder:.85,easel:.54,rocker:.25,basket:.55,hammock:.62}
  at(p,18,key==='rocker'?27:key==='basket'?21:key==='hammock'?17:30,()=>{
    p.ctx.scale(sizes[key],sizes[key])
    if(key==='gramophone') gramophone(p,3)
    if(key==='feeder') feeder(p,true,5)
    if(key==='easel') easel(p)
    if(key==='rocker') { rocker(p,false); rocker(p,true) }
    if(key==='basket') { basket(p,false); basket(p,true) }
    if(key==='hammock') sling(p,false,0)
  })
}
