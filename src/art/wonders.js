import { random, surface } from './pixels.js'

// Draw behind the headlands. Only the glow on the water, low fog and
// passing animals belong in front of the rocks.
function rainbow(p,w,y) {
  const colors=['#ff7775','#ffae62','#fff68a','#92edab','#74defa','#9d9aef','#dc9aee']
  const radius=Math.min(w*0.36,y*0.84)
  const centre=w*0.31
  for(let x=0;x<w;x++) {
    const dx=x-centre
    let bottom=y
    for(let i=colors.length-1;i>=0;i--) {
      const r=radius-i*2
      if(Math.abs(dx)>r) continue
      const top=y-Math.round(Math.sqrt(r*r-dx*dx))
      if(i===colors.length-1) {
        bottom=y-Math.round(Math.sqrt(Math.max(0,(r-2)**2-dx*dx)))
        p.rect('#fff6de1a',x,bottom,1,y-bottom)
      }
      p.ctx.globalAlpha=0.25+0.32*(y-top)/radius
      p.rect(colors[i],x,top,1,bottom-top)
      bottom=top
    }
    p.ctx.globalAlpha=1
  }
}

function aurora(p,w,y,t) {
  const rand=random(759)
  for(let band=0;band<2;band++) {
    const curtain=p.gradient(-88,3,[[0,'#974dff00'],[0.35,'#c781ef44'],[0.72,'#3af1cf92'],[0.96,'#9bffbde8'],[1,'#44e9dc00']])
    for(let x=0;x<w;x+=2) {
      const u=x/w*13+t*0.11+band*2
      const fold=Math.sin(u+0.6*Math.sin(u*3-t*0.15))
      const base=y*(0.62+0.13*band)+fold*16+6*Math.sin(u*2.7+t*0.18)
      p.ctx.save()
      p.ctx.translate(x,Math.round(base))
      p.ctx.globalAlpha=(0.62+0.3*fold)*rand(65,100)/100
      p.rect(curtain,0,-88,2,91)
      p.ctx.restore()
    }
  }
}

function meteors(p,w,y,t) {
  const rand=random(9237)
  for(let i=0;i<8;i++) {
    const phase=(t*0.34+i*0.375)%1
    // Two trails pass through the narrow strip above the western arch.
    const low=i===1 || i===5
    const x=low?w*(i===1?0.21:0.09)+18-42*phase:rand(20,94)*w/100-42*phase
    const top=(low?y-54:rand(24,56)*y/100)+26*phase
    p.ctx.globalAlpha=Math.sin(phase*Math.PI)**3
    p.glow(x,top,6,'#a8eeffac')
    p.rect('#fffde3',x-1,top,3)
    p.rect('#fffde3',x,top-1,1,3)
    for(let j=0;j<20;j++) {
      p.ctx.globalAlpha=Math.sin(phase*Math.PI)**3*(1-j/20)
      p.rect('#fff4ce',x+j,top-j*0.61)
    }
  }
}

function halo(p,x,y,r) {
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

function horizonLight(p,w,y,t,red,flash) {
  const rand=random(825)
  const colors=red?[[0,'#96184300'],[0.58,'#b5275d98'],[0.88,'#ff5532fa'],[1,'#ffce67']]:
    [[0,'#24234500'],[0.58,'#342450b8'],[0.88,'#9066bde3'],[1,'#efa9fd']]
  p.rect(p.gradient(y*0.15,y,colors),0,0,w,y)
  const pulse=flash?Math.max(0,Math.sin(t*0.94))**10:0
  p.glow(w*0.24,y-12,94,red?'#ffba5399':'#efbcffaf')
  if(pulse) {
    p.ctx.globalAlpha=pulse*0.72
    p.glow(w*0.24,y-15,82,'#fff6ff')
  }
  for(let i=0;i<w/3;i++) {
    const x=rand(-45,w), top=y-rand(6,64)
    const width=rand(6,52)
    p.ctx.globalAlpha=rand(25,65)/100
    p.oval(red?'#692348':'#342855',x,top,width,rand(1,5))
    p.rect(red?'#ffb25b':'#fac5ff',x-width*0.6,top+3,width)
  }
}

export function createWonderSky(layer,w,y,moonX,moonY) {
  const p=surface(w,y)
  const sky=layer(p)
  let last
  return ({wonder,motion,lightning})=>{
    const key=wonder?.key
    if(!['rainbow','aurora','meteors','halo','redSky','heatLightning'].includes(key)) {
      sky.visible=false
      return
    }
    sky.visible=true
    sky.alpha=wonder.alpha
    const animated=motion && (key==='aurora' || key==='meteors' || key==='heatLightning' && lightning)
    const t=animated?wonder.age:0
    if(!animated && last===key) return sky
    last=animated?null:key
    p.ctx.clearRect(0,0,w,y)
    p.ctx.save()
    if(key==='rainbow') rainbow(p,w,y)
    else if(key==='aurora') aurora(p,w,y,t)
    else if(key==='meteors') meteors(p,w,y,t)
    else if(key==='halo') halo(p,moonX,moonY,Math.round((y-moonY)*0.63))
    else horizonLight(p,w,y,t,key==='redSky',animated)
    p.ctx.restore()
    sky.texture.source.update()
    return sky
  }
}

function whale(p,x,y,u) {
  const ink='#182e43'
  const back=Math.max(0,Math.min(1,1.9-u*2.5))
  const lift=Math.max(0,1-Math.abs(u-0.75)*4)
  p.ctx.save()
  p.ctx.translate(Math.round(x),y)
  p.oval('#28526d',0,1,24,1)
  p.rect('#e5f6ea',-24,0,45)
  if(back>0) {
    p.ctx.save()
    p.ctx.beginPath()
    p.ctx.rect(-20,-10,40,11)
    p.ctx.clip()
    p.oval(ink,0,0,Math.round(17*back),Math.round(5*back))
    p.rect('#527085',-5,-5*back,10)
    p.poly(ink,1,-3*back,9,-8*back,8,-2*back)
    p.ctx.restore()
    const spout=Math.max(0,1-Math.abs(u-0.28)*4)
    if(spout) for(const side of [-1,1]) {
      for(let j=0;j<11;j++) {
        p.rect('#def5f4',-9+side*j*j*0.05,-5-spout*(4*j-0.26*j*j),2,2)
        if(j>4) p.rect('#e7ffffaa',-9+side*j,-3-spout*(4*j-0.23*j*j))
      }
    }
  }
  if(lift) {
    const h=Math.round(15*lift)
    for(const s of [-1,1]) {
      p.poly(ink,0,0,0,4-h,s*6,-h,s*16,-h-1,s*11,5-h,s*4,7-h,s*2,0)
      p.line('#71889c',s*6,-h,s*15,-h-1)
    }
  }
  p.rect('#d7edef',-11,1,13)
  p.rect('#a4d6e5',5,2,12)
  p.ctx.restore()
}

function flock(p,w,y,u,t,autumn) {
  const dir=autumn?-1:1
  const x=w*(autumn?0.42-0.48*u:0.04+0.54*u)
  for(let i=-5;i<=6;i++) {
    const left=x-dir*(Math.abs(i)*10+Math.sin(i*9)*3)
    const top=y-49+i*4+Math.sin(i*13+t*0.5)*2
    const wing=Math.round(2*Math.cos(t*4+i*0.9))
    p.line('#1c2a3c',left-3,top-wing,left,top)
    p.line('#1c2a3c',left,top,left+3,top-wing)
    p.rect('#1c2a3c',left-1,top,3)
  }
}

// A summer sea can have hundreds of lights. Reuse six pixel stamps rather
// than allocating and rasterising a radial gradient for every wave.
const plankton=[]
function sparkle(p,x,y,r) {
  if(!plankton[r]) {
    const stamp=surface(r*2,r*2)
    stamp.glow(r,r,r,'#008affb0')
    plankton[r]=stamp.canvas
  }
  p.ctx.drawImage(plankton[r],Math.round(x)-r,Math.round(y)-r)
}

export function drawWonder(p,{w,h,horizon:y},{wonder,motion,date,particleStep=1}) {
  if(!wonder) return
  const {key,alpha}=wonder
  const u=motion?wonder.progress:0.33, t=motion?wonder.age:0
  const rand=random(4468)
  p.ctx.save()
  p.ctx.globalAlpha=alpha
  if(key==='whale') whale(p,w*(0.24-0.11*u),y+8,u)
  if(key==='migration') flock(p,w,y,!motion && date.season===2?0.72:u,t,date.season===2)
  if(key==='mistSea') {
    p.rect(p.gradient(y-33,y+59,[[0,'#c6def700'],[0.32,'#ecf2eeef'],[0.59,'#b0c9dfef'],[1,'#85adc700']]),0,y-33,w,92)
    for(let i=0;i<w;i++) {
      const x=rand(-20,w+20)+12*Math.sin(t*0.1+i), top=y+rand(-19,30)+5*Math.sin(x/22)
      p.oval(i%3?'#fffbea38':'#92b6d02b',x,top,rand(6,28),rand(1,5))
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
        p.rect('#aafffb',x,wave)
      }
      p.rect(reflection,x+1,wave,width)
    }
  }
  p.ctx.restore()
}
