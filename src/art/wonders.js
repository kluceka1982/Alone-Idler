import { random, surface, weatherSurface } from './pixels.js'
import { weatherLayer } from './weatherLayer.js'
import { seaState } from './sea.js'
import { sprayDrift } from './wind.js'

// Draw behind the headlands. Only the glow on the water, low fog and
// passing animals belong in front of the rocks.
function rainbow(p,w,y) {
  const colors=['#ff7775','#ffae62','#fff68a','#92edab','#74defa','#9d9aef','#dc9aee']
  const radius=Math.min(w*0.36,y*0.84)
  const centre=w*0.31
  const grid=p.fine??p, step=p.fine ? .25 : 1
  const snap=n=>Math.round(n/step)*step
  for(let x=0;x<w;x+=step) {
    const dx=x-centre
    let bottom=y
    for(let i=colors.length-1;i>=0;i--) {
      const r=radius-i*2
      if(Math.abs(dx)>r) continue
      const top=y-snap(Math.sqrt(r*r-dx*dx))
      if(i===colors.length-1) {
        bottom=y-snap(Math.sqrt(Math.max(0,(r-2)**2-dx*dx)))
        grid.rect('#fff6de1a',x,bottom,step,y-bottom)
      }
      p.ctx.globalAlpha=0.25+0.32*(y-top)/radius
      grid.rect(colors[i],x,top,step,bottom-top)
      if(p.fine) {
        grid.rect('#fffbe72b',x,top,step,.5)
        grid.rect('#fcf6ff21',x,bottom-.25,step,.25)
      }
      bottom=top
    }
    p.ctx.globalAlpha=1
  }
}

function aurora(p,w,y,t) {
  const rand=random(759)
  const grid=p.fine??p, step=p.fine ? .5 : 2
  for(let band=0;band<2;band++) {
    const curtain=grid.gradient(-88,3,[[0,'#974dff00'],[0.35,'#c781ef44'],[0.72,'#3af1cf92'],[0.96,'#9bffbde8'],[1,'#44e9dc00']])
    for(let x=0;x<w;x+=step) {
      const u=x/w*13+t*0.11+band*2
      const fold=Math.sin(u+0.6*Math.sin(u*3-t*0.15))
      const base=y*(0.62+0.13*band)+fold*16+6*Math.sin(u*2.7+t*0.18)
      p.ctx.save()
      p.ctx.translate(x,p.fine?Math.round(base*4)/4:Math.round(base))
      p.ctx.globalAlpha=(0.62+0.3*fold)*rand(65,100)/100
      grid.rect(curtain,0,-88,step,91)
      if(p.fine) {
        const ray=.5+.5*Math.sin(13*u+2*Math.sin(u*2.7+t*.2))
        grid.rect('#b7ffda94',0,-2-ray*2,.25,1.25+ray)
        if(ray>.64) grid.rect('#90ffc633',0,-ray*30,.25,ray*27)
      }
      p.ctx.restore()
    }
  }
}

// A single shower with different trails in each window. The low trails
// stay over the arch and the fixed coastal view keeps its original sky.
const shower=['north','west','south','east','north','west','south','east']
function meteors(p,w,y,t,direction) {
  const rand=random(9237)
  for(let i=0;i<8;i++) {
    const phase=(t*0.34+i*0.375)%1
    // Two trails pass through the narrow strip above the western arch.
    const low=i===1 || i===5
    const x=low?w*(i===1?0.21:0.09)+18-42*phase:rand(20,94)*w/100-42*phase
    const top=(low?y-54:rand(24,56)*y/100)+26*phase
    if(direction && shower[i]!==direction) continue
    p.ctx.globalAlpha=Math.sin(phase*Math.PI)**3
    if(p.fine) {
      const {glow,rect}=p.fine
      glow(x,top,6,'#a8eeffac')
      rect('#fffde3',x-1.5,top-.25,3.5,.75)
      rect('#fffde3',x-.25,top-1.5,.75,3.5)
      for(let j=0;j<20;j+=.25) {
        p.ctx.globalAlpha=Math.sin(phase*Math.PI)**3*(1-j/20)
        rect('#fff4ce',x+j,top-j*.61,.25,1.25-j*.05)
        if(j%2===0) {
          rect('#b9efffc2',x+j,top-j*.61+1.5,.75,.25)
          rect('#ffcf808c',x+j+1,top-j*.61-.75,.25,.25)
        }
      }
      continue
    }
    p.glow(x,top,6,'#a8eeffac')
    p.rect('#fffde3',x-1,top,3)
    p.rect('#fffde3',x,top-1,1,3)
    for(let j=0;j<20;j++) {
      p.ctx.globalAlpha=Math.sin(phase*Math.PI)**3*(1-j/20)
      p.rect('#fff4ce',x+j,top-j*0.61)
    }
  }
}

export function halo(p,x,y,r) {
  if(p.fine) {
    p.fine.glow(x,y,r+18,'#d3efff50')
    const ring=p.ctx.createRadialGradient(x,y,r-5,x,y,r+5)
    for(const [stop,color] of [[0,'#ffbf9500'],[.32,'#ffbf9554'],[.42,'#ffc98d86'],
      [.5,'#fffbd9df'],[.56,'#c7e9ffc0'],[.64,'#8fc5ff64'],[.8,'#9686ea24'],[1,'#8fc5ff00']]) {
      ring.addColorStop(stop,color)
    }
    p.fine.rect(ring,x-r-5,y-r-5,2*r+10,2*r+10)
    return
  }
  p.glow(x,y,r+18,'#d3efff50')
  for(let i=-r-5;i<=r+5;i++) {
    for(let j=-r-5;j<=r+5;j++) {
      const d=Math.hypot(i,j)-r
      if(Math.abs(d)>5) continue
      p.ctx.globalAlpha=(1-Math.abs(d)/5)**2
      p.rect(d<-1?'#ffbf95a0':d<1?'#fffbd9df':'#8fc5ffbf',x+i,y+j)
    }
  }
}

function horizonLight(p,w,y,t,red,flash,direction) {
  const grid=p.fine??p
  const rand=random(825+({north:23,south:41,east:65}[direction]??0))
  const colors=red?[[0,'#96184300'],[0.58,'#b5275d98'],[0.88,'#ff5532fa'],[1,'#ffce67']]:
    [[0,'#24234500'],[0.58,'#342450b8'],[0.88,'#9066bde3'],[1,'#efa9fd']]
  grid.rect(grid.gradient(y*0.15,y,colors),0,0,w,y)
  const pulse=flash?Math.max(0,Math.sin(t*0.94))**10:0
  if(!direction || direction==='west') grid.glow(w*0.24,y-12,94,red?'#ffba5399':'#efbcffaf')
  if(pulse) {
    p.ctx.globalAlpha=pulse*0.72
    grid.glow(w*0.24,y-15,82,'#fff6ff')
  }
  for(let i=0;i<w/3;i++) {
    const x=rand(-45,w), top=y-rand(6,64)
    const width=rand(6,52)
    p.ctx.globalAlpha=rand(25,65)/100
    const height=rand(1,5)
    grid.oval(red?'#692348':'#342855',x,top,width,height)
    grid.rect(red?'#ffb25b':'#fac5ff',x-width*0.6,top+(p.fine?height:3),width,p.fine ? .5 : 1)
    if(p.fine) {
      grid.rect(red?'#ffd27e':'#ffddfc',x,top+height+.5,width*.4)
      for(let j=0;j<4;j++) {
        const a=x+width*(j*.38-.6),b=top+height*(.45+.32*Math.sin(i+j*3))
        grid.oval(red?'#84314a':'#47305d',a,b,width*.24,height*.45)
        grid.rect(red?'#ffbf68aa':'#ffd4faaa',a-width*.12,b+height*.4,width*.26,.25)
      }
    }
  }
}

export function createWonderSky(layer,w,y,moonX,moonY) {
  const buffer=weatherLayer(layer,surface(w,y),()=>weatherSurface(w,y))
  return ({wonder,motion,lightning,sky:position},fine=false,direction)=>{
    const key=wonder?.key
    if(!['rainbow','aurora','meteors','halo','redSky','heatLightning'].includes(key)) {
      buffer(false).sprite.visible=false
      return
    }
    const {pixels:p,sprite:sky}=buffer(fine)
    sky.alpha=wonder.alpha
    const animated=motion && (key==='aurora' || key==='meteors' || key==='heatLightning' && lightning)
    const t=animated?wonder.age:0
    const mx=position?.moonX??moonX,my=position?.moonY??moonY
    const picture=key==='halo'?[key,mx,my].join():key==='meteors' || key==='redSky'?key+(direction??'coast'):key
    if(!animated && p.lastWonder===picture) return sky
    p.lastWonder=animated?null:picture
    p.ctx.clearRect(0,0,w,y)
    p.ctx.save()
    if(key==='rainbow') rainbow(p,w,y)
    else if(key==='aurora') aurora(p,w,y,t)
    else if(key==='meteors') meteors(p,w,y,t,direction)
    else if(key==='halo') halo(p,mx,my,Math.min(mx-6,my-6,Math.round((y-my)*.63)))
    else horizonLight(p,w,y,t,key==='redSky',animated,direction)
    p.ctx.restore()
    sky.texture.source.update()
    return sky
  }
}

function whale(p,x,y,u,frame,discoveryMask) {
  const ink='#182e43'
  const sea=seaState(frame)
  const drift=sprayDrift(frame,.75,sea.drift)
  const fading=Math.max(0,(u-.75)*4)
  const trail=sea.foam*(1-fading*fading)
  const grid=p.fine??p
  const snap=n=>p.fine?Math.round(n*4)/4:Math.round(n)
  // Keep the original sight test even when only the spout or wake is visible.
  const rise=discoveryMask?1:Math.max(0,Math.min(1,(u-.21)/.2))
  const back=Math.max(0,Math.min(rise,1.9-u*2.5))
  const lift=Math.max(0,1-Math.abs(u-.75)*(u>.75?5.5:4))
  p.ctx.save()
  p.ctx.translate(snap(x),y)
  p.ctx.save()
  const spread=discoveryMask?0:fading
  p.ctx.globalAlpha*=trail*(discoveryMask?1:Math.min(1,.2+u*3))
  grid.oval('#28526d',drift*5*spread,1,24+spread*6,1+spread*2)
  for(let i=0;i<5;i++) {
    const crest=Math.sin(u*19+i*2)*sea.surf
    grid.rect('#e5f6ea',-24+i*9+drift*4*fading,crest-2*spread,8-3*fading,p.fine?.5:1)
  }
  if(spread) {
    const r=16+spread*16
    for(const s of [-1,1]) {
      const a=s*r+drift*5*spread
      grid.line('#96c7da',a,1,a-s*5,2+spread,p.fine?.5:1)
      grid.rect('#c1dfeb',a-s*12,3+spread,6,p.fine?.5:1)
    }
  }
  p.ctx.restore()
  if(back>0) {
    p.ctx.save()
    p.ctx.beginPath()
    p.ctx.rect(-20,-10,40,11)
    p.ctx.clip()
    grid.oval(ink,0,0,snap(17*back),snap(5*back))
    grid.rect('#527085',-5,-5*back,10,p.fine ? .5 : 1)
    grid.poly(ink,1,-3*back,9,-8*back,8,-2*back)
    if(p.fine) {
      grid.line('#85aec1',-14*back,-2.75*back,-5*back,-4.75*back,.5)
      grid.line('#648ca4',4,-5*back,8.75,-8*back)
      grid.rect('#b9dae4',-11*back,-1.75*back,1.25)
      grid.poly('#304b65',-13*back,-2.5*back,-4*back,-4.5*back,5*back,-3*back,12*back,-1.25*back,2*back,-2*back)
      grid.line('#587b94',-9*back,-3.5*back,0,-4*back,.5)
      grid.line('#44667e',6,-5*back,8,-6.5*back,.5)
      for(let i=0;i<5;i++) grid.rect('#8dabb9',(i*2-8)*back,(-2.75+i%2*.5)*back,.5,.25)
    }
    p.ctx.restore()
  }
  const spout=Math.max(0,1-Math.abs(u-.28)*4)
  if(spout) {
    const base=discoveryMask?-5:-4*back
    for(const side of [-1,1]) {
      if(p.fine) {
        for(let j=0;j<11;j+=.25) {
          const wind=drift*j*spout
          const dx=side*j*j*.05+wind, top=base-spout*(4*j-.26*j*j)
          grid.rect('#def5f4',-9+dx,top,.75,1)
          if(j>4 && Number.isInteger(j)) {
            grid.oval('#e7ffffcc',-9+side*j+wind*1.6,top+2+j%3,.25,.5)
            grid.oval('#94d7ef99',-9+dx*1.6,top-1,.5,.25)
          }
        }
        continue
      }
      for(let j=0;j<11;j++) {
        const wind=drift*j*spout
        p.rect('#def5f4',-9+side*j*j*0.05+wind,base-spout*(4*j-0.26*j*j),2,2)
        if(j>4) p.rect('#e7ffffaa',-9+side*j+wind*1.6,base+2-spout*(4*j-0.23*j*j))
      }
    }
  }
  if(lift) {
    // Let the tips slip below the water while the last foam is still
    // visible. The observation itself keeps its original fade and clock.
    p.ctx.save()
    p.ctx.beginPath()
    p.ctx.rect(-20,-18,40,19)
    p.ctx.clip()
    const h=snap(17*lift-2)
    for(const s of [-1,1]) {
      grid.poly(ink,0,0,0,4-h,s*6,-h,s*16,-h-1,s*11,5-h,s*4,7-h,s*2,0)
      grid.line('#71889c',s*6,-h,s*15,-h-1,p.fine ? .5 : 1)
      if(p.fine) {
        grid.poly('#32516a',s,5-h,s*6,1-h,s*13,-h,s*7,3-h)
        grid.line('#80a7b9',s*3,6-h,s*7,3-h)
        grid.line('#d5edf1',s*10,-h-.75,s*14,-h-1)
        grid.line('#4e758d',s*4,5-h,s*10,2-h,.5)
        for(let i=0;i<4;i++) {
          const x=s*(5+i*2)
          grid.line('#7796a7',x,5-h-i*.5,x+s,4.5-h-i*.5,.25)
        }
      }
    }
    p.ctx.restore()
  }
  p.ctx.globalAlpha*=trail
  p.ctx.translate(drift*6*fading,1.5*fading)
  grid.rect('#d7edef',-11,1,13,p.fine ? .5 : 1)
  grid.rect('#a4d6e5',5,2,12,p.fine ? .5 : 1)
  if(p.fine) {
    grid.rect('#abe0ee',-19,2,5)
    grid.rect('#71aac8',-7,3.25,18,.5)
    grid.rect('#eaffff',16,.75,7)
  }
  p.ctx.restore()
}

function flock(p,w,y,u,t,frame) {
  const autumn=frame.date.season===2
  const dir=autumn?-1:1
  const x=w*(autumn?0.42-0.48*u:0.04+0.54*u)
  const sea=seaState(frame)
  const breeze=sprayDrift(frame,2,sea.drift)
  // The first neighbour overtakes the leader. They pass at different
  // heights before settling into each other's places in the wedge.
  const v=Math.max(0,Math.min(1,(u-.32)/.32))
  const swap=v*v*(3-2*v)
  for(let i=-5;i<=6;i++) {
    const side=i===0?1:i===1?-1:0
    const slot=i+side*swap
    const stagger=side ? slot*Math.sin(9) : Math.sin(i*9)
    const left=x-dir*(Math.abs(slot)*10+stagger*3)+breeze*(6+slot*1.1)
    const top=y-49+slot*4-side*5*Math.sin(Math.PI*v)+Math.sin(i*13+t*.5)*(2+sea.wind)
    const flap=2*Math.cos(t*4+i*.9)
    if(p.fine) {
      const {line,poly,oval}=p.fine
      oval('#182234',left,top,1,.5)
      line('#152534',left,top,left+dir*1.75,top-.5,.5)
      line('#c29667',left+dir*1.75,top-.5,left+dir*2.25,top-.5,.25)
      for(const s of [-1,1]) {
        const joint=left+s*1.5, tip=left+s*3.5
        poly('#1c2a3c',left,top,joint,top-flap*.7-.75,tip,top-flap,
          joint,top-flap*.7+.25,left,top+.5)
        line('#526078',left,top-.25,joint,top-flap*.7-.75)
        line('#344359',joint,top-flap*.7-.5,tip,top-flap)
        line('#162439',joint,top-flap*.7,tip-s*.5,top-flap+.5)
      }
      continue
    }
    const wing=Math.round(flap)
    p.line('#1c2a3c',left-3,top-wing,left,top)
    p.line('#1c2a3c',left,top,left+3,top-wing)
    p.rect('#1c2a3c',left-1,top,3)
  }
}

// A summer sea can have hundreds of lights. Reuse six pixel stamps rather
// than allocating and rasterising a radial gradient for every wave.
const plankton=[],plankton4=[]
function sparkle(p,x,y,r) {
  const cache=p.fine?plankton4:plankton, scale=p.fine?4:1
  if(!cache[r]) {
    const stamp=surface(r*2*scale,r*2*scale)
    stamp.glow(r*scale,r*scale,r*scale,'#008affb0')
    cache[r]=stamp.canvas
  }
  p.ctx.drawImage(cache[r],Math.round(x*scale)/scale-r,Math.round(y*scale)/scale-r,2*r,2*r)
}

// A reflection stops at a rock. Passing animals and low mist can cover it.
export const crossesHeadland=wonder=>
  wonder?.key==='whale' || wonder?.key==='migration' || wonder?.key==='mistSea'

export function drawWonder(p,{w,h,horizon:y},frame,discoveryMask=false) {
  const {wonder,motion,date,particleStep=1}=frame
  if(!wonder) return
  const {key,alpha}=wonder
  const u=motion?wonder.progress:0.33, t=motion?wonder.age:0
  const rand=random(4468+(frame.sky?.starSeed??0))
  const grid=p.fine??p
  p.ctx.save()
  p.ctx.globalAlpha=alpha
  if(key==='whale') {
    const travel=discoveryMask?u:Math.min(.82,u)
    const bob=discoveryMask || !motion?0:Math.sin((t??0)*1.8)*seaState(frame).surf
    whale(p,w*(.24-.11*travel),y+8+Math.round(bob),u,frame,discoveryMask)
  }
  if(key==='migration') flock(p,w,y,!motion && date.season===2?0.72:u,t,frame)
  if(key==='mistSea') {
    grid.rect(grid.gradient(y-33,y+59,[[0,'#c6def700'],[0.32,'#ecf2eeef'],[0.59,'#b0c9dfef'],[1,'#85adc700']]),0,y-33,w,92)
    for(let i=0;i<w;i++) {
      const x=rand(-20,w+20)+12*Math.sin(t*0.1+i), top=y+rand(-19,30)+5*Math.sin(x/22)
      grid.oval(i%3?'#fffbea38':'#92b6d02b',x,top,rand(6,28),rand(1,5))
      if(p.fine) {
        const dy=Math.sin(i*1.7+t*.33)
        grid.oval('#ecffff33',x+6,top-1.75,9,.5)
        grid.rect('#dbf6ff45',x-7+dy,top-2.25,8+dy*3,.25)
        grid.oval('#83abcc24',x-4,top+dy+1.5,8,1)
      }
    }
  }
  const reflection={aurora:'#69ffca',redSky:'#ff8949',plankton:'#32faff',heatLightning:'#ddb5ff'}[key]
  if(reflection) {
    const blue=key==='plankton'
    for(let i=0;i<w*(blue?1.5:0.6);i++) {
      const row=rand(3,h-y)
      const x=rand(0,w)+Math.sin(t*0.7+i)*3
      const wave=y+row+Math.sin(t+row*0.4+x/15)*2
      const radius=blue?rand(3,8):0
      const width=blue?rand(1,3):rand(3,15)
      if(i%particleStep) continue
      const pulse=0.55+0.45*Math.sin(t*1.35+row+x/16)
      p.ctx.globalAlpha=alpha*pulse*(blue?1:0.68*(1-row/(h-y)))
      if(blue) {
        sparkle(p,x,wave,radius)
        grid.rect('#aafffb',x,wave,p.fine ? .75 : 1,p.fine ? .75 : 1)
      }
      if(p.fine) {
        grid.rect(reflection,x+.75,wave,width*.65,.5)
        grid.rect(reflection,x+width*.65+1,wave-.25,width*.35,.5)
        grid.rect(blue?'#c6fffb':reflection,x-.5,wave+.75,width*.45)
        grid.rect(blue?'#e7fffc':'#fff4d394',x+width*.35,wave-.5,.75,.25)
        grid.rect(reflection,x+1+pulse*2,wave+1.25,width*.23,.25)
      } else p.rect(reflection,x+1,wave,width)
    }
  }
  p.ctx.restore()
}
