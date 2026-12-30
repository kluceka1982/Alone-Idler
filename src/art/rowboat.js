import { random } from './pixels.js'
import { sprayDrift } from './wind.js'
import { amber, bolt, flax, ink, iron, layer, plank, tar, zinc } from './harbour.js'
import { timber } from './architecture.js'

const teal='#356967',copper='#c87a3b',cream='#fff0b0'
const sheer=x=>-8.5-3.75*(x/26)**2

// Keep the ribs visible above the first strakes. The last two planks
// follow the same curve as the gunwale of the finished boat.
const frame=layer(-28,-16,18,({fine:p},stage)=>{
  const {line,rect}=p
  for(const d of [-1,1]) {
    timber(p,16*d,-1,24*d,-12,1.75)
    timber(p,18*d,-2,13*d,-5,1.25)
  }
  timber(p,-17,-1,17,-1,1.5)
  for(let x=-18;x<=18;x+=6) {
    const top=sheer(x)-1
    timber(p,x*.82,-1,x,top,1.25)
    rect(flax,x-.5,top,1,.5)
    bolt(p,x*.82,-1)
  }
  for(let i=0;i<2*(stage-2);i++) {
    const end=18+i*1.5
    for(let x=-end;x<end;x++) {
      const y=(sheer(x)+8.5)*(.4+i*.2)-2.5-i*2
      rect(ink,x,y,1,2.5)
      rect(i%2?'#b4572b':'#8c412b',x,y+.5,1,1.5)
      rect(i===3?flax:amber,x,y+.5,1,.5)
      if(x%3===0) line(tar,x,y+1.5,x+1,y+1.5,.25)
    }
    for(let x=-18;x<=18;x+=6) {
      const a=x*(.84+i*.05)
      bolt(p,a,(sheer(a)+8.5)*(.4+i*.2)-1.25-i*2)
    }
  }
})

export function hullFrame(p,x,y,stage) {
  frame(p,x,y,56,stage)
}

// The waterline is y=0. Keep the two sides separate so the keeper and
// anything hauled over the bow sit between them, even during a stroke.
const seats=layer(-28,-16,13,p=>{
  const {poly,line,rect,oval}=p,r=random(317)
  poly(ink,-26,-12,-15,-14,9,-14,23,-12,24,-8,12,-5,-19,-5)
  poly('#75402e',-25,-11,-14,-13,9,-13,22,-11,21,-8,0,-6,-17,-7)
  poly('#361f27',-20,-10,-10,-11,12,-11,21,-9,16,-7,-13,-6)
  for(const y of [-12,-10]) {
    rect('#91432b',-16,y,33,1.25)
    rect('#d3834488',-16,y,33,.5)
  }
  for(const x of [-17,-7,-2,7,11,18]) {
    line(ink,x-.5,-12,x*.9-.5,-7,2)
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
    if(p.fine) {
      rect('#f1b269',x-1.25,-11.75,.5,4)
      rect('#77432b',x+.75,-11.75,.25,3.5)
      bolt(p,x+.25,-11.25)
    }
  }
  // Spare line tucked into the bow, with a binding across the turns.
  for(let i=0;i<3;i++) {
    const y=-10.25-i*1.25
    oval(ink,-16.75,y,3.25,1.5)
    oval(i===2?flax:amber,-16.75,y,2.75,1)
    oval('#673124',-16.75,y,1.75,.5)
  }
  rect(tar,-17.5,-12,1.75,2.75)
  rect('#eed295',-17,-12,.75,2.75)
  // A pair of knees brace the transom.
  poly(ink,16,-12.75,23,-12,22,-8)
  poly(teal,17.5,-12.25,22,-11.75,21.5,-9.25)
  bolt(p,20.5,-11)
})

function bowStar({poly,rect}) {
  const x=-17.5,y=sheer(x)+3.5
  for(const [colour,r] of [[ink,3.5],[copper,3],['#163b44',2.5]]) {
    poly(colour,x-r,y,x,y-r,x+r,y,x,y+r)
  }
  poly(flax,x-1.75,y,x-.5,y-.5,x,y-2,x+.5,y-.5,x+1.75,y,x+.5,y+.5,x,y+2,x-.5,y+.5)
  rect(cream,x-.25,y-.5,.75,.75)
}

const side=layer(-29,-16,19,p=>{
  const {poly,rect,line}=p,r=random(814)
  // Each strake follows the sheer and narrows towards the keel.
  const rows=[
    [-27,24,0,ink],[-26,23.5,.75,'#cd7840',flax],[-25,23,1.75,ink],
    [-24.5,22.5,2.25,teal,'#8dc1aa'],[-24,22,3.75,tar],
    [-23.75,21.75,4.25,'#b75d31','#ffb35b'],[-22.5,21,5.75,'#59252a'],
    [-22,20.5,6.25,'#894028','#dd8343'],[-20,19.5,7.5,'#12313a'],
    [-19,18.75,8,'#28525c','#6eb1a6'],
  ]
  poly(ink,-25,-8,23,-8,23,-6,16,0,-16,0,-24,-6)
  for(const [a,b,depth,colour,highlight] of rows) {
    const edge=[]
    for(let x=a;x<b;x+=2) edge.push(x,sheer(x)+depth)
    edge.push(b,sheer(b)+depth)
    poly(colour,...edge,16,-.5,-16,-.5)
    if(highlight) {
      for(let i=0;i<edge.length-2;i+=2)
        line(highlight,edge[i],edge[i+1],edge[i+2],edge[i+3],.5)
    }
  }
  if(p.fine) {
    for(let i=0;i<66;i++) {
      const x=r(-20,17),y=sheer(x)+r(18,28)/4
      line(i%3?'#3f192774':'#fdbe677a',x,y,x+3,y+sheer(x+3)-sheer(x),.25)
    }
    for(let x=-13;x<=18;x+=5) {
      const y=sheer(x)
      bolt(p,x,y+3)
      rect(tar,x,y+5,.75,.75)
      rect(flax,x,y+5,.5,.25)
    }
  }
  poly(ink,-27,-14,-24,-14,-23,-9,-18,-2,-25,-7)
  line(copper,-26,-13,-24,-8,1.75)
  line(flax,-26,-13,-24,-8,.5)
  line(amber,-24.75,-8,-19,-3,.75)
  rect(flax,-27,-14,3,.75)
  bolt(p,-25,-11)
  bowStar(p)
  poly(ink,20,-12,24,-13,23,-7,19,-2)
  poly(teal,20.5,-11.25,22.5,-12,21.5,-7.5,20.25,-6)
  line(copper,22.25,-11.75,21.5,-7,1.25)
  line(amber,22,-7,19,-3,.75)
  rect(flax,21,-12.25,3,.5)
  bolt(p,22,-10)
  // Bronze rowlock centred on the pivot used by oarPose.
  rect(ink,-.75,-9,6,4)
  rect(copper,-.25,-8.5,5,3)
  rect(flax,0,-8.5,4.5,.5)
  for(const x of [.75,3.75]) {
    rect(ink,x-.75,-10.25,1.5,2.75)
    rect(flax,x-.5,-10,.75,2.5)
    bolt(p,x,-6.75)
  }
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
      const top=y+sheer(i)+.5
      p.rect('#ffdf9a',x+i,top,2,.75)
      p.rect('#ff8c5099',x+i,top+2,2,1.25)
    }
    p.ctx.restore()
  }
}

export function mooring(p,x,y,bx,by) {
  const {rect,line}=p
  // Iron cleat with two horns above the edge of the deck.
  rect(ink,x-26,y,6,3)
  rect(iron,x-25.5,y+.5,5,1.75)
  rect(ink,x-25,y-3,4,4)
  rect(ink,x-27.5,y-3.5,9,2)
  rect(zinc,x-27,y-3,8,.75)
  rect('#c2cbb5',x-26.75,y-3,4,.5)
  for(const d of [-1,1]) {
    line(amber,x-25,y-1+d*.5,x-21.75,y-1-d*.5,1)
    line(flax,x-25,y-1+d*.5,x-21.75,y-1-d*.5,.5)
  }
  // The line bows out at high tide and straightens as the boat drops.
  const drop=by-y-12,step=p.fine?.25:1
  const slack=Math.max(.5,3-drop*.17)
  for(let i=0;i<drop;i+=step) {
    const t=i/drop,u=x-23+(bx-x-2)*t-4*t*(1-t)*slack
    rect(ink,u-1,y+i,2,step)
    rect(i%1.5<.5?'#ae6735':flax,u-.5,y+i,1,step)
    if(p.fine) rect('#e6a658',u-.5+i%1.5*.5,y+i,.5,step)
  }
}

export function oar(p,x,y,stroke,held,frame,sea,chop,returning,dusk=0) {
  const {line,rect,oval,poly}=p
  const {dx,dy,handX,handY}=stroke
  const a=x+2,b=y-8
  // Offsets across the blade stay perpendicular to the shaft as it swings.
  const length=Math.hypot(dx,dy)
  const point=(t,w)=>[a+t*dx-w*dy/length,b+t*dy+w*dx/length]
  const band=(colour,t,u,w)=>poly(colour,...point(t,-w),...point(u,-w),...point(u,w),...point(t,w))
  band(ink,-.7,.86,1.25)
  band('#a9512e',-.68,.8,.75)
  line(flax,...point(-.66,-.5),...point(.66,-.5),.5)
  // Leather grip and brass collars either side of the pivot.
  band('#58312b',-.66,-.39,.9)
  band(iron,-.12,.15,1.25)
  for(const u of [-.67,-.42,-.12,.1]) band(amber,u,u+.055,1)
  if(p.fine) for(const u of [-.59,-.53,-.47])
    line('#d68e4a',...point(u,-.75),...point(u+.04,.5),.25)
  poly(ink,...point(.44,0),...point(.65,-2.25),...point(.95,-2.75),
    ...point(1,-2),...point(1,2),...point(.95,2.75),...point(.65,2.25))
  poly('#c6773c',...point(.49,0),...point(.68,-1.5),...point(.955,-2),
    ...point(.955,2),...point(.68,1.5))
  line('#ffe19b',...point(.55,-.5),...point(.93,-1.75),.5)
  line('#773725',...point(.62,.25),...point(.94,.75),.5)
  band('#193044',.77,.94,2)
  band(teal,.8,.92,1.75)
  band(flax,.82,.85,1.75)
  band(amber,.94,.97,1.75)
  if(dusk) {
    p.ctx.save()
    p.ctx.globalAlpha=dusk
    const glint=.75+(held?.1*Math.sin(frame.time*2.4):0)
    poly('#ff905ba6',...point(.57,0),...point(.95,-2),...point(.95,2),...point(.7,1.5))
    line('#fff0bc',...point(glint,-1.5),...point(glint+.08,1),.75)
    line('#ffce8b',...point(-.54,-.5),...point(.5,-.5),.5)
    p.ctx.restore()
  }
  oval(ink,a,b,1.5)
  oval(copper,a,b,1)
  rect(cream,a-.5,b-.75,1,.75)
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
