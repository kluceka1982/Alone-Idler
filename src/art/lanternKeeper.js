import { plan } from './lanternCamera.js'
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

function keeper(p,pose,service,pat,tilt) {
  const {ctx:c,rect,oval,line,poly}=p
  const {action,t,sip,page,breath}=pose
  const seated=['read','tea','write'].includes(action)
  const lean=action==='gears'?1:action==='service'?Math.max(0,Math.min(.36,service-1,4-service)):pat
  const chest=(seated?-62:-82)+breath+lean*21
  const hip=seated?-34:-49
  const x=lean*12
  const look=action==='stars' || action==='lookout'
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
  const head=look ? .75+.24*Math.sin(t*.61) : action==='write' ? .5+.48*Math.sin(t*.54) : pose.head
  at(p,x+2+lean*5,chest-22-3*head,()=>{
    c.rotate(action==='stars'?-.4:lean*.32)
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
  if(action==='lookout' || action==='storm') {hx=29;hy=-64}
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

// Walk in room coordinates. Panning never sends the cat running after its bed.
function approach(world,f,[x,z],height) {
  const pos=world.towerCat
  if(!pos || !f.motion || f.time-pos.at>.4)
    return world.towerCat={x,z,height,at:f.time}
  const dt=f.time-pos.at
  pos.at=f.time
  const dx=x-pos.x,dz=z-pos.z
  const distance=Math.hypot(dx,dz)
  const step=Math.min(1,dt*.35/Math.max(.001,distance))
  if(!pos.jump && Math.abs(height-pos.height)>15 && (distance<.17 || pos.height>15))
    pos.jump={at:f.time,x:pos.x,z:pos.z,height:pos.height}
  if(pos.jump) {
    const u=Math.min(1,(f.time-pos.jump.at)/.68)
    pos.x=pos.jump.x+(x-pos.jump.x)*u
    pos.z=pos.jump.z+(z-pos.jump.z)*u
    pos.height=pos.jump.height+(height-pos.jump.height)*u+19*Math.sin(Math.PI*u)
    if(u>=1) delete pos.jump
    return {...pos,flight:u,action:'jump',dx,dz}
  }
  pos.x+=dx*step
  pos.z+=dz*step
  if(distance<.17) pos.height=height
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
  const storm=action==='storm' || action==='tea' && Math.max(f.storm,f.thunderstorm)>.35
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
  if(shown('scopeMount')) place(scope,()=>{
    telescope(c,view.local(scope,size),tilt)
  },size)
  const wipe=action==='polish' || service!=null
  const anchor=action==='polish' && s.horizon.notch.length===2
  const standing={x:lamp-69,y:77,zoom:1,depth:.03}
  if(anchor) standing.x=w*.22+28
  else if(wipe) standing.x=lamp-radius(s.levels.lens)-20
  else if(action==='gears') {standing.x=lamp-48;standing.y=90}
  else if(action==='aim') Object.assign(standing,scope,{x:scope.x+Math.sign(lamp-scope.x)*36*scope.zoom*size})
  else if(action==='lookout' || action==='stars') {
    standing.x=w*.33
    standing.y=60
    standing.depth=(standing.y-82)/43
    standing.zoom=.92
  }
  const spot=occupied?stairs:seated?seat:standing
  const pet=cat && storm?Math.max(0,Math.sin(t*.72)):0
  if(item) place(spot,()=>{
    if(light.power) {
      const shift=light.dx*42
      path('#190f2470',0,-11,0,12,0,shift+20,36,shift-22,36)
    }
    oval('#130e219c',3,0,23,4)
    const flip=anchor || (action==='aim' || action==='stars' || action==='lookout'?spot.x<lamp:spot.x>lamp)
    c.scale(flip?-.67:.67,.67)
    keeper(p,roomPose(item,s.elapsed,f.motion),service,pet,tilt)
  },seated || action==='aim'?size:1)
  if(!cat) {
    delete world.towerCat
    return
  }
  const chase=light.power && light.dz>.05 && !storm && !seated && !birds
  const atStairs=!shown('catPad') && t%70<35
  const chasing=[light.dx*.38,light.dz*.38]
  const target=occupied?plan.seat:storm?[-.23,.31]:birds?[.66,.58]:chase?chasing:atStairs?plan.stairs:plan.pad
  const height=occupied?(shown('paddedSeat')?28:23)*size:target===plan.pad?(shown('catPad')?8:12)*size:0
  const pose=approach(world,f,target,height)
  const location=project(pose.x,pose.z)
  const dir=pose.action?Math.sign(pose.dx)||1:location.x<lamp?1:-1
  place(location,()=>{
    if(chase) oval(edge,-10+4*Math.sin(t*4),2,4,1.6)
    c.translate(0,-pose.height)
    if(pose.action!=='jump') oval('#160e208f',0,0,14,2.4)
    c.scale(.81*size,.81*size)
    const resting=chase?'walk':birds?'gaze':storm && pet?'startle':'sleep'
    drawCat(p,{x:0,y:0,dir,action:pose.action??resting,flight:pose.flight,focus:0},t)
  })
}
