import { sightings } from '../game/lantern.js'
import { pennant } from './navigation.js'
import { seaState } from './sea.js'
import { sprayDrift } from './wind.js'
import { snowTint } from './winter.js'

// The sketch keeps the whole silhouette. In the north window the whale
// surfaces once, leaving a ring while the note remains available.
export function drawWhaleBack(c,x,y,k,frame,at) {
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
function silhouette(c,key,t,frame) {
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
        stroke(sail,0,-2,-25,-14,-8,-2,-8)
        stroke(light,0,1,-22,14,-7,1,-7)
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
    for(let x=-11;x<10;x+=5) stroke('#637487',2,x,-21,x-5,-5)
  } else if(key==='paleSand' || key==='circlingGulls') {
    if(key==='paleSand') {
      stroke(light,0,-34,1,-11,-5,14,-5,34,1)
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
    stroke('#467993',0,1,-9,20,-13,23,-6,5,-4)
    stroke(light,1,2,-9,19,-12)
  } else if(key==='secondArch') {
    for(const [x,y] of [[10,-21],[-9,-29]]) shape(x-24,0,x-17,y+6,x-5,y,x+10,y+3,x+20,0,x+10,0,x+5,y+12,x-5,y+10,x-10,y+14,x-13,0)
  } else {
    shape(-29,0,-9,-8,7,-9,25,0)
    shape(-5,-6,-3,-25,3,-25,6,-6)
    shape(-6,-30,0,-35,7,-30)
    stroke(ink,2,-5,-25,6,-25)
    stroke(key==='capeLight'?light:ink,4,-3,-28,4,-28)
    if(key==='capeLight') stroke(light,1,-4,-28,-28,-26)
  }
}

export function drawSight(c,key,x,y,k,t,frame) {
  c.save()
  c.translate(x,y)
  c.scale(k,k)
  silhouette(c,key,t,frame)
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
    drawSight(c,key,108,52,1.28,0)
    for(let i=0;i<56;i++) c.fillRect(i*67%210,51+i*13%25,3+i%11,.5)
    sketches.set(key,canvas.toDataURL())
  }
  return '<img class="sketch" alt="'+sightings[key][1]+'" src="'+sketches.get(key)+'">'
}
