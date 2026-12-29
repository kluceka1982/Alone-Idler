import { fireflyLight, insectPath as path, insectWind } from './wildlife.js'
import { hiveX, herbSway } from './terrace.js'

const {sin,cos,PI,round,max,min}=Math,tau=2*PI
const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u
const ease=u=>clamp(u)**2*(3-2*clamp(u))
const step=(x,a,b)=>ease((x-a)/(b-a))
const hold=(x,a,b,c,d)=>step(x,a,b)*(1-step(x,c,d))

function flash(t,id) {
  const a=t*(1.46+.33*sin(id*9.41))+id*4.137
  const tail=(.5+.5*cos(a+.35*sin(t*.71+id)))**2.3
  const echo=(.5+.5*cos(a-1.6))**9
  return .06+.91*tail+.27*echo
}

function visit(t,id,nodes,from,to,side,options={}) {
  const [x,y]=path(nodes,t)
  const land=hold(t,from-.48,from+.06,to-.05,to+.51)
  const [x0,y0]=path(nodes,t-.12),[x1,y1]=path(nodes,t+.12)
  const dir=mix(Math.tanh((x1-x0)*1.8),side,hold(t,from-1,from-.28,to+.25,to+1.12))
  const tilt=.32*Math.tanh((y1-y0)*.6)
  const lift=(1-land)*(.58*cos(t*4+id)+.2*sin(7*t+id))
  const hover=.35*sin(t*3.4+id)*(1-land)
  return {t,id,x:x+hover,y:y+lift,dir,tilt,land,...options}
}
function drift(t,id,x,y,d,w,h,opacity=1) {
  const a=t*(.65+.15*cos(id*3))+id*2.35
  return {t,id,x:x+w*sin(a)+.6*cos(a*3),y:y+h*sin(1.4*a+id)+.4*sin(4*a),
    depth:d,dir:Math.tanh(6*cos(a)),opacity,tilt:.23*cos(a*1.4),
  }
}

const swarm=[
  [15,30,.32],[24,42,.49],[31,19,.49],[50,24,.39],[63,10,.35],[70,32,.43],
  [83,17,.47],[94,29,.37],[110,12,.44],[109,36,.48],[48,53,.54],[32,33,.64],
  [68,46,.65],[88,35,.78],[20,51,.88],[53,34,1]
]

// Local paths relative to the cat, seat, keeper, sprigs, stump and grass.
const catPath=[
  [0,29,-26],[1.5,17,-24],[3,11,-15],[4.3,12.5,-13.4],[5.3,18,-20],
  [6.8,9,-28],[8.2,1,-25],[10,20,-32],[11.3,26,-23],[12,29,-26]
]
const bench=[
  [0,37,-6],[1.3,25,-5],[2.5,20,5],[3.6,12,11.6,1],[7.7,12,11.6,1],
  [8.9,21,3],[10.3,31,7],[12,37,-6]
]
const hand=[
  [0,-42,-23],[1.5,-32,-17],[2.55,-24,-24],[4,-16.6,-15,1],[7.55,-16.6,-15,1],
  [8.8,-21,-23],[10.2,-31,-27],[11.6,-38,-18],[13,-42,-23]
]
const purple=[
  [0,-11.2,-17.3],[1.6,2.8,-10.3],[3.2,0,0,1],[6.4,0,0,1],[8,-3.2,-11.3],
  [10,6.8,-15.3],[11.8,-4.2,-8.3],[14,-11.2,-17.3]
]
const yellow=[
  [0,2,-0.3],[2,10,-11.3],[4,0,-15.3],[5.5,-6,-8.3],[7,0,0,1],
  [10.1,0,0,1],[11.7,10,-7.3],[14,2,-0.3]
]
const stump=[
  [0,-28,-18],[1.4,-16,-12],[2.8,-3,-18],[4.3,0,-5.6,1],[8,0,-5.6,1],
  [9.6,-8,-16],[11.2,-20,-22],[13,-28,-18]
]
const leftLeaf=[
  [0,54,30],[1.6,63,29],[3,72,41],[4.5,66,46.6,1],[10.8,66,46.6,1],
  [12.5,72,39],[14,60,37],[15,54,30]
]
const rightLeaf=[
  [0,82,24],[1.7,94,29],[3.6,76,41],[5.1,82,44.1,1],[11,82,44.1,1],
  [12.8,75,38],[15,82,24]
]
const morning=[
  [0,49,26],[1.6,61,35],[3.5,72,27],[5.6,86,33],[8.6,78,45,1],
  [11.95,78,45,1],[13.2,64,31],[15,49,26]
]

function place(fly,x,y,alpha) {
  fly.x+=x
  fly.y+=y
  fly.signal??=flash(fly.t,fly.id)
  fly.opacity=(fly.opacity??1)*alpha
  return fly
}

function forestLights(flies,time,layout,frame,keeper,light) {
  const {drift,gust}=insectWind(frame)
  const {clearing}=layout
  const span=(clearing.x-10)/100
  const gather=hold(time%64,3.8,5.4,7.3,9)
  const roam=1-.72*gust
  for(const [i,[u,v,depth]] of swarm.entries()) {
    const rank=i*7%16
    let opacity=light*clamp(16*frame.wildlife.fireflySeason-rank)
    if(!opacity) continue
    const a=tau*time/16+i*2.72
    const dx=u+roam*depth*(9*sin(a)+2*cos(3*a))
    const dy=v+roam*depth*(5*cos(2*a+i)+1.4*sin(5*a))
    const x=23+dx*span+drift*4
    const y=clearing.y-49+dy
    if(keeper.task==='wood')
      opacity*=clamp((Math.hypot(x-keeper.x-3,y-keeper.y+13)-7)/9)
    const wave=cos(3.05*(time%64-5.45)-.0018*(dx-60))
    const signal=mix(flash(time,i),.12+.91*(.5+.5*wave)**1.4,gather)
    flies.push({t:time,id:i,x,y,depth,signal,opacity,dir:Math.tanh(6*cos(a)),trail:gather,tilt:.22*sin(2*a)})
  }
}

function curious(flies,t,cat,edge,light) {
  const [dx,y]=path(catPath,t)
  const room=edge-cat.x,side=room<17?-1:1
  const x=dx>13 && side>0?13+(dx-13)*clamp((room-16)/17):dx
  cat.action='sit'
  cat.dir=side
  cat.gaze=-round(2*clamp((-14-y)/12))
  cat.paw=hold(t,2.4,3.24,4.48,5.42)>.52
  const signal=max(.14+.85*hold(t,2.4,3.5,4.05,4.92),flash(t,0))
  const turn=Math.tanh((path(catPath,t+.18)[0]-path(catPath,t-.18)[0])*1.9)
  const opacity=light*hold(t,0,.7,11.3,12)
  const dir=side*mix(turn,-1,hold(t,2,2.7,4.1,4.55))
  const scale=cat.scale??1
  const reflection={x:cat.x+side*6.25*scale,y:cat.y-12.25*scale,r:11*scale,color:'#e0e465',
    alpha:signal*clamp((17-Math.hypot(x-6*scale,y+11*scale))/22)}
  flies.push({t,id:0,x:cat.x+x*side,y:cat.y+y+.55*cos(t*3),dir,tilt:.24*sin(t*1.6),signal,opacity,reflection})
}

function onBench(flies,time,layout,keeper,cat,light) {
  const {benchX}=layout
  const seated=keeper.action==='sit'?keeper.y===20:!keeper.action && keeper.y===19
  if(!seated || keeper.task || keeper.indoor || keeper.atFire || keeper.rise || keeper.homeward ||
     Math.abs(keeper.x-benchX)>10 || keeper.right || cat?.place==='bench') return
  const quiet=time%60-10
  if(quiet>=0 && quiet<12) {
    const t=quiet,alpha=light*hold(t,0,.6,11.4,12)
    flies.push(place(visit(t,0,bench,3.6,7.7,-1,{signal:.17+.83*flash(t+.4,0)}),benchX,0,alpha))
    flies.push(place(drift(t,0,-26,7,.4,5,3),benchX,0,alpha))
    flies.push(place(drift(t,1,32,4,.39,3,5),benchX,0,alpha))
  }
  const t=time%180-39
  if(t<0 || t>=13 || light<.12) return
  const arm=round(3*hold(t,1.35,3.15,8.35,10.55))
  // The actual sleeve and palm move with the visitor. No change of task.
  keeper.handX=mix(keeper.handX??-10,-14.8,arm/3)
  keeper.handY=mix(keeper.handY??-8,-13.4,arm/3)
  keeper.openPalm=arm===3
  keeper.sheltered=true
  const signal=.17+.83*max(flash(t,2),hold(t,3.4,4.5,5.2,6.1))
  const contact=hold(t,2.8,4,7.45,8.9)
  const reflection={x:keeper.x-7.25,y:keeper.y-19.75,r:12,color:'#ffcc52',alpha:.24*signal*contact}
  const alpha=light*hold(t,0,.7,12.3,13)
  flies.push(place(visit(t,2,hand,4,7.55,1,{signal,trail:1-contact,reflection}),keeper.x,keeper.y,alpha))
  flies.push(place(drift(t,2,24,-17,.33,5,3),keeper.x,keeper.y,alpha))
}

function garden(flies,t,layout,state,frame,light) {
  if(t<0 || t>=14 || state.built.herbs==null) return
  const alpha=light*hold(t,0,.8,13.2,14)
  const box=hiveX(layout),sway=herbSway(state,frame)
  // The two outer flowers remain even when the inner sprigs have dried.
  flies.push(place(visit(t,0,purple,3.2,6.4,1,{signal:.12+.88*flash(t-.5,0)}),box+14.2+sway,29.3,alpha))
  flies.push(place(visit(t,1,yellow,7,10.1,-1,{depth:.9,signal:.12+.88*flash(t+1,1)}),box+30+sway,29.3,alpha))
  flies.push(place(drift(t,5,-17,27,.45,5,3),box,0,alpha))
  flies.push(place(drift(t,3,41,20,.49,4,4),box,0,alpha))
  flies.push(place(drift(t,8,5,33,.6,3,2),box,0,alpha))
}

// Keep the leaf cover on the same patch of sloping ground in portrait.
function verge(edge,t,opacity) {
  const x=min(22,edge-89)
  return {x,y:-2+round(.17*(22-x)),t,opacity}
}

// Watch the real shower rather than starting a new arrival on reload.
function rainClock() {
  let last,wet,start,end,brightness
  return (frame,light,animate)=>{
    const {elapsed,rain,storm,snow,thunderstorm,sky}=frame
    const raining=rain>0
    if(!animate || last==null || elapsed<last || elapsed-last>1000 ||
       !sky.moonAlpha || storm || thunderstorm || snow) {
      start=end=undefined
    } else if(raining!==wet) {
      if(raining && light>.05) {
        start=elapsed
        brightness=light
        end=undefined
      } else if(start!=null) end=elapsed
    }
    last=elapsed
    wet=raining
    if(start==null) return
    const t=end==null?min(9.5,1.7+(elapsed-start)/1000):9.5+(elapsed-end)/1000
    if(t>=15) {
      start=undefined
      return
    }
    return {t,brightness,drip:1.7+(elapsed-start)/1000}
  }
}

export function createFireflyFlight() {
  const rainTime=rainClock()
  return (world,state,frame,keeper,cat)=>{
    const {layout}=world,{clearing}=layout
    const edge=world.w-layout.centre
    const {date}=frame
    const animate=frame.motion || (frame.sleeping && state.motion)
    const light=fireflyLight(frame)
    const rain=rainTime(frame,light,animate)
    if(!light && !rain) return
    const time=animate?frame.time:5.4
    const flies=[],scene={flies}
    // One island minute lasts a second. Follow sunrise, including the
    // earlier summer dawn, even when the time of the watch has changed.
    const dawn=(date.hours+date.extension-5)*60-23
    const fading=1-step(dawn,-9,2)
    const lightOfNight=date.hours<12?light*fading:light
    if(lightOfNight) forestLights(flies,time,layout,frame,keeper,lightOfNight)
    if(rain) {
      const {t,brightness}=rain
      const alpha=brightness*hold(t,1.7,2.4,14.2,15)
      const fade=1-.96*hold(t,4,7.5,9.5,12.7)
      const patch=scene.leaves=verge(edge,rain.drip,alpha)
      patch.rain=hold(t,1.7,5.9,9.3,13.2)
      // Narrow the space between leaves beside the stair rail. Shorten
      // the approach by the same amount, keeping both beetles full size.
      patch.width=1-.36*clamp((110-edge)/33)
      const left=visit(t,0,leftLeaf,4.5,10.8,-1,{signal:fade*(.48+.52*flash(t,0))})
      const right=visit(t,1,rightLeaf,5.1,11,1,{depth:.78,signal:fade*(.25+.75*flash(t,1))})
      for(const fly of [left,right]) {
        fly.x=mix(87,fly.x,patch.width)
        if(fly.x>84) fly.x=84+(fly.x-84)*min(1,(edge-patch.x-87)/11)
        flies.push(place(fly,patch.x,patch.y,alpha))
      }
    } else if(dawn>=0 && dawn<11 && animate) {
      const t=dawn,alpha=clamp(light*3)*hold(t,0,.85,9.2,10.5)
      const signal=(1-step(t,4.2,8.4))*(.45+.55*flash(t,2))
      const patch=scene.grass=verge(edge,t,alpha)
      flies.push(place(visit(t,2,morning,8.6,11.95,-1,{signal}),patch.x,patch.y,alpha))
    } else if(lightOfNight && !frame.rain && !frame.snow && !frame.storm && !frame.thunderstorm) {
      const t=time%48-21
      if(t>=0 && t<13 && keeper.task!=='wood' && keeper.cut==null) {
        const visitor=visit(t,1,stump,4.3,8,1,{signal:.15+.85*flash(t-1.4,1)})
        flies.push(place(visitor,clearing.x+14,clearing.y,lightOfNight*hold(t,0,.7,12.3,13)))
      }
      const watching=cat?.action==='sit' || cat?.place==='meadow' && cat.action==='sleep'
      if(cat?.fireflyTime!=null && watching && !cat.butterfly && !cat.gull &&
         !cat.tucked && !cat.rise && lightOfNight>.08)
        curious(flies,cat.fireflyTime,cat,edge,lightOfNight)
      onBench(flies,time,layout,keeper,cat,lightOfNight)
      garden(flies,time%60-23,layout,state,frame,lightOfNight)
    }
    return scene
  }
}
