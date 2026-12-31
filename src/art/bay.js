import { lightOn } from '../game/lights.js'
import { leafBlade } from './foliage.js'
import { random } from './pixels.js'
import { cape } from './bayTerrain.js'
import { beach, breakwater, shoreRocks } from './foreshore.js'
import { beachGulls } from './gullFlight.js'
import { seaState, waterLight } from './sea.js'
import { sprayDrift } from './wind.js'
import { drawHeadland, tidalShelf } from './headland.js'
import { boards, phase, post, outbuilding } from './construction.js'
import { cord, upright } from './buildSite.js'
import { boathouse, pierBack, pierFront, pierRailing } from './boathouse.js'
import { coastShed } from './coastSheds.js'
import { landingDeck } from './coastFittings.js'
import { harbourLamp } from './pathLanterns.js'
import { lensFlare } from './lighting.js'
import { boatSeats, boatSide, hullFrame, mooring, oar } from './rowboat.js'
import { depot, depotLight } from './depot.js'
import { netShed } from './terrace.js'
import { winterDepth } from './winter.js'
import { wetBoards } from './moisture.js'
import { surfaceLight } from './lighting.js'
import { ridgeLight, ridgeShadow } from './cliffTerrain.js'
import { roofMelt } from './thaw.js'
import { sunset } from '../game/bay.js'
import { LAMP_Y } from './anchors.js'
import { drawKeeper, fishing, keeperPose } from './keeper.js'
import { retreat, withdraw } from './outings.js'
import { drawCoastCat } from './cat.js'
import { serviceVessel } from './shipping.js'
import { channelDistance, reef } from './navigation.js'
import { retreatDelay } from '../game/leisure.js'
import { fishingTrip } from './fishing.js'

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
    if(p.fine) {
      p.fine.line('#ecab60',x+i,y+8,x+i+10,y,.5)
      p.fine.line('#532228',x+i+.75,y+5,x+i+.75,y+13,.5)
      for(let j=0;j<3;j++) p.fine.line('#c98a4a',x+i-1.25,y+9+j*.75,x+i+1.75,y+8.5+j*.75,.5)
    }
  }
  if(w===51 && p.fine && p.ctx.drawImage) {
    p.ctx.drawImage(landingDeck(),x-1,y-7,53,15)
    return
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
  if(n===5) {
    boatSeats(p,x,y)
    boatSide(p,x,y)
    return
  }
  const {poly,line}=p
  if(n===1) return boards(p,x-14,y,26)
  if(p.fine) return hullFrame(p,x,y,n)
  if(n<4) {
    line(ink,x-19,y,x+18,y,2)
    for(let i=-16;i<20;i+=6) post(p,x+i,y,6+Math.round(Math.abs(i)/4))
    if(n===2) return
  }
  poly(ink,x-27,y-11,x-13,y-8,x+13,y-8,x+24,y-10,x+17,y,x-17,y)
  poly('#ae5327',x-24,y-9,x-10,y-6,x+21,y-8,x+16,y-2,x-16,y-2)
  line('#6c3022',x-18,y-4,x+17,y-4)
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
      if(p.fine && p.ctx.drawImage) upright(p.fine,x,111,20)
      else post(p,x,111,20)
      wetPost(p,x,111,c.date.drop)
    }
    if(n>=3) {
      for(let i=0;i<5;i++) {
        p.rect(ink,-10,85+i*3,21,4)
        p.rect(i%2?oak:gold,-9,85+i*3,19,2)
        if(p.fine) {
          const b=85+i*3,f=p.fine
          f.rect(i%2?'#723429':'#9e512e',-9,b+.5,19,1.75)
          f.rect('#ffce80',-9,b,18,.5)
          f.rect('#e28e43',-9,b+.75,12-i,.25)
          f.rect('#56262a',-7+i,b+1.5,6,.25)
          for(const a of [-8,8]) {
            f.rect(ink,a-.75,b,1.5,3)
            f.rect('#677480',a-.5,b,1,2.5)
            f.rect(cream,a-.25,b+.5,.5,.5)
          }
        }
      }
      deck(p,-23,102,51,c.date.drop)
      wetBoards(p,c,-22,97,49)
    }
    if(n>=4) for(const x of [-19,18]) {
      if(p.fine) cord(p.fine,x,94,x*.4,83)
      else p.line(cream,x,94,x*.4,83)
    }
    if(n===5) {
      const house=phase(s,'boathouse')
      if(house===5 && p.ctx.drawImage) coastShed(p,'boathouse',13,100,winterDepth(c).cover,0,lightOn(c.fixtureLights,'boathouse'))
      else if(house) outbuilding(p,13,100,14,house,winterDepth(c).cover)
      if(s.built.rowboat!==undefined && !s.boatFishing && scene?.action!=='rowboat') {
        p.ctx.translate(-9,111+c.date.drop+Math.sin(c.time*1.6)*(s.built.breakwater===undefined?1:.3))
        p.ctx.scale(.6,.65)
        hull(p,0,0)
      }
    }
  }
  p.ctx.restore()
}

function lamp(p,x,y,t,strength,lit) {
  if(!lit) strength=0
  p.ctx.globalAlpha=strength
  p.glow(x,y,21+Math.sin(t*3),'#ff93168c')
  p.ctx.globalAlpha=1
  if(p.fine) {
    harbourLamp(p,x+.5,y,false,lit)
    p.ctx.globalAlpha=strength
    lensFlare(p.fine,x+.5,y+.25*Math.sin(t*4+x),5)
    p.ctx.globalAlpha=1
  }
  else {
    p.rect(ink,x-3,y-5,7,10)
    p.rect('#bf6032',x-2,y-6,5,2)
    p.rect('#41675e',x-3,y-4,7)
    p.rect(lit?'#ffaf3d':'#395161',x-2,y-3,5,6)
    p.rect(lit?'#fff1af':'#69818a',x-1,y-2,3,4)
    p.rect(gold,x-3,y+4,7)
  }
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

// Fixed stonework and moorings. Leave room for the line off the beach and
// a full oar stroke between the boat and the light on the shortest screen.
export function bayLayout({w,h,horizon,skyInset=0}) {
  const x=Math.min(w-80,Math.round(.67*w)), y=horizon+46
  const offset=Math.max(0,skyInset+141-horizon)
  const lighthouse=Math.round((offset>10 ? .58 : .8)*w)
  const capeY=horizon+(offset>10?0:offset)
  // At low tide the wet sand reaches x=62. Allow for the foam, five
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
  const {foam,energy,surf}=seaState(c)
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
    const dx=Math.sin(t*.6+i)*(.9*energy+.65*surf)
    p.rect(i%3?'#8bd9cf69':'#16385285',a+dx,b,rand(6,23),p.fine?.5:1)
    if(p.fine) {
      const crest=b+.5*Math.sin(i+t*1.4)
      p.fine.rect('#beeae682',a+dx*2,crest-.5,2+i%4,.25)
      p.fine.rect('#33547191',a+dx+3,crest+1,5+i%6,.5)
      p.fine.rect('#82d8d568',a+dx+9,crest+1.5,2+i%5,.25)
    }
    if(i%4===0) p.rect('#c1ede685',a+dx+2,b+1,rand(2,6)*(.6+.4*surf),p.fine?.5:1)
  }
  p.ctx.restore()
}

const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)

// Keep the line, rowlock and wake on the same pixel grid as the hull.
export function mooredBob(c,sea,fine) {
  if(!c.motion) return 0
  const scale=fine?4:1
  const amplitude=(fine?.28:.56)*sea.energy+.32*sea.surf+.16*sea.wind
  return Math.round(scale*Math.sin(c.time*1.6)*amplitude)/scale
}

export function eveningGlint({sky,date,flash}) {
  if(!sunset(date)) return 0
  const dusk=19+date.extension
  return ease((date.hours-dusk+1.5)/.9)*ease((dusk+.5-date.hours)/.65)*sky.direct*(1-flash)
}

// Let a little swell round the point. The marker faces the open sea.
export function pierReflection(c,sea,x,tip,sheltered) {
  if(!sheltered) return waterLight(c,sea)
  const exposure=1-.78*ease((x-tip+14)/30)
  return waterLight(c,{...sea,energy:sea.energy*exposure,surf:sea.surf*exposure,
    wind:sea.wind*exposure,drift:sea.drift*exposure})
}

// Use the original launch clock, even if the sea turns during push-off.
export function boatTrip(s,scene,motion) {
  if(s.boatFishing) return fishingTrip(s,motion)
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
    for(let i=-5;i<5;i+=2) {
      const top=y-2+Math.sin(c.time+i)
      if(p.fine) {
        leafBlade(p.fine,x+i,y,x+i+2,top,1.25,'#5e642e','#a6b55b')
        leafBlade(p.fine,x+i,y,x+i-1.5,top+.5,.875,'#476147','#7e9c4a')
      } else line('#5e642e',x+i,y,x+i+2,top,2)
    }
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
    if(p.fine) {
      p.fine.poly('#228583',x-3,y-1,x+2,y-2,x+4,y-4,x+2,y,x,y+1)
      p.fine.poly('#a5fff0',x-3.5,y-4,x-2,y-6,x+.5,y-6,x-2,y-5)
      p.fine.line('#e2ffdb',x-3,y-2,x+2,y-5,.5)
      p.fine.rect('#fffce5',x+1,y-.75,.75,.5)
    }
  } else if(key==='brassKey') {
    line(bark,x-6,y,x,y-2,4)
    line('#c88846',x-6,y-1,x,y-3,2)
    oval(gold,x+1,y-3,2.5)
    oval(bark,x+1,y-3,1)
    line(cream,x+3,y-3,x+8,y-6,2)
    rect(gold,x+7,y-6,2,3)
    if(p.fine) {
      p.fine.line('#95512d',x+3,y-1.5,x+9,y-5,.75)
      p.fine.line('#fff5b9',x+3,y-3,x+8,y-6,.5)
      for(const i of [5,7]) p.fine.line(gold,x+i,y-i+1,x+i+1,y-i+3,.75)
      p.fine.line(cream,x-1,y-4,x+1,y-5,.5)
    }
  } else {
    line(bark,x-7,y+1,x+6,y-2,5)
    line('#f4e3c2',x-7,y,x+6,y-3,3)
    for(const i of [-4,0,4]) line('#5a4136',x+i,y-2-i*.23,x+i+1,y-i*.23)
    if(p.fine) {
      p.fine.line('#b58047',x-6,y+2,x+7,y-1,.5)
      for(let i=-6;i<=6;i+=2) p.fine.line('#92552c',x+i,y+1-i*.23,x+i+.5,y+2-i*.23,.5)
      p.fine.line('#fff9dc',x-6,y-.5,x+5,y-3,.5)
    }
  }
  return grip
}

export function drawBay(p,world,c,s,scene,cat) {
  const {w,h,horizon}=world,{time:t,date}=c
  const {ctx,rect,line,oval}=p
  const layout=bayLayout(world)
  const {x,y,lighthouse,capeY,anchorage,tip,base,seat}=layout
  const snow=winterDepth(c).cover, lit=s.light>0
  const rand=random(829), drop=date.drop
  const light=surfaceLight(c),stone=ridgeLight(c),sunsetLight=eveningGlint(c)
  const {moon,flash,twilight,lamp:warmth}=light
  const sea=seaState(c)
  const house=phase(s,'boathouse'), boat=phase(s,'rowboat')
  const shelter=phase(s,'breakwater')
  const {underway,returning,distance,rowing,trailing}=boatTrip(s,scene,c.motion)
  const source={x:lighthouse,y:capeY-44,scale:.62,depth:capeY-horizon+18+drop*.65}
  const beaconY=source.y+LAMP_Y*source.scale
  const land=cape(p,world,lighthouse,capeY,c,lit,snow)
  const halo=drawHeadland(p,world,c,sea,source,()=>{
    ctx.drawImage(land,0,0,w,h)
    tidalShelf(p,c,sea,lighthouse-113,capeY+18,-1)
  })
  ctx.save()
  ctx.globalCompositeOperation='destination-over'
  for(let i=0;i<52;i++) {
    const a=rand(x-87,w), b=y+rand(-28,44)+drop
    const calm=shelter===5 && a>tip && b>y+drop
    rect('#13193370',a+Math.sin(t+i)*sea.energy*(calm?1:3),b,rand(6,31))
  }
  ctx.restore()
  // The wake passes behind the piles even while the boat is in front of them.
  const bx=Math.round(x+(anchorage-x+5*Math.sin(t*.21))*distance)
  const by=y+(shelter===5 && !underway?19+drop+mooredBob(c,sea,p.fine):
    Math.round(19+6*distance+10*distance**3+drop+Math.sin(t*1.6)*(1+c.swell)))
  const exposure=shelter===5?.24+.76*distance:1
  const chop=exposure*(.7*sea.surf+.3*sea.wind)
  // Cast from the deck towards the water before painting the boat and piles.
  ridgeShadow(p,x-51,y+5,32,14,stone)
  ridgeShadow(p,(w+x+20)/2,y+5,(w-x-20)/2,14,stone)
  if(house>=2) ridgeShadow(p,x,y-4,38,house>=4?69:34,stone)
  if(boat===5) {
    oval('#1220359c',bx,by+1,26,3)
    for(let i=0;i<7;i++) {
      const shift=Math.sin(i+t*2)*(1+exposure*sea.energy+3*chop)
      const width=rand(14,37)
      rect(i%2?'#9c552d80':'#19274282',bx-width/2+shift,by+i*2,width)
      if(sunsetLight) {
        ctx.globalAlpha=sunsetLight*(1-i/7)*(.75-.35*chop)
        rect(i%2?'#ff9b60':'#ffd18c',bx+9+shift,by+i*2+1,13-i,.75)
        ctx.globalAlpha=1
      }
      if(i<3) {
        rect('#52919391',bx-15+shift,by+i+1,9-i,.75)
        rect('#64a3a29c',bx+7-shift,by+i+1,9-i*2,.75)
      }
    }
    if(rowing) {
      ctx.save()
      const dir=returning?-1:1
      for(let i=0;i<10;i++) {
        const age=(i*.1+t*.42)%1
        // A stroke leaves a stronger trail on the pull than on the recovery.
        const pull=.5+.5*Math.cos((t-age/.42)*2.4)
        const trail=age*(23+12*exposure+7*chop)
        const drift=sprayDrift(c,age/.42,sea.drift)
        const spread=Math.sin(i*4.3)*trail*(.055+.06*chop)
        ctx.globalAlpha=sea.foam*(1-age)*(.38+.62*pull)*(.55+.45*exposure)
        rect('#c2e9e9a1',bx+dir*(18+trail)+age*drift*6*exposure,by+spread,2+3*pull+chop,p.fine?.75:1)
      }
      ctx.restore()
    }
  }
  pierBack(p,x,y,w,house,snow)
  if(house>=2) ridgeShadow(p,x,y-15,37,35,stone)
  if(phase(s,'nets')>=2) ridgeShadow(p,x-64,y-16,14,19,stone)
  netShed(p,x-64,y-16,phase(s,'nets'),c)
  // Fit the rear warehouse and its crane between the roof and the right edge.
  const scale=Math.min(1,(w-x-54)/69),store=phase(s,'depot')
  const storeX=w-26*scale,storeY=y-16
  if(store>=2) ridgeShadow(p,storeX,storeY,24*scale,34*scale,stone)
  ctx.save()
  ctx.translate(storeX,storeY)
  ctx.scale(scale,scale)
  const on=key=>lightOn(c.fixtureLights,key)
  depot(p,store,snow,s.depot,on('depot'))
  ctx.restore()
  boats(p,c,s,x-105,y-9)
  boathouse(p,x,y-5,house,snow,s.journal?.homecoming!==undefined,
    {light,stone,melt:roofMelt(c),time:t,motion:c.motion,lit:on('boathouse')})
  pierFront(p,x,y,w,house,drop,snow)
  if(house) {
    wetBoards(p,c,x-83,y-4,63)
    wetBoards(p,c,x+20,y-4,w-x-20)
  } else wetBoards(p,c,x-83,y-4,w-x+83)
  if(cat) drawCoastCat(p,origin,cat,t)
  const lamps=[[x-81,on('bayLeft')],[x+46,on('bayRight')]]
  for(const [a] of lamps) pierRailing(p,a,y,drop)
  const seated={breath:Math.round(Math.sin(t*2.35)*.65),task:null}
  if(house===5 && scene?.key==='boatshed') drawKeeper(p,origin,c,{...seated,x:x+11,y:y-3,scale:.88,sheltered:true})
  if(scene?.key==='quay') {
    const turn=retreat(s,scene)
    const rise=ease((turn.seconds-8)/2)
    const pose={...seated,x:x-33,y:y+10-Math.round(13*rise),jetty:true,swing:Math.sin(t*2)*(1-rise)}
    drawKeeper(p,origin,c,withdraw(pose,[[house===5?x+11:w+12,y-3]],turn,10))
  }
  const stroke=oarPose(t,rowing,returning)
  if(boat===5) {
    if(!underway || returning && !distance) {
      // Moor to the inner end of the pier, clear of the sitter's legs.
      mooring(p,x,y,bx,by)
    }
    boatSeats(p,bx,by)
    if(underway) {
      const angler=s.boatFishing && (!rowing || trailing)?keeperPose({...s,boatFishing:false},world.layout,t):null
      if(trailing) {
        ctx.save()
        ctx.translate(bx-5,by-1)
        fishing(p,{...angler,cast:1,reach:1,breath:0,waterY:2},c)
        ctx.restore()
      }
      const pose=rowing || !angler?seated:angler
      const hauling=scene?.key==='salvage' && (!returning || scene.found)
      const hand=hauling && salvage(p,bx,by,c,s,scene,rowing)
      const grip=rowing?{handX:stroke.handX,handY:stroke.handY}:hand || {right:scene?.key==='lookBack'}
      drawKeeper(p,origin,c,{...pose,...grip,x:bx+3,y:by-6,waterY:7})
    }
    boatSide(p,bx,by,sunsetLight)
    if(!s.boatFishing || rowing) oar(p,bx,by,stroke,rowing,c,sea,chop,returning,sunsetLight)
  } else if(boat) hull(p,bx,y-3,boat)
  if(shelter) breakwater(p,w,layout,shelter,snow,c,sea,source,horizon,stone)
  if(scene?.key==='breakwaterWatch') {
    const pose={...seated,...seat,breakwater:true}
    drawKeeper(p,origin,c,withdraw(pose,[[w+12,base+17]],retreat(s,scene)))
  }
  beach(p,h,horizon,snow,c,sea,stone)
  beachGulls(p,world,c)
  shoreRocks(p,w,h,snow,c,stone)
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  ctx.globalAlpha=Math.min(.68,twilight*.56+c.rain*.13)*(1-.29*moon)*(1-.7*flash)
  rect('#101932',0,0,w,h)
  if(moon || flash) {
    ctx.globalAlpha=.1*moon+.34*flash
    rect('#b9daff',0,0,w,h)
  }
  ctx.restore()
  if(scene?.key==='boatshed' && on('boathouse')) {
    ctx.save()
    ctx.translate(x+11,y-3)
    ctx.scale(.88,.88)
    ctx.globalAlpha=warmth
    const head=(p.fine?-20:-18)+seated.breath
    line('#ffcc78',-10,head-4,-6,head-6)
    line('#f1a94e',-5,head+6,-7,head+9)
    rect('#ffd9a0',-11,-9,2,1)
    ctx.restore()
  }
  if(halo) {
    ctx.save()
    ctx.globalAlpha=halo
    p.glow(lighthouse,beaconY,14,'#ffdb6db0')
    ctx.restore()
  }
  // Keep the reflections luminous after dusk, behind every solid silhouette.
  const glow=waterLight(c,sea)
  ctx.save()
  ctx.globalCompositeOperation='destination-over'
  ctx.globalAlpha=glow.reflection
  if(shelter===5 && on('breakwater')) for(let i=0;i<6;i++) {
    const dx=Math.cos(t*2+i)*2*glow.ripple+i*.6*glow.drift
    rect(i%2?'#ffcd79a1':'#df7a3988',tip-5+dx,base+9+drop*.6+i*2,9-i,.75)
  }
  for(const [a,lit] of lamps) {
    if(!lit) continue
    const pier=pierReflection(c,sea,a,tip,shelter===5)
    ctx.globalAlpha=pier.reflection
    for(let i=0;i<8;i++) {
      const dx=Math.sin(t*2+i)*3*pier.ripple+i*.6*pier.drift
      rect(i%2?'#ffcd79a1':'#df7a3988',a-4+dx,y+17+drop+i*3,rand(2,10))
      if(p.fine) {
        p.fine.rect('#ffec9ad9',a-2+dx,y+16.5+drop+i*3,2+i%3,.5)
        p.fine.rect('#ffa741a6',a+dx*1.25,y+18.5+drop+i*3,3,.25)
      }
    }
  }
  ctx.restore()
  for(const [a,lit] of lamps) lamp(p,a,y-18,t,glow.lamp,lit)
  if(shelter===5) lamp(p,tip,base-23,t,glow.lamp,on('breakwater'))
  if(store===5 && on('depot')) depotLight(p,storeX,storeY,scale,warmth)
  if(house===5 && on('boathouse')) {
    ctx.save()
    ctx.globalAlpha=warmth
    p.glow(x,y-55,19,'#ff983e98')
    p.glow(x-1.5,y-33,11,'#ff9b3477')
    rect('#ffd887',x-2.5,y-34.5,2,3)
    ctx.restore()
  }
}
