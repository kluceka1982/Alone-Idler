import { sightings } from '../game/lantern.js'
import { pennant } from './navigation.js'
import { seaState } from './sea.js'
import { sprayDrift } from './wind.js'
import { snowTint } from './winter.js'

// The sketch keeps the whole silhouette. In the north window the whale
// surfaces once, leaving a ring while the note remains available.
export function drawWhaleBack(c,x,y,k,frame,at,fine=false) {
  const {sky,motion,elapsed,rain=0,snow=0,fog=0}=frame
  const u=motion?Math.max(0,(elapsed-at)/26000):.34
  if(u>=1) return
  const sea=seaState(frame)
  const drift=sprayDrift(frame,.9,sea.drift)
  const light=Math.min(1,sea.foam+.38*(frame.ambientMoon??0)*(sky.direct??1))
  const rim=snowTint('#668398','#def5f4',light)
  const lift=Math.max(0,Math.min(1,u*5,(.63-u)*4))
  const breath=Math.max(0,1-Math.abs(u-.32)*6)
  const age=Math.max(0,(u-.48)/.52)
  const bob=motion?Math.sin(frame.time*2)*sea.surf:0
  c.save()
  c.translate(x+k*(5-16*Math.min(.63,u)),y+k*bob)
  c.scale(k,k)
  c.globalAlpha*=(1-.85*fog)*(1-.7*Math.max(rain,snow))
  if(lift) {
    c.save()
    c.scale(1,lift)
    c.fillStyle=snowTint('#10192d','#243247',light)
    c.beginPath()
    c.moveTo(-28,0)
    for(const [a,b] of [[-16,-6],[-6,-8],[3,-7],[7,-11],[9,-6],[25,0]]) c.lineTo(a,b)
    c.fill()
    c.strokeStyle=rim
    c.beginPath()
    c.moveTo(-16,-6)
    c.lineTo(-6,-8)
    c.lineTo(1,-7)
    c.stroke()
    if(fine) {
      c.fillStyle=snowTint('#182a40','#415e79',light)
      c.beginPath()
      c.moveTo(-21,-2)
      for(const [a,b] of [[-8,-7],[4,-6],[7,-9],[7,-5],[18,-2],[3,-3],[-13,-2]]) c.lineTo(a,b)
      c.fill()
      c.fillStyle=rim
      for(let i=0;i<9;i++) c.fillRect(-15+i*2,-4-i%3*.5,.75,.25)
      c.fillRect(-20,-2.5,1.25,.5)
    }
    c.restore()
  }
  c.strokeStyle=rim
  c.globalAlpha*=light
  if(breath) {
    for(const s of [-1,1]) {
      c.beginPath()
      c.moveTo(-20,-4*lift)
      for(let j=1;j<=9;j++) {
        const a=-20+breath*(drift*j*1.6+s*j*j*.1)
        const b=-4*lift-breath*(3*j-.21*j*j)
        c.lineTo(a,b)
        if(j>5) c.fillRect(a+s*2,b+2+j%3,.8,1)
      }
      c.stroke()
    }
  }
  if(age) {
    c.globalAlpha*=Math.min(1,age*5,(1-age)*3)
    c.beginPath()
    c.ellipse(drift*age*10,1,13+age*25,1+age*4,0,0,Math.PI*2)
    c.stroke()
  }
  c.restore()
}

// The little silhouettes in the book are also the actual objects in the windows.
const ink='#243247', light='#ffe2a1', sail='#fff3d4'
function silhouette(c,key,t,frame,fine) {
  const glow=frame?.sky ? seaState(frame).foam : 1
  const glint=snowTint('#718aa1',light,glow)
  function stroke(col,w,...points) {
    c.beginPath()
    c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
    if(w) {c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    else {c.fillStyle=col;c.fill()}
  }
  const shape=(...p)=>stroke(ink,0,...p)
  const line=(...p)=>stroke(ink,1,...p)
  const bird=(x,y,n,col=ink)=>{
    const tip=Math.sin(t*4+n+(frame?.wind??0)*Math.sin(t*2+n))*2
    stroke(col,1.3,x-5,y+tip,x-2,y-1,x,y+1,x+2,y-1,x+5,y+tip)
    if(fine) {
      for(const s of [-1,1]) {
        stroke(col,0,x,y+1.5,x+s*2,y-1.25,x+s*5,y+tip,x+s*2.5,y+.5)
        stroke('#71879b',.4,x+s*2,y-.75,x+s*4,y+tip*.75)
      }
      stroke(col,1.5,x-1,y+1,x+1,y+1)
      stroke(ink,.8,x,y+1,x+1.5,y-.25)
      stroke(glint,.5,x+1.5,y-.25,x+2.25,y)
    }
  }
  function flock(y,col) {
    for(let i=-2;i<=2;i++) bird(9*i,y+4*Math.abs(i)+Math.sin(i+t),i,col)
  }
  if(key==='whiteSail' || key==='threeMasts') {
    if(key==='whiteSail') shape(-21,-5,21,-5,14,0,-15,0)
    for(const x of key==='whiteSail'?[0]:[-11,0,11]) {
      const h=x?-21:-27
      const [dx,dy]=frame?pennant(frame,5,x):[4,0]
      stroke(ink,1.4,x,-4,x,h,x+dx,h+1+dy,x,h+2)
      if(!x && key==='whiteSail') {
        stroke(snowTint('#8396ad',sail,glow),0,-2,-25,-14,-8,-2,-8)
        stroke(glint,0,1,-22,14,-7,1,-7)
      } else {
        for(let y=h+5;y<-5;y+=5) line(x-4,y,x+4,y)
        stroke(ink,.55,x-5,-4,x,h+5,x+6,-4)
      }
    }
  } else if(key==='smokeTrail') {
    shape(-18,-5,12,-5,9,0,-13,0)
    shape(-10,-5,-10,-9,3,-9,3,-4)
    stroke(ink,4,-3,-9,-3,-14)
    const drift=frame ? frame.crosswind*Math.min(3.2,frame.wind*8) : 3
    for(let i=0;i<11;i++) {
      const x=-3+drift*i+Math.sin(i*.7+t)
      const y=-15-i*(1.55-.23*Math.abs(drift))
      stroke('#3a405362',4+i*.3,x,y,x+drift,y-1)
    }
  } else if(key==='wildGeese') flock(-24,ink)
  else if(key==='whaleBack') {
    shape(-28,0,-16,-6,-6,-8,3,-7,7,-11,9,-6,25,0)
    stroke(sail,1,-21,-4,-23,-12,-28,-14,-30,-12)
    stroke(sail,1,-21,-4,-20,-11,-17,-13)
  } else if(key==='farCliff') {
    shape(-33,0,-20,-7,-13,-23,10,-27,11,-11,20,-13,26,-3,34,0)
    for(let x=-11;x<10;x+=5) stroke(snowTint('#374962','#637487',glow),2,x,-21,x-5,-5)
    if(frame) stroke('#c0cddd90',.85,-19,-8,-13,-23,10,-27)
    if(frame && fine) {
      for(let j=0;j<10;j++) {
        const x=-12+j*2,y=-21-j*.4
        stroke('#97acba8c',.4,x,y,x-1,y+5,x-3.5,y+11)
        stroke('#0f213aaf',.45,x-4,y+12,x-1,y+11,x+1,y+9)
      }
      stroke('#869bad',.45,12,-10,18,-11,24,-3)
    }
  } else if(key==='paleSand' || key==='circlingGulls') {
    if(key==='paleSand') {
      stroke(glint,0,-34,1,-11,-5,14,-5,34,1)
      if(frame) {
        stroke('#8c582c75',0,-32,1,-7,-1,8,-2,31,1)
        for(let i=0;i<14;i++) {
          const x=i*7%36-18
          stroke('#75542f88',.55,x,-1-i%3,x+1+i%2,-1-i%3)
          if(fine) stroke('#fff2c299',.3,x,-1.5-i%3,x+.75,-1.75-i%3)
        }
      }
      for(let x=-14;x<14;x+=8) stroke(ink,2,x,-5,x+1,-8,x+4,-8)
    } else {
      for(let i=0;i<5;i++) {
        const angle=t*.58+i*Math.PI*2/5
        const colour=frame && frame.sky.daylight<.35?'#aab9cf':sail
        bird((20+i)*Math.cos(angle),-19+7*Math.sin(angle)+2*Math.sin(i+t),i,colour)
      }
    }
  } else if(key==='brokenOar') {
    stroke('#502f2c',4,-21,-1,18,-8)
    stroke(snowTint('#24364f','#467993',glow),0,1,-9,20,-13,23,-6,5,-4)
    stroke(glint,1,2,-9,19,-12)
  } else if(key==='secondArch') {
    for(const [x,y] of [[10,-21],[-9,-29]]) {
      shape(x-24,0,x-17,y+6,x-5,y,x+10,y+3,x+20,0,x+10,0,x+5,y+12,x-5,y+10,x-10,y+14,x-13,0)
      if(frame) {
        stroke('#43576c',0,x-24,0,x-17,y+6,x-5,y,x-13,y+9,x-20,0)
        stroke(snowTint('#697787','#f6b97c',glow),.85,x-17,y+6,x-5,y,x+9,y+3)
        stroke('#141f38',1,x+5,y+12,x+11,-2)
        if(fine) for(let j=0;j<4;j++) {
          stroke('#879baa91',.4,x-17+j,y+7,x-18+j,y+10,x-21+j,-2)
          stroke('#93a8ba9e',.4,x+7+j,y+6,x+9+j,y+10,x+12+j,-2)
          stroke('#172336bc',.5,x-9+j*4,y+3,x-11+j*4,y+7)
        }
      }
    }
  } else {
    shape(-29,0,-9,-8,7,-9,25,0)
    if(frame && fine) for(let i=-16;i<17;i+=4) {
      const top=-7+Math.abs(i)*.27
      stroke('#899baa99',.5,i,top,i-2,top+2,i-3,-.25)
      stroke('#455777',.75,i-1,top+1,i+2,top+.5)
    }
    shape(-5,-6,-3,-25,3,-25,6,-6)
    shape(-6,-30,0,-35,7,-30)
    stroke(ink,2,-5,-25,6,-25)
    stroke(key==='capeLight'?light:ink,4,-3,-28,4,-28)
    if(key==='capeLight') stroke(light,1,-4,-28,-28,-26)
  }
}

// Only the oar floats. The tide uncovers sand and wet stone at fixed
// bearings. Keep the original silhouettes for the sketches in the book.
export function sightWater(key,frame) {
  const sea=seaState(frame)
  const {motion,time,date}=frame
  const pulse=motion?Math.sin(time*1.7):0
  const wave=(.4+2*sea.surf)*pulse*sea.energy
  const depth=date.drop*.34
  const sand=key==='paleSand'
  const oar=key==='brokenOar'
  const width=sand?.5+date.drop/12:1
  const edge=depth+(oar?wave:wave*.28)
  return {sea,width,edge,drift:oar && motion?sea.drift*5:0,
    roll:oar?pulse*(.06+.18*sea.surf):0,depth}
}

function waterMarks(c,key,frame,water) {
  const {sea,edge,depth}=water
  const {time:t}=frame
  const beacon=key==='capeLight'
  const oar=key==='brokenOar'
  const span=oar?20:32
  const foam=snowTint('#516f86','#e5f4ed',sea.foam)
  c.save()
  if(!oar && key!=='paleSand' && depth) {
    c.fillStyle='#182a3bc9'
    // Keep the opening of the second arch clear down to the sea.
    if(key==='secondArch') {
      for(const x of [-32,-13,1,21]) c.fillRect(x,0,8,depth)
    } else c.fillRect(-24,0,44,depth)
  }
  for(let i=0;i<9;i++) {
    const ripple=Math.sin(2*t+i*3.4)
    c.fillStyle=beacon?'#ffd882bb':'#152b4385'
    c.fillRect((beacon?0:Math.sin(i*7)*span*.66)+ripple*(1+sea.surf*3)-3,
      edge+2+i*(beacon?1.5:.6),4+i%4,.7)
    c.fillStyle=foam
    c.fillRect(span*(i/4-1)+sea.drift*ripple+3*Math.sin(i*12),edge+ripple*.7,
      1.5+sea.surf*2+Math.cos(5*i+t),.55)
  }
  c.restore()
}

export function drawSight(c,key,x,y,k,t,frame,fine=false) {
  c.save()
  c.translate(x,y)
  c.scale(k,k)
  if(frame && ['paleSand','brokenOar','farCliff','secondArch','capeLight','unlitTower'].includes(key)) {
    const water=sightWater(key,frame)
    c.translate(water.drift,0)
    c.scale(water.width,1)
    waterMarks(c,key,frame,water)
    if(key==='brokenOar') {
      c.translate(0,water.edge+4)
      if(water.roll) c.rotate(water.roll)
    } else if(key==='paleSand') {
      c.translate(0,water.edge)
      c.scale(1,water.width)
    }
  }
  silhouette(c,key,t,frame,fine)
  c.restore()
}

const sketches=new Map()
export function sightSketch(key) {
  if(!Object.hasOwn(sightings,key)) return ''
  if(!sketches.has(key)) {
    const canvas=document.createElement('canvas')
    canvas.width=420
    canvas.height=150
    const c=canvas.getContext('2d')
    c.scale(2,2)
    const night=key==='capeLight' || key==='unlitTower'
    c.fillStyle=night?'#606588':'#efc88f'
    c.fillRect(0,0,210,75)
    c.fillStyle=night?'#363953':'#718d94'
    c.fillRect(0,49,210,26)
    c.fillStyle=light
    c.beginPath()
    c.arc(42,23,11,0,Math.PI*2)
    c.fill()
    drawSight(c,key,108,52,1.28,0,undefined,true)
    for(let i=0;i<56;i++) c.fillRect(i*67%210,51+i*13%25,3+i%11,.5)
    sketches.set(key,canvas.toDataURL())
  }
  return '<img class="sketch" alt="'+sightings[key][1]+'" src="'+sketches.get(key)+'">'
}
