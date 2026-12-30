import { lookoutSpot, plan, railTop } from './lanternCamera.js'
import { at, arm, boot, hand, jersey, portrait, roomPose } from './roomKeeper.js'
import { drawCat } from './cat.js'
import { towerPiece, brushes, edge, iron } from './lanternProps.js'
import { lectern, telescope } from './lanternInstruments.js'
import { radius } from './fresnel.js'

// Bend the elbow below the shoulder-to-wrist line. Limit the reach before
// drawing the tool so the grip and the sleeve move together.
export function workingArm(sx,sy,hx,hy) {
  const upper=22, lower=20, cuff=4
  const dx=hx-cuff-sx, dy=hy-sy
  const distance=Math.hypot(dx,dy)
  const u=distance?dx/distance:1, v=distance?dy/distance:0
  const reach=Math.max(upper-lower,Math.min(distance,upper+lower-2))
  const along=(reach*reach+upper*upper-lower*lower)/(2*reach)
  const bend=Math.sqrt(upper*upper-along*along)
  return {
    ex:sx+u*along-v*bend, ey:sy+v*along+u*bend,
    hx:sx+u*reach+cuff, hy:sy+v*reach,
  }
}

// The palms rest flat, with the thumbs just over the near edge.
function restingHand(p,x,y,flip) {
  const {oval,line,poly}=p
  at(p,x,y,()=>{
    poly(iron,-6,2,-5,-3,1,-6,8,-4,9,0,6,2,2,2,-2,5)
    oval('#ad5439',0,0,5,4)
    oval('#df8959',1,-1,5,3)
    for(let i=0;i<3;i++) {
      line('#ad5439',2,-3+i*2,7-i,-2+i*2,2)
      line(i?'#df8959':'#ffce87',1,-4+i*2,7-i,-3+i*2,2)
      if(p.fine) {
        line('#a6533d',3,-3+i*2,3.5,-2.5+i*2,.5)
        line('#ffd496',6-i,-2.75+i*2,7-i,-2.5+i*2,.75)
      }
    }
    line('#ffbd79',-4,-1,-5,2,2)
  },flip)
}

function lookout(p,{breath},rail) {
  const {poly,rect,line,oval}=p
  const shoulder=-83+breath
  for(const d of [-1,1]) {
    const x=11*d
    poly(iron,x-10,-50,x+10,-50,x+9,-11,x-9,-11)
    poly('#364559',x-8,-48,x+8,-48,x+7,-14,x-7,-14)
    line('#232538',x-6,-36,x+4,-34)
    line('#4a5a70',x-5,-35,x+2,-33)
    line('#52586b',x+5*d,-38,x+6*d,-22,2)
    // The heels face the room, with the toes hidden beyond the shafts.
    rect(iron,x-10,-28,20,29)
    rect('#64382e',x-8,-26,16,22)
    rect('#a35938',x-8,-26,16,3)
    line('#c8834a',x+5*d,-23,x+6*d,-10)
    oval('#44292c',x,-8,8,5)
    line('#a35938',x-6,-12,x+5,-12)
    rect('#ad6840',x-8,-5,16,2)
    if(p.fine) {
      for(let j=-6;j<=6;j+=2) {
        rect('#eba162',x+j,-5,1,.5)
        rect('#eca063',x+j,-25.5,1,.5)
      }
      line('#412632',x,-23,x,-12,.75)
      line('#b96f43',x+.75,-23,x+.75,-12,.5)
    }
    arm(p,jersey,d*15,shoulder,d*28,-60,d*32,rail+4)
    restingHand(p,d*33,rail,d<0)
  }
  poly(iron,-21,-44,-24,shoulder,-13,shoulder-10,13,shoulder-10,24,shoulder,21,-44)
  poly(jersey[1],-19,-46,-22,shoulder,-10,shoulder-8,10,shoulder-8,22,shoulder,19,-46)
  for(let i=0;i<5;i++) {
    const y=shoulder+6+5*i
    for(const d of [-1,1]) line(jersey[2],0,y+2,19*d,y,2)
  }
  for(const d of [-1,1]) {
    line(jersey[3],d*15,shoulder-5,d*21,shoulder)
    line(jersey[0],d*17,shoulder+9,d*19,-54,2)
  }
  oval(iron,0,shoulder-5,16,6)
  oval(jersey[2],0,shoulder-6,15,5)
  rect('#572d29',-19,-52,38,5)
  line('#b16943',-18,-52,17,-52)
  for(const x of [-14,10]) rect('#344456',x,-53,4,7)
  if(p.fine) {
    for(let i=-16;i<=16;i+=2) {
      rect('#d68a51',i,-49,1,.5)
      line('#93b5bc55',i,shoulder+3,i*.9,-54,.25)
    }
    for(const d of [-1,1]) for(let i=0;i<5;i++) {
      const y=shoulder+5+i*5
      line('#91adba',0,y+2,18*d,y,.5)
      line('#162a42',0,y+5,18*d,y+3,.5)
    }
  }
  at(p,0,shoulder-21,()=>{
    oval(iron,0,1,18,18)
    oval('#858087',0,2,16,15)
    poly('#494350',-16,-1,16,-1,14,7,10,5,6,12,5,8,0,14,-4,10,-7,12,-9,6,-13,9)
    for(const d of [-1,1]) {
      oval('#bb7150',d*17,5,2,4)
      for(const x of [4,9,14]) {
        line('#635d68',d*x,4,d*(x-3),16-x/3)
        line('#c2b49d',d*x,8,d*(x-2),16-x/3)
      }
    }
    oval(iron,0,-8,22,14)
    oval('#ad5422',0,-9,20,11)
    oval('#df841f',0,-11,19,9)
    oval('#ffbc44',0,-14,15,6)
    for(const d of [-1,1]) {
      line('#ffe497',d*6,-19,d*15,-16)
      line('#a24d1d',d*10,-15,d*14,-7)
    }
    poly(iron,-20,-6,0,-3,20,-6,18,2,0,5,-18,2)
    for(const d of [-1,1]) line('#494054',0,0,d*17,-3,2)
    rect('#b97438',-4,-1,8,4)
    rect('#ffe7a4',-3,-1,6,1)
    if(p.fine) {
      rect(iron,-2,.25,4,1.75)
      rect('#ffcf71',-.5,0,1,2.5)
      for(const d of [-1,1]) {
        line('#ffdd73',0,-19,8*d,-6,.75)
        line('#b36026',d,-19,9*d,-6,.5)
        for(let i=0;i<7;i++) {
          const x=d*(5+i*2)
          line('#d0a365',x,1-i*.35,x+d,1-i*.35,.5)
          line('#ead3ae',x*.8,6,x*.65,14-i*.5,.5)
        }
      }
    }
  })
}

function keeper(p,pose,service,pat,tilt) {
  const {ctx:c,rect,oval,line,poly}=p
  const {action,t,sip,page,breath}=pose
  const seated=['read','tea','write'].includes(action)
  const lean=action==='gears'?1:action==='service'?Math.max(0,Math.min(.36,service-1,4-service)):pat
  const chest=(seated?-62:-82)+breath+lean*21
  const hip=seated?-34:-49
  const x=lean*12
  const look=action==='stars'?1-pose.lower:0
  for(const i of [1,-1]) {
    const foot=(seated?23:0)+i*10
    line(iron,i*9-8,hip-7,foot-8,-34,17)
    line('#364559',i*9-6,hip-6,foot-6,-30,12)
    boot(p,foot,0)
  }
  arm(p,jersey,x+12,chest,23,chest+18,seated?33:30,hip-4)
  poly(iron,-21,hip+5,x-19,chest-3,x-11,chest-12,x+11,chest-12,x+20,chest-3,21,hip+5)
  poly('#27435a',-19,hip+2,x-17,chest-2,x-10,chest-9,x+13,chest-8,18,hip+1)
  for(let i=0;i<5;i++) line('#587485',-12+x,chest+4+i*5,17,chest+3+i*5,2)
  rect('#572d29',-19,hip-4,38,5)
  rect('#cd8040',7,hip-4,7,5)
  if(p.fine) {
    rect(iron,8,hip-3,5,3)
    rect('#ffde87',9,hip-2,5,.75)
    line('#ffcf6a',7,hip-4,13,hip-4,.5)
    for(let i=-15;i<7;i+=2) rect('#cc8854',i,hip-1,1,.5)
    for(let i=0;i<5;i++) {
      const y=chest+4+i*5
      if(y+2>=hip-4) break
      line('#98b5bc',x-12,y,14,y-1,.5)
      line('#182b42',x-12,y+2,14,y+1,.5)
    }
  }
  const head=look ? look*(.75+.24*Math.sin(t*.61)) : action==='write' ? .5+.48*Math.sin(t*.54) : pose.head
  at(p,x+2+lean*5,chest-22-3*head,()=>{
    c.rotate(look?-.4*look:lean*.32)
    portrait(p,{...pose,head,brim:head,eyes:look?1:pose.eyes})
  })
  let hx=25,hy=hip-3
  const wiping=action==='polish' || action==='service' && service>=4 && service<5
  const pouring=action==='service' && service>=2 && service<4
  const working=action==='aim' || action==='service' || wiping
  const sx=x-(working?9:12)
  let ex=3+pat*7,ey=chest+23
  if(action==='service') {
    hx=service<1 || service>5?55-34*Math.min(service,6-service):31
    hy=pouring?-79+2*Math.sin(service*4):-78
  }
  if(wiping) {
    hx=41+6*Math.cos(t*3)
    hy=-101+12*Math.sin(t*3)
  }
  if(action==='aim') { hx=25; hy=-89+tilt*24 }
  if(working) {
    ({ex,ey,hx,hy}=workingArm(sx,chest,hx,hy))
  }
  if(pouring) {
    c.save()
    c.translate(hx,hy)
    c.rotate(.5+.32*Math.sin((service-2)*Math.PI/2))
    c.scale(-1,1)
    towerPiece(c,'oil',-12,7)
    c.restore()
  }
  if(wiping) {
    poly('#f2ddb6',hx-6,hy-8,hx+7,hy-10,hx+12,hy+14,hx-5,hy+10)
    line('#bf9783',hx-4,hy+6,hx+10,hy+9,2)
  }
  if(action==='storm') {hx=29-4*pose.lower;hy=-64+12*pose.lower}
  if(action==='gears') {hx=26;hy=-39}
  if(action==='read' || action==='write') {
    towerPiece(c,'book',28,-37)
    hx=action==='write'?26+6*Math.sin(t*2):15
    hy=-42
    if(action==='write') line('#ffb34e',hx-4,hy-14,hx+1,hy+2,2)
    else poly('#fff8d2',27,-40,29,-51,38-page*19,-52-5*page,38-page*19,-41)
  }
  if(action==='tea') {
    hx=25-10*sip
    hy=-52-19*sip
    oval('#e3d2bc',hx+1,hy-2,7,6)
    rect('#f1e7c7',hx+4,hy-9,14,15)
    oval('#724030',hx+11,hy-9,7,2)
    for(let i=0;i<3;i++) {
      const u=(i/3+t*.38)%1
      oval('#fff9dc6b',hx+11+Math.sin(t+i)*3,hy-12-u*15,1,2)
    }
  }
  if(pat) { hx+=(33+6*Math.sin(t*3)-hx)*pat;hy+=(-19-hy)*pat }
  arm(p,jersey,sx,chest,ex,ey,hx-4,hy)
  hand(p,hx,hy)
}

// Both jumps start on the near side of the furniture. The boards beside
// the pad also mark the turn around the right side of the lens pedestal.
const besidePad=[.51,.45],besideSeat=[.60,-.43]
const beside=spot=>spot===plan.seat?besideSeat:besidePad

// Walk in room coordinates. Panning never sends the cat running after its bed.
function approach(world,f,target,height) {
  const support=height?target:null
  const pos=world.towerCat
  if(!pos || !f.motion || f.time-pos.at>.4)
    return world.towerCat={x:target[0],z:target[1],height,support,at:f.time}
  const dt=f.time-pos.at
  pos.at=f.time
  let next=support?beside(support):target
  if(!pos.jump) {
    if(pos.support && pos.support===support) {
      pos.height=height
      return pos
    }
    // Finish a leap even if the light or a passing gull changes her goal.
    if(pos.support || (support && pos.x===next[0] && pos.z===next[1])) {
      const perch=pos.support || support
      pos.jump={at:f.time,x:pos.x,z:pos.z,height:pos.height,seat:perch===plan.seat,
        to:pos.support?beside(perch):target,support:pos.support?null:support,end:pos.support?0:height}
    }
  }
  if(pos.jump) {
    const jump=pos.jump,[x,z]=jump.to
    const u=Math.min(1,(f.time-jump.at)/(jump.seat?.62:.44))
    const dx=x-jump.x,dz=z-jump.z
    if(u===1) {
      delete pos.jump
      return Object.assign(pos,{x,z,height:jump.end,support:jump.support})
    }
    pos.x=jump.x+dx*u
    pos.z=jump.z+dz*u
    pos.height=jump.height+(jump.end-jump.height)*u+(jump.seat?17:10)*Math.sin(Math.PI*u)
    return {...pos,flight:u,action:'jump',dx,dz}
  }
  if((next===besideSeat && pos.x<besidePad[0]) ||
     (next[0]<besidePad[0] && pos.x>=besidePad[0] && pos.z<besidePad[1])) next=besidePad
  const dx=next[0]-pos.x,dz=next[1]-pos.z
  const distance=Math.hypot(dx,dz)
  const step=Math.min(1,dt*.35/Math.max(.001,distance))
  pos.x=step===1?next[0]:pos.x+dx*step
  pos.z=step===1?next[1]:pos.z+dz*step
  return distance>.005?{...pos,action:'walk',dx,dz}:pos
}

export function towerFigures(p,world,f,s,scene,cat,view,place,service,birds) {
  const {spots,w,project}=view
  const lamp=w/2
  const size=Math.min(1,w/435)
  const c=p.ctx, {oval,path}=brushes(c)
  const {time:t,light}=f
  const shown=key=>s.workshop?.pieces[key]?.shown
  const watching=s.horizon.watch!==null
  const item=service!=null?{action:'service',since:s.elapsed-s.progress}:
    !s.task && s.sleepSince==null && (watching?{action:'lookout',since:s.horizon.watch}:
      scene?.room==='lantern'?scene:!scene?{action:'lookout',since:0}:null)
  const action=item?.action
  const lower=item?.badWeather==null?0:f.motion?Math.min(1,(s.elapsed-item.badWeather)/1600):1
  const storm=action==='storm' && lower<1 || action==='tea' && Math.max(f.storm,f.thunderstorm)>.35
  const seated=['tea','read','write'].includes(action)
  const occupied=cat && action==='read'
  const {seat,scope,desk,stairs}=spots
  if(shown('paddedSeat') || s.levels.lens>=3 || seated) place(seat,()=>{
    oval('#160f24ad',-4,0,24,4)
    towerPiece(c,shown('paddedSeat')?'paddedSeat':'seat',0,0)
    if(!shown('lectern') && s.levels.lens>=3 && !seated && !cat)
      towerPiece(c,'book',0,shown('paddedSeat')?-27:-22)
  },size)
  if(shown('lectern')) place(desk,()=>{
    lectern(c,view.local(desk,size),action!=='read' && action!=='write')
  },size)
  const tilt=action==='aim'?.05*Math.sin(t*.5):0
  const anchor=action==='polish' && s.horizon.notch.length===2
  if(shown('scopeMount')) place(scope,()=>{
    telescope(c,view.local(scope,size),tilt,anchor || action==='lookout' && s.horizon.direction==='west')
  },size)
  const wipe=action==='polish' || service!=null
  const standing={x:lamp-69,y:77,zoom:1,depth:.03}
  if(anchor) standing.x=w*.22+28
  else if(wipe) standing.x=lamp-radius(s.levels.lens)-20
  else if(action==='gears') {standing.x=lamp-48;standing.y=90}
  else if(action==='aim') Object.assign(standing,scope,{x:scope.x+Math.sign(lamp-scope.x)*36*scope.zoom*size})
  else if(action==='lookout') Object.assign(standing,lookoutSpot(view,s.horizon.direction,shown('scopeMount')))
  else if(action==='stars') {
    standing.x=w*.33
    standing.y=60
    standing.depth=(standing.y-82)/43
    standing.zoom=.92
  }
  const spot=occupied?stairs:seated?seat:standing
  const pet=cat && storm?(1-lower)*Math.max(0,Math.sin(t*.72)):0
  const keeperSize=seated || action==='aim'?size:1
  // Both shadows lie on the boards beneath the mounting and furniture.
  if(item) place({...spot,depth:-Infinity},()=>{
    if(light.power) {
      const shift=light.dx*42
      path('#190f2470',0,-11,0,12,0,shift+20,36,shift-22,36)
    }
    oval('#130e219c',3,0,23,4)
  },keeperSize)
  if(item) place(spot,()=>{
    const pose=roomPose(item,s.elapsed,f.motion)
    pose.lower=lower
    const scale=.67
    if(action==='lookout') {
      c.scale(scale,scale)
      lookout(p,pose,(railTop-spot.y)/(spot.zoom*scale))
    } else {
      const flip=anchor || (action==='aim' || action==='stars'?spot.x<lamp:spot.x>lamp)
      c.scale(flip?-scale:scale,scale)
      keeper(p,pose,service,pet,tilt)
    }
  },keeperSize)
  if(!cat) {
    delete world.towerCat
    return
  }
  // Give the first moving reflection a full turn before following a flock.
  const firstLight=cat.place==='tower' && s.journal?.light!==undefined &&
    (s.journal.chaseSpark===undefined || s.elapsed-s.journal.chaseSpark<4000)
  const chase=light.power && !storm && !seated && (firstLight || light.dz>.05 && !birds)
  const atStairs=!shown('catPad') && t%70<35
  const chasing=[light.dx*.38,.44+.1*light.dz]
  const target=occupied?plan.seat:storm?[-.23,.31]:chase?chasing:birds?[.66,.58]:atStairs?plan.landing:plan.pad
  const height=occupied?(shown('paddedSeat')?28:23)*size:target===plan.pad?(shown('catPad')?8:12)*size:0
  const pose=approach(world,f,target,height)
  const location=project(pose.x,pose.z)
  const facing=chase?-Math.sign(light.dz):Math.sign(lamp-location.x)
  const dir=(pose.action?Math.sign(pose.dx):facing)||1
  if(chase) place(project(chasing[0]-light.dz*.08,chasing[1]),()=>oval(edge,0,2,5,1.8))
  let resting=birds?'gaze':'sleep'
  if(storm) resting=pet?'startle':'sleep'
  if(chase) resting=f.motion?'walk':'gaze'
  const catAction=pose.action??(cat.action==='startle'?'startle':resting)
  place(location,()=>{
    c.translate(0,-pose.height)
    if(pose.action!=='jump') oval('#160e208f',0,0,14,2.4)
    c.scale(.81*size,.81*size)
    drawCat(p,{x:0,y:0,dir,action:catAction,flight:pose.flight,focus:cat.focus??0},t)
  })
  return catAction
}
