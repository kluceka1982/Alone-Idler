import { landscapeBuffer, random } from './pixels.js'
import { plantWind } from './wind.js'
import { seaState, waterLight } from './sea.js'
import { distantBeam } from './lighting.js'
import { boards, phase, post, outbuilding, surveySite } from './construction.js'
import { netShed } from './terrace.js'
import { distantLighthouse } from './buildings.js'
import { snowTint, winterDepth } from './winter.js'
import { LAMP_Y } from './anchors.js'
import { drawKeeper, keeperPose } from './keeper.js'
import { drawCoastCat } from './cat.js'
import { serviceVessel } from './shipping.js'
import { channelDistance, reef } from './navigation.js'
import { retreatDelay } from '../game/leisure.js'
import { calmAt, fishingCheckInterval } from '../game/bay.js'

const ink='#191b29', bark='#482729', oak='#8d492a', gold='#ecab60', cream='#ffe09c'
const origin={x:0,y:0}

function wetPost(p,x,y,drop) {
  if(!drop) return
  p.rect('#191b29',x-1,y,3,drop)
  p.rect('#554334',x,y,1,drop)
  p.rect('#80b9bb',x-2,y+drop,5,p.fine?.5:1)
}

function deck(p,x,y,w,drop=0) {
  const {rect,line}=p
  for(let i=3;i<w-3;i+=19) {
    post(p,x+i,y+14,17)
    wetPost(p,x+i,y+14,drop)
    rect('#b4c8ad99',x+i-1,y+11+drop,3,1)
    rect('#5c938866',x+i,y+13+drop,3,2)
    line(ink,x+i,y+9,x+i+10,y,2)
    line(oak,x+i,y+8,x+i+10,y)
  }
  rect(ink,x,y-6,w,10)
  rect(bark,x+1,y+1,w-2,2)
  for(let i=1;i<w-4;i+=5) {
    rect(i%3?'#ac6238':'#995032',x+i,y-5,4,6)
    rect(gold,x+i,y-5,1,6)
    rect(bark,x+i+2,y-1)
    if(p.fine) {
      p.fine.line('#f9bb70',x+i+2,y-4,x+i+2,y-2,.5)
      if(i%7<2) p.fine.rect('#bddeec88',x+i,y-1.5,3,.75)
    }
  }
  rect('#dc8a47',x+1,y,w-2)
}

function hull(p,x,y,n=5) {
  const {poly,line,rect}=p
  if(n===1) return boards(p,x-14,y,26)
  if(n<4) {
    line(ink,x-19,y,x+18,y,2)
    for(let i=-16;i<20;i+=6) post(p,x+i,y,6+Math.round(Math.abs(i)/4))
    if(n===2) return
  }
  poly(ink,x-27,y-11,x-13,y-8,x+13,y-8,x+24,y-10,x+17,y,x-17,y)
  poly('#ae5327',x-24,y-9,x-10,y-6,x+21,y-8,x+16,y-2,x-16,y-2)
  line('#6c3022',x-18,y-4,x+17,y-4)
  if(n<5) return
  rect('#306366',x-16,y-3,33,2)
  line(cream,x-26,y-11,x-13,y-8)
  line(gold,x-13,y-8,x+22,y-9)
  for(let i=-16;i<=17;i+=6) rect(cream,x+i,y-6)
  rect(bark,x-26,y-13,2,4)
  rect(gold,x-26,y-13,2)
}

export const bayIcons={
  landing(p) { deck(p,2,17,28); post(p,6,25,17); post(p,25,25,17); p.line(cream,6,10,15,13); p.line(cream,15,13,25,10) },
  boathouse(p) { outbuilding(p,16,27,15,5,false); p.rect(ink,9,16,14,11); p.line(gold,8,17,23,17,2); p.rect('#73b9bb',8,26,16,2) },
  rowboat(p) { p.ctx.save(); p.ctx.scale(.55,.65); hull(p,30,34); p.line(cream,12,8,37,38,2); p.ctx.restore() },
  depot(p) { outbuilding(p,16,25,14,5,false,3); boards(p,13,28,14) },
}

export function drawLanding(p,s,l,c,scene) {
  const n=phase(s,'landing')
  if(!n) return
  p.ctx.save()
  p.ctx.translate(c.x+l.end+69,c.y)
  if(n<5) boards(p,-9,84,17)
  if(n>1) {
    for(const x of [-19,18]) {
      post(p,x,111,20)
      wetPost(p,x,111,c.date.drop)
    }
    if(n>=3) {
      for(let i=0;i<5;i++) {
        p.rect(ink,-10,85+i*3,21,4)
        p.rect(i%2?oak:gold,-9,85+i*3,19,2)
      }
      deck(p,-23,102,51,c.date.drop)
    }
    if(n>=4) for(const x of [-19,18]) p.line(cream,x,94,x*.4,83)
    if(n===5) {
      const house=phase(s,'boathouse')
      if(house) outbuilding(p,13,100,14,house,winterDepth(c).cover)
      if(s.built.rowboat!==undefined && !s.boatFishing && scene?.action!=='rowboat') {
        p.ctx.translate(-9,111+c.date.drop+Math.sin(c.time*1.6)*(s.built.breakwater===undefined?1:.3))
        p.ctx.scale(.6,.65)
        hull(p,0,0)
      }
    }
  }
  p.ctx.restore()
}

function boulder(p,x,y,r,snow) {
  const {poly,line}=p, grit=p.fine??p
  const rand=random(134+x*53+y*17)
  const a=Math.round(r*rand(48,85)/100), peak=x-rand(1,Math.round(r*.55))
  const shoulder=x+Math.round(r*.58)
  poly(ink,x-r,y,x-r+2,y-a/2,peak,y-a,shoulder,y-a+2,x+r,y-3,x+r-2,y)
  poly('#454250',x-r+2,y-2,x-r+4,y-a/2,peak,y-a+1,shoulder-1,y-a+3,x+r-3,y-3)
  poly('#736570',x-r+3,y-2,peak,y-a+1,shoulder-2,y-a+3,x-1,y-3)
  poly('#908078',x-r+4,y-a/2,peak,y-a+1,x+2,y-a+3,x-4,y-a/2)
  line('#343340',x+2,y-2,shoulder-2,y-a+4)
  for(let i=0;i<r;i++) {
    const b=rand(2,Math.max(3,a-2)),u=x+rand(-r+4,r-4)-Math.round(b*.25)
    if(u<peak && b>(u-x+r)*.8 || u>shoulder && b>(x+r-u)*.8) continue
    grit.line(i%3?'#24233178':'#c3a9898f',u,y-b,u+2,y-b-1,p.fine?.5:1)
  }
  line(snowTint('#a28b68','#e7e5d7',snow),peak,y-a+1,shoulder-1,y-a+2,1+snow)
  if(snow<1 && r>15) {
    p.ctx.save()
    p.ctx.globalAlpha*=1-snow
    for(let i=0;i<9;i++) {
      const u=rand(peak,shoulder-1),b=y-a+rand(0,2)
      p.rect(i%3?'#606438':'#95904a',u,b,rand(1,5),rand(1,3))
    }
    p.ctx.restore()
  }
}

// Cache the immobile headland at the selected pixel density.
let headland, stamp
function cape(p,{w,h},x,y,c,lit,snow) {
  const bend=Math.round(2*plantWind(c))
  const key=[w,h,x,y,!!p.fine,snow,c.date.season,lit,bend].join()
  if(stamp!==key) {
    stamp=key
    headland=landscapeBuffer(headland,w,h,p.fine)
    const q=headland,{ctx,poly,rect,line}=q, rand=random(54)
    poly('#383540',x-119,y+11,x-98,y-18,x-66,y-22,x-40,y-35,w,y-36,w,y+28)
    for(let i=x-78;i<w+16;i+=6) {
      const top=y-31+Math.max(0,Math.round((x-i-42)*.48))
      const ht=rand(16,45)
      const shift=bend*ht/40
      line(bark,i,top+8,i+shift,top-ht,2)
      for(let j=0;j<4;j++) {
        const a=top-ht+j*ht/5,b=5+j*2
        const lean=Math.round(Math.sin(i+j)*3)
        const tip=i+shift*(1-j/5),base=tip-shift*.3
        poly('#20343f',tip,a,base-b+lean,a+15,base-1,a+12,base+b,a+14)
        poly(snowTint('#46605c','#cdd7cf',snow),tip,a,base-b+lean,a+14,base-2,a+10)
        for(let k=0;k<3;k++) {
          const d=k%2?1:-1
          line(snowTint('#354e51','#abc1c6',snow),tip+d,a+5+k*3,base+d*(b-2+k),a+9+k*3)
        }
      }
    }
    ctx.save()
    ctx.translate(x,y-44)
    ctx.scale(.62,.62)
    distantLighthouse(q,lit,snow)
    ctx.restore()
    poly('#34313c',x-113,y+10,x-88,y-24,x-12,y-34,w,y-31,w,y+23)
    for(let row=0;row<3;row++) for(let i=x-86-row*10;i<w+23;i+=rand(13,22)) {
      const bottom=y-17+row*16+rand(-3,4)+Math.max(0,Math.round((i-x)*.12))
      boulder(q,i,bottom,rand(14,24),snow)
      if(row===2) line('#a2c6bb',i-12,bottom+1,i+5,bottom+1)
    }
  }
  return headland.canvas
}

function boathouse(p,x,y,n,snow,print) {
  const {ctx,rect,poly,line,oval}=p
  if(!n) return
  if(n===1) return surveySite(p,x,y,27)
  ctx.save()
  ctx.translate(x,y)
  // Carry the door posts down to the water on either side of the slip.
  for(const a of [-39,-20,20,39]) {
    post(p,a,17,57)
    rect('#698884',a-1,14,3,2)
    rect('#b4c8ad99',a-2,17,5)
  }
  rect(ink,-40,0,81,3)
  rect(oak,-39,0,79)
  for(const d of [-1,1]) {
    line(ink,d*20,11,d*11,2,2)
    line(oak,d*20,10,d*11,1)
  }
  rect(ink,-40,-41,81,4)
  for(const d of [-1,1]) {
    line(ink,0,-66,d*44,-37,4)
    line(gold,0,-66,d*44,-37)
    line(oak,d*38,-3,d*20,-34,2)
  }
  if(n>=3) {
    poly(bark,-39,0,-39,-38,0,-64,40,-38,40,0)
    for(let i=-37;i<40;i+=4) {
      const a=-61+Math.round(.65*Math.abs(i))
      rect(i%3?'#743526':oak,i,a,3,-a)
      rect('#be6a38',i,a,1,-a-2)
    }
    rect(ink,-24,-35,49,35)
    rect('#321e24',-22,-33,45,19)
    for(let i=-19;i<=19;i+=6) rect('#251922',i,-32,2,31)
    rect('#151a25',-23,-9,47,10)
    rect(ink,-41,-40,83,4)
    rect(gold,-39,-39,77)
    for(const d of [-1,1]) {
      line(ink,d*20,-1,d*20,-35,3)
      line(oak,d*20,-1,d*20,-35)
    }
  }
  if(n>=4) {
    poly(ink,-50,-34,-2,-70,24,-70,62,-38,44,-34,0,-62)
    poly('#334153',2,-68,23,-68,57,-39,44,-37)
    for(let i=0;i<7;i++) line('#69717a',5+i*6,-68+i*4,22+i*5,-68+i*4)
    for(const d of [-1,1]) {
      line(ink,0,-69,d*48,-35,5)
      line('#c97439',0,-68,d*48,-34,2)
      line(snowTint(cream,'#f8f6df',snow),0,-69,d*48,-35,1+2*snow)
    }
  }
  if(n===5) {
    rect(ink,-8,-57,17,15)
    for(const i of [-6,1]) for(const j of [-55,-49]) rect('#ffc161',i,j,5,5)
    rect(gold,-10,-43,21,2)
    for(const i of [-39,24]) {
      rect(ink,i,-35,16,35)
      for(let a=1;a<15;a+=3) rect(a%2?'#9a4829':'#813624',i+a,-34,3,33)
      for(const j of [-31,-6]) rect(bark,i,j,16,3)
      line(gold,i,-29,i+14,-29)
      if(p.fine) {
        p.fine.rect('#ffd992',i+1,-28,4,.5)
        for(const y of [-24,-21,-8]) p.fine.rect('#d89359',i+1,y,1,2)
      }
      line('#d48043',i+1,-7,i+14,-28,2)
      for(const j of [-30,-5]) rect(cream,i+3,j)
    }
    oval(ink,-31,-18,8)
    oval('#dc532b',-31,-18,7)
    rect('#fff0cb',-32,-25,3,14)
    rect('#fff0cb',-38,-19,14,3)
    oval(bark,-31,-18,4)
    for(let i=0;i<3;i++) {
      oval('#d69147',32,-17+i*2,5,7)
      oval('#623824',32,-17+i*2,4,6)
    }
    line(gold,34,-13,36,-4)
    if(print) {
      rect('#995231',-15,-29,15,11)
      rect('#ffdda0',-14,-28,13,9)
      line(bark,-12,-22,-9,-25)
      line(bark,-9,-25,-4,-22)
    }
  }
  ctx.restore()
}

function depot(p,x,y,n,s) {
  if(!n) return
  const {ctx,rect,line,oval}=p
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(1.7,1.3)
  outbuilding(p,0,0,16,n,false,2)
  ctx.restore()
  if(n!==5) return
  post(p,x-25,y,29)
  line(ink,x-25,y-27,x-38,y-23,3)
  line(gold,x-25,y-27,x-38,y-23)
  line(cream,x-37,y-22,x-37,y-10)
  oval(ink,x-25,y-10,5)
  oval(gold,x-25,y-10,3)
  for(let i=0;i<1+Number(!!s.depot.wood)+Number(!!s.depot.fish);i++) {
    const a=x-17+i*10
    rect(ink,a,y-8,10,10)
    rect(oak,a+1,y-7,8,8)
    line(gold,a+1,y-7,a+8,y)
    line(gold,a+1,y,a+8,y-7)
  }
  for(const i of [6,14]) {
    rect(bark,x+i,y-7,8,10)
    rect('#915232',x+i+1,y-6,5,9)
    rect('#c67d40',x+i+1,y-6,1,8)
    oval(gold,x+i+4,y-7,4,1)
    for(const a of [-5,0]) {
      rect('#626877',x+i,y+a,8)
      rect('#b9c9cc',x+i+1,y+a,2)
    }
  }
}

function lamp(p,x,y,t,strength) {
  p.rect(ink,x-3,y-5,7,10)
  p.ctx.globalAlpha=strength
  p.glow(x,y,21+Math.sin(t*3),'#ff93168c')
  p.ctx.globalAlpha=1
  p.rect('#ffaf3d',x-2,y-3,5,6)
  p.rect('#fff1af',x-1,y-2,3,4)
  p.rect(gold,x-3,y+4,7)
}

function boats(p,c,s,x,y) {
  for(const key of ['buoys','provisions']) {
    if(!s[key]) continue
    const cutter=key==='buoys'
    const approach=channelDistance(s[key])
    // Keep the cutter to starboard of the raft even on staggered arrivals.
    const a=Math.round(cutter ? x-6*approach : (x-45)*(1-approach)+22*approach)
    const bob=Math.sin(c.time*1.6+(cutter?2:3))*(.6+c.swell+reef(c))
    const b=y+Math.round(c.date.drop+bob-(cutter?29:9)*approach)
    p.ctx.save()
    p.ctx.translate(a,b)
    p.ctx.scale(1.6-approach*.55,1.6-approach*.55)
    serviceVessel(p,c,cutter,0,0,s.light>0,approach)
    p.ctx.restore()
  }
}

// A flat capstone above a lower ledge for the boots.
function seatStone(p,x,y,snow) {
  const edge=snowTint('#aa9274','#e7e5d7',snow)
  p.poly(ink,x-19,y+3,x-16,y-1,x-5,y-1,x-4,y-6,x+8,y-6,x+12,y-2,x+10,y+3,x-4,y+5)
  p.poly('#514b56',x-17,y+2,x-15,y,x-5,y,x-3,y-5,x+7,y-5,x+10,y-2,x+8,y+2,x-3,y+4)
  p.poly('#7e7072',x-5,y,x-3,y-5,x+7,y-5,x+9,y-3,x+1,y-2)
  p.line(edge,x-4,y-6,x+7,y-6)
  p.line(edge,x-15,y-1,x-6,y-1)
  p.line('#322f40',x+5,y-3,x+1,y+2)
  if(p.fine) p.fine.line('#ccb691',x+6,y-5,x+9,y-3,.5)
}

function breakwater(p,w,{tip:x,base:y,count,seat},stage,snow,c) {
  if(stage<5) {
    post(p,x,y,17)
    post(p,w-16,y+17,18)
    p.line(cream,x,y-14,w-16,y+2)
    boards(p,w-36,y+12,21)
  }
  if(stage===1) return
  if(stage>=4) for(let i=0;i<=count;i++) {
    p.rect('#bee6de9c',x+i*14-7,y+Math.round(i/count*22)+6,10)
  }
  for(let i=0;i<=count;i++) {
    const a=x+i*14,b=y+Math.round(i/count*22)
    if(i<count*(4-stage)*.36) continue
    p.oval('#191931a8',a,b+3,15,4)
    boulder(p,a,b,12+i%4,snow)
    if(stage>=3) boulder(p,a-4,b+5,9+i%3,snow)
    if(stage>=4) p.rect('#a6a668',a-4,b-7,4,2)
  }
  if(stage===5) post(p,x,y-7,15)
  if(stage!==5) return
  seatStone(p,seat.x,seat.y,snow)
  if(c.date.tide===0) {
    for(const i of [4,5,6]) {
      const a=x+i*14,b=y+Math.round(i/count*22)-9
      p.line(gold,a,b-3,a,b)
      p.oval(cream,a,b-5,4,2)
      p.oval('#857064',a+1,b-6,3,1)
      const nod=Math.sin(c.time*2+i)>.7?2:0
      p.oval(cream,a-3,b-7+nod,2)
      p.rect(ink,a-4,b-8+nod)
      p.rect(ink,a-8,b-7+nod,4)
    }
  }
  if(c.date.tide===2) {
    const a=x+53,b=y+Math.round(88/count)-4
    p.oval(ink,a,b,11,3)
    p.oval('#46868a',a,b,9,2)
    p.rect('#afdfd9',a+Math.sin(c.time),b-1,6)
  }
}

// Fixed stonework and moorings. Leave room for the line off the beach and
// a full oar stroke between the boat and the light on the shortest screen.
export function bayLayout({w,h,horizon,skyInset=0}) {
  const x=Math.min(w-80,Math.round(.67*w)), y=horizon+46
  const offset=Math.max(0,skyInset+141-horizon)
  const lighthouse=Math.round((offset>10 ? .58 : .8)*w)
  const capeY=horizon+(offset>10?0:offset)
  // At low tide the wet sand reaches x=65. Allow for the foam, five
  // pixels of drift, a windblown cast and the ripples around the float.
  const anchorage=Math.max(134,Math.round(.36*w))
  const tip=Math.max(x-69,anchorage+46)
  const base=Math.min(h-22,y+54)
  const count=Math.ceil((w-tip)/14)
  // Follow the third boulder as the slope changes in portrait.
  const seat={x:tip+28,y:base+Math.round(2/count*22)-5}
  return {x,y,lighthouse,capeY,anchorage,tip,base,count,seat}
}

// Attenuate the open-sea layer before fog, reflections, boats and the quay
// are drawn. A soft edge lets a little swell round the breakwater tip.
export function shelteredWater(p,world,c) {
  const {w}=world,{tip,base,y}=bayLayout(world)
  const {time:t,date:{drop}}=c,rand=random(165)
  const {foam,energy}=seaState(c)
  p.ctx.save()
  p.ctx.globalCompositeOperation='destination-out'
  for(let a=tip-14;a<w;a+=4) {
    const u=(a-tip)/(w-tip)
    const edge=base+22*u+drop
    const start=y-7+drop+rand(-2,3)
    for(let b=start;b<edge;b+=3) {
      const fade=Math.min(1,(a-tip+14+Math.sin(b*1.7+t)*3)/30,(edge-b)/9,(b-start)/9)
      if(fade<=0) continue
      p.ctx.globalAlpha=.96*fade
      p.rect('#000',a,b,4,3)
    }
  }
  p.ctx.globalCompositeOperation='source-over'
  p.ctx.globalAlpha=foam
  for(let i=0;i<Math.ceil((w-tip)/5);i++) {
    const a=rand(tip,w), b=y+drop+rand(9,39)
    const dx=Math.sin(t*.6+i)*2*energy
    p.rect(i%3?'#8bd9cf69':'#16385285',a+dx,b,rand(6,23),p.fine?.5:1)
    if(i%4===0) p.rect('#c1ede685',a+dx+2,b+1,rand(2,6),p.fine?.5:1)
  }
  p.ctx.restore()
}

const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)

// Only the rules move the angler to the pier. Find the start of rough
// water in this clock interval, so resizing or reloading keeps the stroke.
function fishingReturn(now) {
  let low=now-now%fishingCheckInterval
  const end=low+fishingCheckInterval
  if(calmAt(now) || calmAt(end) || !calmAt(low)) return 0
  let high=now
  while(high-low>1) {
    const mid=Math.floor((high+low)/2)
    if(calmAt(mid)) low=mid
    else high=mid
  }
  return ease((now-high)/(end-high))
}

// Use the original launch clock, even if the sea turns during push-off.
export function boatTrip(s,scene,motion) {
  if(s.boatFishing) {
    const back=motion?fishingReturn(s.elapsed):0
    return {underway:true,returning:back>0,distance:1-back,rowing:back>0}
  }
  const underway=scene?.action==='rowboat'
  const returning=underway && scene.badWeather!=null
  const at=returning?scene.badWeather:s.elapsed
  const out=motion && scene?.launched!=null?ease((at-scene.launched)/5000):1
  const back=returning ? motion?ease((s.elapsed-at)/(retreatDelay-2000)):1 : 0
  const distance=underway?out*(1-back):0
  const rowing=returning ? distance>0 : scene?.key==='sunsetRow' || distance>0 && distance<1
  return {underway,returning,distance,rowing}
}

// Both ends pivot around the same rowlock. The blade dips during the pull
// and clears the surface as the keeper reaches forward again.
export function oarPose(t,rowing,returning=false) {
  const sweep=rowing?Math.sin(t*2.4)*(returning?-1:1):0, dip=rowing?Math.cos(t*2.4):0
  const dx=16+9*sweep, dy=11+4*dip
  return {dx,dy,handX:-1-dx*.52,handY:-2-dy*.52}
}

function oar(p,x,y,stroke,held) {
  const {line,rect,oval}=p
  const {dx,dy,handX,handY}=stroke
  const a=x+2,b=y-8
  line(ink,a-.66*dx-1,b-.66*dy-1,a+dx-1,b+dy-1,3)
  line(gold,a-.66*dx-.5,b-.66*dy-.5,a+dx-.5,b+dy-.5,1.5)
  line(oak,a+.77*dx-1,b+.77*dy-1,a+dx,b+dy,3)
  rect(cream,a-1,b,3)
  if(held) {
    const u=x+3+handX,v=y-6+handY
    oval(ink,u,v,2,2)
    oval('#cf8555',u,v,1,1)
    if(p.fine) p.fine.oval('#cf8555',u,v,1.75,1.25)
    rect(cream,u-1,v-1,2)
  }
  if(dy>=11) rect('#c1ecea',a+dx,b+dy+2,6)
}

// Until the game records the find, only a tangle of weed is visible.
// Once aboard, the object remains the one from this trip across tide changes.
function salvage(p,bx,by,c,s,scene,rowing) {
  const {line,oval,rect}=p
  const key=scene.found
  const lift=key ? c.motion?ease((s.elapsed-s.journal[key])/2600):1 : 0
  const x=bx-39+24*lift+(1-lift)*Math.sin(c.time)*3
  const arc=Math.sin(Math.PI*lift)
  const y=by-11*lift-11*arc
  if(!key) {
    for(let i=-5;i<5;i+=2) line('#5e642e',x+i,y,x+i+2,y-2+Math.sin(c.time+i),2)
    line('#a2c39a',x-6,y+1,x+6,y+1)
    return
  }
  let grip
  if(lift<1 && !rowing) {
    // Reach past the resting oar. Lead the line over the bow until the
    // find clears the gunwale, then let it run straight to the hand.
    grip={handX:-16,handY:-10-Math.round(2*arc)}
    const hx=bx+3+grip.handX,hy=by-6+grip.handY
    const bow=bx-25,top=by-14
    if(x<bow && hy+(y-2-hy)*(bow-hx)/(x-hx)>top) {
      line(cream,hx,hy,bow,top)
      line(cream,bow,top,x,y-2)
    } else line(cream,hx,hy,x,y-2)
  }
  if(key==='seaGlass') {
    oval('#194c50',x,y-3,5,5)
    oval('#49b897',x,y-3,4,4)
    line(cream,x-5,y-3,x+4,y-2)
    line(cream,x-1,y-7,x,y+1)
    oval('#e3ffdd',x+2,y-5,1)
  } else if(key==='brassKey') {
    line(bark,x-6,y,x,y-2,4)
    line('#c88846',x-6,y-1,x,y-3,2)
    oval(gold,x+1,y-3,2.5)
    oval(bark,x+1,y-3,1)
    line(cream,x+3,y-3,x+8,y-6,2)
    rect(gold,x+7,y-6,2,3)
  } else {
    line(bark,x-7,y+1,x+6,y-2,5)
    line('#f4e3c2',x-7,y,x+6,y-3,3)
    for(const i of [-4,0,4]) line('#5a4136',x+i,y-2-i*.23,x+i+1,y-i*.23)
  }
  return grip
}

export function drawBay(p,world,c,s,scene,cat) {
  const {w,h,horizon}=world,{time:t,date,sky}=c
  const {ctx,rect,line,oval,poly}=p
  const layout=bayLayout(world)
  const {x,y,lighthouse,capeY,anchorage,tip,base,seat}=layout
  const snow=winterDepth(c).cover, lit=s.light>0
  const rand=random(829), drop=date.drop, dark=1-sky.daylight
  const sea=seaState(c)
  const house=phase(s,'boathouse'), boat=phase(s,'rowboat')
  const shelter=phase(s,'breakwater')
  const {underway,returning,distance,rowing}=boatTrip(s,scene,c.motion)
  const beaconY=capeY-44+LAMP_Y*.62
  const beacon=distantBeam(c.light,w)
  // Low morning fog still leaves the upper tower in the light.
  const visibility=1-.91*(c.fog-.7*c.lowFog)
  const land=cape(p,world,lighthouse,capeY,c,lit,snow)
  function beam() {
    const b=beaconY,{reach,radius}=beacon
    ctx.globalAlpha=visibility*beacon.alpha
    poly('#ffdf862b',lighthouse,b-2,lighthouse+reach,b-radius*.7,lighthouse+reach,b+radius*1.3,lighthouse,b+3)
  }
  if(lit && c.light.dz<=0) {
    ctx.save()
    ctx.globalAlpha=visibility
    beam()
    // Cut out the opaque silhouette before fading it into the fog.
    if(visibility<1) {
      ctx.globalAlpha=1
      ctx.globalCompositeOperation='destination-out'
      ctx.drawImage(land,0,0,w,h)
    }
    ctx.restore()
  }
  for(let i=0;i<52;i++) {
    const a=rand(x-87,w), b=y+rand(-28,44)+drop
    const calm=shelter===5 && a>tip && b>y+drop
    rect('#13193370',a+Math.sin(t+i)*sea.energy*(calm?1:3),b,rand(6,31))
  }
  ctx.save()
  ctx.globalAlpha=visibility
  ctx.drawImage(land,0,0,w,h)
  if(lit && c.light.dz>0) beam()
  if(lit) {
    ctx.globalAlpha=visibility*beacon.halo
    p.glow(lighthouse,beaconY,22,'#ffb3298a')
  }
  ctx.restore()
  // The wake passes behind the piles even while the boat is in front of them.
  const bob=Math.sin(t*1.6)*(shelter===5 && !underway ? .3:1+c.swell)
  const bx=Math.round(x+(anchorage-x+5*Math.sin(t*.21))*distance)
  const by=y+Math.round(19+6*distance+10*distance**3+drop+bob)
  if(boat===5) {
    oval('#1220359c',bx,by+1,26,3)
    for(let i=0;i<7;i++) rect(i%2?'#88432680':'#19274282',bx-18+Math.sin(i+t*2)*4,by+i*2,rand(14,37))
    if(rowing) for(let i=0;i<10;i++) {
      const trail=(i*4+t*14)%40
      rect('#c2e9e9a1',bx+(returning?-1:1)*(17+trail),by+Math.sin(i)*trail*.12,5-trail*.1)
    }
  }
  for(let a=x+36;a<w;a+=18) {
    const offset=Math.round((a-x)*.08)
    line(ink,a,y-17,a+10,y-27-offset,2)
    line(oak,a,y-17,a+10,y-27-offset)
    rect(ink,a+9,y-36-offset,2,11)
    line(gold,a+9,y-34-offset,a+26,y-35-offset)
  }
  // Leave the slip clear of piles once the door frame is up.
  if(house>=2) {
    deck(p,x-80,y-13,60,drop)
    deck(p,x+20,y-13,w-x-20,drop)
  } else deck(p,x-80,y-13,w-x+80,drop)
  netShed(p,x-64,y-16,phase(s,'nets'),c)
  // Fit the rear warehouse and its crane between the roof and the right edge.
  const scale=Math.min(1,(w-x-50)/64)
  ctx.save()
  ctx.translate(w-26*scale,y-16)
  ctx.scale(scale,scale)
  depot(p,0,0,phase(s,'depot'),s)
  ctx.restore()
  boats(p,c,s,x-105,y-9)
  boathouse(p,x,y-5,house,snow,s.journal?.homecoming!==undefined)
  deck(p,x-83,y+3,63,drop)
  deck(p,x+20,y+3,w-x-20,drop)
  if(!house) deck(p,x-23,y+3,47,drop)
  if(cat) drawCoastCat(p,origin,cat,t)
  const lamps=[x-81,x+46]
  for(const a of lamps) {
    post(p,a,y+17,35)
    wetPost(p,a,y+17,drop)
    line(cream,a,y-10,a+9,y-7)
    line(cream,a+9,y-7,a+16,y-9)
    post(p,a+16,y+14,25)
    wetPost(p,a+16,y+14,drop)
  }
  const seated={breath:Math.round(Math.sin(t*2.35)*.65),task:null}
  if(house===5) {
    // A low crate just inside the doorway supports the seated figure.
    rect(ink,x+5,y-9,14,6)
    rect(oak,x+6,y-8,12,4)
    rect(gold,x+6,y-9,12)
    for(const a of [7,15]) rect(bark,x+a,y-8,2,4)
    if(scene?.key==='boatshed') drawKeeper(p,origin,c,{...seated,x:x+11,y:y-3,scale:.88})
  }
  if(scene?.key==='quay') drawKeeper(p,origin,c,{...seated,x:x-33,y:y+10,jetty:true,swing:Math.sin(t*2)})
  const stroke=oarPose(t,rowing,returning)
  if(boat===5) {
    if(!underway || returning && !distance) {
      // Moor to the inner end of the pier, clear of the sitter's legs.
      rect(ink,x-24,y-1,3,5)
      rect(gold,x-25,y-1,5)
      line(cream,bx-25,by-11,x-23,y+2)
    }
    oval(ink,bx,by-9,24,4)
    oval('#673728',bx,by-9,21,3)
    for(const a of [-11,2,13]) rect(gold,bx+a,by-12,3,5)
    if(underway) {
      const pose=s.boatFishing && !returning?keeperPose({...s,boatFishing:false},world.layout,t):seated
      const hauling=scene?.key==='salvage' && (!returning || scene.found)
      const hand=hauling && salvage(p,bx,by,c,s,scene,rowing)
      const grip=rowing?{handX:stroke.handX,handY:stroke.handY}:hand || {right:scene?.key==='lookBack'}
      drawKeeper(p,origin,c,{...pose,...grip,x:bx+3,y:by-6,waterY:7})
    }
  }
  if(boat) hull(p,bx,boat===5?by:y-3,boat)
  if(boat===5 && (!s.boatFishing || returning)) oar(p,bx,by,stroke,rowing)
  ctx.globalAlpha=sea.foam
  if(shelter===5) for(let i=0;i<8;i++) {
    const u=i/8,a=tip+u*(w-tip),b=base+7+drop+u*22
    rect('#cae5e2a8',a+4*sea.energy*Math.sin(t+i)+3*sea.drift,b,9-drop*.5+i%4)
    rect('#74a9bacc',a-4+sea.energy*Math.sin(t+i),b+2+drop*.3,5)
  }
  ctx.globalAlpha=1
  if(shelter) breakwater(p,w,layout,shelter,snow,c)
  if(scene?.key==='breakwaterWatch') drawKeeper(p,origin,c,{...seated,...seat})
  // The dry bank stays fixed. The retreating sea exposes a darker strip
  // of wet sand with its own stones below the snow line.
  const bank=horizon+63
  const bend=Math.min(bank+56,h-14)
  const beach=[0,bank-12-drop,32+drop,bank+4-drop,53+drop*2,bank+27-drop,
    57+drop*2,bank+42,71+drop*2,bend,75+drop*2,h-9,98+drop,h,0,h]
  ctx.globalAlpha=sea.foam
  poly('#abcac680',...beach.map((v,i)=>i%2?v:v+3+Math.round(sea.energy*Math.sin(t+i))))
  ctx.globalAlpha=1
  poly('#907057',...beach)
  const gravel=random(281)
  for(let i=0;i<16;i++) {
    const depth=gravel(1,6),b=gravel(0,20)
    if(depth>drop) continue
    const a=54+Math.round(b*.26)+depth*2-3
    oval('#473e47',a,bank+27+b,2,1)
    rect('#b1b8ab',a-1,bank+26+b,2,p.fine?.5:1)
  }
  poly(snowTint('#d6a467','#dfdcd0',snow),0,bank-9,28,bank+7,49,bank+28,53,bank+45,66,bend,72,h-8,91,h,0,h)
  for(let i=0;i<85;i++) {
    const a=gravel(0,61),b=gravel(bank+a,h)
    if(b<h) oval(i%3?'#99644a':'#ffe19f',a,b,gravel(1,3),1)
  }
  for(const [a,b,r] of [[6,4,26],[28,20,16],[42,22,10],[6,42,19],[w-8,h-bank,39],[w-44,h-bank,18]])
    boulder(p,a,bank+b,r,snow)
  for(let i=0;i<14;i++) {
    const a=gravel(2,19),b=bank+gravel(36,41)
    line(snowTint(i%3?'#7b803e':'#ac9b49','#cfddd7',snow),a,b,a+gravel(0,5),b-gravel(5,15))
  }
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  ctx.globalAlpha=Math.min(.68,dark*.56+c.rain*.13)
  rect('#101932',0,0,w,h)
  ctx.restore()
  if(scene?.key==='boatshed' || scene?.key==='breakwaterWatch') {
    const inside=scene.key==='boatshed'
    const a=inside?x+11:seat.x,b=inside?y-3:seat.y
    ctx.save()
    ctx.translate(a,b)
    if(inside) ctx.scale(.88,.88)
    ctx.globalAlpha=Math.min(.9,.2+dark*.7)
    const head=(p.fine?-20:-18)+seated.breath
    line('#ffcc78',-10,head-4,-6,head-6)
    line('#f1a94e',-5,head+6,-7,head+9)
    rect('#ffd9a0',-11,-9,2,1)
    ctx.restore()
  }
  if(lit) {
    ctx.save()
    ctx.globalAlpha=visibility*beacon.halo
    p.glow(lighthouse,beaconY,14,'#ffdb6db0')
    ctx.restore()
  }
  // Keep the reflections luminous after dusk, behind every solid silhouette.
  const glow=waterLight(c,sea)
  ctx.save()
  ctx.globalCompositeOperation='destination-over'
  ctx.globalAlpha=glow.reflection
  for(const a of lamps) {
    for(let i=0;i<8;i++) {
      const dx=Math.sin(t*2+i)*3*glow.ripple+i*.6*glow.drift
      rect(i%2?'#ffcd79a1':'#df7a3988',a-4+dx,y+17+drop+i*3,rand(2,10))
    }
  }
  ctx.restore()
  for(const a of lamps) lamp(p,a,y-18,t,glow.lamp)
  if(shelter===5) lamp(p,tip,base-23,t,glow.lamp)
  if(house===5) p.glow(x,y-55,19,'#ff983e98')
}
