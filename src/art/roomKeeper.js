import { gestureAge } from '../game/diorama.js'

// The same head, hands and woollen sleeves, posed on each room's furniture grid.
export const ink='#151424'
const skin='#df8959', honey='#ffc082'

// The lantern room scales its context, the study and bedroom scale coordinates.
const hasDetail=p=>p.density===4 || !!p.fine

export function at(p,x,y,draw,flip=false) {
  const n=p.density??1
  p.ctx.save()
  p.ctx.translate(Math.round(x*n),Math.round(y*n))
  if (flip) p.ctx.scale(-1,1)
  draw()
  p.ctx.restore()
}

const clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const hold=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c))

// Sample gestures from elapsed time. Returning to the room never queues turns
// of the page, and the head need not move at the rhythm of the chest.
export function roomPose(scene,elapsed,motion,hornAt=-Infinity) {
  const {action,bedside}=scene
  const t=motion ? (elapsed-scene.since)/1000 : 0
  const age=gestureAge(t,scene.tempo,true)
  const listening=action==='write' && motion && hornAt>=scene.since && elapsed-hornAt<7500
  const pause=listening?(elapsed-hornAt)/1000:age-14
  const glance=scene.tempo==='lively' && !listening && action!=='doze'?hold(age,10,11,12.5,13.5):0
  const look=action==='watch'?1:action==='paint'?hold(age,0,.8,2.7,3.8):glance
  const brim=Math.max(look,hold(pause,1,1.3,5.6,6))
  const head=Math.max(look,hold(pause,1.5,2.4,5,5.8))
  const sip=action==='tea'?hold(age,2,4.4,6.3,8.5):0
  const page=action==='read'?hold(age,2,3.8,6.6,8):0
  const pet=action==='read' && !bedside ? hold(age,17,19,24,26) : 0
  return {
    action,bedside,t,age,brim,head,sip,page,pet,
    eyes:hold(pause,.8,1.15,5.25,5.6),
    breath:Math.round(Math.sin(t*1.65)*.8),
    pen:hold(pause,.35,1.5,5.7,7),
    lift:hold(pause,0,.3,.45,1.2),
    trace:hold(age,2,6,9,11),
    thumb:hold(age,1,1.8,2.2,2.8),
    turn:ease((age-3.8)/1.8),
    smooth:hold(age,5.6,6.4,6.7,7.3),
  }
}

// The peak shades the upper locks even when he looks up at the window.
export function portrait(p,{head,brim,action,eyes=0,smile=0}) {
  const {poly,line,oval,rect}=p
  const turn=Math.round(head*3)
  const fine=hasDetail(p)
  const band=-1-turn
  const lip=band+6-Math.round(2*brim)

  poly(ink,-17,-8,14,-7,16+turn,9,15,17,10,23,4,25,-5,20,-11,13,-16,8)
  const shade=p.gradient(lip-1,12,[[0,'#40313a'],[.55,'#80584a'],[1,'#ba9072']])
  poly(shade,-9,-5,13,-6,15+turn,9,11,15,-8,13)
  poly('#393442',-15,-6,-2,-4,-1,8,-9,14,-15,6)
  poly('#706671',-15,-5,-5,-3,-9,10,-14,7)
  poly('#c0b49f',-15,-3,-11,-3,-13,6)
  poly('#928986',-10,-3,-6,-2,-9,7)

  // Stagger the roots at the temple and chin so the shadow fades into the beard.
  const silver=p.gradient(1,13,[[0,'#51454c'],[.5,'#938077'],[1,'#d1c5aa']])
  poly('#635d68',-11,5,-5,0,1,9,6,12,15+turn,8,14,17,8,23,1,22,-9,14)
  poly('#968d89',-8,3,-2,8,0,7,6,12,15,9,12,18,8,22,6,17,5,22,-2,18)
  poly(silver,-6,2,1,8,1,6,6,10,12+turn,6,15+turn,8,13,16,11,20,10,16,8,22,2,17)
  poly('#ffe7bb',1,11,7,12,14,9,13,15,11,13,8,19,6,14,4,16)
  if(fine) {
    for(const [x,y,a,b] of [[-14,-2,-13,5],[-10,0,-10,8],[-6,8,-2,15],
      [-3,10,3,18],[1,11,5,19],[5,14,8,21],[14,11,12,17]]) {
      line('#564e5580',x,y,a,b,.75)
      line('#fff4cfb0',x+.75,y,a+.75,b,.5)
    }
    for(let i=0;i<9;i++) {
      const x=-6+2*i,y=8+Math.min(i,5)*1.25
      const drift=2.5-i*.45
      line('#685c6066',x,y,x+drift,y+3+i%3,.5)
      line('#fff2c6bb',x+.5,y+1,x+drift+.5,y+3+i%3,.25)
    }
  }

  // Like the outdoor profile, keep the eyes just under the brim and catch
  // a little light on the tip of the nose. The far eye is foreshortened.
  const brow=Math.round(smile*2)
  at(p,turn-2,-turn,()=>{
    const closed=action==='doze' || action==='record'
    line('#c39875',3,5,7,5)
    line('#c39875',12,5,15,5)
    rect('#2b2026',4,7,4,closed?1:2)
    rect('#2b2026',13,7,3,closed?1:2)
    if(!closed) {
      const gaze=Math.round(eyes)
      rect('#fff4ca',6+gaze,7)
      rect('#fff4ca',14+gaze,7)
      if(brow) {
        line('#70534c',5,12-brow,10,11,2)
        line('#fff0c7',4,11-brow,9,10,2)
        line('#ffe4ac',11,10,15,12)
      }
    }
    if(fine) {
      for(const x of [4,13]) {
        line('#84533f',x-.5,6.5,x+2.5,6,.5)
        line('#f4d7a3',x-1,5.25,x+2.5,4.75,.5)
        line('#ac6848',x,9.25,x+2.5,9.5,.5)
        if(closed) line('#2b2026',x,7,x+1.5,7.75,.5)
        else rect('#946348',x+.75,8.5,1.5,.5)
      }
      for(let i=0;i<4;i++) {
        line('#ab8c73',9,10+i*.5,4.25+i*.5,11.5+i*.75-brow,.5)
        line('#ffefc0',9,9.5+i*.5,4+i*.5,11+i*.75-brow,.5)
        line('#fce0ac',11,10+i*.5,14,11+i*.75,.5)
      }
      oval('#7b402f',10.5,9.5,2.5,2)
      oval('#ce9065',10.5,9.25,2,1.5)
      line('#ffdd99',10,8.25,11.5,8.75,.5)
    } else {
      rect('#7b402f',9,8,3,4)
      rect('#7b402f',8,9,5,2)
      rect('#ce9065',9,9,3,2)
    }
    const bridge=p.gradient(5,9,[[0,'#805043'],[1,'#ce9065']])
    poly(bridge,9,5,10,5,12,9,9,9)
    rect('#ffd697',11,9)
  })

  // The soft crown overhangs the band. Its front rises with the head.
  const lift=turn
  poly(ink,-20,-7,-20,-12,-16,-17,-7,-20,6,-20-lift,16,-17-lift,20,-12-lift,20,-7-lift,17,band,-17,0)
  poly('#a24d1d',-18,-7,-18,-12,-14,-16,-6,-18,6,-18-lift,15,-15-lift,18,-11-lift,17,band-2)
  poly('#dc801d',-16,-9,-11,-16,-5,-18,6,-18-lift,15,-15-lift,18,-11-lift,17,band-5,6,band-6,-6,-7)
  poly('#ffbb39',-8,-10,-3,-17,6,-18-lift,14,-15-lift,18,-11-lift,17,band-6,9,band-8,0,band-8)
  line('#ffd66a',-15,-15,-6,-18)
  line('#ffe190',-6,-18,6,-18-lift)
  line('#fff0a1',6,-18-lift,14,-15-lift)
  line('#8d451a',-12,-9,-8,-15)
  poly(ink,-18,-7,-4,-7,7,band-7,18,band-6,18,band+2,5,band,-17,0)
  line('#494054',-16,-5,-4,-5,2)
  line('#494054',-4,-5,15,band-4,2)

  // A short curved peak wraps around the forehead. Keep its rear corner
  // pinned beside the button while the rounded lip tilts with the gaze.
  const end=22+turn
  poly(ink,-6,-2,4,band-2,17,band-2,end,band+1,end,lip,end-3,lip+2,10,lip+2,2,lip,-3,2)
  poly('#88441f',-5,-2,5,band-2,17,band-2,end-1,band+1,end-1,lip-1,end-4,lip+1,10,lip+1,2,lip-1)
  poly('#e79024',-5,-2,5,band-2,17,band-2,end-1,band+1,end-4,lip-1,10,lip,3,lip-2)
  poly('#ffbd43',2,band,12,band-1,17,band-1,end-2,band+1,end-5,lip-1,11,lip-1)
  line('#ffe299',11,lip-1,end-5,lip-2)
  line('#ffcf65',end-5,lip-2,end-2,band+1)
  if(brow) {
    const y=6-turn-brow
    line('#edd6a8',turn+1,y+1,turn+5,y)
    line('#edd6a8',turn+10,y,turn+13,y+1)
  }
  oval(ink,-9,-3,3)
  oval('#ce7427',-9,-3,2)
  oval('#ffe8a6',-9,-4,1)
  if(fine) {
    line('#ffe09a',-8,-10,-3,-17,.5)
    line('#ffdf84',13,-14-lift,16,-10-lift,.75)
    line('#f4b24c',-17,-8,-13,-14,.5)
    line('#92471d',3,lip-1.5,10,lip,.5)
    line('#fff0af',11,lip-1,end-6,lip-2,.5)
    for(let i=0;i<11;i++) line('#bb8e54',-6+i*2,-4-i*lift/10,-5+i*2,-4-i*lift/10,.5)
    oval('#fffad0',-9.5,-4,.5)
    line('#90391d',-1,-17,4,-8,.75)
    line('#ffda71',-1.75,-17,3.25,-8,.5)
    for(let i=0;i<8;i++) {
      const x=4+i*1.75,y=lip-2.25-Math.abs(4-i)*.3
      line('#b76222',x,y,x+.75,y,.25)
    }
    line('#9e5126',-10,-2.5,-8.25,-3.5,.5)
    line('#ffdd82',-10,-2,-8.25,-3,.5)
  }
}

// On the armchair the toes point towards the viewer and the shafts tuck
// under the blanket. Use the same leather, welt and worn soles in both rooms.
export function boot(p,x,y,front=false) {
  const {oval,rect,line,poly}=p
  const toe=front?13:19
  at(p,x,y,()=>{
    oval('#07091899',4,0,toe+2,3)
    rect(ink,-9,-30,18,30)
    rect('#4c2b2c',-7,-28,14,24)
    rect('#744032',1,-26,5,21)
    rect('#a35938',-8,-29,16,3)
    line('#d68d4d',-7,-29,5,-29)
    poly(ink,-9,-14,7,-14,toe-2,-10,toe,-7,toe,-1,-9,-1)
    poly('#64382e',-7,-12,5,-13,toe-3,-9,toe-1,-5,toe-2,-3,-7,-3)
    line('#c8834a',5,-12,toe-4,-9)
    rect(ink,-9,-3,toe+9,4)
    rect('#ad6840',-7,-4,toe+5)
    if(hasDetail(p)) {
      line('#cc8548',5,-25,5,-14,.75)
      line('#321f28',-6,-24,-5,-12,.75)
      for(let j=0;j<3;j++) line('#ab5e37',-3,-14-2*j,3,-16-2*j,.5)
      for(let i=-6;i<toe-2;i+=2) rect('#e29956',i,-4,.75,.5)
      line('#f2b76b',6,-11,toe-5,-10,.5)
      for(let i=-6;i<toe-1;i+=3) rect('#472934',i,-1,1.5,.75)
      line('#462632',toe-7,-9,toe-8,-5,.75)
      line('#ab6240',toe-6,-9,toe-7,-5,.5)
    }
  },front)
}

export const jersey=['#16233b','#27425b','#3e6073','#85afbb']
export const linen=['#655363','#a88c7a','#e6c399','#fff0ca']

// Tapered between shoulder, elbow and wrist. Only the forearm follows the hand.
export function arm(p,cloth,sx,sy,ex,ey,x,y) {
  const {oval,poly,line}=p
  function section(a,b,r,c,d,s) {
    const length=Math.hypot(d-b,c-a)||1
    const u=(b-d)/length,v=(c-a)/length
    for(const [i,tone] of [ink,cloth[0],cloth[1],cloth[2]].entries()) {
      const h=r-i,k=s-i
      const lift=i>1?i-1:0
      poly(tone,a-u*h,b-v*h-lift,a+u*h,b+v*h-lift,c+u*k,d+v*k-lift,c-u*k,d-v*k-lift)
      oval(tone,a,b-lift,h)
      oval(tone,c,d-lift,k)
    }
    if(hasDetail(p)) {
      line(cloth[3],a+u*(r-3),b+v*(r-3)-2,c+u*(s-3),d+v*(s-3)-2,.5)
      for(let j=-4;j<=4;j+=1.25) {
        line('#f4d6aa20',a+u*j,b+v*j-2,c+u*j,d+v*j-2,.5)
      }
      for(const f of [.28,.38,.76]) {
        const m=a+(c-a)*f,n=b+(d-b)*f
        line(cloth[1],m-u*4,n-v*4-1,m+u*2+2,n+v*2,.75)
      }
    }
  }
  section(sx,sy,10,ex,ey,9)
  section(ex,ey,9,x,y,6)
  // Folds break up the seam where the two parts of the sleeve meet.
  oval(cloth[2],ex,ey-4,6,4)
  line(cloth[1],ex-5,ey-2,ex+1,ey-4)
  line(cloth[1],ex-3,ey+1,ex+4,ey-3)
  line(cloth[3],ex-5,ey-5,ex-2,ey-7,hasDetail(p)?.5:1)
  oval(cloth[0],x,y,6,6)
  oval(cloth[1],x,y-1,5,5)
  for(const i of [-3,0,3]) line(cloth[2],x+i-1,y-4,x+i,y+2)
  if(hasDetail(p)) {
    for(let i=-4;i<=4;i++) {
      line(i%2?cloth[0]:cloth[2],x+i-1,y-3,x+i,y+2,.5)
      p.rect('#fcd9b29e',x+i,y+1,.5,.5)
    }
    line(cloth[3],ex-4,ey-3,ex,ey-5,.5)
    line(cloth[0],ex-3,ey+2,ex+3,ey-1,.5)
  }
}

export function hand(p,x,y,flip=false,reach=0) {
  at(p,x,y,()=>{
    const {oval,line,rect}=p
    oval('#592c2b',0,0,6,5)
    oval('#b85d40',0,0,5,4)
    oval(skin,0,-1,5,3)
    for (let i=0;i<3;i++) {
      const a=i===0?6+reach:6-i,b=-3+i*2
      line('#92422f',0,b+1,a,b+2,2)
      line(i===0?honey:skin,0,b,a,b+1,2)
      if(hasDetail(p)) {
        line('#cd6846',2,b,2,b+1,.5)
        rect('#ffe0a1',a,b+1,1.5,.75)
      }
    }
    line(honey,-3,-3,1,-5,2)
  },flip)
}

// Tint just the painted silhouette, leaving the view through the pane clear.
export function indoorLight(p,frame,bedroom) {
  const {ctx,rect,glow}=p
  const {sky,snow,flash,time}=frame
  const dark=1-sky.daylight
  const cloud=1-sky.direct
  const dusk=Math.max(0,1-Math.abs(frame.hour-18-frame.date.extension)/2)
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  const brightness=frame.wicks?.[bedroom?'bedroom':'study'].brightness??1
  ctx.globalAlpha=.06*cloud+(.53-.30*brightness)*dark
  rect('#192856',-64,-136,160,240)
  ctx.globalAlpha=.27+.35*snow+.22*sky.moonlight*sky.direct+.16*flash
  glow(-14,bedroom?-114:-67,47,'#9bdaffd9')
  ctx.globalAlpha=brightness*(.24+.36*dark+.19*dusk+.03*Math.sin(5*time))
  glow(bedroom?-42:47,bedroom?-54:-19,bedroom?72:65,'#ffab54b8')
  ctx.globalAlpha=.09*dusk+.3*flash
  rect(flash?'#f0f8ff':'#ffb041',-64,-136,160,240)
  ctx.restore()
}
