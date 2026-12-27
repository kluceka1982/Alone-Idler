import { landscapeBuffer, random } from './pixels.js'
import { plantWind, wrap } from './wind.js'
import { distantLighthouse } from './buildings.js'
import { snowTint, winterDepth } from './winter.js'
import { LAMP_Y } from './anchors.js'
import { boards, phase, post } from './construction.js'
import { patterns } from '../game/chapters.js'
import { drawKeeper } from './keeper.js'
import { stance } from './outings.js'
import { constellations, nightSky, starAt } from '../game/cliffs.js'

const ink='#191927', shadow='#412630', oak='#8b492f', gold='#e6a650', sun='#fff0b0'
const brass='#bb632e', slate='#384151', teal='#46807c'
const origin={x:0,y:0}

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
    ctx.translate(d*open*21,0)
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
    const cap=d*open*21+(d===1?0:-5)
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
      }
      dome(p,open,snow)
      if(open) {
        ctx.save()
        ctx.translate(0,-14)
        // Slide the barrel out of the tube as the shutters clear it.
        ctx.rotate(.72)
        const length=12+Math.round(41*open)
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

function pine(p,x,y,h,snow,bend) {
  const lean=bend*h/64
  p.line(shadow,x-1,y-3,x-1+lean,y-h,3)
  for(let i=0;i<5;i++) {
    const b=y-h+i*h*.15,r=Math.round(h*(.09+i*.031))
    const tip=x+lean*(1-i*.15),a=tip-lean*.26
    p.poly('#192c35',tip,b,a-r,b+h*.32,a,b+h*.26,a+r,b+h*.32)
    p.poly(snowTint('#3e5a44','#c9d4cb',snow),tip,b,a-r,b+h*.28,a-1,b+h*.2)
  }
}

function stone(p,x,y,r,snow) {
  const {poly,line}=p
  p.oval('#18152654',x+2,y,r+2,2)
  const a=Math.round(r*.68)
  poly(ink,x-r,y,x-r+2,y-a*.5,x-2,y-a,x+a,y-a+1,x+r,y-2,x+a,y)
  poly('#565263',x-r+2,y-1,x-1,y-a+1,x+a-1,y-a+2,x+r-2,y-2)
  poly('#8c7980',x-r+2,y-1,x-1,y-a+1,x+a-2,y-a+2,x,y-2)
  line(snowTint('#b59c7d','#e1ded6',snow),x-r+3,y-a*.5,x-1,y-a+1)
  line('#47434e',x+2,y-2,x+a-2,y-a+2)
}

function headland(p,lx,ly,snow,lit,bend) {
  const {ctx,poly,rect,line}=p,rand=random(322)
  ctx.save()
  ctx.translate(lx,ly)
  poly('#292b39',-85,33,-40,21,-24,8,63,7,82,18,102,39,127,70,-85,70)
  for(let i=-38;i<95;i+=6) {
    const y=Math.round(10+Math.max(0,-i-22,i-58)*.84)
    poly(i%3?'#4a4550':'#665760',i,y,i+6,y,i+10,58,i-7,59)
    line('#968075',i,y,i-4,y+11)
    rect(snowTint('#798847','#ebdfce',snow),i,y,7,3)
  }
  for(let i=-76;i<94;i+=8) {
    if(i<-22 || i>59) pine(p,i,Math.round(20+Math.max(0,-i-28,i-62)*.63),rand(16,44),snow,bend)
    stone(p,i,rand(32,43),rand(7,15),snow)
  }
  // The steps start in front of the threshold. The nearer pines frame both.
  ctx.save()
  ctx.scale(-.47,.47)
  distantLighthouse(p,lit,snow)
  ctx.restore()
  for(let j=0;j<13;j++) {
    const a=3+j*3,b=11+2*j
    rect(ink,a,b,11,3)
    rect('#bd8654',a+1,b,9)
    if(j%3===0) post(p,a,b,6)
  }
  line(gold,2,5,39,29)
  for(let i=-72;i<92;i+=7) pine(p,i,rand(59,76),rand(14,32),snow,bend)
  ctx.restore()
}

// Only repaint the ridge when the crowns move another pixel.
let terrain,cape,stamp
function prepareRidge(p,world,c,x,y,bx,by,lit,snow) {
  const {w,h}=world, season=c.date.season
  const bend=Math.round(3*plantWind(c))
  const key=[w,h,!!p.fine,season,snow,lit,bend].join()
  if(key!==stamp) {
    stamp=key
    const q=terrain=landscapeBuffer(terrain,w,h,p.fine)
    const {rect,poly,line,oval}=q, rand=random(832)
    const grass=snowTint(['#799046','#778139','#a07036','#65684c'][season],'#c3d2d2',snow)
    const edge=snowTint(season===2?'#e4b54d':'#bbbc51','#f7f0dc',snow)
    const ground=a=>Math.round(by-3-(by-y)*Math.max(0,Math.min(1,(a-bx-25)/(x-bx-55)))+
      Math.min(12,Math.max(0,bx-a-23)*.16))
    // Keep the distant shore separate from the pines at the lookout.
    cape=landscapeBuffer(cape,224,168,p.fine)
    headland(cape,88,84,snow,lit,bend)
    for(let i=0;i<26;i++) {
      const a=rand(0,w)
      if(a<bx-19 || a>x+36) pine(q,a,ground(a)+12,rand(21,a>x?84:52),snow,bend)
    }
    rect(ink,0,by+20,w,h)
    for(let a=0;a<w;a+=7) {
      const top=ground(a),out=rand(0,9)
      rect(grass,a,top-2,8,h-top+3)
      rect('#1f2e332b',a,top+out,8,rand(2,7))
      rect(edge,a,top-3,8)
    }
    for(let i=0;i<120;i++) {
      const a=rand(0,w),b=rand(ground(a)+4,h)
      oval(i%3?'#323b2f24':'#faf19c1a',a,b,rand(3,14),rand(1,3))
    }
    for(let i=0;i<w*2;i++) {
      const a=rand(0,w),b=rand(ground(a),h)
      const n=rand(1,4)
      if(i%6===0 && snow<1) {
        q.ctx.globalAlpha=1-snow
        oval('#40382538',a,b,5,1)
        for(let j=-2;j<=2;j++) line(j%2?'#38442786':edge,a+j,b,a+j+1,b-n-2+Math.abs(j))
        q.ctx.globalAlpha=1
      }
      line(i%4?'#20352f66':edge,a,b,a+1,b-n)
      if(i%11===0) oval(snowTint(i%2?'#ebbf5d':'#d99582','#fbf2df',snow),a+1,b-n,1)
    }
    const start=Math.round(w*.4)
    poly('#654a40',start-38,h,start+8,by+11,bx,by+6,x-27,y+6,x+8,y+5,x-23,y+18,start+29,by+16,start+3,h)
    for(let a=0;a<170;a++) {
      const u=rand(0,100)/100
      const left=a<75
      const px=left?start-19+u*36:bx+u*(x-bx)
      const py=left?h+u*(by+15-h):by+6+u*(y-by)
      rect(a%3?'#ac8661':'#d2af80',px+rand(left?-10:-4,left?11:6),py+rand(-2,3),rand(2,7),2)
    }
    for(const t of [.34,.65]) {
      const a=start-19+36*t,b=h+t*(by+15-h)
      line('#392d2d',a-15,b+2,a+13,b+3,3)
      line('#9b7762',a-15,b,a+14,b+1,3)
      line('#dec394',a-14,b,a+3,b)
    }
    for(let i=0;i<25;i++) {
      const a=i%2?rand(0,bx-27):rand(x+32,w)
      stone(q,a,ground(a)+rand(2,26),rand(5,14),snow)
    }
    for(let i=0;i<30;i++) {
      const a=rand(0,w)
      if(Math.abs(a-start)<37) continue
      stone(q,a,h-rand(0,12),rand(8,19),snow)
    }
    for(const d of [-1,1]) for(let i=0;i<4;i++) {
      const a=d<0?i*11:w-i*9
      pine(q,a,h+9,rand(41,81),snow,bend)
    }
    for(let a=bx+27;a<x-61;a+=20) {
      const b=ground(a), end=ground(a+20)
      post(q,a,b+1,13)
      line(gold,a,b-10,a+20,end-10)
      line(oak,a,b-9,a+20,end-9,2)
      if(a+20>=x-61) post(q,a+20,end+1,13)
    }
    // A knee-high rock at the lookout stays in place when the keeper leaves.
    stone(q,bx+42,by+7,11,snow)
  }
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
  const scale=Math.max(.35,Math.min(1,(w*.41-2*margin)/width,(floor-skyInset-2*margin)/height))
  const x=w*.405-(left+width/2)*scale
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
  prepareRidge(p,world,c,x,y,bx,by,s.light>0,snow)
  ctx.drawImage(cape.canvas,lx-88,ly-84,224,168)
  if(s.light) {
    const reach=Math.cos(c.light.rotation)*w
    ctx.save()
    if(c.light.dz<=0) ctx.globalCompositeOperation='destination-over'
    poly('#ffe89e38',lx,lamp-2,lx+reach,lamp-20,lx+reach,lamp+23,lx,lamp+2)
    ctx.restore()
    p.glow(lx,lamp,19,'#ffbe3488')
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
    line('#ffcc73',x+10,y-63,x+15,y-63)
    line('#ffc162',x+16,y-51,x+19,y-46)
    rect(sun,x+5,y-51,2)
    ctx.restore()
  }
  if(s.light) p.glow(lx,lamp,9,'#ffdc82b0')
  if(domeStage===5) for(const a of [-19,20]) p.glow(x+a,y-20,14,'#ffac447d')
  if(bellStage===5) {
    rect(ink,bx-24,by-25,7,10)
    p.glow(bx-21,by-20,16,'#ff9b397f')
    rect(sun,bx-23,by-23,5,6)
  }
}
