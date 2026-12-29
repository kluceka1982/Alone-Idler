import { random } from './pixels.js'
import { sprayDrift } from './wind.js'
import { amber, bolt, flax, ink, iron, layer, plank, tar, zinc } from './harbour.js'

// The waterline is y=0. Keep the two sides separate so the keeper and
// anything hauled over the bow sit between them, even during a stroke.
const seats=layer(-28,-16,13,p=>{
  const {poly,line,rect,oval}=p,r=random(317)
  poly(ink,-26,-12,-15,-14,9,-14,23,-12,24,-8,12,-5,-19,-5)
  poly('#75402e',-25,-11,-14,-13,9,-13,22,-11,21,-8,0,-6,-17,-7)
  poly('#361f27',-20,-10,-10,-11,12,-11,21,-9,16,-7,-13,-6)
  for(const x of [-17,-7,-2,7,11,18]) {
    line('#aa5d34',x,-12,x*.9,-7,1)
    line('#d68e4c',x,-12,x*.9,-7,.5)
  }
  for(const [a,y,b,v] of [[-25,-12,-14,-13.5],[-14,-13.5,9,-13.5],[9,-13.5,22,-11.5]]) {
    line('#b97340',a,y,b,v,1.25)
    line(flax,a,y,b,v,.5)
  }
  for(const x of [-11,2,14]) {
    rect(ink,x-2,-12.5,4.75,6)
    plank(p,r,x-1.5,-12.5,3.5,6,'#cb8645',true)
    rect(flax,x-1.5,-12.5,3.5,.75)
    if(p.fine) rect(tar,x,-11.5,.5,.5)
  }
  // The spare line is tucked under the bow.
  for(let i=0;i<2;i++) {
    oval('#e6ad65',-16,-11+i,2.25,1)
    oval('#603624',-16,-11+i,1.5,.5)
  }
})

const side=layer(-29,-16,19,p=>{
  const {poly,rect,line}=p,r=random(814)
  // Each strake follows the sheer and narrows towards the keel.
  const sheer=x=>-8.5-3.75*(x/26)**2
  const rows=[
    [-27,24,0,ink],[-26,23.5,.75,'#df9b53'],[-25,23,1.75,tar],
    [-24.5,22.5,2.25,'#b75931'],[-23,21,4.25,'#652e28'],
    [-22.5,20.5,4.75,'#934021'],[-21,20,6.25,'#14333d'],
    [-20,19.5,6.75,'#367879'],[-18,18,8,'#1b434e'],
  ]
  poly(ink,-25,-8,23,-8,23,-6,16,0,-16,0,-24,-6)
  for(const [a,b,depth,colour] of rows) {
    const edge=[]
    for(let x=a;x<b;x+=2) edge.push(x,sheer(x)+depth)
    edge.push(b,sheer(b)+depth)
    poly(colour,...edge,16,-.5,-16,-.5)
    const highlight=depth===.75?flax:depth===6.75?'#78b3a5':'#e59956'
    if(depth===.75 || depth===2.25 || depth===4.75 || depth===6.75) {
      for(let i=0;i<edge.length-2;i+=2)
        line(highlight,edge[i],edge[i+1],edge[i+2],edge[i+3],.5)
    }
  }
  if(p.fine) {
    for(let i=0;i<66;i++) {
      const x=r(-20,17),y=sheer(x)+r(11,23)/4
      line(i%3?'#3f192774':'#fdbe677a',x,y,x+3,y+sheer(x+3)-sheer(x),.25)
    }
    for(let x=-20;x<=20;x+=5) {
      const y=sheer(x)+3
      rect(tar,x,y,.75,1)
      rect(flax,x,y,.5,.5)
    }
  }
  poly(ink,-27,-14,-24,-14,-23,-9,-18,-2,-25,-7)
  line('#ae633a',-26,-13,-24,-8,1.75)
  line(amber,-25,-8,-19,-3,.75)
  rect(flax,-27,-14,3,.75)
  bolt(p,-25,-11)
  line(ink,23,-12,22,-7,1.5)
  line(amber,23,-12,22,-7,.75)
  // Bronze rowlock centred on the pivot used by oarPose.
  rect(iron,0,-9,4.5,3)
  rect('#be7942',.5,-8.5,3.5,1.75)
  bolt(p,2,-7.5)
  for(const x of [.25,3.25]) rect(flax,x,-10,1,2.5)
  rect('#92ccbb',-15,-.5,9,.5)
  rect('#62a5a9',8,-.5,6,.5)
})

export function boatSeats(p,x,y) {
  seats(p,x,y,55)
}

export function boatSide(p,x,y,dusk=0) {
  side(p,x,y,56)
  if(dusk) {
    p.ctx.save()
    p.ctx.globalAlpha=dusk
    for(let i=-22;i<22;i+=2) {
      const top=y-8-3.75*(i/26)**2
      p.rect('#ffdf9a',x+i,top,2,.75)
      p.rect('#ff8c5099',x+i,top+2,2,1.25)
    }
    p.ctx.restore()
  }
}

export function mooring(p,x,y,bx,by) {
  const {rect,line}=p
  rect(ink,x-25,y-1,4,5)
  rect(iron,x-26,y-2,6,2)
  rect(zinc,x-26,y-2,6,.75)
  rect(amber,x-25,y,4,1.5)
  const midX=bx-25.75,midY=(by-12+y)/2+1
  for(const [c,size] of [[tar,1.75],[flax,1]]) {
    line(c,x-23,y,midX,midY,size)
    line(c,midX,midY,bx-25,by-12,size)
  }
}

export function oar(p,x,y,stroke,held,frame,sea,chop,returning,dusk=0) {
  const {line,rect,oval,poly}=p
  const {dx,dy,handX,handY}=stroke
  const a=x+2,b=y-8
  // Offsets across the blade stay perpendicular to the shaft as it swings.
  const length=Math.hypot(dx,dy)
  const point=(t,w)=>[a+t*dx-w*dy/length,b+t*dy+w*dx/length]
  line(ink,...point(-.7,0),...point(.86,0),2.5)
  line('#ad5d31',...point(-.68,0),...point(.8,0),1.75)
  line(flax,...point(-.68,0),...point(.8,0),.75)
  poly(ink,...point(.5,1),...point(.68,-1),...point(1,-1.25),...point(1,3.75),...point(.68,3.25))
  poly('#c6773c',...point(.52,1),...point(.7,-.25),...point(.96,-.5),...point(.96,3),...point(.7,2.5))
  line('#ffe19b',...point(.6,.5),...point(.94,-.25),.5)
  line('#773725',...point(.67,1.5),...point(.94,2),.75)
  line('#24505a',...point(.87,-.25),...point(.87,2.75),1)
  if(dusk) {
    p.ctx.save()
    p.ctx.globalAlpha=dusk
    const glint=.75+(held?.1*Math.sin(frame.time*2.4):0)
    poly('#ff905ba6',...point(.57,.5),...point(.95,-.5),...point(.95,3),...point(.7,2.5))
    line('#fff0bc',...point(glint,0),...point(glint+.08,2.5),1.25)
    line('#ffce8b',...point(-.54,0),...point(.5,0),.75)
    p.ctx.restore()
  }
  rect(iron,a-.5,b+.75,3,1.5)
  rect(flax,a,b+1,2,.75)
  if(held) {
    const u=x+3+handX,v=y-6+handY
    oval(ink,u,v,2,2)
    oval('#cf8555',u,v,1,1)
    if(p.fine) p.fine.oval('#cf8555',u,v,1.75,1.25)
    rect(flax,u-1,v-1,2)
  }
  if(!held) return
  // The blade enters on the rising cosine and lifts clear half a turn
  // later. Leave the last ripple at the exit point as the oar swings back.
  const phase=(frame.time*2.4+Math.PI/2)%(2*Math.PI)
  const dir=returning?-1:1
  const water=y+5
  p.ctx.save()
  if(phase<Math.PI) {
    p.ctx.globalAlpha=sea.foam*(.64+.3*chop)
    rect('#a4d5d3',a+dx-2,water,7,.75)
    rect('#e3f7de',a+dx,water,2,.5)
    const age=phase/Math.PI
    const drift=sprayDrift(frame,phase/2.4,sea.drift)
    for(let i=0;i<4;i++) {
      const u=age*(1.9+i*.32)
      if(u>=1) continue
      const lift=4*u*(1-u)*(2+i+chop*3)
      rect('#d9f9ee',a+16-dir*9+u*((i-1.5)*4+drift*5),water-lift,p.fine?.75:1,.75)
    }
  } else {
    const age=phase/Math.PI-1
    const centre=a+16+dir*(9+age*7)
    p.ctx.globalAlpha=sea.foam*(1-age)*(.88-.38*chop)
    for(const side of [-1,1]) {
      rect('#a4d5d3',centre+side*(2+age*7)-2,water+age,4,.75)
      rect('#e3f7de',centre+side*(1+age*4)-1,water+2*age,2,.5)
    }
  }
  p.ctx.restore()
}
