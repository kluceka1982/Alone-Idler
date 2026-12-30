import { random, surface, weatherSurface } from './pixels.js'
import { snowCrystal } from './particles.js'
import { wickFlame } from './candlelight.js'
import { wrap } from './wind.js'

// Keep the centre of the pane clear for the green bearings. The lower
// study looks into the bank, the bedroom looks across its top.
export function fogGlass(p,{width:w,height:h,cols},{fog,lowFog,sky,wicks,time=0},study,reflection) {
  const {ctx,rect,oval,line}=p
  const top=study ? .38-.65*lowFog : .42+.36*lowFog
  ctx.globalAlpha=fog*(.28+sky.daylight*.5)
  rect(p.gradient(h*top,h,[[0,'#ccdee700'],[.7,'#c4dbe3ce'],[1,'#e1eff4']]),0,0,w,h)
  if(p.fine) {
    const mist=random(614)
    for(let i=0;i<w;i++) {
      const x=mist(0,w),y=mist(Math.max(0,Math.floor(top*h)),h)
      const radius=mist(1,4)*.25
      p.fine.oval('#97b9d355',x,y,radius,radius*1.5)
      p.fine.rect('#effbffa6',x-.25,y-radius,.5,.25)
    }
  }
  if(study) {
    ctx.globalAlpha=fog**2*(1-sky.daylight)*.55*(wicks?.study.brightness??1)
    const x=w*(1-.58/cols),y=h*.74
    p.glow(x,y,30,'#ffb74ead')
    if(p.fine) {
      // Mirror the same flicker as the desk lamp across the glazing.
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(-1,1)
      wickFlame(p.fine,0,6,15,time)
      for(const s of [-1,1]) {
        line('#ffe5a0',s*4,-10,s*6,-4,.5)
        line('#ffe5a0',s*6,-4,s*6,5,.75)
        line('#ffc664',s*6,5,s*4,9,.5)
        rect('#ffefbf',s*5,-3+Math.sin(time*4),.25,4)
      }
      oval('#efb261',0,-11,5.5,.75)
      oval('#ffb655',0,10,7,1)
      rect('#fff8bf',-4,9.5,6,.5)
      ctx.restore()
    } else {
      oval('#ffc460',x,y,4,8)
      oval('#fff1aa',x,y+1,2,5)
      for(const s of [-1,1]) line('#ffe5a0',x+s*6,y-9,x+s*6,y+8)
      rect('#efb261',x-6,y-11,13,2)
      rect('#ffb655',x-7,y+10,15,2)
    }
    if(reflection) {
      ctx.save()
      ctx.globalAlpha*=.66
      ctx.globalCompositeOperation='multiply'
      ctx.translate(w*.26+31,h-67)
      ctx.scale(-.68,.68)
      ctx.drawImage(reflection,0,0,152,180)
      ctx.restore()
    }
  }
  ctx.globalAlpha=1
}

// Each crystal grows from a fixed corner. Shorten its branches from the
// tips on warm afternoons, leaving the central bearings visible.
function iceFlowers(p,{width,height,cols,rows},cold) {
  const {ctx,rect,line}=p.fine??p
  const rand=random(7201)
  ctx.clearRect(0,0,width,height)
  for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
    const left=Math.round(col*width/cols)+(col?2:0)
    const right=Math.round((col+1)*width/cols)-(col===cols-1?1:3)
    const top=Math.round(row*height/rows)+(row?3:0)
    const bottom=Math.round((row+1)*height/rows)-1
    for(const sx of [-1,1]) for(const sy of [-1,1]) {
      const x=sx===1?left:right, y=sy===1?top:bottom
      const rim=(x===0 || x===width-1 || y===0 || y===height-1)
      const size=Math.min(24,(right-left)*0.63,(bottom-top)*0.56)
      const reach=size*(rim?1:0.54)*rand(45,100)/100
      p.glow(x,y,reach+5,rim?'#aed9ecac':'#add7e861')
      for(let i=0;i<reach;i++) {
        const depth=rand(1,4)*(1-i/reach)
        rect('#d3f0fc75',x+sx*i,y,1,sy*depth)
        rect('#d3f0fc75',x,y+sy*i,sx*depth,p.fine ? .5 : 1)
      }
      if(!rim && rand()) continue
      const angle=rand(25,65)*Math.PI/180
      const dx=sx*Math.cos(angle), dy=sy*Math.sin(angle)
      const length=reach*cold
      line('#e1faff',x,y,x+dx*length,y+dy*length,p.fine ? .5 : 1)
      for(let j=2;j<length;j+=3) {
        const a=x+dx*j, b=y+dy*j
        const tip=Math.min(j*0.68,(length-j)*0.72)
        for(const sign of [-1,1]) {
          const u=dx-sign*dy*0.65, v=dy+sign*dx*0.65
          line('#e8fcffcc',a,b,a+u*tip,b+v*tip)
          if(p.fine && tip>1) {
            for(let k=1;k<tip;k+=.75) {
              const s=a+u*k,t=b+v*k,n=Math.min(1.5,tip-k)
              line('#e1fcffaa',s,t,s+dx*n,t+dy*n)
              line('#b3e8ffb0',s,t,s-sign*dy*n*.65,t+sign*dx*n*.65,.25)
              rect('#ffffff',s,t,.5,.5)
            }
          }
          if(tip>3) rect('#f6ffff',a+u*tip,b+v*tip)
        }
      }
    }
  }
}

export function createWinterGlass(pane) {
  const {width,height}=pane
  let ice,last
  return (p,{frost,snow,time,driftTime,particleStep=1})=>{
    if(snow) {
      // Nearby flakes pass between the reframed sea and the glass itself.
      const rand=random(634)
      for(let i=0;i<width*height/820;i++) {
        const speed=rand(19,38), phase=rand(0,628)/100
        const y=(rand(0,height)+time*speed)%(height+6)-3
        const x=wrap(rand(0,width)+driftTime*speed*0.57+6*Math.sin(phase+time),width)
        if(i%particleStep) continue
        p.ctx.globalAlpha=Math.sqrt(snow)*(0.74+0.16*Math.sin(phase+time))
        if(p.fine) snowCrystal(p.fine,x,y,2,i%3===0,'#f5fcff',phase+time*.38)
        else p.rect('#f5fcff',x,y,2,2)
        if(!p.fine && i%3===0) {
          p.rect('#f2faff',x-1,y,4)
          p.rect('#f2faff',x,y-1,1,4)
        }
      }
    }
    if(frost) {
      ice??=p.fine?weatherSurface(width,height):surface(width,height)
      const cold=Math.round(Math.sqrt(frost)*48)/48
      if(cold!==last) iceFlowers(ice,pane,cold)
      last=cold
      p.ctx.globalAlpha=Math.sqrt(frost)
      p.ctx.drawImage(ice.canvas,0,0,width,height)
    }
    p.ctx.globalAlpha=1
  }
}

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
  return ({ctx,rect,fine},time,rain,step=1,residue=0)=>{
    function bead(x,y,mass) {
      ctx.globalAlpha=Math.min(1,1.4*Math.sqrt(rain))*Math.min(1,mass*3)
      mass*=rain
      if(fine) {
        const r=Math.min(1.25,Math.sqrt(mass)*.9)
        const center=y-r
        fine.oval('#0a203caa',x,center,r,r*1.35)
        fine.oval('#78b5d77f',x,center-.25,r*.78,r)
        fine.rect('#c1eeff',x-r*.6,center+r*.6,r*1.4,.25)
        fine.rect('#f3fcff',x-r*.55,center-r*.75,.5,.5)
        fine.rect('#548fbca6',x+r*.5,center-r*.5,.25,r)
        fine.rect('#f4ffff',x,center+r,.5,.25)
        if(r>.7) fine.rect('#ccefff99',x-r*.8,center-.25,.25,r*.65)
        if(mass>1) fine.rect('#d4f7ff',x+r*.5,center,.25,.75)
        return
      }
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
      // The last beads cling to the same tracks without restarting a run.
      if(residue && i%3===0) {
        const length=Math.min(9,lower-run.start)*residue
        ctx.globalAlpha=residue*.54
        rect('#bde6fc88',x,lower-length,fine?.5:1,length)
        rect('#cfefff',x,lower,1,1)
        if(fine) fine.rect('#f3fcff',x,lower,.5,.5)
      }
      if(!rain) continue
      const {y,mass,satellite,trail,end}=dropsAt(run,time)
      if(trail>=bottom) continue
      if(end>trail) {
        ctx.globalAlpha=rain**2*Math.min(1,(bottom-trail)/8)
        if(fine) {
          fine.rect('#193e5d52',x-.5,trail,1,end-trail)
          fine.rect('#d4f8ff70',x-.5,trail,.25,end-trail)
          fine.rect('#adcce69c',x+.25,trail,.25,(end-trail)*.76)
          for(let j=trail+2;j<end-1;j+=3.5) {
            fine.rect('#ecffff92',x-.5,j,.25,.75)
            fine.rect('#29476182',x+.25,j+.5,.25,.5)
          }
        } else rect('#bde6fc55',x,trail,1,end-trail)
      }
      if(satellite) bead(x+dx,lower,satellite)
      if(y<=bottom) bead(x,y,mass)
    }
    ctx.globalAlpha=1
  }
}
