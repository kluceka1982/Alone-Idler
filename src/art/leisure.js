import { gestureAge } from '../game/diorama.js'
import { pipeDuration, retreatDelay } from '../game/leisure.js'
import { arborRoute, pierWalkY, stairRoute } from './anchors.js'
import { drawOuting, gait, outingPose, stance } from './outings.js'
import { smokeAir, smokeWind } from './wind.js'

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// Use the same landings as the steps and the cat. The route is sampled
// afresh after a resize, with a shorter walk from the bench.
function walkHome(pose,u,arbor) {
  const route=pose.jetty ? [...stairRoute].reverse() : arbor ? [...arborRoute].reverse() : [stairRoute[0]]
  let x=pose.x,y=pose.y,total=0
  for(const [a,b] of route) {
    total+=Math.hypot(a-x,b-y)
    x=a
    y=b
  }
  let distance=u*total
  const pace=gait(u,total,pose.scale)
  pose.handX=-5+Math.round(4*pace.step)
  pose.handY=-9
  pose.jetty=false
  for(const [i,[a,b]] of route.entries()) {
    const dx=a-pose.x,dy=b-pose.y,length=Math.hypot(dx,dy)
    if(distance<=length) {
      // The pier leads to the lower flight, then the turn behind the lamp.
      if(pose.onPier && i>0) {
        pose.onPier=false
        pose.stairs=true
      }
      if(pose.stairs && i>1) pose.upperSteps=true
      pose.right=dx>0
      pose.x+=Math.round(dx*distance/length)
      // On level planks only the swinging foot lifts off the walking line.
      pose.y+=Math.round(dy*distance/length)
      break
    }
    pose.x=a
    pose.y=b
    distance-=length
  }
  return pace
}

// Object positions share the keeper's local pixel grid in both resolutions.
// Several unequal intervals keep the hand gestures apart from the breathing.
export function leisurePose(state,layout,scene,breath) {
  const { action, place, since } = scene
  const t = state.motion ? (state.elapsed-since)/1000 : 0
  const weather=scene.badWeather==null ? 0 : (state.elapsed-scene.badWeather)/1000
  if(action==='hammock') {
    const sitUp=state.motion?ease(weather/2):Number(scene.badWeather!=null)
    const rise=state.motion?ease((weather-2)/2):sitUp
    return {task:null,action,t,...layout.hammock,sitUp,...stance(rise),breath}
  }
  if(place!=='bank' && place!=='steg' && place!=='laube') return outingPose(state,layout,scene,breath,t)
  const age = gestureAge(t,scene.tempo,false)
  const lift = age < 6 ? Math.sin(age*Math.PI/6)**2 : 0
  const jetty = place==='steg'
  const pose = {
    cup:scene.cup,
    task:null, action, age, lift, jetty, onPier:jetty, breath,
    x:jetty ? layout.end+19 : layout.benchX, y:jetty ? 93 : 20,
    swing:jetty ? Math.round(2*Math.sin(t*1.6)*(.5+.5*Math.cos(t*.32))) : 0,
    handX:-9, handY:-9, look:Math.round(lift),
  }
  if (action==='pipe') {
    pose.handX=-10-Math.round(6*lift)
    pose.handY=-9-Math.round(4*lift)+breath
  } else if (action==='tea') {
    pose.handX=-11+Math.round(lift)
    pose.handY=-9-Math.round(5*lift)+breath
    pose.look=0
  } else if (action==='read') {
    pose.turn=ease((age-2)/2)
    pose.handX=-10-Math.round(2*lift)
    pose.handY=-8-Math.round(3*lift)
    pose.look=-1
  } else {
    pose.handY-=Math.round(2*lift)
  }
  if (place==='laube') Object.assign(pose,layout.arbor,{scale:.84})
  // Glance up from the book or cup between hand movements.
  if(scene.tempo==='lively' && age>13 && age<17) pose.look=Math.min(1,pose.look+1)
  if(!state.motion) {
    if(scene.badWeather!=null) Object.assign(pose,{action:'sit',look:-1,handX:-9,handY:-9})
    return pose
  }

  if(weather>0) pose.homeward=true
  const arbor=place==='laube'
  const walk=jetty?8:arbor?4:3
  const leave=retreatDelay/1000-walk
  const rise=Math.max(scene.sit?1-ease(t/1.6):0,ease((weather-leave+2)/2))
  if(action==='pipe') {
    const out=Math.max(t-pipeDuration/1000+5,weather)
    if(out>0) {
      pose.ember=1-ease(out/2)
      pose.lower=ease((out-2)/2)
      const reach=ease(out/1.5)-pose.lower
      pose.handX=-10-Math.round(7*reach)
      pose.handY=-9-Math.round(4*reach)+breath
      if(out>=4) pose.action='sit'
    }
  }
  if(weather>0) {
    if(action==='read') {
      pose.close=ease(weather/1.6)
      pose.turn=0
      pose.handX=-10-Math.round(3*pose.close)
      pose.handY=-8
    }
    if(action==='tea') {
      pose.lift*=1-ease(weather/1.6)
      pose.handY=-9-Math.round(5*pose.lift)+breath
    }
    // Secure the cap, plant both feet, then push off from the seat.
    const hold=ease((weather-4)/1.2)-ease((weather-leave+3))
    if(weather>=4) {
      pose.action='sit'
      pose.look=-Math.round(2*hold)
      pose.handX=-9-Math.round(3*hold)
      pose.handY=-9-Math.round(9*hold)
    } else pose.look=Math.round(2*Math.sin(weather*Math.PI/4))
    pose.swing=0
  }
  if(rise>0) {
    pose.action='sit'
    pose.look=0
    pose.handX=Math.round(-9+6*rise)
    pose.handY=-9
    if(jetty) pose.y-=Math.round((93-pierWalkY)*rise)
    const pace=weather>=leave?walkHome(pose,Math.min(1,(weather-leave)/walk),arbor):undefined
    Object.assign(pose,stance(rise,pace,jetty))
  }
  return pose
}

function smoke(p,x,y,age,frame,pose,steam) {
  if (age>10) return
  const {cold,heat,visibility}=smokeAir(frame)
  const strength=steam ? .72+.28*cold-.3*heat : .87+.13*cold-.14*heat
  const direction=pose.right?-1:1
  p.ctx.save()
  p.ctx.globalAlpha=visibility*strength*(pose.ember??1)
  for (let i=0;i<14;i++) {
    const u=(age-i*.18)/7
    if (u<=0 || u>=1) continue
    const r=.5+u*2
    const alpha=Math.round(85*(1-u)).toString(16).padStart(2,'0')
    const {push,down}=smokeWind(frame,u*7)
    const drift=direction*push*(steam?12:22)*u
    p.oval('#e2e4ea'+alpha,x+drift+1.6*Math.sin(u*11+age),y-(17-2*down)*u,r,r*.75)
  }
  p.ctx.restore()
}

function pipeBowl({lower=0,jetty,breath,look}) {
  const stem=-10+Math.round(7*lower)
  return {stem,x:stem-(jetty?13:9),y:-15+breath-look+Math.round(5*lower)}
}

// Keep drifting smoke and steam behind the keeper's profile in either pose.
export function drawPastimeSmoke(p,pose,frame) {
  if(!frame.motion) return
  if(pose.action==='pipe') {
    const {x,y}=pipeBowl(pose)
    smoke(p.fine??p,x,y-2,pose.age,frame,pose,false)
  } else if(pose.action==='tea' && pose.lift<.2) {
    smoke(p.fine??p,pose.handX-2,pose.handY-2,pose.age%12,frame,pose,true)
  }
}

// In profile the spine slopes down towards the knees. The leaf turns
// behind the near cover, leaving only the page edges facing the keeper.
function readingBook(p,{handX,handY,turn,close=0}) {
  const {poly,oval}=p
  poly('#804826',-16,-8,-9,-10,-9,-6,-16,-6)
  oval('#976248',-16,-8,2)
  oval('#e3a167',-17,-8,1)
  const dx=4*close,dy=4*close
  poly('#111322',-21,-13,-18+dx,-18+dy,-14+dx,-13+dy,-13,-13,-8,-6,-15,-6)
  poly('#67232a',-20,-13,-18+dx,-17+dy,-12+dx,-10+dy,-15,-8)
  poly('#ffe0a2',-20,-13,-17+dx,-16+dy,-12+dx,-10+dy,-15,-8)
  if(turn>0 && turn<1) {
    const arc=Math.sin(Math.PI*turn)
    const x=-17+3*turn+arc,y=-16+3*turn-2*arc
    poly('#fff3cf',-20,-13,x,y,x+4,y+5,-15,-8)
  }
  poly('#fff1bd',-20,-13,-14,-13,-10,-8,-15,-8)
  poly('#591f26',-20,-13,-13,-12,-9,-7,-15,-7)
  poly('#ab4030',-18,-12,-13,-12,-10,-7,-14,-8)
  if(p.fine) {
    if(close<.6) p.fine.line('#d29b60',-19,-13.25,-16.75+dx,-15.25+dy,.5)
    p.fine.line('#ffe7a7',-18,-8.5,-17,-7.5,.75)
    p.fine.line('#e78b48',-19,-13,-13.5,-12.25,.5)
    p.fine.line('#76252a',-18.5,-12.5,-14.5,-7.75,.75)
    for(const y of [-12,-9]) p.fine.line('#efad55',-19+(y+12)*.75,y,-18+(y+12)*.75,y,.5)
  }
  oval('#eab06b',handX,handY,1)
}

export function drawPastime(p,pose,frame) {
  const { action, handX, handY, lift }=pose
  const { rect, oval, line, glow }=p
  const ink='#111322', paper='#ffe0a2'
  if (action==='pipe') {
    const {x,y,stem}=pipeBowl(pose)
    p.ctx.save()
    // Let the bowl project past the end post while the stem passes behind it.
    line(ink,stem,y,x+2,y+2,1.5)
    line('#854d32',stem-1,y,x+2,y+2,.75)
    oval(ink,x,y+2,2,2)
    rect(ink,x-2,y-1,5,4)
    rect('#a04b26',x-1,y,3,3)
    rect('#f6a142',x-1,y,1,2)
    p.ctx.globalAlpha=pose.ember??1
    glow(x,y-1,2+lift*2,'#ff934649')
    rect('#ff6929',x-1,y-1,3,1)
    if (p.fine) p.fine.line('#ffdfa0',x-1,y-1,x+1,y-1,.5)
    p.ctx.restore()
  } else if (action==='tea') {
    const x=handX-4,y=handY-2
    rect(ink,x,y,5,5)
    rect(pose.cup??'#567995',x+1,y+1,3,3)
    rect('#b9dae1',x+1,y+1,1,3)
    rect(paper,x,y,5,1)
    if (p.fine) {
      p.fine.rect('#78301a',x+.5,y,4,.5)
      p.fine.rect('#fff8d5',x+4.5,y+1,1.25,2)
    }
  } else if (action==='read') {
    readingBook(p,pose)
  } else if(action!=='sit') drawOuting(p,pose,frame)
}
