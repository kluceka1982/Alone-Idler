import { random } from './pixels.js'
import { wrap } from './wind.js'
import { prepareRidge } from './cliffTerrain.js'
import { distantBeam } from './lighting.js'
import { snowTint, winterDepth } from './winter.js'
import { LAMP_Y, moonFraction, moonTravel, nearMoon } from './anchors.js'
import { boards, phase, post } from './construction.js'
import { patterns } from '../game/chapters.js'
import { drawKeeper } from './keeper.js'
import { stance } from './outings.js'
import { constellations, nightSky, starAt } from '../game/cliffs.js'

const ink='#191927', shadow='#412630', oak='#8b492f', gold='#e6a650', sun='#fff0b0'
const brass='#bb632e', slate='#384151', teal='#46807c'
const origin={x:0,y:0}
const shutterTravel=21

function bell(p,x,y,swing=0) {
  const {ctx,rect,poly,oval,line}=p
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(swing)
  rect(ink,-2,0,5,21)
  oval(ink,0,20,3)
  oval(gold,-1,20,1)
  poly(ink,-11,19,-11,16,-7,12,-6,5,-3,2,3,2,6,5,7,12,11,16,11,19)
  poly('#955123',-10,17,-6,13,-5,5,-2,3,3,3,5,6,6,13,10,17)
  poly('#dc8a33',-8,16,-5,12,-4,5,1,4,0,13,3,16)
  line(sun,-4,7,-5,13,2)
  rect(gold,-6,6,12)
  rect('#68362a',-7,13,14)
  rect(gold,-8,15,16)
  rect(sun,-10,17,15)
  oval('#552924',0,10,1,2)
  ctx.restore()
}

function dome(p,open,snow) {
  const {ctx,oval,rect,line,poly}=p
  for(const d of [-1,1]) {
    ctx.save()
    ctx.translate(d*open*shutterTravel,0)
    ctx.scale(d,1)
    ctx.beginPath()
    ctx.rect(0,-39,36,39)
    ctx.clip()
    oval(ink,0,0,35,34)
    oval('#743930',0,0,33,32)
    oval(brass,-d*5,0,28,31)
    oval('#da813e',-d*8,-3,19,27)
    for(let i=0;i<5;i++) {
      const a=i*7
      poly(i%2?'#783d31':'#96512e',a,-1,a*.86,-15,a*.52,-25,a*.3,-29,a*.66,-24,a*.94,-13,a+2,-1)
      line(i<3?'#ffc376':'#c47a39',a,-1,a*.86,-14)
      line(gold,a*.86,-14,a*.53,-25)
      rect(teal,a+2,-3,4,2+i%2)
    }
    for(const [b,r] of [[-21,24],[-10,31],[-6,32]]) {
      rect('#7c422b',0,b,r)
      rect('#e7a65b',0,b+1,r)
    }
    rect('#482736',0,-32,2,31)
    if(open) {
      line('#99b6a1',7,-4,6,-14)
      line('#ffcf7c',0,-30,0,-6)
    }
    if(snow) {
      ctx.globalAlpha*=snow
      poly('#f2e7d8',0,-34,11,-32,21,-27,25,-21,14,-26,7,-25,0,-28)
      rect('#e9e9d8',0,-5,31,2)
    }
    ctx.restore()
  }
  for(const d of [-1,1]) {
    const cap=d*open*shutterTravel+(d===1?0:-5)
    rect(ink,cap,-37,6,6)
    rect(gold,cap+1,-36,4,2)
  }
}

export const cliffIcons={
  fogBell(p) {
    for(const x of [3,29]) post(p,x,29,23)
    p.rect(ink,1,4,31,4)
    p.rect(gold,2,5,29)
    bell(p,16,6)
  },
  observatory(p) {
    p.ctx.save()
    p.ctx.translate(16,19)
    p.ctx.scale(.43,.43)
    dome(p,0,false)
    p.ctx.restore()
    p.rect(ink,2,19,28,10)
    p.rect('#867568',4,21,24,7)
    for(const x of [7,15,23]) p.rect(sun,x,22,3,5)
  },
}

function beam(p,x,y,a,b,w=4) {
  p.line(ink,x-1,y-1,a-1,b-1,w+2)
  p.line(oak,x,y,a,b,w)
  p.line(gold,x,y,a,b)
  if(p.fine) p.fine.line('#c87338',x+2,y+2,a+2,b+2,.5)
}

function site(p,x,y,r) {
  boards(p,x-r+4,y,2*r-9)
  for(const a of [x-r,x+r]) post(p,a,y,12)
  p.line(sun,x-r,y-10,x,y-6)
  p.line(sun,x,y-6,x+r,y-10)
  p.line(gold,x+4,y-3,x+9,y-13,2)
  p.line(ink,x+6,y-14,x+12,y-11,3)
}

function belfry(p,x,y,n,angle,snow,grip) {
  if(!n) return
  if(n===1) return site(p,x,y,23)
  const {ctx,rect,poly,line,oval}=p
  ctx.save()
  ctx.translate(x,y)
  oval('#16182a77',0,0,31,5)
  for(const a of [-20,16]) {
    beam(p,a,-48,a,-6,5)
    rect(ink,a-3,-6,12,7)
    rect('#746361',a-2,-5,10,4)
    rect('#ceb190',a-2,-5,10)
    for(const b of [-39,-13]) {
      rect(slate,a-1,b,7,4)
      rect(gold,a+1,b+1)
    }
  }
  beam(p,-23,-48,23,-48)
  if(n>2) {
    beam(p,-19,-31,-7,-45,3)
    beam(p,17,-31,5,-45,3)
    beam(p,-27,-46,-1,-60,3)
    beam(p,25,-46,-1,-60,3)
    beam(p,-26,-8,25,-8)
    if(n>=4) {
      poly(ink,-31,-43,-26,-51,0,-65,22,-56,32,-43)
      poly(slate,-28,-46,0,-62,21,-54,29,-46)
      for(let j=0;j<4;j++) {
        const a=j*6+5
        rect('#64707a',-a,-59+j*4,a*2,1)
        for(let i=-a;i<a;i+=6) rect(ink,i,-58+j*4,1,3)
      }
      line(snowTint(gold,'#ffeedb',snow),-28,-46,0,-62,2+snow)
      line(snowTint(brass,'#ffeedb',snow),0,-62,28,-46,2+snow)
      rect(ink,-28,-45,57,3)
    }
    if(n===5) {
      rect(ink,-13,-43,26,4)
      rect(gold,-12,-42,24)
      bell(p,0,-40,angle)
      const {x:rope,y:end}=grip
      line(ink,9,-40,rope,end,2)
      line('#e1c285',9,-40,rope,end)
      oval('#d88b40',rope,end,2)
      rect(ink,0,-73,2,12)
      poly('#a5412d',1,-73,16,-70,1,-67)
      line(gold,1,-73,14,-70)
    }
  }
  if(n<5) site(p,1,3,25)
  ctx.restore()
}

// The eyepiece is fixed to the pivot. As the shutters part they reveal
// the keeper from the brim of his cap down to his hand on the wheel.
function observer(p) {
  const {rect,poly,oval,line}=p
  poly(ink,7,0,9,-9,14,-13,19,-9,21,0)
  poly('#a85827',9,-1,11,-9,16,-10,19,-1)
  line(gold,17,-10,19,-2)
  oval(ink,13,-15,5,6)
  rect('#c47a48',9,-16,5,6)
  rect('#ffd590',8,-14,2,2)
  rect(ink,10,-16,2,2)
  rect('#a9a195',9,-12,4,3)
  oval(ink,13,-20,6,3)
  oval('#ba6328',13,-21,5,2)
  line(sun,10,-22,15,-22)
  rect(ink,6,-19,12,2)
  rect(gold,6,-19,8)
  line(ink,13,-7,4,-10,3)
  line(gold,13,-7,5,-10)
  rect('#ffdda3',4,-10,3,2)
}

function observatory(p,x,y,n,open,snow) {
  if(!n) return
  if(n===1) return site(p,x,y,34)
  const {ctx,rect,oval,line,poly}=p
  ctx.save()
  ctx.translate(x,y)
  oval('#11132472',2,1,42,6)
  if(n<5) {
    for(const a of [-29,0,26]) beam(p,a,-39,a,-2)
    beam(p,-30,-38,30,-38)
    beam(p,-27,-3,1,-37,3)
  }
  rect(ink,-34,n>2?-35:-9,69,n>2?37:11)
  const rand=random(981)
  for(let j=-4;j>=(n>2?-34:-9);j-=5) {
    for(let i=-33;i<33;) {
      const length=Math.min(34-i,rand(6,13))
      rect(i>17?'#605359':['#a08872','#948073','#ad9880'][rand(0,2)],i,j,length-1,4)
      rect(i>17?'#988272':'#d7c0a2',i,j,length-1)
      if(p.fine) p.fine.line('#6c5a5480',i+1,j+3,i+length-2,j+3,.5)
      i+=length
    }
  }
  if(n>=3) {
    for(const a of [-24,15]) {
      rect(ink,a,-28,11,15)
      if(n===5) {
        rect('#ffb344',a+2,-26,7,11)
        rect(sun,a+3,-26,4,7)
        rect(shadow,a+5,-26,1,11)
        rect(shadow,a+1,-22,9)
        rect(gold,a-1,-14,13,2)
      }
    }
    oval(ink,0,-17,10,11)
    rect(ink,-10,-17,21,18)
    if(n===5) {
      oval(oak,0,-17,8,9)
      rect(oak,-8,-17,17,17)
      for(let i=-7;i<=7;i+=3) rect(shadow,i,-21,1,21)
      for(const b of [-19,-5]) rect(ink,-8,b,16,2)
      oval(gold,5,-11,1)
      rect('#d9b795',-12,-1,25,2)
      rect('#78605a',-14,1,29,2)
    }
    rect(ink,-37,-41,75,7)
    rect(teal,-36,-40,73,3)
    rect('#9dc099',-34,-40,51)
    ctx.translate(0,-41)
    if(n===3) {
      for(const d of [-1,1]) {
        beam(p,0,-33,d*24,-22,2)
        beam(p,d*24,-22,d*33,-3,2)
      }
    } else {
      if(open) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(-25,-36,50,36)
        ctx.clip()
        oval('#25202c',0,-9,23,20)
        p.glow(11,-12,19,'#ffb34eb0')
        rect(ink,-3,-26,7,26)
        line(gold,-2,-23,-2,-1)
        observer(p)
        ctx.restore()

        // Let the rim clear both shutters before extending the barrel
        // through the gap. The pivot and foot stay inside the dome.
        ctx.save()
        ctx.translate(0,-14)
        ctx.rotate(1.18)
        const length=12+Math.round(32*Math.max(0,open-.7)/.3)
        rect(ink,-length,-6,length+1,12)
        rect('#b36935',2-length,-4,length-2,8)
        rect(sun,3-length,-4,length-3,2)
        for(const a of [2-length,9-length,-20,-6]) {
          if(a< -length || a> -5) continue
          rect(ink,a,-7,4,14)
          rect(gold,a+1,-6,2,11)
        }
        rect('#7ababa',-length-1,-4,2,8)
        ctx.restore()
        line(ink,0,-18,8,-15,3)
        rect(gold,7,-16,2,4)
        oval(ink,0,-14,6)
        oval(gold,0,-14,4)
        oval(brass,0,-14,2)
        rect(ink,-22,-2,45,3)
        rect(teal,-21,-2,43)
        rect('#ffc478',-8,-2,19)
      }
      dome(p,open,snow)
    }
    ctx.translate(0,41)
  }
  if(n<5) {
    for(const a of [-37,37]) post(p,a,0,49)
    beam(p,-39,-19,36,-19,2)
    site(p,-5,4,25)
  }
  ctx.restore()
}

function ship(p,left,right,y,age,still) {
  const {ctx,rect,poly,line,glow,oval}=p
  ctx.save()
  ctx.globalAlpha=still?1:Math.min(1,.74+age/3,(26-age)/5)
  // The sail crosses the far channel, well beyond the bell and the dome.
  const scale=Math.min(.45,(right-left)/150)
  const travel=Math.min(19.5,(right-left)/2-32*scale)
  ctx.translate((left+right)/2+(still?0:travel*(age-13)/13),y+(still?0:Math.sin(age*1.6)))
  ctx.scale(scale,scale)
  oval('#23303d8a',0,1,27,3)
  poly(ink,-29,-9,31,-10,20,0,-17,0)
  line('#c78144',-26,-8,27,-9)
  rect(ink,-2,-50,2,42)
  poly('#d5b68b',-4,-46,-6,-13,-24,-13)
  poly('#f2dcb2',1,-46,13,-39,22,-24,24,-14,1,-13)
  poly('#ab412c',6,-28,12,-26,17,-30,13,-23,10,-20,10,-24)
  line('#846450',1,-46,26,-12)
  line('#d5ba95',-29,-10,-2,-48)
  glow(18,-12,16,'#ffb631b0')
  rect(sun,17,-14,3,4)
  for(let i=0;i<6;i++) rect('#ffbf6488',15+Math.sin(age+i)*3,i*2+2,6)
  ctx.restore()
}

export function skyLayout({w,horizon,skyInset=0},points) {
  const xs=points.map(([x])=>3*x), ys=points.map(([,y])=>2.7*y)
  const left=Math.min(...xs),top=Math.min(...ys)
  const width=Math.max(...xs)-left,height=Math.max(...ys)-top
  const margin=9, floor=horizon-56
  const start=Math.ceil(w*(moonFraction+moonTravel))+17
  const scale=Math.max(.35,Math.min(1,(w*.77-46-start)/width,(floor-skyInset-2*margin)/height))
  const x=Math.max(w*.405-width*scale/2,start)-left*scale
  const y=Math.max(skyInset+margin,Math.min(horizon*.32+top,floor-height*scale-margin))-top*scale
  return {x,y,scale,chartX:Math.round(w*.77),chartY:Math.round(Math.max(skyInset+10,horizon*.25))}
}

function skyWatch(p,world,c,open,chart) {
  const {w,horizon}=world
  const {ctx,rect,line,oval}=p,rand=random(348)
  if(!c.sky.stars && !open) return
  ctx.save()
  ctx.globalAlpha=c.sky.stars*(1-c.sky.mist)
  for(let i=0;i<115;i++) {
    const x=rand(1,w),y=rand(2,horizon-71)
    if(nearMoon(c.sky,x,y)) continue
    rect(i%3?'#ffefcc99':'#b0e2f9',x,y)
    if(i%12===0) p.glow(x,y,4,'#c6daff66')
  }
  const points=constellations[starAt(c.date)].points
  const layout=skyLayout(world,points)
  // Keep the telescope overlay legible even at the edge of dawn.
  if(open) ctx.globalAlpha=Math.max(ctx.globalAlpha,.7*open)
  if(open && chart) {
    const {chartX:x,chartY:y}=layout
    rect(gold,x-37,y-6,75,31)
    rect('#1a2a46',x-36,y-5,73,29)
    for(const [left,pattern,color] of [[x-30,patterns.ladder,sun],[x,patterns.keel,gold]]) {
      let last
      for(const [a,b] of pattern) {
        if(last) line(color,...last,left+a,y+b)
        oval(sun,left+a,y+b,1)
        last=[left+a,y+b]
      }
    }
  }
  if(open) {
    let last
    for(const [a,b] of points) {
      const x=Math.round(layout.x+a*3*layout.scale), y=Math.round(layout.y+b*2.7*layout.scale)
      if(last) line('#f5e1b688',...last,x,y)
      p.glow(x,y,6+Math.sin(c.time*2+a),'#f4cb8577')
      oval('#fff1bd',x,y,1.4)
      last=[x,y]
    }
  }
  ctx.restore()
}

export function drawCliffs(p,world,c,s,scene,shipSince,beat=Infinity) {
  const {w,h,horizon}=world,{ctx,rect,poly,oval,line}=p
  const x=Math.round(.78*w), y=horizon+32
  const bx=Math.round(.33*w),by=horizon+69
  const snow=winterDepth(c).cover, dark=1-c.sky.daylight
  const domeStage=phase(s,'observatory'), bellStage=phase(s,'fogBell')
  const active=scene?.key==='telescope' && scene.badWeather==null && nightSky(c.date,c)
  const progress=active && c.motion?Math.max(0,Math.min(1,(s.elapsed-scene.since)/2200)):1
  const open=active?1-(1-progress)**2:0
  const lx=Math.round(.19*w),ly=horizon+23
  const lamp=ly+LAMP_Y*.47
  const beacon=distantBeam(c.light,w)
  const {terrain,cape}=prepareRidge(p,world,c,x,y,bx,by,s.light>0,snow)
  ctx.drawImage(cape.canvas,lx-88,ly-84,224,168)
  if(s.light) {
    const {reach,radius}=beacon
    ctx.save()
    if(c.light.dz<=0) ctx.globalCompositeOperation='destination-over'
    ctx.globalAlpha=beacon.alpha
    poly('#ffe89e38',lx,lamp-2,lx+reach,lamp-radius*.9,lx+reach,lamp+radius,lx,lamp+2)
    ctx.restore()
    ctx.globalAlpha=beacon.halo
    p.glow(lx,lamp,19,'#ffbe3488')
    ctx.globalAlpha=1
  }
  ctx.drawImage(terrain.canvas,0,0,w,h)
  const age=(s.elapsed-shipSince)/1000, visible=age>=0 && age<26
  const haze=visible?Math.max(.7,c.fog):c.fog
  if(haze) {
    ctx.save()
    ctx.globalAlpha=haze*.67
    const fog=p.gradient(horizon-75,horizon+66,[[0,'#b3c5ce00'],[.35,'#b3c5ce'],[.59,'#bec9d0'],[1,'#b3c5ce00']])
    rect(fog,0,horizon-75,w,141)
    for(let i=0;i<12;i++) {
      const x=wrap((i+.5)*(w+160)/12+c.driftTime*3.8,w+160)-80
      oval('#c9d3d888',Math.round(x),horizon-24+Math.sin(i)*17+11*c.lowFog,74,14)
    }
    ctx.restore()
  }
  if(visible) ship(p,bx+31,x-39,horizon+8,age,!c.motion)
  const ringing=scene?.key==='listenBell' && scene.badWeather==null
  const swing=c.motion && beat>=0 && beat<10?Math.sin(beat*4.8)*.45*Math.exp(-beat*.5):0
  const grip={x:10+Math.round(6*swing),y:-12+Math.round(6*swing)}
  belfry(p,bx,by,bellStage,swing,snow,grip)
  observatory(p,x,y,domeStage,open,snow)
  if(scene?.room==='cliffs' && !active) {
    const pose={task:null,breath:Math.round(Math.sin(c.time*2)*.65),x:bx+39,y:by+6}
    if(ringing) Object.assign(pose,stance(1),{x:bx+21,y:by+1,handX:grip.x-21,handY:grip.y-1})
    if(scene.key==='telescope') Object.assign(pose,stance(1),{x:x-39,y:y+4,right:false,look:-1})
    drawKeeper(p,origin,c,pose)
  }
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  ctx.globalAlpha=Math.min(.57,dark*.48+c.rain*.13)
  rect('#121c3b',0,horizon-106,w,h)
  ctx.restore()
  skyWatch(p,world,c,open,s.journal?.starChart!==undefined)
  if(open>.7) {
    ctx.save()
    ctx.globalAlpha=(open-.7)/.3
    p.glow(x+12,y-54,13,'#fe9b3259')
    // The highlights on the observer follow the same opening as his coat.
    ctx.beginPath()
    ctx.rect(x,y-65,shutterTravel*open,24)
    ctx.clip()
    line('#ffcc73',x+10,y-63,x+15,y-63)
    line('#ffc162',x+16,y-51,x+19,y-46)
    rect(sun,x+5,y-51,2)
    ctx.restore()
  }
  if(s.light) {
    ctx.globalAlpha=beacon.halo*(1-.67*haze)
    p.glow(lx,lamp,9,'#ffdc82b0')
    ctx.globalAlpha=1
  }
  if(domeStage===5) for(const a of [-19,20]) p.glow(x+a,y-20,14,'#ffac447d')
  if(bellStage===5) {
    rect(ink,bx-24,by-25,7,10)
    p.glow(bx-21,by-20,16,'#ff9b397f')
    rect(sun,bx-23,by-23,5,6)
  }
}
