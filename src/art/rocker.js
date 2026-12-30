import { ink } from './roomKeeper.js'
import { roomGrid } from './roomArt.js'
import { surface } from './pixels.js'

const shade='#4b2327', oak='#8c4026', amber='#bc6030', gold='#ef9a48', glint='#ffdb87'

// Each side has its own runner. Depth increases towards the bed, so the
// front feet and both upturned toes are to the left of the rear feet.
const sides=[-29,32]
const lowPoint=-6, curvature=.021, floor=12
const railY=x=>floor-7-curvature*(x-lowPoint)**2

function runner(p,centre) {
  const {rect,oval}=p
  const step=p.density===4?.25:1
  for(let i=-23;i<=24;i+=step) {
    const x=centre+i,y=railY(i)
    const round=Math.max(0,Math.abs(i-.5)-20)
    rect(ink,x,y-1+round*.6,step,8-round*2)
    if(round>=3) continue
    rect(shade,x,y+round*.5,step,6-round*1.5)
    if(round>=2) continue
    rect(oak,x,y,step,4)
    rect(amber,x,y,step,2)
    rect(i<-12?glint:gold,x,y,step,1)
    if(step<1) {
      rect('#d57939',x,y+2.25+.5*Math.sin(i*.27),step,.5)
      rect('#682d24',x,y+4+.5*Math.cos(i*.32),step,.5)
    }
  }
  for(const i of [-10,10]) {
    const y=railY(i)+3
    oval(shade,centre+i,y,1)
    if(p.density===4) {
      oval(amber,centre+i,y,.75)
      rect(glint,centre+i-.5,y-.5,.75,.5)
    } else rect(gold,centre+i-1,y-1)
  }
}

// Lathe-turned shafts with a narrow strip of firelight on the left.
function post(p,x,top,bottom,r) {
  const {rect,oval}=p
  const h=bottom-top
  rect(ink,x-r-1,top,2*r+2,h)
  rect(shade,x-r,top,2*r,h)
  rect(oak,x-r,top,2*r-1,h)
  rect(amber,x-r,top,r,h)
  if(p.density===4) {
    rect(gold,x-r+.5,top,.5,h)
    rect('#713020',x+.25,top,.5,h)
    rect('#d97a36',x-r+1,top+h*.2,.25,h*.45)
    if(r===3) {
      const mid=top+h/2
      oval('#653022',x,mid,1,Math.round(h/5))
      oval(amber,x-.25,mid,.5,Math.round(h/5)-1)
      rect(gold,x-.5,mid-2,.5,3)
    }
  }
  const inset=h>40?11:4
  for(const y of [top+inset,bottom-inset]) {
    oval(ink,x,y,r+1,3)
    oval(shade,x,y,r,2)
    oval(amber,x-1,y-1,r-1,1)
    rect(gold,x-r+1,y-2,r,1)
    if(p.density===4) {
      rect(glint,x-r+1,y-2,.75,.75)
      rect('#351b23',x-r,y+2,r*2,.5)
      rect(amber,x-r,y+2.5,r*2-1,.5)
    }
  }
}

function stretcher({rect}) {
  rect(ink,-38,-14,61,5)
  rect(oak,-38,-13,61,3)
  rect(amber,-38,-13,61,1)
}

function legs(p,x) {
  const {line}=p
  const back=railY(10),front=railY(-10)
  post(p,x+10,-37,back,3)
  line(ink,x-10,front-17,x+9,back-18,5)
  line(oak,x-9,front-16,x+9,back-17,3)
  line(amber,x-9,front-16,x+9,back-17)
  post(p,x-10,-30,front,3)
}

function backrest(p) {
  const {rect,oval,poly,line}=p
  for(let x=-11;x<=29;x+=10) post(p,x,-94,-41,2)
  for(const x of [-21,39]) {
    post(p,x,-99,-39,3)
    oval(ink,x,-102,5,6)
    oval(shade,x,-102,4,5)
    oval(amber,x-1,-103,3,3)
    oval(gold,x-2,-104,2,2)
    rect(glint,x-2,-105,1,2)
    rect(ink,x-5,-98,10,3)
    rect(amber,x-4,-98,8,2)
    rect(gold,x-4,-98,5,1)
    if(p.density===4) {
      line('#ffefb0',x-3,-103,x-1.5,-105,.5)
      line(oak,x,-100,x+2,-102,.5)
      rect(glint,x-3,-98,2,.5)
    }
  }
  // Arched crest rail and a compass rose inlaid between two grooves.
  poly(ink,-19,-98,-9,-101,1,-105,9,-106,17,-105,27,-101,37,-98,37,-87,9,-90,-19,-87)
  poly(shade,-18,-97,2,-104,9,-105,16,-104,36,-97,36,-88,9,-91,-18,-88)
  poly(oak,-18,-97,2,-104,9,-105,16,-104,36,-97,36,-91,9,-93,-18,-91)
  for(const d of [-1,1]) {
    line(gold,9,-104,9+d*7,-103)
    line(amber,9+d*7,-103,9+d*26,-96)
    line(shade,9+d*8,-96,9+d*24,-94)
    line(amber,9+d*8,-95,9+d*24,-93)
    if(p.density===4) {
      line(glint,9+d*7,-103,9+d*22,-97.5,.5)
      line('#bf6630',9+d*7,-100,9+d*18,-96.5,.5)
      line(amber,9+d*7,-91.5,9+d*26,-90,.5)
    }
  }
  oval(shade,9,-97,7,6)
  poly(gold,9,-103,11,-99,17,-97,11,-96,9,-91,7,-96,1,-97,7,-99)
  poly(glint,9,-103,9,-97,1,-97,7,-99)
  poly(amber,9,-97,17,-97,11,-96,9,-91)
  rect(glint,8,-98,2,2)
  if(p.density===4) {
    for(let x=-11;x<=29;x+=10) {
      for(const y of [-80,-56]) {
        rect(shade,x-2,y,4,1)
        rect(gold,x-2,y+.75,2.5,.5)
      }
      line('#df7936',x-.75,-76,x-.5,-63,.5)
      line('#562528',x+.5,-69,x+.5,-57,.5)
    }
  }
}

function seat(p) {
  const {rect,line,poly,oval}=p
  poly(ink,-43,-32,-23,-46,43,-46,46,-37,26,-23,-42,-23)
  poly(shade,25,-30,44,-43,44,-38,25,-25)
  rect(oak,-41,-30,66,5)
  rect(amber,-41,-30,66,2)
  rect(gold,-41,-30,66,1)
  for(const x of [-39,22]) {
    oval(shade,x,-28,2)
    oval(gold,x,-28,1)
    if(p.density===4) rect(glint,x-.5,-28.75,.75,.75)
  }
  poly(ink,-40,-36,-23,-48,38,-48,40,-41,24,-30,-40,-30)
  poly('#173242',-39,-36,-22,-47,37,-47,38,-42,23,-31,-39,-31)
  poly('#2a5960',-38,-36,-21,-46,37,-46,23,-32,-38,-32)
  poly('#438383',-38,-36,-23,-45,35,-45,22,-36)
  poly('#61a293',-37,-36,-24,-44,-13,-43,1,-44,31,-44,21,-37,-16,-38)
  line('#aed099',-37,-36,22,-36)
  line('#81b392',22,-36,36,-45)
  for(let x=-18;x<=22;x+=10) {
    oval('#326565',x,-41,2,1)
    rect('#a9c797',x-1,-41,1,1)
  }
  if(p.density===4) {
    for(let x=-37;x<22;x+=2) {
      line('#67988a',x,-34,x+.75,-34.5,.5)
      line('#72ab973d',x,-37,x+9,-43,.5)
    }
    line('#602422',-35,-26.5,18,-27,.5)
    line('#c86835',-34,-26,4,-26,.5)
    line(amber,27,-28,43,-39,.5)
  }
}

function armrest(p,x) {
  const {poly,line,oval,rect}=p
  post(p,x-10,-48,-30,3)
  poly(ink,x-16,-49,x+6,-62,x+14,-61,x+14,-55,x-8,-42,x-16,-43)
  poly(shade,x-15,-49,x+7,-61,x+13,-60,x+13,-56,x-8,-43,x-15,-44)
  poly(oak,x-15,-49,x+7,-61,x+13,-60,x-8,-46,x-15,-46)
  poly(amber,x-15,-49,x+6,-61,x+12,-60,x-9,-48)
  line(gold,x-15,-49,x+6,-61)
  oval(ink,x-12,-47,6,5)
  oval(shade,x-12,-47,5,4)
  oval(amber,x-13,-48,4,3)
  oval(oak,x-12,-47,3,2)
  line(gold,x-16,-49,x-13,-51)
  rect(gold,x-14,-48,3,1)
  if(p.density===4) {
    line('#e1883d',x-7,-50,x+11,-60,.5)
    line('#ee9144',x-10,-50,x+3,-57,.5)
    line('#904523',x-10,-49.25,x+3,-56.5,.5)
    line('#d57836',x-6,-48,x+12,-58,.5)
    line('#6a3024',x-6,-47,x+11,-57,.5)
    line(glint,x-15,-49.5,x-12,-51,.5)
    line(amber,x-11,-48,x-11,-46,.5)
    line(amber,x-11,-46,x-14,-46,.5)
    rect(glint,x-14,-48,1,.75)
  }
}

// In the bedroom a unit of depth projects to the right and up. Rotate only
// depth and height, leaving the transverse axis (the width of the seat) fixed.
const run=.72, rise=.36
const arc=t=>(t*Math.hypot(1,t)+Math.asinh(t))/2

export function rockerRoll(swing) {
  const angle=.105*swing, cos=Math.cos(angle), sin=Math.sin(angle)
  // Convert the side profile from the drawing to depth and height, pitch
  // it as a rigid body, then project it back into the same view.
  const a=cos-rise*sin, b=(1+rise*rise)*sin/run, c=-run*sin, d=cos+rise*sin

  // On each fixed runner y = floor - curvature * x². Its lowest point
  // after projection is where b - 2*d*curvature*x vanishes. Roll by the
  // corresponding arc length and put that point on the same floor line.
  const offset=b/(2*d*curvature), drop=curvature*offset**2
  const k=2*run*curvature
  const travel=(arc(k*offset-rise)+arc(rise))/(k*Math.hypot(1,rise))
  const dx=travel-a*offset+c*drop-c*floor
  const dy=floor-b*offset-d*(floor-drop)
  const contacts=sides.map(x=>[x+lowPoint+travel,floor])

  // A side has varying depth along x. Across the chair, points at a given
  // height share one depth, so neither the seat nor the shoulders bank.
  function side(x) {
    const origin=x+lowPoint
    return [a,b,c,d,dx+(1-a)*origin,dy-b*origin]
  }
  function across(depth,slope=0) {
    return [1,0,c+(a-1)*slope,d+b*slope,dx+(a-1)*depth,dy+b*depth]
  }
  return {contacts,side,across}
}

// Keep the same paint order for the workshop icon and the animated chair.
// Depth is measured along a runner in drawing pixels from its resting contact.
const [far,near]=sides
const parts=[
  {paint:stretcher, bounds:[-40,-16,66,9], plane:r=>r.across(-4)},
  {paint:p=>{ legs(p,far); runner(p,far) }, bounds:[-55,-39,52,54], plane:r=>r.side(far)},
  {paint:p=>legs(p,near), bounds:[16,-39,34,48], plane:r=>r.side(near)},
  {paint:backrest, bounds:[-28,-111,75,74], plane:r=>r.across(14)},
  // The cushion recedes from the front rail at y=-30 to the back at y=-48.
  {paint:seat, bounds:[-45,-50,94,30], plane:r=>r.across(-34,-1)},
  {paint:p=>armrest(p,far), bounds:[-50,-64,38,38], plane:r=>r.side(far)},
  // The keeper's shoulders are against the back, his feet past the front rail.
  {bounds:[-48,-118,90,138], plane:r=>r.across(-16,-.26)},
  {paint:p=>armrest(p,near), bounds:[11,-64,38,38], plane:r=>r.side(near)},
  {paint:p=>runner(p,near), bounds:[6,-18,53,33], plane:r=>r.side(near)},
]

export function rocker(p,occupant) {
  for(const {paint} of parts) {
    if(paint) paint(p)
    else if(occupant) occupant(p)
  }
}

export function createRocker() {
  const buffers=[]
  return (p,swing,occupant)=>{
    const roll=rockerRoll(swing)
    p.oval('#110d2099',-3,8,51,7)
    for(const [x,y] of roll.contacts) p.oval('#0a0c1acc',x,y-1,13,2)
    if(!swing) return rocker(p,occupant)

    const n=p.density??1
    // Cache the wooden parts at native resolution. Only the keeper changes.
    const layers=buffers[n]??=parts.map(({bounds:[x,y,w,h],paint})=>{
      const q=n===4?roomGrid(w,h):surface(w,h)
      q.ctx.translate(-x*n,-y*n)
      paint?.(q)
      return q
    })
    for(const [i,part] of parts.entries()) {
      const q=layers[i], [x,y]=part.bounds
      const plane=part.plane(roll)
      if(!part.paint) {
        if(!occupant) continue
        q.ctx.clearRect(x*n,y*n,q.canvas.width,q.canvas.height)
        occupant(q,plane)
      }
      const [a,b,c,d,dx,dy]=plane
      p.ctx.save()
      p.ctx.transform(a,b,c,d,dx*n,dy*n)
      p.ctx.drawImage(q.canvas,x*n,y*n)
      p.ctx.restore()
    }
  }
}
