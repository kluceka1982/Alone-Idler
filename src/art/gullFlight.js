import { corkDip } from './fishing.js'
import { readyStep } from '../game/chapters.js'
import { overlappingThrow } from './gulls.js'
import { birdWind } from './wildlife.js'
import { drawGull, fly, perch, gullSize, flock, SILVER, JUVENILE, BLACK_BACK } from './gullPlumage.js'

const {sin,cos,PI,round,floor,max,min}=Math
const tau=2*PI
const clamp=x=>max(0,min(1,x))
const mix=(a,b,u)=>a+(b-a)*u
function ease(t,a,b) {
  const u=clamp((t-a)/(b-a))
  return u*u*(3-2*u)
}
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d))
const frac=x=>x-floor(x)
const noise=i=>frac(7813.713*sin(i*215.52+9.4))

// Keep one flock across the sea, the pier and the actors. A catch in progress
// takes precedence over a visit, even if a shower sends the other birds home.
export function gullVisit(frame,keeper,cat,state) {
  const {motion,wildlife,date}=frame
  const time=motion?frame.time:4
  const visit=(key,t,duration,...near)=>({key,t,distant:flock.filter(id=>!near.includes(id)),
    alpha:min(1,4*wildlife.gulls)*(duration?pulse(t,0,.65,duration-.65,duration):1)})
  if(keeper.feeding) return visit('feed',keeper.feeding.time,0,
    ...(overlappingThrow(keeper.feeding)?flock:[SILVER,JUVENILE]))
  if(cat?.gull) return visit('cat',cat.gull.age,0,JUVENILE)
  const free=!keeper.onPier && !keeper.jetty && !cat?.onPier
  if(wildlife.pierGull) {
    if(keeper.task==='fish' && !cat?.onPier) return visit('angler',time,0,BLACK_BACK)
    const evening=19+date.extension-date.hours
    if(free && evening>0 && evening<1.45 && time%32<12)
      return visit('evening',time%32,12,SILVER,BLACK_BACK)
    // The butterfly visits the cap at 23–36 seconds in the same cycle.
    const guest=time%145-83
    if(guest>=0 && guest<10 && !keeper.task && !keeper.action && !keeper.indoor &&
      keeper.y===19 && !keeper.right && !cat?.makeRoom && cat?.place!=='bench')
      return visit('guest',guest,10,JUVENILE)
    const phase=time%60
    if(free && phase<11) return visit('post',phase,11,SILVER)
    if(phase>=15 && phase<24) return visit('bath',phase-15,9,SILVER)
    if(phase>=28 && phase<41 && !keeper.gallery && keeper.task!=='light')
      return visit('tower',phase-28,13,SILVER)
    if(phase>=45 && phase<53 && date.tide===2 && !readyStep(state,'shell') && !readyStep(state,'bottle'))
      return visit('shell',phase-45,8,JUVENILE)
  }
  if(wildlife.gulls && frame.wind>.26 && time%24<10) return visit('wind',time%24,10,BLACK_BACK)
  return visit('sky',time,0)
}

// A small shift leaves the plank next to the keeper free. Only the drawn
// pose changes, never the task, path, catch, inventory or the clock.
export function gullKeeper(pose,visit) {
  if(visit.key==='angler') return {...pose,x:pose.x+7}
  if(visit.key!=='guest') return pose
  const t=visit.t
  const nod=pulse(t,3.98,4.23,4.6,5)+pulse(t,5.78,6.1,7.38,8.67)
  return {...pose,x:pose.x+11*pulse(t,0,1.3,7.7,9.7),look:round(2*nod),tilt:-.18*nod}
}

function brake(t,end) {
  const feet=ease(t,end-.95,end)*(1-ease(t,end-.15,end+.14))
  const ready=ease(t,end-.26,end+.13)
  return {
    flight:1-ease(t,end-.53,end+.15),open:1-ease(t,end+.25,end+1),brake:feet,
    bank:.48-.69*ease(t,end-.95,end),beat:mix(.24+.8*sin(t*11),.97,ready),
    tip:mix(.1+sin(t*11-1.05),.78,ready),roll:.13*feet,
    lowHead:pulse(t,end-.09,end+.11,end+.13,end+.4),tilt:.1*sin(t*4)
  }
}

function landing(p,x,y,kind,t,start,end,approach,height,dir) {
  const a=ease(t,start,end),o=brake(t,end)
  o.roll*=dir
  fly(p,x+dir*approach*(1-a),y-6.5*gullSize(kind)-height*(1-a)-sin(a*PI)*4,kind,t,o,dir)
}

export function drawCatGull(p,world,gull) {
  const {age:t,flight,landing}=gull
  const x=world.x+gull.x,y=world.y+gull.y
  p.ctx.save()
  p.ctx.globalAlpha*=min(1,4*(1-flight))
  if(landing || t<3) {
    const o=brake(t,2)
    fly(p,x,y-6.5*gullSize(JUVENILE),JUVENILE,t,{...o,roll:-o.roll},-1)
  } else if(t>=8) {
    const u=t-8
    fly(p,x,y-6.5*gullSize(JUVENILE),JUVENILE,t,{flight:ease(u,.21,.53),open:ease(u,0,.28),
      walk:1,step:u*32,roll:.38*ease(u,.15,.65),flap:1,bank:.1})
  } else {
    const look=pulse(t,5.2,5.82,7.46,7.9)
    perch(p,x,y,JUVENILE,t,{tilt:-.46+.76*look,stretch:look,lowHead:ease(t,7.65,8),gape:look*.4},
      t<3.36 || (t>5.47 && t<7.64)?-1:1)
  }
  p.ctx.restore()
}

function post(p,x,t) {
  const y=72.25
  if(t<3.12) landing(p,x,y,SILVER,t,0,2.1,57,24,1)
  else if(t<9.5) {
    const tuck=pulse(t,3.82,4.65,6.32,7),stretch=pulse(t,7.4,8,8.32,8.95)
    perch(p,x,y,SILVER,t,{noShadow:true,tuck,tilt:tuck*.21*sin(12*t)+.21*sin(t*3),
      close:tuck>.6,stretch,open:stretch,bank:.3,beat:.79,tip:.95,lowHead:ease(t,9.25,9.5)})
  } else {
    const k=t-9.5
    fly(p,x-k*25-k*k*11,y-6.5*gullSize(SILVER)-k*25,SILVER,t,
      {open:ease(k,0,.2),flight:ease(k,0,.45),flap:1,roll:.28})
  }
}

function tower(p,t) {
  const x=-23,y=-105.75,u=gullSize(SILVER)
  if(t<4.2) {
    const a=t/4.2*PI*1.515
    fly(p,-49*cos(a),-122-17*sin(a)+7*cos(2*a),SILVER,t,
      {flap:.25+.53*max(0,cos(t*3)),bank:.78*cos(a),roll:-.25*cos(2*a)},sin(a)>0?-1:1,.62+.25*t/4.2)
  } else if(t<7.4) landing(p,x,y,SILVER,t,4.2,6.4,23,6,1)
  else if(t<10.15) perch(p,x,y,SILVER,t,{noShadow:true,tilt:.28*sin(t*3),
    lean:.55*pulse(t,8,8.45,8.77,9.3),lowHead:ease(t,9.91,10.15)})
  else {
    const k=(t-10.15)/2.85
    fly(p,x-26*sin(k*PI*.52),y-6.5*u-17*sin(k*PI*.9)-k*(y-6.5*u+109.75),SILVER,t,
      {flight:ease(k,0,.2),open:ease(k,0,.14),bank:.8*sin(k*PI),roll:.47*cos(k*PI)},1,1-.38*k)
  }
}

function guest(p,keeper,t) {
  const u=gullSize(JUVENILE),x=keeper.x-13-11.5*u,y=9
  if(t<2.8) landing(p,x,y,JUVENILE,t,0,1.74,54,23,-1)
  else if(t<7.3) {
    const tug=pulse(t,3.3,3.87,4,4.38)+pulse(t,5.31,5.67,5.8,6.2)
    const reach=pulse(t,3,3.36,6.15,6.66)
    const h=(10.45-u*12.3-keeper.breath+(keeper.look??0))*tug
    perch(p,x+.18*tug,y-h,JUVENILE,t,{lean:reach,stretch:.72*tug,
      tilt:mix(.35+.1*sin(t*3),.49,tug),gape:.42*tug,open:min(.92,h*.21),
      beat:.64*sin(t*13),tip:sin(t*13-.6),noShadow:true},-1)
  } else {
    const k=t-7.3
    fly(p,x-k*k*11,y-6.5*u-k*15,JUVENILE,t,{flight:ease(k,0,.34),open:ease(k,0,.24),flap:.85,roll:.33})
  }
}

function bath(p,cx,cy,t) {
  const {ctx}=p,pen=p.fine??p
  const u=gullSize(SILVER),x=cx+5*cos(t*tau/9),y=cy+.71*sin(t*3.4)
  const dip=pulse(t,1.35,1.86,2.4,2.78)+pulse(t,5.3,5.75,6,6.36)
  const shake=pulse(t,2.74,2.98,3.54,4.14)+pulse(t,6.4,6.75,7.36,8.14)
  const X=x+shake*.45*sin(t*36),Y=y-u*(1.9-3*dip)
  const pose={swim:1,peck:dip,tilt:.16*shake*sin(30*t),open:shake*.8,beat:.6*sin(t*16),
    tip:sin(t*16-.87),bank:.24,close:dip>.6 || shake>.52,roll:-.28*dip}
  pen.oval('#19203180',x,y,9*u,2*u)
  for(let i=0;i<6;i++) {
    const v=frac(t*.52+i/6)
    ctx.save()
    ctx.globalAlpha*=.6*(1-v)
    for(let j=0;j<20;j++) {
      const a=tau*j/20
      pen.rect('#d0f9fc',x+cos(a)*(9.5+8*v)*u,y+sin(a)*(1+3*v)*u,.75+.75*cos(a))
    }
    ctx.restore()
  }
  // Reflect only the visible part of the bird, never the scenery underneath.
  for(const reflection of [true,false]) {
    ctx.save()
    ctx.translate(x,y)
    if(reflection) {
      ctx.globalAlpha*=.21
      ctx.scale(1,-.55)
    }
    ctx.beginPath()
    ctx.rect(-24,-24,48,24)
    ctx.clip()
    drawGull(p,X-x,Y-y,SILVER,t,pose)
    ctx.restore()
  }
  for(let i=0;i<10;i++) pen.rect(i%2?'#bce3ed':'#5caccc',x+u*(i-5)*1.75,y+sin(i+t*2)*.5,1.5,.5)
  for(const start of [2.41,2.96,3.36,6.09,6.78,7.16]) for(let i=0;i<19;i++) {
    const v=(t-start-noise(i)*.27)/(.58+noise(i+9)*.54)
    if(v<0 || v>1) continue
    const xx=x+(noise(i+55)-.5)*(12+v*40)*u,yy=y-(6+17*noise(i+23))*v*(1-v)*4*u
    pen.rect('#57afdc',xx,yy,.75*u,u)
    pen.rect('#e9fcff',xx,yy,.5*u,.5*u)
  }
}

function wind(p,x,t,frame) {
  const {drift}=birdWind(frame),dir=drift<0?-1:1
  const a=t*tau/10,turn=pulse(t,4.1,5.67,6.22,8.96)
  const sway=sin(a)*2+sin(2*a)*1.5+turn*19*sin(a*2)
  fly(p,x+dir*sway,-46+1.6*sin(3*a)-turn*9,BLACK_BACK,t,
    {bank:.87-.24*sin(2*a)-turn*1.65,flap:.13+.82*max(0,sin(3*a))**4,
      tilt:.12*sin(2*a),roll:dir*(.12*sin(2*a)-turn*.37)},turn>.67?-dir:dir,1-.38*turn)
}

function shell(p,x,y,t,room) {
  const {ctx}=p,pen=p.fine??p
  const peck=pulse(t,2.1,2.62,2.75,3.06)+pulse(t,4.4,4.74,4.85,5.24)
  const roll=ease(t,2.71,3.32)+ease(t,4.79,5.4)-2*ease(t,6.62,8)
  x-=2.7*roll
  pen.oval('#19203170',x,y,3,.7)
  ctx.save()
  ctx.translate(x,y-.5)
  ctx.rotate(-roll*.65)
  for(const [color,d] of [['#192031',.5],['#db6654',0]]) {
    for(let i=-2;i<=2;i++) pen.oval(color,i,-2+Math.abs(i)*.5,1+d,1.25+d)
    pen.poly(color,-3-d,-1,-1-d,.5+d,1.25+d,.5+d,3+d,-1)
  }
  for(let i=-2;i<=2;i++) {
    pen.line('#ffbb7a',0,0,i,-2.5+Math.abs(i)*.5,.75)
    pen.rect('#fff3c9',i-.25,-3+Math.abs(i)*.5,.75,.5)
  }
  ctx.restore()
  const foot=x+.9+gullSize(JUVENILE)*10.14+room*(1-ease(t,0,1.75)+ease(t,6,8))
  perch(p,foot,y,JUVENILE,t,{walk:1-pulse(t,1.48,1.85,5.98,6.26),step:t*15,
    tilt:-.39+.34*peck+.12*sin(6*t),peck:.83*peck,lean:.18,lowHead:.15*peck,gape:.17*peck})
}

export function beachGulls(p,world,frame) {
  if(!frame.wildlife.pierGull) return
  const t=frame.motion?frame.time:2.6
  const {ctx}=p
  ctx.save()
  ctx.globalAlpha*=frame.wildlife.gulls
  const beach=t%37<8
  for(let i=0;i<(beach?2:3);i++) {
    const a=t*.42+i*.18
    fly(p,world.w*(.27+.13*i+.12*sin(a)),world.horizon-58+cos(a*1.8)*6+10*(i%2),
      (i+2)%3,t+i*2,{flap:.3+.5*max(0,sin(a*3)),bank:.6*cos(a)},cos(a)<0?1:-1,.35)
  }
  if(beach) {
    ctx.globalAlpha*=pulse(t%37,0,.65,7.35,8)
    shell(p,31+frame.date.drop,world.horizon+95,t%37,7)
  }
  ctx.restore()
}

// Draw a circling bird on the water layer until it rounds the far edge
// of the gallery. The tower itself masks the back half of the orbit.
export function gullLayer({key,t}) {
  if(key==='tower' && t<2.74) return 'sea'
  if(key==='angler') return 'pier'
  return 'front'
}

export function drawVisit(p,world,frame,keeper,{key,t,alpha}) {
  if(!alpha || key==='sky' || key==='feed' || key==='cat') return
  const {ctx}=p,{end,waterline}=world.layout
  ctx.save()
  ctx.translate(world.x,world.y)
  ctx.globalAlpha*=alpha
  switch(key) {
    case 'angler': {
      const nib=corkDip(keeper.fish??frame.date.fish,keeper.phase)/4
      perch(p,end+15,86,BLACK_BACK,t,{peck:.18+.26*nib,tilt:-.28-.056*sin(t*3),
        lean:.35*nib,gape:.26*nib,stretch:.3*sin(t)})
      break
    }
    case 'evening':
      perch(p,end+38,85.3,BLACK_BACK,t+.8,{sleep:pulse(t,6.5,7.75,10,11.3),
        tuck:pulse(t,6.2,7.3,10,11.24),tilt:.18*sin(2*t),stretch:pulse(t,2,3,3.6,4.11)})
      perch(p,end+21,85.6,SILVER,t,{sleep:pulse(t,3.38,4.71,9.7,11.28),
        tuck:pulse(t,3,4.32,9.82,11.23),tilt:.08*sin(4*t),lowHead:.24+.24*sin(t*2)})
      break
    case 'guest': guest(p,keeper,t); break
    case 'post': post(p,end+30.5,t); break
    case 'tower': tower(p,t); break
    case 'wind': wind(p,end+14,t,frame); break
    case 'bath': bath(p,end+5,49+frame.date.drop,t); break
    case 'shell': shell(p,end-17,waterline+2,t,2); break
  }
  ctx.restore()
}
