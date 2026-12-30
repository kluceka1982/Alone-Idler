import { strata } from './ground.js'
import { dryTime } from '../game/weather.js'
import { surfaceLight } from './lighting.js'
import { windEnergy } from './sea.js'
import { sideWind, smokeAir, smokeWind } from './wind.js'
import { snowTint, winterDepth } from './winter.js'

const ink = '#11192a'
const backStones=[[-11,0],[-8,-3],[0,-4],[8,-3],[11,0]]
const frontStones=[[-8,2],[-3,4],[4,4],[9,2]]

// A sheltered patch of bare stone on the sloping foreground cliff.
function ledge(p,light,snow,heat) {
  const {poly,line,oval,rect}=p.fine??p
  poly(ink,-20,0,-12,-6,32,-7,39,0,31,9,21,14,7,13,-4,12,-15,8)
  poly('#353c49',-18,2,33,1,29,7,9,5,-4,10,-14,7)
  poly('#50515a',-16,3,-4,4,-7,9,-14,7)
  poly('#262e3e',1,5,18,3,14,7,5,6,-3,10)
  poly(snowTint('#666259','#abbfcb',snow),-20,0,-12,-6,32,-7,37,0,25,4,0,6,-14,4)
  line(snowTint('#999079','#e7eef4',snow),-15,4,1,6)
  line('#353a44',17,2,13,4)
  rect('#252f3b',10,6,3)
  poly('#44434b',0,6,33,3,26,10,19,13,6,11)
  poly(snowTint('#746454','#abbfcb',snow),0,5,28,2,31,6,20,10,6,9)
  line(snowTint('#948975','#d59657',light),5,9,18,10)
  if(p.fine) {
    const edge=snowTint(snowTint('#b29d85','#ffc273',light),'#edf7ff',snow)
    strata(p.fine,-13,4,0,5,-1,3.5,289)
    strata(p.fine,6,6,27,4,-2,4,872)
    for(const [x,y,w] of [[-16,3,7],[-12,6,3],[2,6,7],[8,8,6],[19,8,6],[26,5,4]]) {
      line('#353543',x,y,x+w,y+.75,.5)
      line(edge,x+.5,y-.25,x+w*.7,y)
      rect('#4a4650',x+2,y+1.25,1.5,.5)
    }
    poly('#323240',11,10,15,12,22,10,20,12.5,15,13)
    line('#232736',-4,5,-7,9,.5)
    line(edge,-4,5,-5.5,7)
  }
  if(snow && heat) oval(snowTint('#65564b','#abbfcb',snow*(1-heat)),0,0,18,6)
  oval(snowTint('#3e4148','#8f5431',light),0,0,16,5)
  oval(ink,0,0,12,4)
}

function stones(p,row,light,snow) {
  const {poly,line,oval,rect}=p.fine??p
  const rim=snowTint(snowTint('#b8aea0','#dfedf6',snow),'#ffbf68',light)
  const face=snowTint('#75747a','#a95b37',light)
  const edge=snowTint('#929091','#ed8741',light)
  const top=snowTint(snowTint('#929599','#dfedf6',snow),'#ffa247',light)
  for(const [x,y] of row) {
    if(p.fine) {
      oval('#171925',x,y,3.25,1.75)
      poly('#43404a',x-2.75,y,x-1.75,y-1.5,x+1,y-2,x+2.75,y-.5,x+2,y+1,x-.5,y+1.5)
      poly(face,x-2.75,y,x-1.75,y-1.5,x+1,y-2,x+2.5,y-.5,x-.5,y+.5)
      line(rim,x-1.75,y-1.5,x+1,y-1.75,.5)
      line(edge,x-2.5,y-.5,x-.5,y+.5)
      line('#26253fb3',x+.25,y-1.5,x-.5,y+.25,.25)
      line(rim,x+.5,y-1.5,x,y-.5,.25)
      rect(edge,x-1.75,y-.75,.75,.25)
      rect('#292b39',x+1,y,1,.5)
      continue
    }
    oval(ink,x,y,3,2)
    oval('#53535b',x,y,2,1)
    line(top,x-1,y-1,x+1,y-1)
  }
}

// A broad, flat seat just below the keeper's coat, with the lit face to the left.
function seat(p,light,snow) {
  const {poly,oval,line,rect}=p.fine??p
  oval('#13192ba6',28,2,12,2)
  poly(ink,17,1,18,-5,22,-8,32,-9,37,-5,39,1,34,4,22,4)
  poly('#404051',18,0,20,-5,35,-5,37,0,33,3,23,3)
  poly(snowTint('#646171','#9c6244',light),18,0,20,-5,29,-5,26,2,22,2)
  poly(snowTint('#928c88','#e39652',light),18,0,20,-5,23,-4,20,1)
  poly(snowTint('#88828a','#bbccda',snow),19,-5,23,-7,32,-8,36,-5,30,-4,22,-4)
  line(snowTint('#b0a399','#ffd88c',light),20,-5,30,-5)
  line('#292e3d',31,-3,29,1)
  rect('#736474',33,-3,2)
  rect('#b9a489',32,-6,2)
  if(p.fine) {
    poly('#282d40',31,-3.5,36,-4,37.5,.75,33,3,29,2.5,32,1)
    poly('#575464',31.5,-3.5,35,-4,34,-1.5,30.5,0)
    poly(snowTint('#77727b','#bd7346',light),20,0,23,-4,27,-4,23.5,-1,22.5,1.5)
    line(snowTint(snowTint('#d0bfa5','#ffde9a',light),'#effaff',snow),19.5,-5,23,-7,.5)
    line(snowTint('#b1a3a0','#d4e5ef',snow),23,-7,31.75,-8)
    line('#373340',26,-4,24,-1.25,.5)
    line('#373340',24,-1.25,25,.75)
    for(let i=0;i<13;i++) {
      const x=20+i*1.25,y=-3.75+(i*7%11)*.5
      rect(i%3?'#24283977':'#f0cb8b99',x,y,.75+i%2,.25)
    }
  }
}

function logs(p,lit) {
  const {line,oval,poly}=p.fine??p
  for(const side of [-1,1]) {
    const x=side*6
    if(p.fine) {
      const end=-side*3
      poly(ink,x-side*2,1.5,x+side*2,-1,end+side,-11,end-side*2,-8)
      line('#643326',x-.75,-1,end-.75,-9,1.75)
      line(lit?'#ff7b21':'#c18551',x+side,-1.5,end+side,-9.75,.75)
      line(lit?'#ffb02d':'#925538',x,-.75,end,-8.5,.5)
      oval('#321d24',x,0,2.25,1.75)
      oval(lit?'#f28937':'#d19b68',x,0,1.5,1.25)
      oval('#803e2c',x,0,1,.75)
      oval(lit?'#ffcb64':'#c07d4f',x-.25,0,.5,.5)
      line('#40242b',x+.5,0,x+1.5,-.5)
      continue
    }
    line(ink,x-2,-2,-x/2-2,-9,4)
    line('#683c2b',x-1,-2,-x/2-1,-9,3)
    line(lit?'#ff8b28':'#956442',x,-2,-x/2,-9)
    oval(ink,x,0,2,2)
    oval(lit?'#e78a3e':'#ac784d',x,0,1,1)
  }
}

// Reconstruct the short return from embers on the island clock, including
// after a reload. Only the existing fire flag can start or stop the fire.
export function campLight(frame) {
  const {elapsed,drips,fire}=frame
  if(!fire) return {heat:0,light:0}
  const seconds=drips ? dryTime(elapsed-6000,elapsed)/1000 : 6
  const t=seconds/6
  const heat=t*t*(3-2*t)
  return {seconds,heat,light:surfaceLight(frame).fire*(.22+.78*heat)}
}

// Flame tips lean further with each gust. The base stays rooted in the coals.
export function fire(p,time,wind,gust=0,heat=1,light=1) {
  const {rect,oval,glow} = p.fine??p
  const pulse = Math.sin(time*8)+Math.sin(time*13)
  p.ctx.globalAlpha=light
  glow(0,-2-5*heat,16+12*heat+2*pulse,'#ff66189c')
  p.ctx.globalAlpha=1
  oval('#ff4818',0,0,8,2)
  logs(p,true)
  if(p.fine) {
    oval('#ff9c22',0,-2,4.5,1.5)
    oval('#fff7b4',0,-2,2.5,.75)
    for(let i=0;i<11;i++) {
      const x=-4+i*.75,y=.75+Math.cos(i*5)*.5
      oval(i%3?'#8f3221':'#4c2929',x,y,.75,.5)
      rect('#ffb438',x-.5,y-.25,.75)
    }
  }
  for (const [x,height,phase] of [[-5,13,2],[5,11,4],[0,19,0]]) {
    const flutter=gust*Math.sin(time*23+phase)
    const tip=heat*(height+2*Math.sin(time*9+phase)+1.5*Math.sin(time*17-phase)+2*flutter)*(1-.37*gust)
    const lean=heat*wind*(6+4*gust+2*flutter)
    if(p.fine) {
      for(let i=0;i<tip;i+=.25) {
        const u=i/tip, flicker=Math.sin(time*7+phase-i*.42)
        const centre=x+u*(lean+2*flicker)
        const r=(1-u)*(x?3.5:5.25)*(1+.18*flicker)
        rect('#ff5219',centre-r,-2-i,r*2+.25)
        if(r>.5) rect('#ff9c22',centre-r+.5,-2-i,r*2-.75)
        if(u<.78) rect('#ffda47',centre-r*.67,-2-i,r*1.3*(1-u*u))
        if(u<.48) rect('#fff7b4',centre-r*.43,-2-i,r*(.96-2*u))
      }
      continue
    }
    const h = Math.round(tip)
    for(let i=0;i<h;i++) {
      const u=i/h
      const bend=u*(lean+Math.sin(time*7+phase-i*0.42)*2)
      const width=Math.round((1-u)*(x?3:5))
      rect(u>0.72?'#ff5b1d':'#ff9222',x+bend-width,-2-i,width*2+1)
      if(width>0) rect(u<0.35?'#fff5b0':'#ffda48',x+bend-width+1,-2-i,width*2-1)
    }
  }
}

function sparks(p,frame,{heat,seconds}) {
  const {snow,time}=frame
  const limit=heat*(1-.55*snow)
  const lifetime=1-.42*snow
  for(let i=0;i<8;i++) {
    const speed=.6+i*.07,u=(time*speed+i*.37)%1
    const age=u/speed
    const opacity=Math.min(1,8*limit-(i*5%8))
    if(opacity<=0 || age>seconds || u>=lifetime) continue
    const {push,down}=smokeWind(frame,age)
    const x=(i%3-1)*5+push*19*u+Math.sin(i+u*7)*2
    const y=-3-7*heat-u*(18+i*2-3*down)
    const progress=u/lifetime
    const color=progress<.55?'#ffe57d':progress<.8?'#ff952e':'#ff77185e'
    p.ctx.globalAlpha=opacity*Math.min(1,(1-progress)*5)
    if(p.fine) {
      p.fine.line(color,x,y,x-push*.75,y+1-u,.5)
      p.fine.glow(x,y,1.75*(1-progress)+.5,'#ff912a88')
      p.fine.rect('#fffaaf',x,y,.25,.5)
    }
    else p.rect(color,x,y,1,u<0.35?2:1)
  }
  p.ctx.globalAlpha=1
}

function campSmoke(p,frame,{seconds,heat}) {
  const {visibility}=smokeAir(frame)
  const smoke=p.fine??p
  for(let i=0;i<6;i++) {
    const u=(frame.time*.45+i/6)%1,age=u/.45
    if(age>seconds) continue
    const {push,down}=smokeWind(frame,age)
    const drift=push*(6+u*28)+Math.sin(7*u+i)*2
    const y=-6-10*heat-u*(31-5*down)
    p.ctx.globalAlpha=visibility*Math.min(1,5*(1-u))
    if(heat<1) {
      p.ctx.globalAlpha*=1-heat
      smoke.oval('#ecf5ff69',drift,y,2+5*u,1+2*u)
      p.ctx.globalAlpha=visibility*heat*Math.min(1,5*(1-u))
    }
    smoke.oval(u<.5?'#c5bfbd33':'#d6dbed15',drift,y,2+(p.fine?u*4:Math.floor(u*4)),2)
  }
  p.ctx.globalAlpha=1
}

export function drawCamp(p,world,frame,stocked=true) {
  const lit=frame.fire, levels=campLight(frame)
  const {heat,light}=levels
  const {cover,rime}=winterDepth(frame)
  const snow=Math.max(cover,.48*rime)
  const rim=snow*(1-heat)
  const wind=sideWind(frame)
  const time=frame.motion ? frame.time : 0
  const {x,y}=world.layout.camp
  p.ctx.save()
  p.ctx.translate(world.x+x,world.y+y)
  ledge(p,light,snow,heat)
  seat(p,light,snow)
  stones(p,backStones,light,rim)
  if(lit) {
    p.ctx.globalAlpha=light
    p.glow(0,-4,43,'#ff8a253e')
    if(time) campSmoke(p,frame,levels)
    const gust=(frame.wind*windEnergy(frame))**2
    fire(p,time,wind,gust,heat,light)
    if(time) sparks(p,frame,levels)
  } else if(stocked) logs(p,false)
  stones(p,frontStones,light,rim)
  p.ctx.restore()
}
