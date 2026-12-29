import { birdWind } from './wildlife.js'

const ink = '#18243b'
const white = '#fff8df'
const grey = '#a4b9c9'
const release = 0.6
const catchTime = 1.4
export const feedingDuration = 3.2
const interval = feedingDuration/2

// Start the next toss just after the catch, while the last pair flies away.
export function feedingAt(elapsed,amount) {
  const throws = amount>=50 ? 5 : amount>=10 ? 4 : Math.min(amount,3)
  if (!throws || elapsed<0 || elapsed>=(throws-1)*interval+feedingDuration) return null
  const index = Math.min(throws-1,Math.floor(elapsed/interval))
  return {time:elapsed-index*interval,index}
}

// The tip of the beak is the anchor for both the flight and the catch.
export function gull({ctx,poly,rect,oval,line,fine},x,y,flap) {
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  const wrist = Math.round(-3-6*flap)
  const tip = Math.round(-2-11*flap)
  if(fine) {
    gull4(fine,wrist,tip)
    ctx.restore()
    return
  }
  poly('#627891',10,1,7,wrist,11,tip,11,wrist,16,1)
  poly(ink,8,-2,18,-1,24,-3,23,1,15,5,8,4)
  poly(grey,14,0,23,-2,20,1,13,3)
  oval(ink,7,-1,4,4)
  oval(white,7,-1,3,3)
  oval(white,12,1,6,3)
  line(grey,10,3,15,3)
  rect(ink,6,-2)
  rect('#c56b24',0,0,5,2)
  rect('#ffbe43',1,0,4)
  poly(ink,9,0,14,wrist-1,26,tip,19,wrist+3,15,2)
  poly(grey,9,0,14,wrist,22,tip+1,17,wrist+3,14,2)
  line(white,9,-1,14,wrist)
  line(white,14,wrist,20,Math.round((wrist+tip)/2))
  ctx.restore()
}

function gull4({poly,oval,line,rect},wrist,tip) {
  poly('#516680',9,0,6,wrist,10,tip,11,wrist,16,2)
  line('#c4d2de',6,wrist,10,tip,.75)
  poly(ink,8,-2,18,-1,24,-3,23,1,15,4,8,4)
  poly(grey,14,0,23,-2,20,1,13,3)
  line(white,16,0,23,-2,.75)
  oval(ink,7,-1,4,4)
  oval('#c6d6df',12,1,7,3)
  oval(white,12,.5,6.5,2.5)
  oval(white,7,-1,3.5,3.5)
  line('#d9d8c8',5,1,9,2.75,.75)
  poly('#da7929',0,0,5,-.75,5,1,1,1.5,0,2)
  line('#ffcd48',0,0,5,-.5,.75)
  rect('#c7482d',1,1,1,.5)
  oval(ink,6,-1.5,.875)
  rect(white,5.75,-2,.5,.5)
  const side=tip<wrist?1:-1
  poly('#354763',9,0,14,wrist-side,26,tip,19,wrist+3*side,14,2)
  poly('#9eb3c7',9,0,14,wrist,22,tip+side,17,wrist+3*side,14,2)
  for(let i=0;i<5;i++) {
    line(ink,20-i*.75,tip+side*(1+i*.7),26-i,tip+side*i,.75)
    line('#d0dbe1',13+i,wrist+i*.25,12+i,1-i*.25,.75)
  }
  line(white,9,-1,14,wrist,1)
  line(white,14,wrist,21,(wrist+tip)/2,.75)
}

function fish({rect,oval,poly,fine},x,y) {
  oval(ink,x,y,4,2)
  oval('#7ad2df',x,y,3,1)
  rect('#e7fffb',x-2,y+1,5)
  rect(ink,x-2,y)
  poly('#5298af',x+3,y,x+7,y-3,x+7,y+3)
  if(fine) {
    fine.line('#a8f3fa',x+3,y,x+7,y-2.5,.5)
    fine.line('#e5ffff',x-1,y-.75,x+2,y-.5,.5)
    fine.rect('#fffcea',x-2,y,.5,.5)
  }
}

export function drawFeeding(p,{feeding,handX,handY},frame) {
  const {time,index} = feeding
  const air=birdWind(frame)
  const visibility=.36+.64*frame.wildlife.birdLight
  if(index && time<interval) drawThrow(p,time+interval,air,visibility)
  drawThrow(p,time,air,visibility,handX,handY)
}

function drawThrow(p,t,{drift,shelter},visibility,handX,handY) {
  const {ctx} = p
  const flight = t-catchTime
  // Both paths meet the unaltered toss at the same beak position and time.
  const x = -45+(57+drift*8-6*shelter)*flight
  const y = -34-(39-23*shelter)*flight*flight
  const flap=t*12+Math.sin(4*t)*shelter
  ctx.save()
  ctx.globalAlpha = visibility*Math.min(1,t*3,(feedingDuration-t)*2)
  ctx.scale(-1,1)
  gull(p,-x+25-drift*5,y-22+8*shelter+5*Math.sin(t*5),Math.sin(flap))
  gull(p,-x,y,Math.sin(flap+2*t+1))
  ctx.restore()

  if (t < release) fish(p,handX-2,handY-1)
  else if (t < catchTime) {
    const u = (t-release)/(catchTime-release)
    fish(p,-20-25*u,-17-14*u-72*u*(1-u))
  } else {
    ctx.save()
    ctx.globalAlpha = visibility*Math.min(1,(feedingDuration-t)*2)
    fish(p,Math.round(x),Math.round(y)+3)
    ctx.restore()
  }
}
