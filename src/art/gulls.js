import { fly, SILVER, JUVENILE } from './gullPlumage.js'
import { birdWind } from './wildlife.js'

const ink = '#18243b'
const white = '#fff8df'
const grey = '#a4b9c9'
const release = 0.6
const catchTime = 1.4
export const feedingDuration = 3.2
const interval = feedingDuration/2
export const overlappingThrow=({index,time})=>index>0 && time<interval

// Start the next toss just after the catch, while the last pair flies away.
export function feedingAt(elapsed,amount) {
  const throws = amount>=50 ? 5 : amount>=10 ? 4 : Math.min(amount,3)
  if (!throws || elapsed<0 || elapsed>=(throws-1)*interval+feedingDuration) return null
  const index = Math.min(throws-1,Math.floor(elapsed/interval))
  return {time:elapsed-index*interval,index}
}

// The little silhouette is also used on the feed button.
export function gull(p,x,y,flap) {
  if(p.fine) return fly(p,x+13,y,SILVER,0,{beat:.75*flap,tip:.85*flap,bank:.13},1,1.31)
  const {ctx,poly,rect,oval,line}=p
  ctx.save()
  ctx.translate(Math.round(x),Math.round(y))
  const wrist = Math.round(-3-6*flap)
  const tip = Math.round(-2-11*flap)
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

function fish({ctx,rect,oval,poly,fine},x,y,angle) {
  if(fine) {
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(angle)
    fine.poly(ink,-2,-.25,-3.75,-1.5,-3.75,1.5,-1.5,.5)
    fine.poly('#fa8c42',-2.25,0,-3.5,-1,-3.5,1)
    fine.oval(ink,0,0,2.5,1.25)
    fine.oval('#367396',0,0,2,1)
    fine.oval('#91d7da',0,.25,2,.75)
    fine.rect('#fffef1',-1,.5,2.5,.5)
    fine.rect(ink,1,-.5,.75,.75)
    fine.rect('#fffef1',1,-.5)
    fine.rect('#ef8041',-.75,-1.5,1.25,.5)
    fine.rect('#fcbb53',-1,0,1,.5)
    fine.line('#4188a1',.5,-.5,.25,.5)
    fine.line('#ffdc80',-3.5,-.75,-2.25,0)
    for(let i=-1.5;i<.25;i+=.5) fine.rect('#b7f5ef',i,-.5,.25,.25)
    ctx.restore()
    return
  }
  oval(ink,x,y,4,2)
  oval('#7ad2df',x,y,3,1)
  rect('#e7fffb',x-2,y+1,5)
  rect(ink,x-2,y)
  poly('#5298af',x+3,y,x+7,y-3,x+7,y+3)
}

export function drawFeeding(p,{feeding,handX,handY},frame) {
  const {time} = feeding
  const air=birdWind(frame)
  const visibility=.36+.64*frame.wildlife.birdLight
  if(overlappingThrow(feeding)) drawThrow(p,time+interval,air,visibility,null,null,true)
  drawThrow(p,time,air,visibility,handX,handY)
}

function drawThrow(p,t,{drift,shelter},visibility,handX,handY,departing=false) {
  const {ctx} = p
  const flight = t-catchTime
  // Both paths meet the unaltered toss at the same beak position and time.
  const x = -45+(57+drift*8-6*shelter)*flight
  const y = -34-(39-23*shelter)*flight*flight
  const flap=t*12+Math.sin(4*t)*shelter
  ctx.save()
  ctx.globalAlpha = visibility*Math.min(1,t*3,(feedingDuration-t)*2)
  ctx.scale(-1,1)
  // The thrower's hand and the fish follow the original arc. Anchor the
  // open bill to its end, independently of roll, weather and wing phase.
  const approach=Math.max(0,1-Math.abs(flight)/.24)
  const rivalX=-x+19-drift*5,rivalY=y-8+4*shelter+3*Math.sin(t*5)
  if(p.canvas) {
    if(!departing) fly(p,rivalX,rivalY,JUVENILE,t+.6,
      {byBill:true,flap:.78,bank:.28,tilt:-.32,gape:approach},1,.77)
    fly(p,-x,y+3,SILVER,t,{byBill:true,flap:.52+.3*Math.min(1,Math.abs(flight)),
      roll:Math.max(-.25,Math.min(.4,flight)),tilt:.1,gape:Math.min(1,approach*2)*Math.max(0,Math.min(1,-flight*12+.28))})
  } else {
    if(!departing) gull(p,rivalX,rivalY,Math.sin(flap))
    gull(p,-x,y,Math.sin(flap+2*t+1))
  }
  ctx.restore()

  if (t < release) fish(p,handX-2,handY-1,-.5*t/release)
  else if (t < catchTime) {
    const u = (t-release)/(catchTime-release)
    fish(p,-20-25*u,-17-14*u-72*u*(1-u),u*Math.PI*1.65)
  } else {
    ctx.save()
    ctx.globalAlpha = visibility*Math.min(1,(feedingDuration-t)*2)
    fish(p,x,y+3,-.95+Math.sin(t*10)*.24)
    ctx.restore()
  }
}
