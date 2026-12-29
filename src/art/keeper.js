import { tasks } from '../game/rules.js'
import { calendar } from '../game/calendar.js'
import { weatherAt } from '../game/weather.js'
import { corkDip, fishingTrip, landedFish } from './fishing.js'
import { LAMP_Y } from './anchors.js'
import { drawFeeding } from './gulls.js'
import { keeper4, chop4, tackle4 } from './keeper4.js'
import { leisurePose, drawPastime, drawPastimeSmoke } from './leisure.js'
import { drawHammer, siteVisit, stance } from './outings.js'
import { winterCoat } from './snowfall.js'
import { sideWind, sprayDrift } from './wind.js'
import { seaState } from './sea.js'
import { campLight } from './campfire.js'
import { sling } from './home.js'

const ink='#101626'
const coat='#a45b21'
const seam='#de8c31'
const rim='#ffd481'

export function drawHammock(p,{x,y,width},c,pose) {
  const resting=pose?.action==='hammock'
  p.ctx.save()
  p.ctx.translate(x,y)
  p.ctx.scale(Math.min(1,width/40),1)
  sling(p,resting && !pose.rise,c.time,Math.max(40,width),resting?pose.sitUp:0,sideWind(c))
  if(resting && pose.rise) {
    p.ctx.scale(-.86,.86)
    drawKeeper(p,{x:0,y:0},c,{...pose,action:'sit',x:-5,y:12+4*pose.rise})
  }
  p.ctx.restore()
}

export function keeperPose(state,layout,time,feeding,atFire = false,leisure,frame) {
  if(state.sleepSince != null) return {task:'sleep'}
  const task=state.task
  const phase=task && state.motion ? state.progress/(1000*tasks[task].seconds) : 0.45
  if(state.boatFishing) return {task:null,indoor:{room:'bay'},
    boatPhase:fishingTrip(state,state.motion).rowing?undefined:phase}
  if(leisure?.room==='bay') return {task:null,indoor:{room:'bay'}}
  const breath=Math.round(Math.sin(time*2.35)*0.65)
  if(state.motion && feeding) {
    const windup=ease(feeding.time/0.32)
    const toss=ease((feeding.time-0.32)/0.28)
    const rest=ease((feeding.time-0.68)/0.45)
    return { task:'feed',feeding,breath,onPier:true,x:layout.end+18,y:85,...stance(1),
      handX:Math.round(-10+5*windup-13*toss+8*rest),
      handY:Math.round(-10+4*windup-10*toss+8*rest) }
  }
  if(task==='fish') {
    const cast=Math.min(1,phase/0.16)
    const reel=Math.max(0,(phase-0.8)/0.2)
    const reach=cast*(1-reel)
    // As in recordCatches, use the end of this round across tide and season changes.
    const fish=state.elapsed==null?undefined:calendar(state.elapsed+tasks.fish.seconds*1000-state.progress).fish
    return { task,phase,breath,onPier:true,x:layout.end+18,y:85,cast,reel,reach,fish }
  }
  if(task==='light') {
    // Keep the cloth on the glass above the gallery rail.
    const sweep=Math.sin(phase*Math.PI*8)
    return { task,phase,breath,x:18,y:LAMP_Y+15,sweep,handY:-22+Math.round(sweep*4) }
  }
  if(task==='wood') {
    const cycle=phase*2%1
    return { task,phase,breath,...layout.clearing,cycle,impact:cycle>=0.48 && cycle<0.58 }
  }
  if(leisure?.room && leisure.room!=='coast') return {task:null,indoor:leisure}
  if(leisure) return leisurePose(state,layout,leisure,breath)
  if(atFire) {
    // The fire keeps burning. A window pose must not start a leisure
    // activity or change the cat's visit, the fuel clock or automatic sleep.
    const weather=frame??weatherAt(state.elapsed)
    if(Math.max(weather.storm,weather.thunderstorm)>.5 || weather.snow>.7)
      return {task:null,indoor:{key:'shelter',action:'watch',place:'fenster',room:'study',since:0}}
    return {task,phase,breath,atFire,x:layout.camp.x+25,y:layout.camp.y}
  }
  if(state.motion && state.autoLeisure!==false && state.jobs) {
    const visit=siteVisit(state,layout,breath)
    if(visit) return visit
  }
  return { task,phase,breath,x:layout.benchX,y:19 }
}

function floatRings(p,x,y,frame) {
  const sea=seaState(frame)
  const rough=.55*sea.wind+.45*sea.surf
  const age=(frame.time%1.5)/1.5
  const spread=age/(1-.48*rough)
  const q=p.fine??p
  const drift=sprayDrift(frame,age*1.5,sea.drift)
  p.ctx.save()
  p.ctx.globalAlpha=sea.foam*.8
  q.rect('#ff984b88',x-1,y+3,3,p.fine?.75:1)
  if(spread<1) {
    p.ctx.globalAlpha=sea.foam*(1-.5*rough)*Math.min(1,3*(1-spread))
    for(const s of [-1,1]) {
      const wobble=Math.sin(frame.time*7+s)*rough
      const a=x+s*(3+5*age)+drift*age*3+wobble,b=y+1+wobble
      if(p.fine) {
        q.line('#c4eeffbd',a,b,a-s*2.5,b+.5,.5)
        q.rect('#7bb9cfd9',a+s,b+1,1,.25)
      } else q.rect('#acd9ef97',a+(s<0?0:-2),b,3)
    }
  }
  p.ctx.restore()
}

export function fishing(p,pose,frame) {
  const {swell,date}=frame
  const wind=sideWind(frame)
  const {cast,reel,reach,fish=date.fish}=pose
  const dip=corkDip(fish,pose.phase)
  const {rect,line}=p
  const hand=-9, grip=-12+pose.breath
  // Start and finish over open water, clear of the end post and its lantern.
  const tipX=Math.round(-28-11*reach+14*Math.sin(Math.PI*cast))
  const tipY=Math.round(-44+19*reach+pose.breath+dip*.5)
  const floatX=Math.round(-28-23*reach)+Math.round(2*wind)
  // The boat already rises with the tide. Only a fixed pier needs the drop.
  const water=pose.waterY??(21+date.drop)
  const floatY=Math.round(-24+(24+water)*reach-24*Math.sin(Math.PI*cast)-swell*2)+dip
  const midX=Math.round((tipX+hand)/2), midY=Math.round((tipY+grip)/2)-3
  const sag=Math.round((tipY+floatY)/2)
  const bow=Math.round((tipX+floatX)/2)+Math.round(3*wind)
  if(cast===1 && reel===0) floatRings(p,floatX,floatY-dip,frame)
  if(reel>.12) landedFish(p,frame,fish,reel,floatX,floatY,water)
  if(p.fine) return tackle4(p.fine,{tipX,tipY,midX,midY,floatX,floatY,bow,sag,grip})
  line(ink,hand+3,grip+3,midX,midY,2)
  line('#c39458',hand+3,grip+3,midX,midY)
  line('#edbc74',midX,midY,tipX,tipY)
  line('#fff0bcaa',tipX,tipY,bow,sag)
  line('#fff0bcaa',bow,sag,floatX,floatY)
  rect(ink,floatX-2,floatY-4,5,5)
  rect('#fff4bb',floatX-1,floatY-4,3,2)
  rect('#ff4925',floatX-1,floatY-2,3,2)
}

// A low cap, shaded eye and drooping grey whiskers in left profile.
function portrait(p,x,y,tilt) {
  const {ctx,rect,poly,line}=p
  ctx.save()
  ctx.translate(x,y)
  if(tilt) ctx.rotate(tilt)
  poly(ink,-6,-3,5,-4,5,3,-2,8,-6,6)
  rect('#805443',-5,-1,6,5)
  rect('#ac7452',-5,1,3,2)
  rect('#ce9065',-7,2,3,2)
  rect('#eab273',-7,2,1)
  rect('#4e3432',-5,0,4)
  line('#c39875',-5,1,-2,0)
  rect('#1a1720',-5,2,3)
  rect('#a16a4a',0,1,2,2)
  // Silver hair at the temple and a beard tapering below the collar.
  rect('#626268',1,-1,3,2)
  rect('#444652',2,1,2,3)
  poly('#4b4d55',-6,4,-3,4,0,2,1,5,-3,8,-6,7)
  line('#ada28b',-6,4,-3,3)
  rect('#201e29',-5,5,2)
  rect('#201e29',-3,6)
  rect('#827c70',-6,6,2,2)
  rect('#747371',-3,6,1,2)
  rect('#c2ac8c',-6,6)
  poly(ink,-7,-1,-5,-5,1,-7,5,-5,6,0)
  poly('#ae6525',-6,-2,-4,-5,2,-6,4,-4,4,-2)
  line('#efab42',-5,-4,1,-6)
  rect(rim,-4,-5,3)
  line('#0c111d',-9,0,4,-3,2)
  line('#766047',-9,0,-2,-2)
  rect('#da9652',-9,0,3)
  ctx.restore()
}

// Only free hands reach for the cap. A gust can still lift the collar
// during a cast without moving the float or the keeper's grip.
export function shelterPose(pose,frame) {
  const sea=seaState(frame)
  if(pose.action==='read' && frame.sky) {
    const light=frame.sky.daylight*(.65+.35*frame.sky.direct)+.35*frame.sky.moonlight*frame.sky.direct
    const readLight=ease((.55-light)/.55)*(1-(pose.close??0))
    if(readLight) pose={...pose,readLight,tilt:-.14*readLight,look:-1-Math.round(readLight)}
  }
  if(pose.sheltered || pose.waterY!=null) return pose
  if((pose.jetty || pose.breakwater) && !pose.rise && frame.date) {
    const low=frame.date.drop/6
    const spray=ease(sea.surf*(1-.68*low))
    pose={...pose,look:-Math.round(2*low+spray),tilt:-.12*low-.16*spray,
      swing:(pose.swing??0)*(1-.9*spray),tuck:Math.round(3*spray),
      stretch:pose.breakwater?spray:pose.stretch}
  }
  const strength=Math.max(frame.wildlife.brace,ease((sea.wind-.55)/.43))
  if(!strength || (pose.task && !frame.wind)) return pose
  const against=(pose.right?-1:1)*sea.drift
  const tilt=(pose.tilt??0)-strength*(.18+.08*against)
  if(pose.task || pose.rise || pose.homeward || (pose.action && pose.action!=='sit'))
    return {...pose,collar:strength,tilt}
  const hold=strength*(frame.motion ? .95+.05*Math.sin(frame.time*2) : 1)
  return {...pose,collar:strength,tilt,look:Math.min(pose.look??0,-Math.round(2*strength)),
    handX:-10-Math.round(2*hold),handY:-8-Math.round(10*hold)+pose.breath,
    swing:(pose.swing??0)*(1-strength)}
}

function collar(p,pose,head) {
  if(!pose.collar) return
  const y=head+7-2*pose.collar
  const x=pose.task==='light'?-4:-7+Math.round(3*(pose.rise??0))
  p.line('#66222a',x,y,2,y-2,2)
  p.line('#d75a32',x,y-1,2,y-3)
}

export function drawKeeper(p,world,frame,pose) {
  if(pose.task==='sleep' || pose.indoor) return
  pose=shelterPose(pose,frame)
  const {rect,line,oval,poly,ctx}=p
  const {task,breath}=pose
  const seated=task!=='light'
  const rise=pose.rise??0
  const head=(seated?-19:-24)+breath-(pose.look??0)-Math.round(4*rise)
  ctx.save()
  ctx.translate(world.x+pose.x,world.y+pose.y)
  if(pose.right) ctx.scale(-1,1)
  // At the tower the waist-high rail is about ten world units tall.
  if(task==='light') ctx.scale(.625,.625)
  else if(pose.scale) ctx.scale(pose.scale,pose.scale)
  if(pose.action==='pipe' || pose.action==='tea') drawPastimeSmoke(p,pose,frame)
  if(pose.jetty) oval('#080d1a96',0,-6+6*rise,9,1)
  else if(pose.atFire) oval('#080d1a96',2,-5,8,1)
  else oval('#080d1a96',0,0,11,2)
  if(p.fine) {
    if(task==='fish') fishing(p,pose,frame)
    keeper4(p.fine,pose)
    if(pose.atFire) fireGlow(p,frame)
    collar(p.fine,pose,head-1)
    const reach=task==='fish'?pose.reach:0
    winterCoat(p,task==='light'?-1.5+pose.sweep:-4.5-1.25*reach+3*rise,
      head+(task==='light'?pose.sweep:reach-1),frame,pose)
    if(pose.action) drawPastime(p,pose,frame)
    if(task==='feed') drawFeeding(p,pose,frame)
    ctx.restore()
    return
  }
  if(task==='fish') {
    rect(ink,-3,-8,12,9)
    rect('#764333',-2,-7,10,6)
    rect('#c28c52',-2,-7,10)
    rect('#4e3130',2,-6,2,6)
    fishing(p,pose,frame)
  }
  if(rise) {
    for(const {knee,foot,y} of pose.legs) {
      line(ink,-2,-10,knee,-8,4)
      line(ink,knee,-8,foot,y-3,4)
      line('#43475a',knee+1,-8,foot+1,y-3,2)
      rect(ink,foot-2,y-2,7,3)
      rect('#86563a',foot-2,y-2,3)
    }
  } else if(pose.jetty) {
    rect(ink,-10,-10,15,5)
    rect('#38404b',-9,-9,10,2)
    for (const x of [-4,-10]) {
      const foot=x+(x===-4?-pose.swing:pose.swing)
      const y=2-(pose.tuck??0)
      line(ink,x,-7,foot,y-1,4)
      rect(ink,foot-2,y,6,2)
      rect('#86563a',foot-2,y,3)
    }
  } else if(seated) {
    // One foot tucked back, the other planted beneath the bowed knee.
    rect(ink,-4,-8,4,8)
    rect(ink,-6,-2,6,3)
    rect(ink,-10,-10,15,5)
    const shift=Math.round((pose.stretch??0)*2)
    rect(ink,-10,-8,5,8-shift)
    rect('#38404b',-9,-9,8,2)
    rect('#272e3d',-9,-7,2,5)
    rect(ink,-13-shift,-2-shift,8,3)
    rect('#68534a',-13-shift,-2-shift,3)
  } else {
    for(const x of [-5,2]) {
      rect(ink,x,-11,5,11)
      rect('#43475a',x+1,-10,2,7)
      rect(ink,x-2,-2,6,2)
    }
  }
  const neck=seated?-4+Math.round(3*rise):-1
  // Curved back and raised collar, with a thin strip of lantern light.
  poly('#0c1320',neck-2,head+2,1,head-1,6,head+3,9,-6,-5,-6)
  poly(coat,neck,head+2,1,head,5,head+3,7,-8,-4,-8)
  line(seam,1,head+1,5,head+4,2)
  line(rim,2,head,6,head+4)
  line('#eda23b',6,head+4,8,-8)
  rect('#774322',4,head+7,2,4)
  rect('#161e29',-3,-8,9)
  poly('#652f2f',neck-1,head+4,4,head+1,3,head+5,neck,head+7)
  line('#9a5340',0,head+3,4,head+1)
  portrait(p,neck-(task?0:1),head+(task||pose.action?0:1),pose.tilt)
  collar(p,pose,head)
  winterCoat(p,neck-(task?0:1),head+(task||pose.action?0:1),frame,pose)

  const handX=pose.handX ?? (seated?-10:-14)
  const handY=pose.handY ?? (task?-12+breath:-8)
  const elbowY=pose.gallery?-15:seated?-11:Math.round((head+handY)/2)+7
  const elbowX=pose.action==='shower'?-9:seated?-3:-6
  if(!seated) {
    rect('#e7d4a9',handX-2,handY-3,5,6)
    p.glow(handX,handY,12,'#ffb73a80')
  }
  line(ink,0,head+5,elbowX,elbowY,5)
  line(ink,elbowX,elbowY,handX,handY,4)
  line('#c0772c',0,head+5,elbowX,elbowY,3)
  line('#804826',elbowX,elbowY,handX+1,handY,3)
  line('#ecac50',elbowX,elbowY,handX+1,handY)
  if(pose.action==='inspect') drawHammer(p,pose)
  rect('#976248',handX,handY,2,3)
  rect('#d59c6d',handX-1,handY,2)
  if(pose.openPalm) {
    line('#7e4129',-18,-14,-15,-13,2)
    line('#ffcb83',-18,-15,-15,-14)
  }
  if(pose.action) drawPastime(p,pose,frame)
  if(pose.atFire) {
    line('#ffaf47',-13,-2,-10,-2)
    line('#ff9833',-10,-9,-10,-4)
    rect('#ffce80',-12,-8,3,2)
    rect('#ffbf63',neck-8,head+3,2)
    fireGlow(p,frame)
  }
  if(task==='feed') drawFeeding(p,pose,frame)
  ctx.restore()
}

function fireGlow(p,frame) {
  const brush=p.fine??p
  p.ctx.globalAlpha=campLight(frame).light
  brush.glow(-16,-11,22,'#ff802262')
  p.ctx.globalAlpha=1
}

function ease(t) {
  const a=Math.max(0,Math.min(1,t))
  return a*a*(3-2*a)
}

// A separate, smaller silhouette for the distant clearing. Two strokes per round.
export function drawWoodcutter(p,{cycle},frame) {
  const {rect,oval,line}=p
  const lift=ease(cycle/0.32)
  const strike=ease((cycle-0.34)/0.14)
  const reset=ease((cycle-0.61)/0.30)
  const raised=lift-strike
  const bent=strike-reset
  const split=cycle<0.90 ? ease((cycle-0.48)/0.1) : 0
  const fade=cycle<0.90 ? ease((cycle-0.77)/0.13) : 0
  const lean=Math.round(3*bent-raised)
  const shoulder=-13+Math.round(3*bent)
  const top=shoulder-4
  oval('#0a0c1999',0,0,8,1)
  // The cut halves fall outwards, leaving the stump ready for the next log.
  for(const s of [-1,1]) {
    const x=14+s*Math.round(1+split*4)
    const y=-11+Math.round(split*4)
    p.ctx.globalAlpha=1-fade
    line('#341e20',x-1,-6,x+s*split*2-1,y,3)
    line('#b0743e',x,-6,x+s*split*2,y,2)
    rect('#ffcf7e',x+s*split*2,y,2)
    if(p.fine) {
      p.fine.line('#78442d',x+.75,-5,x+s*split*2+.75,y,.5)
      p.fine.oval('#ffc674',x+s*split*2+1,y,1.25,.5)
      p.fine.rect('#914b2b',x+s*split*2+.5,y,1,.25)
    }
  }
  p.ctx.globalAlpha=1
  // Use the same handle pivot, axe edge and split timing on both grids.
  const hx=Math.round(7-raised), hy=Math.round(-11-10*raised)
  const angle=-0.76-1.46*raised+0.76*bent
  const dx=Math.cos(angle), dy=Math.sin(angle)
  const ax=Math.round(hx+7*dx), ay=Math.round(hy+7*dy)
  const elbow=shoulder+Math.round(1-raised*3+bent)
  const rig={lean,shoulder,top,hx,hy,dx,dy,ax,ay,elbow}
  if(p.fine) chop4(p.fine,rig)
  else chop(p,rig)
  if(frame && (frame.frost || frame.snow)) {
    p.ctx.save()
    p.ctx.translate(lean+1,top)
    p.ctx.scale(-.67,.67)
    winterCoat(p,0,0,frame,{right:true})
    p.ctx.restore()
  }
  const t=(cycle-0.48)/0.19
  if(t>0 && t<1) {
    for(const [vx,h] of [[-6,5],[5,7],[9,4],[7,2]]) {
      const x=14+vx*t,y=-9-4*h*t*(1-t)+5*t
      if(p.fine) {
        p.fine.line('#b86b38',x,y,x+1,y+t,.75)
        p.fine.line('#ffe7a0',x,y,x+1,y+t,.5)
      } else rect('#ffd482',x,y,2)
    }
  }
}

function chop({rect,line,poly},{lean,shoulder,top,hx,hy,dx,dy,ax,ay,elbow}) {
  for(const s of [-1,1]) {
    line(ink,s,-7,s*4,-1,3)
    rect(ink,s*4,-1,4,2)
    line('#66615b',s+1,-7,s*4+1,-2)
  }
  poly(ink,lean-4,shoulder,lean+3,shoulder-1,5,-5,-5,-5)
  poly('#475056',lean-3,shoulder,lean+2,shoulder,4,-6,-4,-6)
  line(rim,lean-4,shoulder,-5,-6)
  rect('#803d30',lean-2,shoulder,6,2)
  rect(ink,lean-2,top-3,7,6)
  rect('#ce9065',lean+3,top,2,2)
  rect('#ffc483',lean+5,top+1)
  rect('#b5a590',lean+3,top+2,3,2)
  rect('#827769',lean+2,top+2,2,3)
  rect('#6e7380',lean-1,top,2,3)
  rect('#232b36',lean-1,top-4,5,2)
  rect('#d2985b',lean-1,top-4,5)
  rect('#96724b',lean-2,top-3,1,3)
  line(ink,lean-2,top-3,lean+6,top-1,2)
  rect('#d4a565',lean+5,top-1,3)

  line(ink,lean-2,shoulder,4,elbow,3)
  line(ink,4,elbow,hx-1,hy,3)
  line('#6c695a',lean-2,shoulder,4,elbow,2)
  line('#797867',4,elbow,hx-1,hy,2)
  line('#ab8457',lean-2,shoulder,4,elbow)
  line('#94613a',hx-3*dx,hy-3*dy,ax,ay,2)
  line('#ecc180',hx-3*dx,hy-3*dy,ax,ay)
  rect('#bd835b',hx,hy,2,2)
  rect('#dea465',hx+2*dx,hy+2*dy,2,2)
  poly('#87969d',ax-dx+dy,ay-dy-dx,ax+dx+dy,ay+dy-dx,ax+3*dx-3*dy,ay+3*dy+3*dx,ax-2*dx-3*dy,ay-2*dy+3*dx)
  line('#f8ebce',ax+3*dx-3*dy,ay+3*dy+3*dx,ax-2*dx-3*dy,ay-2*dy+3*dx)
}
