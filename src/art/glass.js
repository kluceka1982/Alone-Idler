import { random } from './pixels.js'

// Each run starts with a bead held to the glass and a smaller one below it.
// Solve the collision from scene time so a hidden room needs no particle ticks.
export function dropsAt(run,time) {
  const {start,lower,bottom,period,offset}=run
  const age=(time+offset)%period
  const released=Math.max(0,age-period*0.47)
  const contact=Math.sqrt((lower-start-1)/18)
  const joined=released>=contact
  const after=Math.max(0,released-contact)
  const y=start+18*released**2+(joined?1+25*after**2:0)
  const volume=Math.min(1,age/(period*0.47))
  const small=Math.min(1,Math.max(0,age-0.7))
  return {
    y, mass:volume+(joined?small:0), satellite:joined?0:small,
    trail:Math.max(start,y-12), end:Math.min(bottom,y),
  }
}

export function createGlassRain({width,height,cols,rows}) {
  const runs=[]
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
    const rand=random(721+row*7919+col*137)
    const top=Math.round(row*height/rows)+(row?3:0)
    const bottom=Math.round((row+1)*height/rows)-1
    const left=Math.round(col*width/cols)+3
    const right=Math.round((col+1)*width/cols)-4
    const count=Math.ceil((right-left)/9)
    for(let i=0;i<count;i++) {
      const x=left+Math.round((i+rand(15,85)/100)*(right-left)/count)
      const start=rand(top+2,bottom-13)
      const lower=rand(start+6,bottom-3)
      runs.push({x,start,lower,bottom,dx:rand(-1,1),period:rand(48,96)/10,offset:rand(0,999)/10})
    }
  }
  return ({ctx,rect},time,rain,step=1)=>{
    function bead(x,y,mass) {
      ctx.globalAlpha=Math.min(1,1.4*Math.sqrt(rain))*Math.min(1,mass*3)
      mass*=rain
      if(mass<0.6) {
        rect('#cfefffaa',x,y)
        return
      }
      const large=mass>1
      rect('#102642a6',x,y-1,2,2)
      if(large) {
        rect('#284667bc',x-1,y-2,3,3)
        rect('#c2eaffac',x-1,y-2,1,2)
        rect('#dbf6ff',x,y-3)
      }
      rect('#e6faffcf',x,y-1)
      rect('#86afd1',x+1,y)
    }
    for(let i=0;i<runs.length;i+=step) {
      const run=runs[i]
      const {x,bottom,lower,dx}=run
      const {y,mass,satellite,trail,end}=dropsAt(run,time)
      if(trail>=bottom) continue
      if(end>trail) {
        ctx.globalAlpha=rain**2*Math.min(1,(bottom-trail)/8)
        rect('#bde6fc55',x,trail,1,end-trail)
      }
      if(satellite) bead(x+dx,lower,satellite)
      if(y<=bottom) bead(x,y,mass)
    }
    ctx.globalAlpha=1
  }
}
