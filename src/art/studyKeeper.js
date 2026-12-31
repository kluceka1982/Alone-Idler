import { at, arm, boot, hand, indoorLight, ink, jersey, portrait } from './roomKeeper.js'
import { chairBack } from './study.js'
import { roomGrid } from './roomArt.js'
import { surface } from './pixels.js'
import { ship } from './furnishings.js'
import { easel, gramophone } from './home.js'

function seated(p,breath) {
  const {line,poly}=p
  for (const [x,y] of [[43,78],[24,87]]) {
    poly(ink,-8,22,x-6,19,x+9,26,x+6,y-8,x-9,y-7,x-11,44,-4,43)
    poly('#2f3041',-7,24,x-5,21,x+7,27,x+4,y-12,x-7,y-14,x-9,38,-3,40)
    poly('#4b4754',-6,24,x-3,22,x+6,27,x+5,41,x,30,-5,32)
    line('#776466',x+5,29,x+3,53)
    boot(p,x,y)
  }
  const b=breath
  poly(ink,-19,30,-20,-14,-13,-28+b,1,-37+b,16,-32+b,27,-16,23,26,10,33)
  poly(jersey[0],-17,28,-18,-14,-11,-27+b,2,-34+b,15,-30+b,25,-15,21,23,9,30)
  poly(jersey[1],-17,11,-16,-15,-9,-28+b,8,-33+b,20,-21,23,-7,11,15,17,21,-4,18)
  poly(jersey[2],-17,-10,-11,-26+b,4,-33+b,9,-26,0,-13,-11,9)
  line('#aed3dc',-16,-17,-10,-26+b)
  line('#a2c0cf',-10,-26+b,0,-32+b)
  for(const y of [15,19,24]) line('#0f1b30',-12,y,15,y-4,2)
  poly('#8c382a',-9,-33,1,-38,17,-31,17,-24,-9,-24)
  line('#df6939',-10,-33,9,-35,2)
  poly(ink,-11,-31,12,-28,17,-23,15,-15,-9,-23)
  for(let i=0;i<13;i++) line(i%2?jersey[2]:jersey[1],-10+2*i,-30+i*.4,-9+2*i,-24+i*.58,2)
  if (p.density===4) {
    for(let i=0;i<29;i++) line('#86aab044',-15+i,-17,-16+i,11,.5)
    for(let i=0;i<12;i++) line('#93b6c2',-9+2*i,-29+i*.4,-8+2*i,-24+i*.58,.5)
  }
}

// From behind the chair we see the nape and just the far edge of the
// beard. The short peak points across the water, below the window bars.
function horizonProfile({poly,line,oval,density,gradient}) {
  poly(ink,-18,-6,17,-9,19,3,17,12,11,18,1,16,-8,16,-16,10)
  poly('#827978',7,3,17,1,16,11,10,16,4,15)
  poly('#d4c7a9',12,7,17,5,16,10,11,15,10,11)
  line('#ffedbf',13,10,16,7)
  const hair=gradient(-3,16,[[0,'#383342'],[.6,'#827879'],[1,'#b4a694']])
  poly(hair,-17,-4,15,-7,14,6,9,13,2,15,-9,14,-15,9)
  poly('#504c59',-16,-1,7,-4,3,6,2,3,-4,10,-4,6,-7,11,-11,6,-10,10,-15,6)
  for(const [x,y,dx] of [[-15,7,3],[-11,10,4],[-6,13,2],[-1,12,-1],[5,11,-3],[10,9,-2]]) {
    line('#978e8c',x,2,x+dx,y)
    if(density===4) line('#d4c8b1',x+1,5,x+dx+1,y-1,.5)
  }
  oval(ink,14,4,3,5)
  oval('#ba7651',14,4,2,4)
  line('#ffcd8b',13,3,15,1)
  line('#8b4935',14,4,15,5)

  // The brass button sits above the ear, where the band meets the peak.
  poly(ink,12,-7,22,-11,24,-9,23,-7,17,-3,12,-2)
  poly('#d77923',13,-6,22,-10,23,-9,21,-7,14,-3)
  line('#ffe491',17,-8,22,-10)
  poly(ink,-20,0,-22,-9,-18,-16,-10,-20,3,-22,14,-20,19,-15,18,-8,13,-3,0,1,-14,2)
  poly('#a24d1d',-20,-8,-16,-15,-9,-18,3,-20,13,-18,17,-14,16,-9,3,-6,-12,-4)
  poly('#dc801d',-17,-9,-14,-16,-7,-18,5,-20,14,-17,17,-13,15,-11,2,-10,-9,-7)
  poly('#ffbb39',-6,-10,-1,-18,6,-20,13,-17,16,-13,10,-14,1,-12)
  line('#ffda72',-14,-16,-7,-18)
  line('#fff0a1',-7,-18,5,-20)
  line('#fff0a1',5,-20,13,-17)
  line('#99491e',-9,-9,-5,-16)
  poly(ink,-20,-6,-5,-7,9,-10,17,-10,15,-4,4,0,-14,1,-19,0)
  line('#494054',-17,-3,-5,-4,2)
  line('#494054',-5,-4,12,-7,2)
  oval(ink,14,-5,3)
  oval('#ce7427',14,-5,2)
  oval('#ffe8a6',14,-6,1)
  if(density===4) {
    for(let i=0;i<15;i++) {
      const x=-17+i*2,y=-2.5-i*.3
      line('#cf9857',x,y,x+1,y-.25,.5)
    }
    line('#a55222',4,-19,8,-11,.75)
    line('#ffdc78',3,-19,7,-11,.5)
    line('#ffcb6e',13,-4,15,-5,.5)
    line('#ffb842',17,-6,22,-9,.5)
  }
}

function paper(p,x,y,map=false) {
  at(p,x,y,()=>{
    const {rect,poly,line,oval}=p
    poly('#542732',-18,1,-15,-22,17,-21,20,1)
    poly('#efc689',-17,0,-14,-21,16,-20,19,0)
    poly('#ffe6ae',-16,-2,-14,-21,14,-20,16,-3)
    line('#fff5cc',-14,-21,15,-20)
    if(map) {
      poly('#588385',-14,-19,12,-19,6,-15,8,-12,-1,-10,-4,-5,-16,-4)
      line('#2d5060',-4,-6,9,-15)
      oval('#a65334',10,-8,4)
      oval('#ffdc94',10,-8,3)
      line(ink,10,-11,10,-5)
      line(ink,7,-8,13,-8)
      for(let i=0;i<6;i++) rect('#f8df99',i*2-12,-14+i%3,1,1)
    } else {
      for(let i=0;i<4;i++) {
        const b=-17+3*i
        line('#99553d',-9,b,8-i%2*4,b+1,p.density===4?.5:1)
        if(p.density===4) for(let j=0;j<13;j+=1.75) {
          line('#86432f',j-9,b+1,j-8,b-.75+j/18,.5)
        }
      }
      rect('#ba4130',9,-7,5,5)
      rect('#fc9050',10,-6,3)
    }
  })
}

function feather(p,x,y,rest) {
  const {line,poly}=p
  const dx=16+11*rest,dy=-30+26*rest
  const a=x+dx,b=y+dy
  const u=x+dx*.38,v=y+dy*.38
  line(ink,x,y,a,b,2)
  poly('#70412e',u,v,u+2,v-10,a+1,b-2,a-2,b+8,u+4,v+3)
  poly('#ffe0a4',u,v,u+3,v-8,a,b,a-3,b+7,u+4,v+2)
  line('#fff8d5',u,v,a,b)
  if(p.density===4) for(let i=1;i<13;i++) {
    const m=i/14,h=3*Math.sin(m*3.14)
    const s=u+(a-u)*m,t=v+(b-v)*m
    line('#b4713e',s,t,s-h*.5,t-h,.5)
    line('#fffbdf',s+1,t,s+1+h,t-h*.4,.5)
  }
  line('#b88042',x+1,y-1,a,b,.75)
}

function mug(p,x,y,pose) {
  const {rect,oval,line}=p
  oval(ink,x-8,y-7,6,6)
  oval('#7298ad',x-8,y-7,5,5)
  oval('#23324b',x-8,y-7,3,3)
  rect(ink,x-7,y-14,16,15)
  rect('#2f5275',x-6,y-13,14,12)
  rect('#729bb2',x-4,y-12,3,10)
  rect('#a1d1d6',x-4,y-12,1,8)
  oval('#fff1c8',x,y-14,8,2)
  oval('#733620',x,y-14,6,1)
  hand(p,x-11,y-6)
  line('#ffbc77',x-12,y-11,x-7+2*pose.thumb,y-11,2)
  for(let i=0;i<3;i++) {
    line('#843b29',x+10,y-9+3*i,x+4,y-9+3*i,3)
    line('#f7ab69',x+10,y-9+3*i,x+4,y-9+3*i,2)
  }
  for(let i=0;i<9;i++) {
    const t=(pose.t*.38+i/9)%1
    oval('#fff3cb42',x+Math.sin(7*t+pose.t)*2,y-17-13*t,1,1)
  }
}

// A low wooden stool in front of the desk. In the mirrored pose both
// palms face the grate, just outside the iron bars.
function byStove(p,pose,frame) {
  const {oval,rect,line}=p
  const {breath,t}=pose
  const rub=frame.motion && t%38<5 ? Math.sin(t*7) : 0
  const reach=frame.motion?Math.sin(t*.65):.6
  oval('#0b0c1b96',4,84,38,5)
  for(const x of [-18,12]) {
    rect(ink,x,30,9,54)
    rect('#79432e',x+2,31,5,50)
    line('#d28242',x+6,35,x+6,74)
  }
  rect(ink,-25,26,53,10)
  rect('#9e5331',-23,28,49,6)
  rect('#ffa456',-22,28,47,2)
  seated(p,breath)
  arm(p,jersey,13,-21+breath,24,7,48+reach*3,11+rub*4)
  hand(p,50+reach*3,11+rub*4)
  at(p,12+reach,-42+breath,()=>portrait(p,{head:0,brim:0,action:'warm'}))
  arm(p,jersey,-7,-15+breath,9,15,43+reach*4,25-rub*5)
  hand(p,46+reach*4,25-rub*5)
  indoorLight(p,frame,false)
  p.ctx.save()
  p.ctx.globalCompositeOperation='source-atop'
  p.glow(57,18,76,'#ff76267d')
  for(const y of [10+rub*4,24-rub*5]) p.glow(52,y,13,'#ffbc588f')
  p.ctx.restore()
}

// The far shoulder is hidden by the keeper's back. His elbow moves out
// as he slides his palm along the sill towards the cat.
function windowArm(p,x,y) {
  const {poly,line}=p
  const elbow=23+(x-40)*.55
  poly(ink,12,-26,elbow-3,-20,x-9,y-5,x-3,y-5,x+1,y+3,elbow+8,-9,elbow+2,-6,14,-7)
  poly(jersey[0],14,-24,elbow-3,-18,x-8,y-4,x-4,y-4,x,y+2,elbow+7,-10,elbow+1,-8,15,-9)
  poly(jersey[1],16,-22,elbow-2,-18,x-9,y-3,x-3,y+1,elbow+6,-13,elbow,-10,16,-12)
  poly(jersey[2],elbow-2,-18,x-9,y-3,x-6,y-1,elbow+3,-15,elbow,-14)
  line(jersey[0],elbow-1,-19,elbow+3,-18)
  if(p.density===4) {
    for(let i=0;i<5;i++) line('#add4ce50',elbow+i,-17+i,x-9+i,y-2+i,.5)
    line(jersey[3],elbow+1,-20,x-10,y-2,.5)
    line(jersey[0],elbow+2,-14,elbow+6,-15,.75)
  }
  at(p,x,y,()=>{
    poly(ink,-11,-3,-7,-6,-2,-5,1,3,-4,7,-9,3)
    poly(jersey[1],-10,-3,-7,-5,-3,-4,0,2,-4,5,-8,2)
    for(let i=0;i<3;i++) line(jersey[0],-10+i,-2-i,-5+i,4-i)
    if(p.density===4) for(let i=0;i<3;i++) line(jersey[2],-9+i,-2-i,-5+i,3-i,.5)
    poly('#592c2b',-6,-3,-2,-6,3,-6,9,-3,10,0,9,1,6,1,5,2,3,2,2,4,-3,3)
    poly('#b85d40',-5,-3,-2,-5,3,-5,8,-3,9,0,5,0,4,1,2,1,2,3,-2,2)
    poly('#df8959',-5,-3,-1,-5,3,-5,8,-3,9,0,3,-1,0,1,-3,1)
    line('#ffc082',-3,-4,2,-5)
    line('#ffbf7b',3,-5,7,-3)
    line('#92422f',2,-2,6,-1)
    line('#f4a368',0,0,3,1)
    if(p.density===4) {
      line('#ffe0a1',-1,-5,2,-5,.5)
      line('#a84f33',4,-3,8,-1,.5)
      line('#ffcd8b',5,-2,6,-1,.5)
      line('#ffcd8b',2,.5,3,1,.5)
    }
  })
}

export function backrest(p) {
  if(!p.back) {
    p.back=p.density===4?roomGrid(62,78):surface(62,78)
    at(p.back,35,14,()=>chairBack(p.back))
  }
  return p.back.canvas
}

export function drawStudyKeeper(p,l,pose,frame,cat) {
  const {oval,rect,line}=p
  const {action,breath,pen,sip,trace,t,lift}=pose
  if(action==='warm') return at(p,64,0,()=>byStove(p,pose,frame),true)
  const book=l.book-l.chair
  const pause=cat?.letter
  const glance=cat?.window
  if(pause!=null) pose.smile=Math.min(1,pause/1.5)
  const head=pose.head
  const reach=glance?glance.near*(.2+.8*glance.hand):0
  const tea=action==='tea', letter=action==='letters', watch=action==='watch'
  const hx=tea?34-sip*8:book-4
  const hy=tea?-3-19*sip:letter?-18-3*trace:-8
  if(watch) {
    const target=glance?Math.min(54,cat.x-l.chair-17):40
    windowArm(p,40+reach*(target-40),l.pane.bottom-l.desk)
  }
  seated(p,breath)
  if(!watch) arm(p,jersey,14,-20+breath,30,-13,tea?hx+8:letter?hx+13:book-17,tea?hy-5:hy)
  const placing=action==='record' && frame.motion && t<2.4
  if(watch) {
    // The turn exposes the far edge of the collar and the shoulder below it.
    p.poly(ink,14,-28,20,-27,24,-23,27,-16,26,-11,19,-18)
    p.poly(jersey[0],15,-25,20,-25,23,-22,25,-15,22,-9,16,-18)
    p.poly(jersey[1],15,-24,20,-24,22,-21,23,-16,21,-10,14,-14)
    line(jersey[0],10,-17,18,-18)
    line(jersey[2],16,-23,17,-19)
    line(jersey[2],18,-23,19,-20)
    if(p.density===4) line('#90aebb',19,-25,22,-22,.5)
    const glanceX=2*(glance?.gaze??0)
    const glanceY=2*(glance?.light??0)
    at(p,4+glanceX,-48+breath-glanceY,()=>horizonProfile(p))
  } else at(p,9-head*3,-45-4*head-2*sip,()=>portrait(p,placing?{...pose,action:'listen'}:pose))
  // The checked shawl and the spindles are in front of his back.
  const n=p.density??1
  p.ctx.drawImage(backrest(p),-35*n,-14*n)
  let x=book-16,y=-5
  if(action==='record') {
    const age=frame.motion?t:4
    const height=Math.max(0,1-age/2.4)
    at(p,book+7,-1,()=>gramophone(p,age))
    x=book-17-8*height
    y=-14-12*height+9*Math.min(1,Math.max(0,age-2.4))
  } else if(action==='paint') {
    const stroke=Math.max(0,Math.min(1,(pose.age-4)/2))
    at(p,book+9,-1,()=>easel(p,stroke))
    x=book-21+8*stroke
    y=-10-6*trace
    line(ink,x-3,y+3,x+18,y-5,2)
    line('#eeaa4d',x-3,y+3,x+18,y-5)
    line('#fff0bc',x+18,y-5,x+21,y-6,2)
  } else if(action==='rigging') {
    const turn=.72+.5*trace
    const a=book+2
    p.poly('#2718289c',a,-2,a+6+10*trace,12,a+23,12,a+12,1)
    at(p,a,-1,()=>{
      p.ctx.scale(turn,1.3)
      ship(p,0,0)
    })
    x=a-20+trace*5
    y=-7-11*trace
    line('#ffd588',a-5*turn,-34,x+4,y)
    line('#efb36c',x+4,y,a-12*turn,-8)
  } else if(tea) {
    oval('#f0b971',34,-2,10,2)
    oval('#845032',34,-2,8,1)
    x=hx-15
    y=hy-5
  } else if (watch) {
    x=book-24
    y=-4
  } else if (letter) {
    paper(p,hx,hy+5)
    hand(p,hx+14,hy,true)
    x=hx-19
    y=hy+2
  } else {
    paper(p,book,-1,action==='chart')
    hand(p,book-17,-13,false,pen*3)
    x=book-13+trace*14
    if(action==='write') {
      const push=pause==null?0:Math.min(1,pause/1.3)
      const pot=book+33+Math.round(push*Math.min(13,l.lamp-l.book-45))
      rect(ink,pot-6,-10,12,10)
      rect('#363748',pot-5,-8,10,7)
      rect('#151622',pot-2,-8,5,7)
      rect('#dc9842',pot-5,-11,10,2)
      oval(ink,pot,-11,4,1)
      line('#ffe5a0',pot-4,-7,pot-4,-4)
      rect(ink,book+2,-3,31,5)
      rect('#996337',book+3,-2,29,3)
      line('#eec07c',book+3,0,book+30,0)
      x=book-12+(1-pen)*Math.round(3*Math.sin(t*2.7))+pen*8
      y=-9+Math.round(Math.sin(t*5))*(1-pen)+pen*6
      y-=2*lift
      if(pause!=null) {
        x=book-14
        y=-18+Math.round(2*Math.sin(pause*3))
        feather(p,book-17,-4,1)
      } else feather(p,x+9,y+3-2*Math.sin(Math.PI*pen),pen)
    }
  }
  arm(p,jersey,-6,-18+breath,5,0,x,y)
  oval('#17182b',3,2,7,5)
  oval('#794636',3,2,6,4)
  for(const a of [-1,2,5]) line('#e9a973',a,-1,a+1,0,p.density===4?.5:1)
  if(tea) mug(p,hx,hy,pose)
  else hand(p,x+4,y,false,action==='chart'?4:0)
  if(action==='write' && pause==null) {
    line(ink,x+7,y-2,x+10,y+3)
    rect('#ffcf89',x+4,y-4,4,2)
  }
  indoorLight(p,frame,false)
}
