import { boards, outbuilding, phase, post, storeCrates, surveySite } from './construction.js'
import { DAY } from '../game/calendar.js'
import { readyStep } from '../game/chapters.js'
import { pendingFinds } from '../game/collections.js'
import { drawBee, hive } from './apiary.js'
import { flowers, gardenBloom } from './garden.js'
import { insectWind } from './wildlife.js'
import { plantWind, sideWind, smokeAir, smokeWind } from './wind.js'
import { surfaceLight } from './lighting.js'
import { snowTint, winterDepth } from './winter.js'

const ink='#191b28', wood='#96512f', sun='#e9aa5a', cream='#ffe09a'

function platform(p,x,y,w) {
  p.rect(ink,x,y,w,4)
  p.rect(wood,x+1,y+1,w-2,2)
  p.rect(sun,x,y,w,1)
  if(p.fine) for(let i=2;i<w;i+=5) {
    p.fine.rect('#522e29',x+i,y,.5,2)
    p.fine.rect(cream,x+i+1,y+1,.5,.5)
  }
}

function arbor(p,x,y,n,snow) {
  platform(p,x-19,y,40)
  if(n===1) return surveySite(p,x,y,11)
  for(const a of [x-17,x+18]) post(p,a,y,n===2?12:26)
  if(n<3) return
  p.rect(ink,x-19,y-27,40,3)
  p.rect(sun,x-18,y-26,38,1)
  for(const a of [-1,1]) {
    p.line(ink,x+a*17,y-18,x+a*10,y-25,2)
    p.line(wood,x+a*17,y-19,x+a*11,y-25)
  }
  if(n===3) return boards(p,x-8,y,14)
  p.rect('#111426ce',x-17,y-34,34,2)
  p.rect('#161b27ac',x-15,y-24,31,3)
  p.poly(ink,x-21,y-25,x-16,y-32,x+16,y-32,x+23,y-25)
  for(let i=0;i<3;i++) {
    const a=x-15-2*i,b=y-31+i*2
    p.rect(snowTint('#415448','#b0c9d4',snow),a,b,31+4*i,2)
    p.rect(snowTint('#8c9d5a','#f4fcff',snow),a,b,30+4*i,1)
    if(p.fine) for(let j=2;j<30+4*i;j+=4) p.fine.rect('#1b2826',a+j-i,b,.5,2)
  }
  if(n===5) {
    for(const a of [x-12,x+13]) post(p,a,y,15)
    for(const b of [y-15,y-12,y-8]) {
      p.rect(ink,x-15,b,32,3)
      p.rect(wood,x-14,b,30,2)
      p.rect(sun,x-14,b,30,1)
      if(p.fine) for(const a of [x-12,x+13]) p.fine.oval(ink,a,b+.8,.5)
    }
  }
}

function plants(p,x,y,n,season,sway=0,watered=true,{cover=0,rime=0}={}) {
  if(n===1) return boards(p,x-9,y,13)
  p.rect(ink,x-12,y-4,25,5)
  p.rect(wood,x-11,y-3,23,3)
  p.rect(sun,x-11,y-3,23,1)
  if(n>=4) for(let i=-8;i<=8;i+=4) {
    const b=y-(n===4?6:9+Math.abs(i)%3)+Math.round(cover),tip=x+i+sway
    p.line('#324630',x+i,y-4,tip,b)
    for(const d of [-1,1]) {
      p.line('#213b2d',x+i,y-5,tip+d*3,b+1,2)
      p.line(i<0?'#62a482':'#9da948',x+i,y-6,tip+d*3,b+1)
      if(p.fine) p.fine.line('#def28d',x+i,y-5,tip+d*2,b+1,.5)
      if(rime || cover) {
        p.ctx.globalAlpha=Math.max(rime,.85*cover)
        p.line('#d5eef6',tip+d*3,b+1,tip+d*2,b+2,p.fine?.5:1)
        p.ctx.globalAlpha=1
      }
    }
    if(n===5 && (watered || i%8===0)) p.oval(season===3?'#e6f4ff':i<0?'#cdacf8':'#fff3b7',tip,b,1)
  }
  if(n>=4 && cover) {
    p.ctx.globalAlpha=cover
    p.rect('#a6c4df',x-11,y-5,23,2)
    p.rect('#edfaff',x-10,y-5-Math.round(cover),20,1+Math.round(cover))
    p.ctx.globalAlpha=1
  }
  if(n>=3) for(const a of [x-10,x+10]) post(p,a,y,6)
}

function wall(p,x,y,n,season,width,{cover=0,rime=0}={}) {
  const count=Math.ceil(width*n/5)
  for(let j=0;j<(n<3?1:2);j++) {
    for(let i=0;i<count;i+=8) {
      const a=x+i+3*j,b=y-4*j
      p.rect(ink,a,b,8,5)
      p.rect(['#655c56','#626e73','#726959'][(i/8+j)%3],a+1,b,7,4)
      p.rect('#b0a797',a+1,b,6,1)
      if(p.fine) {
        p.fine.rect('#403f44',a+1,b+3,6,.75)
        p.fine.rect('#e3d2a3',a+1,b,3,.5)
        p.fine.rect('#949286',a+4,b+1.5,2,.75)
      }
      if(n===5 && j && i%16===0) {
        for(const d of [-1,1]) {
          p.line('#395538',a+4,b+1,a+4+d*3,b-3,2)
          p.rect('#9fb655',a+3+d*3,b-2,2,1)
          p.oval(flowers[season],a+4+d*2,b-4,1)
          p.rect(cream,a+4+d*2,b-4,1,1)
        }
      }
      if(j===(n<3?0:1) && (cover || rime)) {
        p.ctx.globalAlpha=Math.max(cover,rime*.7)
        p.rect('#d3eaf1',a,b,8)
        p.ctx.globalAlpha=cover
        p.rect('#f3fcff',a+1,b-1,6)
        p.ctx.globalAlpha=1
      }
    }
  }
}

function smokehouse(p,x,y,n,c,burning) {
  if(n===5 && burning) {
    // Stagger the puffs around the entire cycle so the flue never
    // releases a single row of smoke with a long gap behind it.
    const {visibility}=smokeAir(c)
    for(let i=0;i<7;i++) {
      const u=(c.time/5+(i+.16*Math.sin(i*4))/7)%1
      const {push,down}=smokeWind(c,u*5)
      const billow=Math.sin(i*3+u*8)
      p.ctx.globalAlpha=visibility*(.39+.08*billow)*(1-u)
      p.oval('#ede6cf',x-7+u*(push*17+2*billow),y-31-u*(16-2*down),1+Math.round(2*u+.4*billow),1+u)
    }
    p.ctx.globalAlpha=1
  }
  if(n>=3) {
    p.rect(ink,x-10,y-29,6,15)
    for(let i=0;i<5;i++) p.rect(i%2?'#755047':'#88553c',x-9,y-28+3*i,4,2)
    p.rect(ink,x-11,y-30,8,3)
    p.rect('#cea57b',x-10,y-30,6,1)
  }
  outbuilding(p,x,y,16,n,winterDepth(c).cover)
  if(n!==5) return
  p.rect(ink,x+1,y-11,13,12)
  for(let j=0;j<4;j++) {
    p.rect('#817871',x+2,y-10+j*3,11,2)
    p.rect('#453d43',x+4+j%2*4,y-10+j*3,1,2)
  }
  p.oval(ink,x+7,y-4,4,4)
  if(!burning) return
  // Follow the lower curve of the round opening on the quarter grid.
  p.rect('#d44d20',x+4,y-4,p.fine?6.5:7,2)
  p.rect('#d44d20',x+4,y-2,p.fine?6:7,1)
  p.rect('#ffd066',x+6,y-4,3,2)
  p.ctx.globalAlpha=c.sky?surfaceLight(c).fire:1
  p.glow(x+7,y-3,8,'#ff912a88')
  p.ctx.globalAlpha=1
}

export function netShed(p,x,y,n,c) {
  outbuilding(p,x,y,15,n,winterDepth(c).cover,0)
  if(n<4) return
  const sway=n===5?Math.round(3*sideWind(c)*(.7+.3*Math.sin(c.time*2))):0
  for(let i=-8;i<=8;i+=4) {
    const b=y-3-Math.round(i*i*.04)
    const a=x+i+sway
    p.line('#789999',x+i,y-13,a,b,p.fine?.5:1)
    if(i===8) break
    const end=b+(i<0?1:-1)
    for(let j=0;j<3;j++) {
      const t=j/3
      for(const d of [0,4]) {
        p.line(d?'#73928d':'#b4d2bf',x+i+d+t*sway,y-13+(b-y+13)*t,
          x+i+4-d+(t+1/3)*sway,y-13+(end-y+13)*(t+1/3),p.fine?.5:1)
      }
    }
    if(n===5) p.oval('#e89346',a,b,1)
  }
  if(n===5) {
    p.rect(ink,x+5,y-6,9,7)
    for(let i=0;i<3;i++) {
      p.rect(sun,x+6,y-i*2,7,1)
      if(p.fine) for(let j=0;j<3;j++) p.fine.line(cream,x+6+j*2,y-i*2+.75,x+7+j*2,y-i*2,.5)
    }
    p.oval('#583127',x+9,y-6,4,1)
  }
}

export const hiveX=layout=>layout.arbor.x+32
export const watered=s=>s.watered && s.elapsed-s.watered<DAY
export const herbSway=(s,c)=>phase(s,'wall')===5?0:3*plantWind(c)*(1-.5*winterDepth(c).cover)
const clover=[[-47,38],[-44,39],[-41,38],[-38,39]]

// Pairs of flowers relative to the hive, followed by the outbound and return heights.
const routes=[
  [28,37,22,32,12,19],
  [18,31,26,31,12,19],
  [28,37,16,37,10,17],
  [32,37,26,31,14,19],
  [12,37,22,32,6,9],
]

function flightTargets(s,layout,c,i,fine) {
  const box=hiveX(layout)
  if(s.plot!==2) {
    const bloom=j=>{
      const [x,y]=gardenBloom(layout,c,j,fine)
      return [box-x,y]
    }
    return [...bloom(i),...bloom((i+2)%6)]
  }
  const herbs=phase(s,'herbs')===5,wall=phase(s,'wall')===5
  const wet=watered(s)
  if(herbs && wall) {
    const [a,b,x,y]=routes[i]
    // The two inner sprigs have no flowers when the bed dries out.
    return !wet && i===1?[14,30,30,30]:[a,b,x,y]
  }
  if(herbs) {
    const sway=herbSway(s,c)
    const tips=wet?[14,18,22,26,30]:[14,22,30]
    const bloom=j=>{
      const x=tips[j%tips.length]
      return [x+sway,32-Math.abs(x-22)%3]
    }
    return [...bloom(i),...bloom(i+(wet?2:1))]
  }
  if(wall) {
    const tips=[12,16,28,32]
    return [tips[i%4],37,tips[(i+2)%4],37]
  }
  const [a,b]=clover[i%4],[x,y]=clover[(i+2)%4]
  return [a-box,b,x-box,y]
}

const mix=(a,b,t)=>a+(b-a)*t
function ease(t) {
  const u=Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}

// The cat looks at the same moving bee that alights on the flower.
// Mirror the route when the open garden lies to the left of the hive.
export function beePosition(s,layout,c,index=0,wind=insectWind(c),fine=true) {
  const [a,b,x2,y2]=flightTargets(s,layout,c,index,fine)
  const [,,,,outbound,inbound]=routes[index]
  const side=s.plot===2?1:-1,hop=Math.sign(x2-a)
  const t=(c.time+index*2.9)%14.5,phase=t*4.4+index
  const board=33.75
  let x,y,dir=1,fold=0,walk=false,opacity=1
  function arc(f,ax,ay,bx,by,height) {
    const u=.4*f+.6*ease(f),swing=Math.sin(Math.PI*u)
    const drift=side*wind.drift*6+(dir<0?3:0)+.7*Math.sin(phase*.66)+.55*Math.cos(phase*1.28)
    x=mix(ax,bx,u)+swing*drift
    y=mix(ay,by,u)-swing*(height*(1-.55*wind.gust)-.45*Math.sin(phase+index))
  }
  if(t<.85) {
    x=mix(-1,5.6,ease(t/.85))
    y=board
    walk=true
    fold=1-ease((t-.6)/.25)
    opacity=ease(t/.35)
  } else if(t<3.45) {
    arc((t-.85)/2.6,5.6,board,a-1,b-6.1,outbound)
  } else if(t<4.5) {
    // Hover, then settle the feet on the first flower before closing the wings.
    const u=ease((t-3.72)/.78)
    x=a-1+.35*u
    y=b-6.1+3.8*u-.3*Math.sin((t-3.45)*8)*(1-u)
    fold=ease((t-4.34)/.32)
  } else if(t<6.45) {
    x=a-.65
    y=b-2.3
    fold=ease((t-4.34)/.32)*(1-ease((t-6.15)/.3))
    if(t>6.25) dir=hop
  } else if(t<7.85) {
    dir=hop
    arc((t-6.45)/1.4,a-.65,b-2.3,x2-.65*dir,y2-2.3,6.6)
    fold=ease((t-7.73)/.3)
  } else if(t<9.5) {
    x=x2-.65*hop
    y=y2-2.3
    dir=t>9.3?-1:hop
    fold=ease((t-7.73)/.3)*(1-ease((t-9.17)/.33))
  } else if(t<13.2) {
    dir=-1
    arc((t-9.5)/3.7,x2-.65*hop,y2-2.3,-4.8,board,inbound)
    fold=ease((t-13.08)/.26)
  } else {
    x=mix(-4.8,-1,ease((t-13.2)/1.1))
    y=board
    walk=true
    fold=ease((t-13.08)/.26)
    opacity=1-ease((t-14)/.32)
  }
  return {x:hiveX(layout)+side*x,y,dir:dir*side,fold,walk,opacity,pollen:ease((t-5.3)/.72),index}
}

const still={wind:0,time:0}
export const terraceIcons={
  hive:p=>{p.ctx.scale(1.15,1.15);hive(p,14,26,5,false)},
  herbs:p=>plants(p,16,23,5,1),
  wall:p=>wall(p,2,19,5,2,24),
  arbor:p=>{p.ctx.scale(.72,.8);arbor(p,21,32,5,false)},
  nets:p=>netShed(p,15,28,5,still),
  smokehouse:p=>smokehouse(p,15,30,5,still,true),
}

export function terraceDiscoveries(s,layout,{x,y,date},spots) {
  if(!s.plot) return
  const {garden}=layout
  // The target is shared, but each season keeps its own flower or bee.
  const blooms=pendingFinds(s,'bloom').map(({key,season,matches})=>({
    key,season,pressed:!matches(date),x:x+garden.x+(season-1.5)*10,
  }))
  const flower=readyStep(s,'herb') ?? blooms.find(f=>f.season===date.season) ?? blooms[0]
  if(flower) spots.set(flower.key,{
    title:'Blüte im Garten',x:x+garden.x,y:y+8,width:garden.width-6,height:14,
    glintX:flower.x??x+garden.x+Math.round(garden.width*.06),glintY:y+3,flower:true,blooms,
  })
  // The flight hole remains a target even when rain or winter keeps the bees in.
  const visits=pendingFinds(s,'bee').map(({key,season})=>({
    key,season,x:x+hiveX(layout)-6+season%2*8,y:y+33-Math.floor(season/2)*7,
  }))
  const bee=visits.find(f=>f.season===date.season) ?? visits[0]
  if(bee) spots.set(bee.key,{
    title:'Spuren am Bienenstock',x:x+hiveX(layout)-2,y:y+32,width:26,height:24,
    glintX:bee.x,glintY:bee.y+2,visits,
  })
}

// On the garden route the arbor hides passing bees. Keep the others for
// the foreground so the returning bees can walk across the flight board.
export function drawHiveFlight(p,s,layout,c) {
  const forage=c.wildlife?.forage
  if(!forage || phase(s,'hive')!==5) return []
  const wind=insectWind(c),count=c.date.season?routes.length:2
  const near=[]
  p.ctx.save()
  p.ctx.translate(c.x,c.y)
  for(let i=0;i<count*forage;i++) {
    const bee=beePosition(s,layout,c,i,wind,!!p.fine)
    bee.opacity*=Math.min(1,count*forage-i)
    bee.pollen*=Math.max(0,Math.min(1,(forage-.35)*2))
    if(bee.x<hiveX(layout)-10) drawBee(p,bee,c)
    else near.push(bee)
  }
  p.ctx.restore()
  return near.sort((a,b)=>a.y-b.y)
}

export function drawArbor(p,s,layout,c) {
  const stage=phase(s,'arbor')
  if(!stage) return
  p.ctx.save()
  p.ctx.translate(c.x,c.y)
  arbor(p,layout.arbor.x,layout.arbor.y,stage,winterDepth(c).cover)
  p.ctx.restore()
}

export function drawTerrace(p,s,layout,c,near=[]) {
  const box=hiveX(layout)
  const depth=winterDepth(c)
  const stage=key=>phase(s,key)
  p.ctx.save()
  p.ctx.translate(c.x,c.y)
  if(stage('hive') || stage('herbs')) {
    const left=stage('hive')?box-9:box+9
    const width=(stage('herbs')?box+36:box+10)-left
    p.rect('#262a27',left,40,width,4)
    p.rect(snowTint('#859153','#c3d6e5',depth.cover),left,40,width)
    p.rect('#564636',left,42,width)
  }
  if(stage('herbs')) {
    plants(p,box+22,41,stage('herbs'),c.date.season,herbSway(s,c),watered(s),depth)
  }
  // The wind can bend the outer sprig behind the hive.
  if(stage('hive')) hive(p,box,41,stage('hive'),depth.cover)
  if(stage('hive')===5 && c.wildlife?.forage>.35) {
    p.ctx.globalAlpha=Math.min(1,(c.wildlife.forage-.35)*2)
    const spring=c.date.season===0
    if(p.fine) {
      p.fine.rect(spring?'#efac23':'#fc8f80',box+3,35.25,.5,.5)
      p.fine.rect('#efb353',box+3.5,35.25,.5,.25)
    } else p.rect(spring?'#efac23':'#df7288',box+3,36)
    p.ctx.globalAlpha=1
  }
  for(const bee of near) drawBee(p,bee,c)
  if(stage('wall')) wall(p,box-9,45,stage('wall'),c.date.season,layout.compact?40:48,depth)
  // Clover on the verge beside the glass, before the herbs or wall.
  if(s.plot===2 && c.date.season<2 && stage('hive')===5 && stage('herbs')!==5 && stage('wall')!==5) {
    p.ctx.globalAlpha=Math.max(c.seasonStrength??1,c.wildlife?.forage??0)
    for(const [x,y] of clover) {
      p.line('#567139',x,42,x,y)
      p.oval(flowers[c.date.season],x,y,1.5,1)
    }
    p.ctx.globalAlpha=1
  }
  if(stage('smokehouse')) {
    p.ctx.save()
    if(layout.compact) p.ctx.scale(.82,1)
    smokehouse(p,-21,48,stage('smokehouse'),c,s.smokeUntil)
    p.ctx.restore()
  }
  storeCrates(p,s.store)
  if(stage('nets')) {
    const x=Math.max(-76,layout.lampPost+46)
    platform(p,x-14,78,29)
    netShed(p,x,78,stage('nets'),c)
  }
  if(stage('shelter')===5 && depth.cover) {
    p.ctx.globalAlpha=depth.cover
    const {x,y}=layout.clearing
    for(let i=0;i<6;i++) {
      const a=x-9+i*4,b=y+3+i%2*2
      p.oval('#546478',a,b,1)
      if(p.fine) for(const d of [-1,1]) p.fine.oval('#526079',a+d,b+1.5,.5)
    }
  }
  p.ctx.restore()
}
