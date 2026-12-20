import { door, LAMP_Y } from './anchors.js'
import { harmonicaPeriod } from '../game/leisure.js'

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const hold=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c))

// Keep the soles on the same supports while shifting weight or walking.
export function stance(rise,step=0,jetty=false) {
  const legs=[1,-1].map(side=>{
    const stride=side*step
    const knee=-7+3*side+rise*(5-side+2*stride)
    const foot=-7+3*side+ease(rise*2)*(5+side+4*stride)
    const y=(jetty?4*(1-rise):0)-Math.max(0,stride)*2
    return {knee,foot,y}
  })
  return {rise,legs}
}

// The upper bend disappears off the right edge in portrait. Turn before
// reaching that edge, leaving time to listen among the pines at either end.
function stroll({clearing},t,motion) {
  const phase=t%104
  const distance=Math.min(105,clearing.x-14)
  const u=motion?hold(phase,5,16,54,65):.56
  const moving=motion && u>0 && u<1
  const right=phase<43 || phase>=96
  const step=moving ? Math.sin(distance*u*.53) : motion?0:.65
  const x=28+Math.round(distance*u)
  const y=22-Math.round((x-28)*.255+Math.abs(step))
  return {x,y,right,...stance(1,step),handX:-5+Math.round(4*step),handY:-10,
    look:moving?0:Math.round(2*Math.sin(t*.23))}
}

export function outingPose(state,layout,scene,breath,t) {
  const {action,place}=scene
  const still=!state.motion
  const base={task:null,action,breath,t,handX:-10,handY:-9,look:0}
  const lift=still?1:hold(t%47,1,3,9,12)
  switch(place) {
    case 'galerie': {
      const ship=action==='binoculars'
      const passage=still?.45:(t%102)/102
      const glass=ship ? hold(passage,0,.03,.84,.9) : 0
      const scan=ship ? passage*2-1 : Math.sin(t*.18)
      return {...base,...stance(1),gallery:true,scale:.625,x:-13+Math.round(scan*3),y:LAMP_Y+15,
        passage,glass,look:ship?-Math.round(passage*2):Math.round(scan),
        handX:-11-Math.round(3*glass),handY:-14-Math.round(6*glass)+breath}
    }
    case 'klippen': {
      const cliff={...base,x:layout.camp.x+25,y:layout.camp.y,cliff:true}
      if(action==='stars') return {...cliff,look:2,tilt:.38+.1*Math.sin(t*.27),
        handX:-8,handY:-8-Math.round(2*lift)}
      const play=still?1:hold(t%harmonicaPeriod,0,1.5,7,9)
      return {...cliff,since:scene.since,play,handX:-12-Math.round(2*play),
        handY:-8-Math.round(7*play)+breath,look:Math.round(Math.sin(t*3)*play)}
    }
    case 'waldweg': {
      if(action==='walk') return {...base,...stroll(layout,t,state.motion),scale:.82}
      const cut=still?.45:t%37<9?ease(t%1.5/.8)-ease((t%1.5-.8)/.7):0
      return {...base,scale:.78,x:layout.clearing.x+14,y:layout.clearing.y+1,look:-2,
        cut,handX:-9-Math.round(6*cut),handY:-10+Math.round(2*cut)}
    }
    case 'garten': {
      const reach=still?.8:hold(t%34,1,4,12,16)
      return {...base,...stance(.45),x:layout.garden.x+Math.round(layout.garden.width*.49),y:23,
        look:-2,reach,handX:-9-Math.round(reach*7),handY:-9-Math.round(reach*3)}
    }
    case 'haustuer': {
      const reach=still?1:hold(t%39,1,3,10,13)
      return {...base,...stance(1),x:door.x,y:door.y+14,right:true,reach,
        handX:-6-Math.round(14*reach),handY:-10-Math.round(4*reach),look:Math.round(1-2*reach)}
    }
  }
}

const ink='#101626', brass='#ffbe56', light='#fff1bc'

export function drawOuting(p,pose,frame) {
  const {action,handX:x,handY:y,t}=pose
  const {line,rect,oval}=p
  if(pose.gallery) {
    // The far sleeve stays on the rail even when the glasses come up.
    line(ink,-6,-16,-15,-16,3)
    line('#c07628',-6,-16,-15,-16,2)
    oval('#f5af67',-16,-15,1.5,1)
    if(action==='binoculars') {
      const h=y-2
      for(const dy of [-2,1]) {
        rect(ink,x-6,h+dy,12,4)
        rect('#4e5764',x-4,h+dy+1,7,1)
        rect(brass,x-5,h+dy,1,3)
        rect('#92daed',x-6,h+dy+1,1,2)
      }
      oval('#df9054',x,y+1,2,1.5)
      if(p.fine) p.fine.line(light,x-5,h-2,x,h-2,.5)
    }
  } else if(action==='harmonica') {
    const h=y-pose.look
    rect(ink,x-5,h-2,10,4)
    rect('#a45231',x-4,h-1,8,2)
    rect('#dbf2ff',x-4,h-2,8,1)
    for(let i=-3;i<4;i+=2) rect(ink,x+i,h-1,1,1)
    line(ink,x+4,h,x+7,h+2,2)
    line('#eea846',x+4,h,x+7,h+2)
    for(const s of [-1,1]) oval('#f5a760',x+s*4,h+1,1.5,1.5)
    if(p.fine) p.fine.line(light,x-3,h+.5,x+3,h+.5,.5)
  } else if(action==='carve') {
    line(ink,-19,-10,-10,-8,3)
    line('#d49252',-19,-10,-10,-8,2)
    line(light,-19,-10,-12,-9)
    oval('#ea9d5a',-16,-8,2,1)
    line(ink,x-4,y,x+1,y-4,2)
    line('#ccedfb',x-4,y,x-1,y-3)
    oval('#eead6b',x,y-2,1.5)
    if(frame.motion && t%37<9 && pose.cut>.45) {
      const u=(pose.cut-.45)/.55
      line(brass,-19-6*u,-10+10*u*u,-21-6*u,-11+10*u*u)
    }
    for(let i=0;i<8;i++) rect(i%2?brass:light,-14+i*2,i*7%3,2,p.fine?.5:1)
  } else if(action==='blossoms') {
    const a=-16+Math.sin(t*2)*frame.wind
    line('#375339',-15,-4,a,-13)
    line('#90ba53',-15,-6,-19,-9)
    for(const side of [-1,1]) {
      oval('#ff889f',a+side*2,-13,1.5)
      oval('#ffb8a1',a,-13+side*2,1.5)
    }
    oval(light,a,-13,1.25)
    oval('#eda164',x,y,1.5)
  } else if(action==='shower' && pose.reach>.1) {
    line(ink,x-5,y-1,x,y,2)
    line('#ffbe7b',x-5,y-1,x,y)
    if(frame.rain && pose.reach>.8) {
      const u=frame.motion?(t*1.6+.8)%1:.85
      line('#c6eeff',x-4,y-15+12*u,x-4,y-13+12*u)
      oval('#d7f6ff',x-4,y-13+12*u,.8,1)
      if(u>=.8) for(const side of [-1,1]) rect('#eafaff',x-4+side*2,y-4,1,1)
    }
  }
}
