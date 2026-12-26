import { sightings } from '../game/lantern.js'
import { pennant } from './navigation.js'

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
    const tip=Math.sin(t*4+n)*2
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
        bird((20+i)*Math.cos(angle),-19+7*Math.sin(angle)+2*Math.sin(i+t),i,sail)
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
