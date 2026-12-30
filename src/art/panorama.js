import { random } from '../random.js'
import { landscapeBuffer } from './pixels.js'
import { brushes } from './lanternProps.js'
import { drawSight, drawWhaleBack } from './horizon.js'
import { halo } from './fresnel.js'
import { sprayDrift, windView } from './wind.js'
import { matchesSight, observationTime, sightAt } from '../game/lantern.js'
import { pennant, reef } from './navigation.js'
import { seaState } from './sea.js'
import { shadowAt } from './lighting.js'
import { fade, paneSun, snowVeil } from './weather.js'
import { snowTint, winterDepth } from './winter.js'
import { birdWind } from './wildlife.js'
import { fly, flock } from './gullPlumage.js'
import { tideDrop } from '../game/calendar.js'

export const sunBearing=hour=>hour<9?'east':hour<15?'south':'west'
const opposite={east:'west',south:'north',west:'east'}
const starSeeds={west:0,north:613,east:1291,south:2027}

export function panoramaWeather(frame,direction) {
  // Only the west window faces the lightning over the arch. The flash
  // still lights up the clouds and water on the other bearings.
  if(frame.flash && direction!=='west') frame={...frame,boltX:undefined,flash:frame.flash*.46}
  if(direction!=='west' && ['heatLightning','whale','migration'].includes(frame.wonder?.key))
    return {...frame,wonder:undefined}
  if(frame.wonder?.key==='redSky' && direction!=='west') {
    const strength=direction==='east'?.17:.46
    return {...frame,wonder:{...frame.wonder,alpha:frame.wonder.alpha*strength}}
  }
  if(frame.wonder?.key==='halo' && (direction!=='west' || !frame.sky.moonAlpha))
    return {...frame,wonder:undefined}
  if(frame.wonder?.key!=='rainbow') return frame
  if(frame.sky.sunAlpha>0 && direction===opposite[sunBearing(frame.hour)]) return frame
  return {...frame,wonder:undefined}
}

// The arch and the fixed views face west. Light can reach the island
// from behind the viewer without a disc or a trail across the sea.
export function coastalSky(frame) {
  const {hour,sky,date}=frame
  const visible=sunBearing(hour)==='west' && frame.wonder?.key!=='rainbow'
  return {...frame,sky:{...sky,sunAlpha:visible?sky.sunAlpha:0,
    sunX:visible?paneSun(hour,date.extension):sky.sunX}}
}

// The sun enters the western view from the left. Turn the shadows towards
// the right as it comes round the south side, before the disc comes into view.
export function coastalLight(frame,world) {
  const {hour,date,sky}=frame
  if(hour<=12 || !sky.sunAlpha) return frame
  const west=fade((hour-12)/3)
  const sunX=world.w*paneSun(Math.max(hour,15),date.extension)
  const span=world.w*.42
  const reach=Math.abs(sky.shadowX)
  const offset=(frame.x-sunX)/span
  const projected={...sky,westLight:{offset,span,reach,west}}
  projected.shadowX=shadowAt(projected,0)
  return {...frame,sky:projected}
}

// Keep the celestial discs and their paths on the water on the same bearing.
export function panoramaSky(frame,direction) {
  const {hour,sky,light}=frame
  const sun=direction===sunBearing(hour)
  const moon=direction==='west'
  const moonAlpha=moon?sky.moonAlpha:0
  const moonlight=moon && frame.date?.phase!==1?sky.moonlight:0
  return {...frame,...windView(frame,direction),openSea:true,ambientMoon:frame.date?.phase===1?0:sky.moonlight,
    light:{...light,power:0},sky:{...sky,
    starSeed:starSeeds[direction],sunX:sun?paneSun(hour,frame.date?.extension):sky.sunX,
    sunAlpha:sun?sky.sunAlpha:0,moonAlpha,moonlight}}
}

function waterline(p,x,y,r) {
  const {box,rand,t,sea}=p
  for(let i=0;i<r*1.6;i++) {
    const u=rand(-100,100)/100,d=rand(1,16)*(1-u*u)
    const dx=u*r+Math.sin(d*3+t*1.4)*3*sea.energy
    box(i%3?'#1a2e445c':'#0d1d3163',x+dx-3,y+d,rand(1,10),rand(1,2))
    if(i%2) p.foam(i%5?'#b0d1d7':'#f3f5de',x+dx-2,y+d*.18+Math.sin(t+u*5)*sea.energy,rand(1,6),.65)
  }
}

// A stack is a series of broken vertical faces, each catching a different
// amount of light. Its reflection follows the swell below the rock.
function rock(p,x,y,r,h,grass=false) {
  const {box,rand,t,day,sea}=p
  // Expose the wet foot without moving the ridge or changing the seed.
  const edge=y+p.drop*Math.min(.6,y/100)
  waterline(p,x,edge,r)
  const stone=day?['#243448','#344256','#404d61','#495768','#68727c']:['#101b2c','#172539','#213042','#27374b','#38465b']
  let face=0,jag=0
  const lean=rand(-15,15)/100
  for(let i=-Math.floor(r);i<=r;i++) {
    const u=i/r
    if(rand(0,4)===0) face=rand(0,2)
    jag=jag*.68+rand(-2,2)*.7
    const slope=Math.max(0,1-Math.abs(u)**1.85)
    const rise=Math.floor(h*slope**.7*(.79+.14*Math.sin(6*u+x)+.07*Math.cos(17*u+x))+jag)
    if(rise<1) continue
    const v=y-rise
    const lit=Math.min(4,face+(u>.16?1:0))
    const top=x+i+lean*rise
    p.path(stone[lit],0,top,v,top+1.6,v,x+i+1.6,y+1,x+i,y+1)
    if(edge>y) box(day?'#243b4c':'#101b2c',x+i,y,1.6,edge-y+1)
    const cut=rise*rand(2,5)/10
    p.path(stone[Math.max(0,lit-1)],0,x+i,y+1,x+i+lean*cut,y-cut,x+i+lean*cut+1.5,y-cut,x+i+1.5,y+1)
    if(i%3===0) p.path(stone[4],.65,top,v,top-lean*cut,v+cut)
    if(p.fine) {
      for(let j=2;j<rise;j+=4) {
        const b=v+j+.65*Math.sin(i*.59+j),a=top-lean*(b-v)
        box(stone[0]+'99',a,b,1.5,.5)
        box(stone[4]+'aa',a,b-.25,i%3?.75:1.5,.25)
      }
      if(rise>4 && i%5===0) p.path(stone[0],.25,top,v+1,top-.25,v+3,x+i+.5,y)
    }
    if(grass) {
      box(p.land.grass,top,v-2,1.5,4)
      box(p.land.tip,top,v-2,1.5,1)
      if(p.fine) {
        const lean=Math.sin(i*7)+p.drift*.35
        p.path(p.land.grass,.5,top+.5,v,top+lean,v-3-i%2)
        p.path(p.land.tip,.25,top+.5,v-1,top+lean,v-3-i%2)
      }
    }
    if(p.land.snow && Math.abs(u)<.78 && i%5!==0)
      box(p.land.snow,top,v-(grass?2:1),1.6,1)
    if(i%4===0) {
      const height=Math.max(0,Math.sin(t*2+u*8))*(sea.energy+3*sea.surf+8*sea.gale)
      p.foam('#edf9f7ab',x+i+height*p.drift*.6,edge-1-height,2,.9)
    }
  }
}

function north(p) {
  const {w,path,box,rand,day}=p
  for(const [x,r,h] of [[.06,.22,29],[.3,.09,13],[.93,.26,20]]) {
    const a=w*x,b=w*r
    path(day?'#687789':'#364554',0,a-b,0,a-b*.68,-h*.4,a-b*.58,-h,a+b*.37,-h*.7,a+b*.42,-h*.24,a+b,0)
    for(let i=0;i<b;i+=2) box('#36445b77',a-b*.57+i,-h*rand(2,6)/10,1,h*.2)
  }
  // Back to front by waterline. The stacks overlap in narrow views.
  for(const [x,y,r,h] of [[.735,5,21,24],[.17,7,24,52],[.33,9,10,9],[.245,11,14,24],
    [.83,11,17,50],[.02,12,39,55],[.925,17,31,76],[1,19,23,39],[.76,25,11,8]]) {
    rock(p,w*x,y,r,h)
  }
}

// Use island time so changing windows or reloading never starts a new crossing.
export function easternPassage(elapsed) {
  const interval=600000
  const slot=Math.floor(elapsed/interval)
  const rand=random(Math.imul(slot,0x9e3779b1)^0x714ac5)
  const start=slot*interval+rand(180,360)*1000
  const progress=(elapsed-start)/60000
  return progress>=0 && progress<1?progress:null
}

// A sighting crosses the window during the watch and sails on briefly.
// The book may keep the note for years, independently of this passage.
export function easternSighting(s,elapsed) {
  const {pending,direction,watch}=s.horizon
  let note=pending.east
  if(!note && direction==='east' && watch!=null) {
    const at=watch+observationTime
    const key=sightAt(s,'east',at)
    if(key) note={at,key}
  }
  if(!note) return
  const age=elapsed-note.at
  if(age< -observationTime || age>=18000 || !matchesSight(s,note.key,elapsed)) return
  return {key:note.key,progress:(age+observationTime)/(observationTime+18000)}
}

function distantShip(p,note,progress,frame) {
  const {c,box,path,oval,day,t}=p
  const rough=reef(frame)
  const x=p.w*(.44+.62*progress),y=2+Math.sin(t*1.13)*(.14+rough)
  // An eastern sighting is the ship on the horizon itself.
  if(note) {
    drawSight(c,note.key,x,y,.48,t,frame,p.fine)
    return
  }
  const ink='#192237',sail=day?'#f5ddb1':'#9ba6ac',shade=day?'#bfa17e':'#586676'
  c.save()
  c.globalAlpha*=.73
  c.translate(x,y)
  c.scale(.19,.19)
  c.rotate((.012+.085*rough)*Math.sin(1.45*t))
  path(ink,0,-43,-13,-32,-10,40,-11,48,-15,37,-2,28,0,-32,0,-40,-5)
  path('#854032',0,-39,-9,41,-10,34,-4,-34,-3)
  for(let i=-32;i<35;i+=5) box(day?'#3d2831':'#ffce79',i,-8,2.4,2)
  path('#e6aa61',1,-42,-11,-32,-9,40,-10,53,-16)
  path(ink,1.3,36,-10,57,-19)
  for(const [u,h] of [[-25,46],[-4,62],[20,54]]) {
    const [dx,dy]=pennant(frame,10,u)
    path('#b4442d',0,u,-h,u+dx,-h+dy+1,u,-h+3)
    path(ink,1.5,u,-10,u,-h)
    path(ink,.55,u-15,-9,u,-h+4,u+15,-10)
    for(let j=0;j<3;j++) {
      const top=-h+7+j*(h-21)/3,b=((h-21)/3-1)*(1-rough*.8),r=5+j*2
      path(ink,1,u-r-2,top,u+r+2,top)
      if(b<3) continue
      path(shade,0,u-r,top+1,u+r,top+1,u+r+3,top+b,u-r,top+b-1)
      path(sail,0,u-r,top+1,u+r-1,top+1,u+r+1,top+b-2,u-r+2,top+b-2,u-r-1,top+b*.45)
      path(shade,.5,u-2,top+2,u-1,top+b-2)
    }
  }
  path(ink,.7,20,-53,56,-19)
  path(sail,0,32,-40+20*rough,51,-19,33,-16)
  path(shade,0,33,-16,51,-19,49,-17)
  box(ink,-38,-15,10,5)
  oval('#ffe091',-35,-13,1)
  c.restore()
}

function east(p,note,frame) {
  const {c,w,path,box,rand,day}=p
  for(let i=0;i<w*.46;i++) {
    const u=i/(w*.46)
    const ridge=(1-u)*(34+9*Math.sin(11*u)+4*Math.cos(28*u)+2*Math.sin(63*u))+rand(0,2)
    box(day?'#6c7d8b':'#354658',i,-ridge,1.25,ridge)
    box(day?'#475e6c':'#233848',i,-ridge*.7,1.25,ridge*.7)
  }
  for(let i=0;i<w*.34;i++) {
    const u=i/(w*.34),y=-Math.floor((1-u)*(19+7*Math.sin(9*u)))
    box(p.land.wood,i,y,1.1,1-y)
    if(i%2===0) {
      const h=rand(3,14)*(1-u)
      path(p.land.tree,0,i-2,y+2,i,y-h,i+2,y+1)
      if(p.fine && h>3) for(let j=1;j<=4;j++) {
        const v=y-h+h*j/5
        path(p.land.tree,.65,i,v-1,i-j*.55,v+1)
        path(p.land.tree,.5,i,v-1,i+j*.58,v+.75)
        path(p.land.snow || p.land.wood,.25,i,v-1,i-j*.55,v+.5)
      }
      if(p.land.snow && h>4) box(p.land.snow,i-.5,y-h,1,1.5)
    }
  }
  rock(p,w*.1,6,40,9,true)
  const progress=note?.progress??easternPassage(frame.elapsed)
  if(progress!==null) {
    c.save()
    c.globalAlpha*=Math.min(1,progress*10,(1-progress)*10)
    distantShip(p,note,frame.motion?progress:.5,frame)
    c.restore()
  }
}

function south(p,frame) {
  const {date,sky}=frame
  const {w,box,path,rand,day,t}=p
  // The shoals still colour the water when the last sand is submerged.
  const exposed=date.tide===0?0:Math.max(0,(date.drop-1)/5)
  for(let i=0;i<3;i++) {
    const x=[-.06,.43,.84][i]*w,r=[.56,.36,.33][i]*w,y=[30,8,47][i]
    const shore=u=>y+Math.sin(u*5+i)*6+u*4+Math.sin(17*u)*1.3
    const shoal=u=>Math.sin(u*Math.PI)**.8*(7+date.drop*2.7)*(i===1?.4:1)
    function band(a,b,col) {
      const points=[]
      for(let j=0;j<=60;j++) points.push(x+r*j/60,shore(j/60)+a*shoal(j/60))
      for(let j=60;j>=0;j--) points.push(x+r*j/60,shore(j/60)+b*shoal(j/60))
      path(col,0,...points)
    }
    band(-.8,1.9,day?'#328b92a8':'#24455599')
    band(-.27,1.35,'#84ccc366')
    if(exposed) {
      band(0,exposed,day?'#bc915c':'#59545b')
      band(.04*exposed,.71*exposed,day?'#f2cd88':'#8c8282')
    }
    for(let j=0;j<r;j++) {
      const u=rand(1,99)/100,v=shore(u),h=shoal(u)*exposed
      const grain=v+rand(1,9)*h/10,size=rand(1,6)
      if(h>1) box('#71452f59',x+u*r,grain,size,.5)
      if(rand(0,2)) p.foam('#e2fff4ba',x+u*r+p.drift*2,v+h+Math.sin(u*12+t*1.5)*p.sea.energy,rand(1,6),.75)
    }
    if(i===0 && exposed>.4) {
      const birds=random(1730)
      const {shelter,drift}=birdWind(frame)
      const feeding=sky.daylight*(1-shelter)
      // Water starts rising at 10:00, before the clock changes tide at 13:00.
      const retreat=date.hours>=10?Math.min(1,(6-tideDrop(date.hours))/2.5):0
      const alpha=p.c.globalAlpha
      p.c.globalAlpha*=.25+.75*frame.wildlife.birdLight
      for(let j=0;j<25;j++) {
        const spot=birds(12,56)/100
        const u=Math.max(.12,spot+(.35-spot)*.58*shelter-drift*.035+feeding*.012*Math.sin(t*.8+j))
        const a=x+r*u,b=shore(u)+shoal(u)*exposed*birds(2,7)/10*(1-.8*retreat)
        box('#6e634e',a,b,birds(1,5),1)
        if(j%3===0) {
          const peck=feeding*Math.max(0,Math.sin(t*3+j))**4
          const back=b-3+(1-feeding)
          path('#342f38',.7,a,b,a,back,a+1+peck,back-1+3*peck)
          box('#fff1cd',a-1,back,3,1.5)
          if(p.fine) {
            const hx=a+1+peck,hy=back-1+3*peck
            path('#665968',.5,a-2,back,a+1,back+.5)
            path('#dfad68',.35,hx,hy,hx+1.5,hy+.5+peck*.5)
            box('#252839',hx-.25,hy-.5,.75,.75)
            path('#473940',.35,a+.75,back+1,a+1,b)
          }
        }
      }
      p.c.globalAlpha=alpha
    }
  }
  rock(p,w*.94,53,20,7)
}

// Offsets behind the leading gull, in the flock's own flight direction.
const flocks=[
  [[0,0],[22,7]],
  [[0,0],[17,-7],[38,-12]],
  [[0,0],[16,8],[32,-4],[52,3]],
  [[0,0],[15,-8],[20,9],[32,-15],[41,14]],
  [[0,0],[18,4],[33,11],[43,-5],[61,-9],[74,3]]
]
const bearings=['north','east','south','west']

// One flight for the whole tower. Changing windows never rerolls the flock.
export function gullFlight(elapsed) {
  const interval=72000
  const slot=Math.floor(elapsed/interval)
  const rand=random(Math.imul(slot,0x9e3779b1)^0x5ea61)
  const age=elapsed-slot*interval-rand(6,34)*1000
  const progress=age/(rand(23,32)*1000)
  if(progress<0 || progress>=1) return null
  return {progress,direction:bearings[rand(0,3)],sign:rand()?1:-1,
    formation:flocks[rand(0,flocks.length-1)],height:rand(41,81),scale:rand(68,100)/100}
}

function drawGulls({w,c,path,t},frame,direction,front) {
  const flight=gullFlight(frame.elapsed)
  if(!flight || direction!==flight.direction || !frame.wildlife.gulls) return
  const {progress,sign,formation,height,scale}=flight
  const tail=formation.at(-1)[0]*scale
  const {drift,gust}=birdWind(frame)
  const tailwind=sign*sprayDrift(frame,7,drift)
  // Keep the crossing in its original slot, with extra time over the
  // centre of the window when the flock beats into a headwind.
  const u=frame.motion?progress-.055*tailwind*Math.sin(2*Math.PI*progress):.5
  const distance=(w+tail+24)*u-12
  const lead=sign===1?distance:w-distance
  const rise=Math.sin(u*Math.PI)*8+Math.sin(13*u)*3
  c.globalAlpha=frame.wildlife.gulls*Math.min(1,progress*10,(1-progress)*10)*(1-.3*gust)
  // Keep the leading and trailing positions (and thus the crossing time).
  const middle=formation.length===2?[11,-6]:formation[Math.floor(formation.length/2)]
  for(const [i,[behind,offset]] of [formation[0],middle,formation.at(-1)].entries()) {
    const phase=t*(.72+i*.03)+i*2.4
    const x=lead-sign*(behind+Math.sin(phase)*2)*scale
    const y=-height-rise+offset*scale+Math.sin(phase*.8)*(2+3*gust)+8*gust
    const beat=fade((Math.sin(phase)-.55*tailwind+.15)*1.5)
    if(front.canvas) {
      fly(front,x,y,flock[i],t+i*2,{flap:.12+.76*beat,bank:.6*Math.cos(phase)},-sign,.49*scale)
      continue
    }
    const tip=scale*(3.3*Math.sin(t*5.2+i*1.6+gust*Math.sin(t*3))*beat-.8)
    const r=6*scale
    path(i%3?'#213045':'#ffebc1',1.25*scale,x-r,y+tip,x-r*.5,y-scale,x,y+scale,x+r*.5,y-scale,x+r,y+tip)
  }
}

export function horizonVisibility(frame) {
  const {fog=0,rain=0,storm=0,thunderstorm=0}=frame
  const spray=Math.max(storm,thunderstorm)*.22
  return (1-.92*fog)*(1-snowVeil(frame))*(1-.36*rain)*(1-spray)
}

export function headlandColours(frame) {
  const {sky,date,seasonStrength=1,flash=0}=frame
  const {cover,rime}=winterDepth(frame)
  const snow=Math.max(cover,.34*rime)
  const sun=sky.daylight*(.6+.4*sky.direct)
  const moon=(frame.ambientMoon??sky.moonlight)*sky.direct
  const light=Math.min(1,sun+.24*moon+.58*flash)
  const colour=(night,base,tones)=>snowTint(night,snowTint(base,tones[date.season],seasonStrength),light)
  const tip=colour('#455363','#a6985f',['#a6b565','#bdab64','#bd8249','#998975'])
  const ice=snowTint('#627b95','#edf6fa',light)
  return {
    grass:colour('#233438','#5c6447',['#607c4e','#516938','#8b593b','#686059']),
    wood:colour('#192e3d','#364f58',['#48695a','#335859','#72564d','#495b68']),
    tree:colour('#112330','#2b424e',['#375651','#264952','#624139','#344854']),
    tip:snowTint(tip,ice,snow),snow:snow>.02?snowTint('#44556b',ice,snow):null,
  }
}

function panoramaBrush(c,w,frame) {
  const sea=seaState(frame)
  const p={c,...brushes(c),w,rand:random(1729),t:frame.time,day:frame.sky.daylight>.4,sea,
    land:headlandColours(frame),drop:frame.date.drop,drift:sprayDrift(frame,.55,sea.drift)}
  p.foam=function(colour,x,y,w,h) {
    const alpha=this.c.globalAlpha
    this.c.globalAlpha=alpha*sea.foam
    this.box(colour,x,y,w,h)
    this.c.globalAlpha=alpha
  }
  return p
}

function landscape(p,frame,direction) {
  if(direction==='north') north(p)
  if(direction==='east') east(p,frame.eastShip,frame)
  if(direction==='south') south(p,frame)
  if(direction==='west') {
    rock(p,p.w*.91,38,28,23,true)
    rock(p,p.w*.84,42,12,9)
    rock(p,p.w*.055,60,27,19)
  }
}

export function drawPanorama(front,world,frame,state,direction=state.horizon.direction) {
  const {ctx:c}=front
  const {w,h,horizon:y}=world
  const {sky,time:t,fog}=frame
  const k=Math.min(w/355,h/300)
  const p=panoramaBrush(c,w/k,frame)
  p.fine=!!front.fine
  c.save()
  c.translate(0,y)
  c.scale(k,k)
  const visibility=horizonVisibility(frame)
  c.globalAlpha=visibility*(.74+.26*sky.daylight)
  if(front.canvas && (direction==='north' || visibility<.99)) {
    // Fade the group once so overlapping cliff faces cannot cumulatively
    // punch through a squall. All bearings reuse the same strip.
    const top=Math.ceil(90*k),height=top+Math.ceil(88*k)
    const stacks=front.stacks=landscapeBuffer(front.stacks,w,height,front.fine)
    stacks.ctx.save()
    stacks.ctx.translate(0,top)
    stacks.ctx.scale(k,k)
    landscape({...p,c:stacks.ctx,...brushes(stacks.ctx)},frame,direction)
    stacks.ctx.restore()
    c.drawImage(stacks.canvas,0,-top/k,p.w,height/k)
  } else landscape(p,frame,direction)
  // A note stays in the book even after the tide or weather has turned.
  const note=state.horizon.pending[direction]
  if(note && direction!=='east' && matchesSight(state,note.key,state.elapsed)) {
    const x=p.w*.51
    c.globalAlpha=1
    halo(c,x,9,33,'#ffde8a77')
    if(note.key==='whaleBack') {
      drawWhaleBack(c,x,20,1.27,frame,note.at,p.fine)
    } else if(note.key==='wildGeese' || note.key==='circlingGulls') {
      // The marker stays available after the last goose has flown past.
      const geese=note.key==='wildGeese'
      const age=geese?Math.max(0,(frame.elapsed-note.at)/28000):0
      if(age<1) {
        const u=frame.motion?age:0
        const {drift,gust}=birdWind(frame)
        const a=x+(geese?u*p.w*.6:0)+drift*11
        const b=(geese?-5-u*18:5)+gust*5
        c.globalAlpha=frame.wildlife.birdLight*(1-.6*fog)*(1-fade((age-.8)*5))
        drawSight(c,note.key,a,b,1.27,t,frame,p.fine)
      }
    } else {
      c.globalAlpha=(.1+.9*visibility)*(.68+.32*p.sea.foam)
      // The centre shoal ends just above this channel, even at low water.
      const oar=note.key==='brokenOar'
      drawSight(c,note.key,x+(oar?22:0),oar?36:20,1.27,t,frame,p.fine)
    }
  }
  drawGulls(p,frame,direction,front)
  c.restore()
}
