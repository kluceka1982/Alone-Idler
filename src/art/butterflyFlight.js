import { gardenBloom } from './garden.js'
import { herbSway, hiveX, watered } from './terrace.js'
import { insectWind, insectPath as path } from './wildlife.js'

const {sin,cos,PI,abs,max,min}=Math
const tau=PI*2,clamp=x=>max(0,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u
const ease=x=>clamp(x)**2*(3-2*clamp(x)),step=(v,a,b)=>ease((v-a)/(b-a))
const windowed=(t,a,b,d,e)=>step(t,a,b)*(1-step(t,d,e))
const ratio=.6
const scales=[.94,1,.81,.9,1.04,1.02]

function fly(k,t,x,y,land=0,bank=1,phase=0,sun=false,shelter=0) {
  const beat=t*[13.8,14.4,17.2,12.6,12.8,11.8][k]+phase
  const glide=step(cos(t*2.7+phase),.48,.93)
  const flying=lerp(.53+.44*sin(beat+.4*sin(3*t)),.94,glide)
  const rest=sun?.91+.08*sin(2.2*t+phase):.025+.96*step(cos((t-4.75)*1.78+phase),-.72,.7)*(1-shelter)
  const spread=lerp(flying,rest,land)
  const tilt=(.17+.24*abs(bank))*bank+.1*sin(t*3+phase)
  const angle=lerp(tilt,bank*(.07+.76*(1-spread)),land)
  const float=1-land
  x+=float*(.5*sin(t*4.7+phase)+.28*cos(beat*.41))
  y+=float*(.9*cos(t*4.5+phase)+.23*sin(beat))+.35*land*(1-spread)
  const facing=lerp(bank,Math.sign(bank||1)*(.68+.32*abs(bank)),land)
  const contact=land*3.5*scales[k]*(1-ratio)
  return {kind:k,x,y:y+contact,t,open:spread,angle,turn:facing,rest:land,size:scales[k]*ratio}
}

// Local offsets from the flower, seat, hat or other landing place.
const herbs=[
  [0,30,-17.4],[1.5,13,-14.4],[2.5,4,-1.4],[3.6,0,0,1],[6.35,0,0,1],
  [7.4,-11,2.6],[8.95,4,-15.4],[10.6,14,-13.4],[12,31,-4.4],[13,37,-11.4],
  [14,35,-13.4],[15,30,-17.4]
]
const wall=[
  [0,-27,-24],[2,-32,-23],[4,-2,-16],[5.3,13,-17],[7,13,-10],
  [8.5,1,-5],[9.8,0,0,1],[11.3,0,0,1],[12.65,4,-8],[14.2,-15,-18],
  [15,-27,-24]
]
const meadow=[
  [0,33,-29],[1.5,18,-20],[2.8,12,-14],[3.4,11,-13.4],[4.4,16,-23],
  [5.4,7,-30],[6.7,-8,-24],[7.9,-3,-31],[9.3,18,-31],[10.5,38,-19],
  [12,33,-29]
]
const stone=[
  [0,-30,-27],[1.5,-9,-24],[2.4,4,-18],[3.6,0,-6.6,1],[8.4,0,-6.6,1],
  [9.7,11,-21],[10.9,-7,-27],[12,-30,-27]
]
const bench=[
  [0,-41,-9],[1.6,-20,-14],[2.45,-8,-3],[3.3,-2,6.05,1],[6.25,-2,6.05,1],
  [7.45,7,-3],[8.37,18,2],[10.4,-9,-12],[12,-41,-9]
]
const cap=[
  [0,-43,-37],[1.2,-28,-41],[2.3,-12,-39],[3.4,-5,-30.4,1],[7.5,-5,-30.4,1],
  [8.8,7,-41],[10.55,15,-29],[11.55,-15,-41],[13,-43,-37]
]
const wood=[
  [0,-43,-27],[1.85,-24,-19],[3.4,-7,-27],[5.3,2,-19],[6.4,0,-9.4,1],
  [8.9,0,-9.4,1],[10,-12,-18],[11.5,-32,-11],[13,-43,-27]
]
const shower=[
  [0,-14,-13],[1.5,2,-15],[3,13,-7],[4.5,0,0,1],[9.3,0,0,1],
  [11.15,-11,-16],[12.2,-18,-11],[13,-14,-13]
]

function trip(k,t,nodes,x,y,a,b,side,phase=0,sun=false) {
  const [dx,dy]=path(nodes,t)
  const speed=(path(nodes,t+.07)[0]-path(nodes,t-.07)[0])/.14
  const bank=lerp(Math.tanh(speed*.1),side,windowed(t,a-.75,a,b,b+.6))
  const land=windowed(t,a-.45,a+.24,b-.24,b+.39)
  return fly(k,t,x+dx,y+dy,land,bank,phase,sun)
}

export function meadowFlight(cat,u,edge,stem,lift,drift) {
  const t=u%12
  const [dx,dy]=path(meadow,t)
  // In portrait, approach the nose from the island side of the stone.
  const side=edge-stem<24?-1:1
  const x=min(edge-5,cat.x+side*dx+drift*5)
  const y=cat.y+(cat.shadowY??0)+dy
  if(cat.action==='sit') {
    cat.paw=lift*windowed(t,2.4,3.55,4.3,5.45)>.5
    cat.gaze=-Math.round(clamp((-16-dy)/13)*2*lift)
    cat.dir=x<cat.x?-1:1
  }
  return fly(0,t,lerp(stem,x,lift),lerp(55-.17*stem,y,lift),1-lift,side*.77*cos(t*1.1+2),.2,false,1-lift)
}

function dance(t,layout,frame,fine,garden,edge) {
  const cycle=t*tau/14,spin=2*cycle+.32*sin(2*cycle)
  const settle=windowed(t,5.9,8.55,10.7,13.9)
  const opening=windowed(t,8.1,8.75,10.45,11.1)
  const scale=layout.compact?.78:1
  const centre=garden?-130*scale:min(60,edge-24)
  return [0,1].map(j=>{
    const a=spin+j*PI,side=j?-1:1
    const [tip,height]=garden?gardenBloom(layout,frame,j?1:4,fine):j?[48,28]:[66,23]
    const x=lerp(centre+(4*sin(cycle)+16*cos(a))*scale,tip,settle)
    const y=lerp((garden?-13:7)+8*sin(a)+2*cos(2*a),height-(j?4.6:3.4),settle)
    return fly(j?0:3,t,x,y,opening,lerp(-sin(a),side,settle),j*1.5)
  })
}

// Between two rounds of the bees, slip into the gaps at the outer
// flowers. With only three dry sprigs the bees return sooner.
function summerPair(show,time,state,layout,frame,fine) {
  const bed=state.built.herbs!=null
  if(!bed && state.plot!==1) return
  const border=state.built.wall!=null
  const dry=bed && !border && !watered(state)
  const delay=!bed?.3:border?7.1:dry?9.85:4.2
  const red=time%29-delay,blue=time%29-(dry?7.6:delay)
  if(blue<0 || red>=14.5) return
  const box=hiveX(layout),sway=bed?herbSway(state,frame):0
  if(red>=0) {
    const [x,y]=bed?[box+14+sway,30]:gardenBloom(layout,frame,1,fine)
    show(red,14.5,trip(4,red*15/14.5,herbs,x,y-3.6,3.6,6.35,-1))
  }
  if(blue<14.5) {
    const [x,y]=bed?(border?[box+28,37]:[box+30+sway,30]):gardenBloom(layout,frame,4,fine)
    show(blue,14.5,trip(2,blue*15/14.5,wall,x,y-3,9.8,11.3,-1,2.2))
  }
}

// Keep the first drops and the last part of the take-off tied to the
// real shower. A new watch in the middle of a storm has no arrival.
function rainFlight() {
  let last,wet,start,end
  return (frame,edge)=>{
    const {elapsed,rain,storm,thunderstorm,snow,date,motion}=frame
    const raining=rain>0
    if(!motion || date.season>1 || date.night || storm || thunderstorm || snow ||
        last==null || elapsed<last || elapsed-last>1000) {
      start=end=undefined
    } else if(raining!==wet) {
      if(raining) {
        start=elapsed
        end=undefined
      } else if(start!=null) end=elapsed
    }
    last=elapsed
    wet=raining
    if(start==null) return
    const t=end==null?min(7,2+(elapsed-start)/1000):8+(elapsed-end)/1000
    if(t>=13) {
      start=undefined
      return
    }
    const [dx,dy]=path(shower,t)
    const x=min(106,edge-19),y=Math.round(62-.17*x)
    const rest=windowed(t,4.1,4.8,9.05,9.75)
    const pose=fly(0,t,x+dx,y+dy,rest,-.86,0,false,windowed(t,2,5,8,11.85))
    pose.grass={x,y}
    pose.alpha=windowed(t,2,2.7,12.25,13)*frame.sky.daylight*(1-rain)
    return pose
  }
}

export function createButterflyFlight() {
  const shelter=rainFlight()
  return (world,state,frame,keeper,cat,fine)=>{
    const {layout}=world,{clearing,benchX}=layout
    const edge=world.w-layout.centre
    const {date,wildlife,motion}=frame
    const visitor=shelter(frame,edge)
    if(visitor && !cat?.butterfly) return [visitor]
    const light=wildlife.flutter || wildlife.basking
    if(!light) return []
    const time=motion?frame.time:12
    const {drift,gust}=insectWind(frame)
    const flock=[]
    function show(t,duration,...poses) {
      const alpha=light*windowed(t,0,.8,duration-.8,duration)
      for(const pose of poses) {
        pose.x+=drift*3*(1-pose.rest)
        pose.y+=gust*2*(1-pose.rest)
        pose.alpha=alpha
        flock.push(pose)
      }
    }
    if(date.season===0) {
      const t=time%29-7
      if(t>=0 && t<14 && (state.plot===1 || !cat?.butterfly))
        show(t,14,...dance(t,layout,frame,fine,state.plot===1,edge))
    } else if(date.season===1) {
      summerPair(show,time,state,layout,frame,fine)
      const seated=!keeper.indoor && abs(keeper.x-benchX)<12 && keeper.y===19
      const hat=time%145-23
      if(hat>=0 && hat<13 && seated && !keeper.task && !keeper.action) {
        const breath=windowed(hat,2.4,3.4,7.5,8.45)*((keeper.breath??0)+(fine?0:1))
        show(hat,13,trip(4,hat,cap,keeper.x,keeper.y+breath,3.4,7.5,-.87,.45))
      }
      const seat=time%58-23
      if(seat>=0 && seat<12 && !seated && cat?.place!=='bench')
        show(seat,12,trip(2,seat,bench,benchX,0,3.3,6.25,.84))
      const forest=time%174-43
      if(forest>=0 && forest<13 && keeper.task!=='wood' && keeper.cut==null)
        show(forest,13,trip(5,forest,wood,clearing.x+14,clearing.y,6.4,8.9,-1,1.25))
    }
    const sun=time%(date.season===2?24:58)-7
    if(sun>=0 && sun<12 && (wildlife.basking || date.season===1 && frame.sky.direct>.5) && cat?.place!=='meadow') {
      const x=min(100,edge-17),y=Math.round(66-.17*x)
      const fox=trip(1,sun,stone,x,y,3.6,8.4,.15,0,true)
      fox.stone={x,y}
      show(sun,12,fox)
    }
    return flock
  }
}
