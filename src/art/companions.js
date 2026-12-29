import { door } from './anchors.js'
import { gait, stance } from './outings.js'
import { windPulse } from './weather.js'
import { moisture } from './moisture.js'
import { sideWind, sprayDrift } from './wind.js'

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// Sample the same gust that moves the trees. The ears lead, then the
// keeper looks up and reaches across. Both follow the glint as it fades.
export function atWindow(cat,frame,layout,age) {
  const t=frame.elapsed/1000
  const strength=ease((frame.meanWind-.19)/.28)
  const gust=delay=>strength*windPulse(t-delay)**3
  const ears=frame.motion?gust(0):1
  const gaze=frame.motion?gust(.65):.8
  const hand=frame.motion?gust(1.35):1
  const light=frame.motion?gust(2.2):.7
  const near=frame.motion?ease(age/2):1
  cat.x-=Math.round(Math.max(0,cat.x-layout.chair-69)*near)
  cat.action=ears>.15 || light>.1?'gaze':'sit'
  cat.focus=.22+.49*light
  cat.ears=ears
  cat.window={gaze,hand,light,near}
}

export function doorstep(cat,keeper,frame,age,cycle) {
  const winter=frame.date.season===3
  const snowy=winter && frame.snowCover>0
  const waiting=['bench','pier'].includes(cat.from) &&
    (frame.rain || frame.storm || frame.thunderstorm || keeper.homeward || keeper.indoor?.key==='shelter')
  if(waiting) {
    cat.waiting=true
    // Keep the last step clear and face the approaching keeper.
    const side=cat.from==='pier'?1:-1
    const inside=keeper.indoor?.key==='shelter'?(frame.elapsed-keeper.indoor.since)/1000:0
    const space=frame.motion?ease(age)*(1-ease((inside-.5)/1.3)):1
    cat.x-=Math.round(side*13*space)
    cat.dir=side
    cat.rise=keeper.homeward?2:0
    if(age>40 && !keeper.homeward) cat.action='sleep'
    return
  }
  if(Math.max(frame.storm,frame.thunderstorm)>.35 || frame.rain>.4) {
    if(keeper.action==='shower') cat.x-=15
    cat.tucked=true
    cat.dir=sideWind(frame)>0?-1:1
    if(age>10) cat.action='sleep'
    return
  }
  // Only an idle keeper can come over from the bench. Never interrupt a
  // chosen activity, even for an invitation.
  const together=snowy && !keeper.task &&
    !keeper.action && !keeper.indoor && !keeper.atFire && !frame.sleeping
  if(winter) cycle=age
  if(together && age<16) {
    cat.firstSnow=frame.motion?age:6.5
    cycle=cat.firstSnow-4
  }
  const wet=winter?0:moisture(frame).film
  const reach=(frame.motion?ease(cycle-1)-ease(cycle-4):.8)*(1-.65*wet)
  if(keeper.action==='shower') cat.x-=15
  cat.x+=Math.round(reach*7)
  cat.paw=reach>.5
  cat.snow=snowy && cycle>=2 && cycle<4
  if(snowy && frame.motion) cat.press=ease((cycle-1.6)/.4)-ease((cycle-2.2)/.4)
  cat.track=snowy && cycle>2 && cycle<12
  cat.shake=snowy && cycle>3 && cycle<4?Math.round(Math.sin(cycle*20)*2):0
  cat.leaf=!winter && cycle<12
  if(cat.leaf) {
    cat.leafSeason=frame.date.season
    cat.leafWet=wet
    const drift=sprayDrift(frame,.6,sideWind(frame))
    const flutter=frame.motion?Math.sin(frame.time*6):0
    cat.leafDrift=drift*(1-wet)*(3+2*flutter)
    cat.leafLift=Math.abs(cat.leafDrift)*(.4+.4*flutter)
  }
  if(winter && cycle>=4.5) cat.dir=-1
  if(cycle>=12) cat.action='sleep'
}

function firstSnow(keeper,t) {
  const rise=ease(t/1.3)-ease((t-14.7)/1.3)
  if(!rise) return
  const u=ease((t-1.3)/3)-ease((t-11.7)/3)
  const reach=ease(t-4)-ease(t-9)
  const length=door.x-12-keeper.x
  const distance=length*u
  const pace=gait(t<10?u:1-u,length)
  Object.assign(keeper,stance(rise,pace),{
    x:keeper.x+Math.round(distance),y:19+Math.round(u*2),
    right:t>1 && t<11.5, look:-Math.round(2*reach),
    handX:-9+Math.round(4*rise+pace.step*4-12*reach),handY:-9-Math.round(4*reach),
  })
}

// Only change this frame's pose. No animation writes to the watch or
// claims a second place for the cat.
export function accompany(keeper,cat,frame) {
  if(cat.makeRoom) keeper.x-=cat.makeRoom
  if(cat.firstSnow!=null) firstSnow(keeper,cat.firstSnow)
  if(cat.place==='camp' && !cat.tucked && keeper.atFire && frame.motion) {
    const t=cat.rest%65
    const stretch=ease((t-2)/1.6)-ease((t-5)/2)
    if(stretch>0) {
      keeper.stretch=stretch
      keeper.look=-Math.round(2*(ease((t-3)/.6)-ease((t-7)/1.5)))
      keeper.handY=-8-Math.round(3*stretch)
    }
  }
}
