import { leafBlade } from './foliage.js'
import { door, LAMP_Y, stairRoute, pierWalkY } from './anchors.js'
import { buildTime } from '../game/construction.js'
import { cliffsOpen } from '../game/cliffs.js'
import { harmonicaPeriod, retreatDelay } from '../game/leisure.js'
import { blossom, flowerPose } from './garden.js'

const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const hold=(t,a,b,c,d)=>ease((t-a)/(b-a))-ease((t-c)/(d-c))

// A planted boot travels back relative to the coat. Lift it only on the
// forward swing and settle both soles at the ends of the route.
export function gait(u,distance,scale=1) {
  const cycles=Math.max(1,Math.round(distance/(13*scale)))
  const phase=u*cycles*2*Math.PI
  const lift=Math.cos(phase)*ease(Math.min(u,1-u)*cycles*4)
  return {step:Math.sin(phase),lift}
}

export function stance(rise,{step=0,lift=0}={},jetty=false) {
  const legs=[1,-1].map(side=>{
    const stride=side*step
    const swing=Math.max(0,-side*lift)
    const knee=-7+3*side+rise*(5-side+2*stride-swing)
    const foot=-7+3*side+ease(rise*2)*(5+side+4*stride)
    const y=(jetty?4*(1-rise):0)-swing*2
    return {knee,foot,y}
  })
  return {rise,legs}
}

// After a brief squall the keeper retraces just the steps already taken.
export function retreat(state,scene) {
  const back=scene.badWeather==null && scene.resume
  const at=back?back.from:scene.badWeather
  const ms=at==null?0:(back?2*back.at-state.elapsed:state.elapsed)-at
  return {at,seconds:state.motion?Math.max(0,ms/1000):0,reverse:!!back}
}

// Walk the same line in either direction, including the turn behind the
// pier lamp. Positions are relative to the current layout, even on resize.
export function followRoute(pose,route,u,reverse) {
  let x=pose.x,y=pose.y,total=0
  for(const [a,b] of route) {
    total+=Math.hypot(a-x,b-y)
    x=a
    y=b
  }
  const pace=gait(reverse?1-u:u,total,pose.scale)
  let distance=u*total
  pose.striding=true
  pose.handX=-5+Math.round(4*pace.step)
  pose.handY=-9
  pose.jetty=false
  for(const [i,[a,b]] of route.entries()) {
    const dx=a-pose.x,dy=b-pose.y,length=Math.hypot(dx,dy)
    if(length && (distance<=length || i===route.length-1)) {
      if(pose.onPier && i>0) {
        pose.onPier=false
        pose.stairs=true
        pose.upperSteps=i>1
      }
      pose.right=reverse?dx<0:dx>0
      pose.x+=Math.round(dx*distance/length)
      pose.y+=Math.round(dy*distance/length)
      break
    }
    pose.x=a
    pose.y=b
    distance-=length
  }
  return pace
}

export function withdraw(pose,route,turn,start=6) {
  const {seconds,reverse}=turn
  if(!seconds || seconds<=start-2) return pose
  const rise=(pose.rise??0)+(1-(pose.rise??0))*ease((seconds-start+2)/2)
  const u=Math.min(1,Math.max(0,(seconds-start)/(retreatDelay/1000-start)))
  const pace=seconds>=start?followRoute(pose,route,u,reverse):undefined
  return Object.assign(pose,stance(rise,pace,pose.jetty),{homeward:!reverse})
}

// A purely visual round trip. Sample the path from the job clock so that
// pausing, reloading or changing the window size cannot change a deadline.
export function siteVisit(s,l,breath) {
  for(const [key,end] of Object.entries(s.jobs)) {
    const age=(s.elapsed+buildTime(s,key)-end)/1000
    const t=age%180-18
    if(t<0 || t>=40 || end-s.elapsed<(40-t)*1000) continue
    const path=[[l.benchX,19]]
    const toCliffs=['hut','smokehouse','rack','chartroom'].includes(key) && cliffsOpen(s)
    const forest=key==='shelter' || toCliffs
    const pier=toCliffs?undefined:{pier:l.end+26,rack:l.rack.x+Math.round(14*l.rack.scale),
      nets:l.nets.x+Math.round(19*l.nets.scale),landing:l.end+86}[key]
    if(pier!==undefined) path.push(...stairRoute,[pier,pierWalkY])
    else if(forest || key==='hut') {
      path.push(stairRoute[0],[28,22])
      // The path to the cliffs passes the woodshed at the upper bend.
      if(forest) path.push(forestBend(l.clearing))
    } else if(key==='chartroom') path.push([l.chartroom.x-17,l.chartroom.y+1])
    else if(['garden','greenhouse'].includes(key)) path.push([l.garden.x+14,21])
    else if(key==='barrel') path.push([l.compact?-46:-52,21])
    else continue
    const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]))
    const total=lengths.reduce((sum,n)=>sum+n,0)
    const duration=Math.min(14,Math.max(3,total/22))
    // Plant the boots before walking and stop before sitting down again.
    const travel=Math.max(0,Math.min(1,(t-1)/duration,(39-t)/duration))
    let distance=total*travel,i=0
    while(i<lengths.length-1 && distance>lengths[i]) distance-=lengths[i++]
    const [x,y]=path[i], [a,b]=path[i+1], u=distance/lengths[i]
    const pace=gait(t<20?travel:1-travel,total)
    const hit=!toCliffs && travel===1 && t>duration+2 && t<duration+6 ? Math.sin(Math.PI*t)**2 : 0
    const right=travel===1?forest || ['hut','barrel','chartroom'].includes(key):(a>x)===(t<20)
    return {task:null,action:'inspect',breath,t,hit,right,...stance(ease(Math.min(t,40-t)),pace),
      x:Math.round(x+(a-x)*u),y:Math.round(y+(b-y)*u),
      stairs:pier!==undefined && i>0 && i<4,upperSteps:pier!==undefined && (i===1 || i===2),
      onPier:pier!==undefined && i===4,forest:forest && i>=2,look:travel===1?-2:0,
      handX:travel===1?-10:-5+Math.round(4*pace.step),handY:-10-Math.round(6*hit)}
  }
}

// The upper bend disappears off the right edge in portrait. Turn before
// reaching that edge, leaving time to listen among the pines at either end.
function forestBend(clearing) {
  const distance=Math.min(105,clearing.x-14)
  return [28+distance,22-Math.round(distance*.255)]
}

function stroll({clearing},t,motion) {
  const phase=t%104
  const distance=forestBend(clearing)[0]-28
  const u=motion?hold(phase,5,16,54,65):.56
  const moving=motion && u>0 && u<1
  const right=phase<43 || phase>=96
  const pace=gait(moving?(right?u:1-u):0,distance,.82)
  const x=28+Math.round(distance*u)
  const y=22-Math.round((x-28)*.255)
  return {x,y,right,...stance(1,pace),handX:-5+Math.round(4*pace.step),handY:-10,
    look:moving?0:Math.round(2*Math.sin(t*.23))}
}

export function outingPose(state,layout,scene,breath,t,turn=retreat(state,scene)) {
  const {action,place}=scene
  const still=!state.motion
  // Finish the gesture that was in progress when the window closed.
  const leaving=turn.at!=null
  const lower=leaving ? still?1:ease(turn.seconds/1.6) : 0
  if(leaving && !still) t=(turn.at-scene.since)/1000
  const base={task:null,action,breath,t,lower,handX:-10,handY:-9,look:0}
  const lift=(still?1:hold(t%47,1,3,9,12))*(1-lower)
  switch(place) {
    case 'galerie': {
      const ship=action==='binoculars'
      const passage=still?.45:(t%102)/102
      const glass=ship ? hold(passage,0,.03,.84,.9)*(1-lower) : 0
      const scan=ship ? passage*2-1 : Math.sin(t*.18)
      const pose={...base,...stance(1),gallery:true,scale:.625,x:-13+Math.round(scan*3),y:LAMP_Y+15,
        passage:leaving?undefined:passage,glass,look:Math.round((ship?-passage*2:scan)*(1-lower)),
        handX:-11-Math.round(3*glass-4*lower),handY:-14-Math.round(6*glass-4*lower)+breath}
      return still || (ship && !scene.seekCover) ? pose : withdraw(pose,[[0,LAMP_Y+15]],turn,16)
    }
    case 'klippen': {
      const cliff={...base,x:layout.camp.x+25,y:layout.camp.y,cliff:true}
      const route=stairRoute.slice(0,3).reverse()
      if(action==='stars') return withdraw({...cliff,look:Math.round(2-3*lower),tilt:(.38+.1*Math.sin(t*.27))*(1-lower),
        handX:-8,handY:-8-Math.round(2*lift)},route,turn)
      const play=(still?1:hold(t%harmonicaPeriod,0,1.5,7,9))*(1-lower)
      return withdraw({...cliff,since:scene.since,badWeather:scene.badWeather,play,handX:-12-Math.round(2*play-5*lower),
        handY:-8-Math.round(7*play)+breath,look:Math.round(Math.sin(t*3)*play)},route,turn)
    }
    case 'waldweg': {
      const path=[[28,22],stairRoute[0]]
      if(action==='walk') {
        const pose={...base,...stroll(layout,t-(scene.walkPause??0)/1000,state.motion),scale:.82}
        return still?pose:withdraw(pose,path,turn,1)
      }
      const cut=(still?.45:t%37<9?ease(t%1.5/.8)-ease((t%1.5-.8)/.7):0)*(1-lower)
      return withdraw({...base,scale:.78,x:layout.clearing.x+14,y:layout.clearing.y+1,look:Math.round(2*lower-2),
        cut,handX:-9-Math.round(6*cut),handY:-10+Math.round(2*cut)},[forestBend(layout.clearing),...path],turn)
    }
    case 'garten': {
      const reach=(still?.8:hold(t%34,1,4,12,16))*(1-lower)
      return withdraw({...base,...stance(.45+.55*lower),glassBed:state.plot===2,x:layout.garden.x+Math.round(layout.garden.width*.49),y:23,
        look:Math.round(2*lower-2),reach,handX:-9-Math.round(reach*7),handY:-9-Math.round(reach*3)},[stairRoute[0]],turn,9)
    }
    case 'haustuer': {
      const reach=(still?1:hold(t%39,1,3,10,13))*(1-lower)
      return {...base,...stance(1),x:door.x,y:door.y+14,right:true,sheltered:true,reach,
        handX:-6-Math.round(14*reach),handY:-10-Math.round(4*reach),look:Math.round(1-2*reach)}
    }
  }
}

const ink='#101626', brass='#ffbe56', light='#fff1bc'

// Both keeper brushes paint the shaft between the cuff and the fingers.
export function drawHammer({line},{handX:x,handY:y,hit}) {
  const a=x-6+hit*4,b=y+1-7*hit
  line(ink,x,y,a,b,2)
  line(brass,x,y,a,b,1)
  line(ink,a-2*hit,b-2,a+2*hit,b+2,2)
  line('#afbdc1',a-2*hit,b-2,a+2*hit,b+2,1)
}

export function drawOuting(p,pose,frame) {
  const {action,handX:x,handY:y,t}=pose
  const {line,rect,oval}=p
  if(pose.gallery) {
    // The far sleeve stays on the rail even when the glasses come up.
    line(ink,-6,-16,-15,-16,3)
    line('#c07628',-6,-16,-15,-16,2)
    oval('#f5af67',-16,-15,1.5,1)
    if(action==='binoculars' && pose.lower!==1) {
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
  } else if(pose.lower===1) return
  else if(action==='harmonica') {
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
    const flower=frame.sky?flowerPose(frame,pose.glassBed):{}
    const a=-16+(flower.lean??0)*.4,b=-13+(flower.droop??0)
    line('#375339',-15,-4,a,b)
    if(p.fine) leafBlade(p.fine,-15,-6,-19,-9,1.5,'#4e823d','#aedc68')
    else line('#90ba53',-15,-6,-19,-9)
    blossom(p,a,b,frame.date.season,flower.closed)
    if(flower.beads>.25 || flower.frost>.45) oval('#e2faff',a+1,b-1,.75)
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
