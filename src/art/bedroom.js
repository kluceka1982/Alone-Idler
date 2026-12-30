import { clearBehind, random, surface, weatherSurface } from './pixels.js'
import { weatherBuffer, weatherLayer } from './weatherLayer.js'
import { masonry, plank, windowFrame } from './study.js'
import { bedsideLamp, createCurtains, nightstand } from './furnishings.js'
import { createWindowGlass } from './interior.js'
import { bedroomWall, candle } from './bedroomWall.js'
import { wickFlame, wickSmoke } from './candlelight.js'
import { armchair, hearth, firelight, yarnBall } from './hearth.js'
import { bedroomPieces } from '../game/workshop.js'
import { bedDetail, boots, frameDetails, mattress, pillow, restingHand } from './bedDetail.js'
import { inset, roomActor, roomArt, roomGrid, roomMask } from './roomArt.js'
import { indoorLight, roomPose } from './roomKeeper.js'
import { mothAt, drawMoth } from './seasons.js'
import { drawBedroomKeeper, drawRockingBoots, openBook, rockingMotion, sleepingPortrait } from './bedroomKeeper.js'
import { basket } from './home.js'
import { createRocker } from './rocker.js'
import { looseThread } from './traces.js'
import { rug4 } from './roomMaterials4.js'
import { dozingCat, drawCat } from './cat.js'
import { bedroomLight, bedroomWindowLight, roomShadows } from './studyLight.js'
import { contact, surfaceLight } from './lighting.js'

const ink='#141323', honey='#ffcb74', wood='#86412c', cream='#ffe3ac'

export function bedroomLayout(w,h) {
  const scale=Math.min(1.1,w/380)
  const extra=w-380*scale
  const anchor=Math.round(42*scale+extra*0.32)
  const stove=anchor+Math.round(9*scale)
  const chair=anchor+Math.round(89*scale)
  const bed=Math.round(222*scale+extra*0.58)
  const floor=Math.round(h*0.72)-Math.round(Math.max(0,325-h)*0.14)
  const seat=floor+Math.round(18*scale)
  const left=anchor+Math.round((h>355?17:39)*scale)
  const width=bed-left+Math.round(12*scale)
  const bottom=floor-Math.round(69*scale), y=Math.max(36,Math.min(76,Math.round(h*0.15)),bottom-206)
  const pane={x:left,y,width,height:bottom-y,bottom,cols:width<145?3:5,rows:Math.max(2,Math.round((bottom-y)/49))}
  const woolX=(Math.min(Math.round(stove/scale),Math.round(stove/scale/2)+23)+29)*scale
  const woolY=seat+19*scale
  return {w,h,bed,floor,pane,stove,chair,seat,scale,woolX,woolY,
    rockX:bed+107*scale,basketX:bed+24*scale,basketY:seat+21*scale,runnerX:chair+53*scale}
}

function cot(p,sleeping) {
  const {rect,poly,oval,line}=p
  oval('#0d0e1aa6',77,0,85,9)
  // Turned posts, pine rails and a down pillow.
  for(const a of [0,143]) {
    const top=a ? -41 : -59
    rect(ink,a,top,10,5-top)
    rect(wood,a+2,top+1,6,2-top)
    rect('#e59046',a+2,top+1,2,-top)
    oval(ink,a+4,top-3,6)
    oval('#b96938',a+4,top-3,4)
    rect(honey,a+2,top-6,3,2)
  }
  rect(ink,8,-33,136,24)
  if(p.density!==4) mattress(p,sleeping)
  plank(p,8,-16,136,7)
  if(p.density!==4) frameDetails(p)
  pillow(p,sleeping)
  if(sleeping) sleepingPortrait(p)
  const top=sleeping ? -47 : -39
  poly(ink,49,top,68,top-2,96,-40,133,-38,143,-33,143,-14,46,-14)
  poly('#255269',50,top+1,68,top,96,-38,133,-36,142,-32,142,-16,48,-16)
  poly('#4c9296',50,top+1,68,top,96,-38,133,-36,141,-32,98,-33,49,top+7)
  line('#93bfb3',52,top+1,68,top)
  line('#6cb2af',69,top,95,-38)
  for(let a=66;a<143;a+=14) {
    const b=-31+Math.min(0,Math.round((a-98)/5))*(sleeping?1:0)
    poly('#316d80',a,b,a+6,b+6,a,b+12,a-6,b+6)
    line('#8dbaab',a-5,b+6,a,b+1)
    rect(honey,a-1,b+5,3,3)
  }
  rect('#142d44',48,-20,94,5)
  rect('#cc9759',48,-19,94,1)
  for(let a=55;a<142;a+=6) rect('#69a5ae',a,-16,2,4+a%4)
  poly('#9b6849',46,top,56,top-2,61,-15,51,-13,45,-22)
  poly(cream,47,top,55,top-1,58,-18,52,-16,47,-22)
  line('#fff9dc',47,top+1,50,-23,2)
  if(sleeping && p.density!==4) restingHand(p)
}

function runner({rect,line,poly,density},x,y,radius) {
  if(density===4) return rug4({rect,line,poly},x,y,radius-5,36,false,true)
  for(let i=0;i<36;i++) {
    const r=radius+Math.floor(i/2)-5
    const edge=Math.min(i,35-i)
    rect([ink,'#582136',honey,'#b84d36','#ee9761',ink,'#d57246'][edge]??'#813548',x-r,y+i,2*r)
    for(const dir of [-1,1]) {
      if(!(i%2)) line('#eaae71',x+dir*r,y+i,x+dir*(r+6),y+i+1)
      if(edge>2) rect(honey,x+dir*(r-5),y+i,2)
    }
  }
  const count=Math.floor((radius-18)/30)
  const step=Math.round((radius-10)/(count+0.5))
  for(let j=-count;j<=count;j++) {
    const a=x+j*step, b=y+18
    for(const [i,r] of [16,13,10].entries()) poly(['#4d2335','#dd724d','#492e45'][i],
      a-r,b,a,b-r*0.62,a+r,b,a,b+r*0.62)
    poly(honey,a-8,b,a-2,b-2,a,b-6,a+2,b-2,a+8,b,a+2,b+2,a,b+6,a-2,b+2)
    rect(cream,a-1,b-1,3,3)
    if(j<count) for(const d of [-1,1]) {
      const m=a+Math.round(step/2)
      line('#dc7045',m-6,b+d*9,m,b+d*4)
      line('#dc7045',m+6,b+d*9,m,b+d*4)
      rect(honey,m-1,b+d*8,3,2)
    }
  }
}

function seaChest(p,x,y) {
  const {rect,oval,line}=p
  oval('#0c0b1b8c',x+2,y,38,5)
  rect(ink,x-31,y-27,62,27)
  for(let i=0;i<4;i++) {
    rect(i===0?'#87442a':'#64302a',x-29,y-26+i*6,58,5)
    rect('#b86e39',x-29,y-26+i*6,57)
  }
  for(const a of [-23,17]) {
    rect(ink,x+a,y-27,6,26)
    rect('#525269',x+a+1,y-26,3,24)
    for (const b of [-24,-17,-5]) rect('#daa15a',x+a+1,y+b,2)
  }
  rect(ink,x-5,y-23,10,10)
  rect('#c07a39',x-4,y-22,8,7)
  rect(honey,x-4,y-22,7)
  rect(ink,x-1,y-20,2,4)
  // A glass fishing float in its knotted net.
  oval(ink,x-9,y-42,16)
  oval('#204056',x-9,y-42,14)
  oval('#30767b',x-12,y-45,10)
  for(const a of [-1,1]) {
    line('#be8b55',x-9,y-58,x-9+8*a,y-42)
    line('#986644',x-9,y-27,x-9+8*a,y-42)
    line('#986644',x-9+14*a,y-47,x-9,y-37)
  }
  rect('#784335',x-13,y-61,8,6)
  rect(honey,x-13,y-60,8)
  rect('#ffe5a0',x-18,y-49,3,4)
  rect('#84d4ce',x-14,y-51,3)
  if(p.density===4) {
    for(let i=0;i<4;i++) {
      const b=y-24+i*6
      rect('#391f29',x-14+i,b,11,.5)
      rect('#d48a4c',x+6,b+1.25,8-i,.5)
      rect('#301b22',x-20,b+2.25,36,.5)
      for(const a of [-21,19]) {
        oval('#252231',x+a,b,1.25)
        oval('#eab26a',x+a-.25,b-.25,.75)
      }
    }
    for(const s of [-1,1]) {
      line('#f5ca7a',x-9,y-57,x-9+8*s,y-42,.5)
      line('#d9a95d',x-9+8*s,y-42,x-9,y-27,.5)
      oval('#d7a866',x-9+8*s,y-42,1.25,1)
    }
    line('#d6fff2',x-19,y-46,x-14,y-52,.75)
    line('#5fbcb5',x-6,y-30,x+1,y-36,.5)
    rect('#fff4ab',x-4,y-22,.5,6)
  }
}

function paint(p,l,shown,sleeping,glow) {
  const {bed:x,floor:y,pane,w,h,scale,chair}=l
  const {rect,oval}=p
  const rand=random(711)
  const lights=[[l.stove,y-35*scale,80*scale]]
  if(p.density!==4 && shown.lamp && glow) lights.unshift([x-24*scale,y-(shown.nightstand?49:19)*scale,(sleeping?65:95)*scale])
  masonry(p,l,rand,lights)
  for(let a=0;a<w;a+=13) {
    rect(ink,a,y-45,13,35)
    rect(['#593232','#472733','#62372e'][rand(0,2)],a+1,y-44,11,32)
    rect('#a65d3b',a+1,y-44,1,29)
    for(let i=0;i<5;i++) rect('#2b162b66',a+rand(2,9),y-rand(21,38),1,rand(3,8))
    if(p.density===4) {
      rect('#d0874b',a+2,y-42,.5,26)
      rect('#291226',a+10,y-42,1,26)
      for(let i=0;i<14;i++) {
        const x=a+rand(12,38)/4,b=y-rand(24,42)
        p.line(i%3?'#1f101e77':'#ce794566',x,b,x+.5,b+rand(2,8),.5)
      }
    }
  }
  plank(p,0,y-48,w,5)
  plank(p,0,y-17,w,5)
  rect(p.gradient(y,h,[[0,'#1c112100'],[1,'#0c1021dd']]),0,y,w,h-y)
  const foot=x+Math.round(153*scale)
  if(w-foot>55) seaChest(p,Math.round((foot+w)/2),y-4)
  windowFrame(p,pane,rand)
  const {x:left,width,bottom}=pane
  if(shown.drapes) {
    plank(p,left-11,pane.y-8,width+22,4)
    for(const dir of [1,-1]) {
      const a=dir===1 ? left-4 : left+width+4
      oval(honey,a-7*dir,pane.y-6,3)
    }
  }
  p.wicks=[]
  const lit={...p,glow}
  bedroomWall(lit,l,shown.picture,sleeping)
  const ledge=left+width-30
  for(const [i,c] of ['#9d573a','#346483','#944234'].entries()) {
    const a=ledge-10+i%2*4, b=bottom-5-i*5
    rect(ink,a-1,b-1,26,6)
    rect(c,a,b,24,4)
    rect('#efbd7c',a+2,b+1,19,2)
    if(p.density===4) {
      rect('#8d563a',a+3,b+1.75,16,.5)
      rect('#fff1bd',a+2,b+.75,18,.5)
      rect('#f1b457',a+22,b,.5,4)
    }
  }
  candle(lit,ledge,bottom-15,12,sleeping)
  if(width>135) candle(lit,ledge-20,bottom,14,sleeping)
  if(shown.runner) runner(p,Math.round((chair+foot)/2)-7,y+7,Math.round((foot-chair)/2)-8)
}

function furniture(p,l,shown,sleeping,lit) {
  const {bed:x,floor:y}=l
  const {oval,ctx}=p
  ctx.save()
  ctx.translate(x*(p.density??1),y*(p.density??1))
  if(p.density===4) {
    for(const a of [4,147]) contact(p,a,4,8)
    if(shown.nightstand) for(const a of [-37,-11]) contact(p,a,1,5)
    for(const a of [-29,29]) contact(p,l.chair-x+a,l.seat-y+2,8)
    contact(p,l.stove-x,9,27)
  }
  if(shown.nightstand) {
    oval('#110d1f99',-23,1,23,4)
    nightstand(p,-24,1)
  }
  if(!sleeping) cot(p,false)
  if(shown.lamp) {
    const base=shown.nightstand ? -30 : 0
    bedsideLamp(p,-24,base,lit)
  }
  ctx.restore()
  hearth(p,l)
}

// A shorter intake of breath, then a slow release into the pillow.
export function sleepBreath(seconds) {
  const t=seconds%4.8
  const phase=t<2?t/2:(4.8-t)/2.8
  return .5-.5*Math.cos(Math.PI*phase)
}

function sleepingBed(layer,layout,local,sx,sy) {
  const x=layout.bed-10,y=layout.floor-Math.ceil(71*sy)
  const w=Math.ceil(164*sx)+12,h=layout.floor-y+Math.ceil(11*sy)
  const select=weatherLayer(layer,surface(174,82),()=>surface(4*w,4*h))
  return (sleeping,fine,seconds)=>{
    const {pixels,sprite}=select(fine)
    sprite.visible=sleeping
    if(!sleeping) return
    // At 1× keep the same unscaled pixel grid as the other furniture.
    const dx=fine?4*sx:1,dy=fine?4*sy:1
    const left=fine?4*(local.bed*sx-x):10,base=fine?4*(local.floor*sy-y):71
    const lift=Math.round(2.4*dy*sleepBreath(seconds))
    if(lift===pixels.lift) return
    const {ctx}=pixels
    if(!pixels.rest) {
      const p=fine?roomGrid(w,h):surface(pixels.canvas.width,pixels.canvas.height)
      p.ctx.save()
      p.ctx.translate(left,base)
      if(fine) p.ctx.scale(sx,sy)
      cot(p,true)
      if(!fine) boots(p)
      p.ctx.restore()
      if(fine) {
        sprite.position.set(x,y)
        p.ctx.translate(-4*x,-4*y)
        inset(p,bedDetail(layout,true))
      } else {
        sprite.position.set((local.bed-left)*sx,(local.floor-base)*sy)
        sprite.scale.set(sx,sy)
      }
      pixels.rest=p.canvas
      ctx.drawImage(p.canvas,0,0)
    }
    // Keep the hem on the mattress. Move the hand with the top fold and
    // let the rise taper off towards the beard and the foot of the bed.
    const X=a=>Math.round(left+a*dx)
    const Y=b=>Math.round(base+b*dy)
    const top=Y(-65),fold=Y(-37),hem=Y(-21)
    const start=X(45),end=X(101)
    ctx.clearRect(start,top,end-start,hem-top)
    let from=start,rise=0
    for(let i=start;i<=end;i++) {
      const a=(i-left)/dx
      const u=Math.min(1,(a-45)/11,(101-a)/37)
      const next=Math.round(lift*u*u*(3-2*u))
      if(next===rise && i<end) continue
      const width=i-from
      ctx.drawImage(pixels.rest,from,top,width,fold-top,from,top-rise,width,fold-top)
      ctx.drawImage(pixels.rest,from,fold,width,hem-fold,from,fold-rise,width,hem-fold+rise)
      from=i
      rise=next
    }
    pixels.lift=lift
    sprite.texture.source.update()
  }
}

export function createBedroom({w,h},layer,lightLayer) {
  const layout=bedroomLayout(w,h)
  const {pane,bed,floor,stove,scale}=layout
  const drawGlass=createWindowGlass(pane,layer,'bedroom')
  const art=roomArt('bedroom',layout,layer)
  // Draw furniture at native resolution. Scale the finished pixels together
  // so adjacent stitches and the thin iron bars don't blur into each other.
  const front=surface(Math.round(w/scale),Math.round(h/scale))
  const local={}
  for(const key of ['bed','floor','seat','stove','chair']) local[key]=Math.round(layout[key]/scale)
  local.pane={x:pane.x/scale,width:pane.width/scale,cols:pane.cols}
  const sx=w/front.canvas.width,sy=h/front.canvas.height
  const place=p=>layer('bedroom',p)
  const sleeper=sleepingBed(place,layout,local,sx,sy)
  // Only the little fire and its reflection move on this layer at 4×.
  const left=local.stove-48,top=local.floor-72
  const lighting=weatherLayer(place,front,()=>weatherSurface(96,92))
  const candles=weatherBuffer(layer,'bedroom',w,floor)
  const shade=weatherBuffer(layer,'bedroom',w,h)
  const wisps=[]
  const drapes=[1,-1].map(()=>roomActor(layer,'bedroom',42,pane.height+10,0,0,shade(false).sprite))
  const curtains=[]
  const reflections=lightLayer('bedroom',0,local.floor-130,local.bed+124,224,sx,sy)
  const moth=roomActor(layer,'bedroom',24,24,12,12)
  const keeper=roomActor(layer,'bedroom',120,146,65,123)
  const chair=roomActor(layer,'bedroom',124,149,62,126)
  const drawRocker=createRocker()
  const cushion=roomActor(layer,'bedroom',76,62,38,50)
  const marks=roomActor(layer,'bedroom',72,42,36,28)
  const thread=roomActor(layer,'bedroom',38,15,0,1)
  const wool=roomActor(layer,'bedroom',52,38,12,12)
  const pet=roomActor(layer,'bedroom',60,60,30,44)
  const chairMasks=[]
  let lastTime,lastFine,lastTravel,lastLift,lastElapsed
  return {
    pane,layout,
    showDetail:art.showDetail,
    draw(frame,pieces,scene,cat) {
      const {time,sleeping}=frame
      const {brightness,smoke}=frame.wicks.bedroom
      const present=scene?.room==='bedroom' && !sleeping
      const visitor=mothAt(frame)
      if(visitor) {
        // Fold the wings against the sheltered side of the nearest glazing bar.
        const span=pane.width/pane.cols
        const x=pane.x+span*1.5-visitor.shelter*(span*.5-5)
        const y=pane.y+pane.height*.3-visitor.flight*Math.min(18,pane.height*.18)
        moth(true,art.fine,x+visitor.flight*20*Math.sin(time*3),y,1,p=>drawMoth(p,visitor))
      } else moth(false)
      drawGlass(frame,art.fine)
      const {pixels:light,sprite:evening}=shade(art.fine)
      const {pixels:fire,sprite:warmth}=lighting(art.fine)
      if(lastFine!==art.fine) {
        if(art.fine) {
          warmth.position.set(left*sx,top*sy)
          warmth.scale.set(sx/4,sy/4)
        } else warmth.scale.set(sx,sy)
        roomShadows(light,layout,{shade:1})
        light.ctx.save()
        light.ctx.globalCompositeOperation='destination-out'
        light.glow(stove,floor-35*scale,68*scale,'#ffffffed')
        light.ctx.restore()
        evening.texture.source.update()
      }
      const levels=surfaceLight(frame)
      levels.lamp*=brightness
      const shadeLevel=.05+.32*levels.twilight+.36*(1-brightness)*(1-frame.sky.daylight)
      evening.alpha=Math.max(0,shadeLevel-.12*levels.moon)*(1-.65*levels.flash)
      const bulbs=candles(art.fine)
      bulbs.sprite.alpha=brightness*(.32+.68*levels.twilight)*(1-.72*levels.flash)
      reflections(art.fine,p=>bedroomLight(p,local,frame,levels,pieces??{}))
      const key=[sleeping,...bedroomPieces.map(k=>!!pieces?.[k]?.shown)].join()
      const wall=art.paint(key,brightness**2,(room,lit)=>{
        const shown=Object.fromEntries(bedroomPieces.map(k=>[k,pieces?.[k]?.shown]))
        // Cache the candle and garland halos separately from the wall.
        if(lit) bulbs.pixels.ctx.clearRect(0,0,w,floor)
        paint(room,layout,shown,sleeping,lit?bulbs.pixels.glow:null)
        if(lit) bulbs.sprite.texture.source.update()
        if(art.fine) {
          room.ctx.save()
          room.ctx.scale(sx,sy)
          furniture(room,local,shown,sleeping,lit)
          room.ctx.restore()
          if(!sleeping) inset(room,bedDetail(layout,false))
        } else {
          front.ctx.clearRect(0,0,front.canvas.width,front.canvas.height)
          furniture(front,local,shown,sleeping,lit)
          room.ctx.drawImage(front.canvas,0,0,w,h)
        }
        lastTime=undefined
      })
      // Reuse the smoke sprites for the moving flames. The wall and the
      // soft pools of light around them can stay on their cached sheets.
      const activeWicks=smoke!==null || (art.fine && brightness>0)
      if(activeWicks) wall.wicks.forEach(({x,y},i)=>{
        wisps[i]??=roomActor(layer,'bedroom',24,44,12,42)
        wisps[i](true,art.fine,x,y,1,p=>{
          if(art.fine && brightness) {
            p.ctx.globalAlpha=brightness**2
            wickFlame(p,0,0,7.5,time+x*.71)
            p.ctx.globalAlpha=1
          }
          wickSmoke(p,0,0,smoke,x+y)
        })
      })
      for(let i=activeWicks?wall.wicks.length:0;i<wisps.length;i++) wisps[i](false)
      const n=art.fine?4:1
      const draped=pieces?.drapes?.shown
      if(draped) {
        curtains[n]??=createCurtains(pane,n,true)
        chairMasks[n]??=roomMask(n,pane.x-12,pane.bottom-40,46,60,q=>{
          q.ctx.scale(sx,sy)
          q.ctx.translate(local.chair*n,local.seat*n)
          armchair(q)
        })
      }
      let hem
      drapes.forEach((show,i)=>{
        const x=i?pane.x+pane.width-30:pane.x-12,y=pane.y-4
        const canvas=show(draped,art.fine,x,y,1,p=>{
          p.ctx.translate(-n*x,-n*y)
          curtains[n](p,frame,false,i?-1:1)
          if(!i) clearBehind(p,chairMasks[n],n)
        })
        if(!i && canvas) hem={canvas,x,y}
      })
      sleeper(sleeping,art.fine,frame.sleepTime)
      const {travel=0,lift=0}=cat??{}
      if(travel!==lastTravel || lift!==lastLift || lastFine!==art.fine) {
        wool(true,art.fine,layout.woolX+travel*scale,layout.woolY-lift*scale,scale,p=>yarnBall(p,travel,lift))
        lastTravel=travel
        lastLift=lift
      }
      if(lastTime!==time || lastFine!==art.fine || !art.fine && lastElapsed!==frame.elapsed) {
        fire.ctx.clearRect(0,0,fire.canvas.width,fire.canvas.height)
        fire.ctx.save()
        if(art.fine) fire.ctx.translate(-left,-top)
        firelight(fire,local,time)
        if(!art.fine) {
          bedroomWindowLight(fire,local,frame,levels)
          if(levels.lamp && pieces?.lamp?.shown) {
            const y=local.floor-(pieces.nightstand?.shown?49:19)
            fire.ctx.globalAlpha=levels.lamp
            fire.glow(local.bed-24,y,sleeping?32:49,'#ff8b219c')
            fire.glow(local.bed-24,y,19,'#ffdf84bc')
          }
        }
        fire.ctx.restore()
        warmth.texture.source.update()
        lastFine=art.fine
        lastElapsed=frame.elapsed
        lastTime=time
      }
      const rocking=present && scene.action==='rock'
      const lamp=present && scene.key==='lamplight' && pieces?.lamp?.shown
      const x=lamp?bed+21*scale:scene?.bedside?bed+72*scale:layout.chair
      const byHand=cat?.place==='knee' && present && !scene.bedside && !rocking
      keeper(present && !rocking,art.fine,x,scene?.bedside?floor+6*scale:layout.seat,scale,p=>{
        const pose=roomPose(scene,frame.elapsed,frame.motion)
        if(visitor && pose.action==='read' && !byHand) {
          pose.head=pose.brim=visitor.look
          pose.eyes=Math.min(1,visitor.look*1.5)
          pose.page*=1-visitor.look
          pose.smooth*=1-visitor.look
          pose.turn*=1-visitor.look
        }
        pose.knee=byHand
        if(!byHand) pose.pet=0
        else {
          if(!frame.motion && pose.action==='read') pose.pet=1
          pose.smile=pose.pet
          pose.brim=Math.max(pose.brim,pose.pet)
        }
        drawBedroomKeeper(p,pose,frame,cat?.kick??0)
        indoorLight(p,frame,true)
        if(lamp) {
          p.ctx.globalAlpha=brightness
          p.glow(-20,-49,55,'#ffb13c68')
        }
      },2)
      thread(frame.traces?.runner,art.fine,layout.runnerX-5*scale,floor+31*scale,scale,p=>looseThread(p,frame.traces.runner))
      chair(pieces?.rocker?.shown,art.fine,layout.rockX,layout.seat+19*scale,.88*scale,p=>{
        const pose=rocking && roomPose(scene,frame.elapsed,frame.motion)
        if(pose) pose.rock=rockingMotion(pose.age)
        const occupant=(q,plane)=>{
          // The toes plant on the floor, while the knees follow the seat.
          drawRockingBoots(p,pose.rock,plane)
          drawBedroomKeeper(q,pose,frame)
        }
        drawRocker(p,pose?pose.rock.swing:0,rocking && occupant)
        indoorLight(p,frame,true)
      },3)
      const nested=pieces?.basket?.shown && cat?.inBasket
      cushion(pieces?.basket?.shown,art.fine,layout.basketX,layout.basketY,scale,p=>{
        basket(p,false)
        if(nested) drawCat(p,{...cat,x:(cat.x-layout.basketX)/scale,y:(cat.y-layout.basketY)/scale},time)
        basket(p,true)
      },3) // The whole basket, including its occupant, sits in front of the reader's boots.
      // The book lies flat on the sheepskin. Leave the seat clear for the cat.
      const occupied=cat && Math.abs(cat.x-layout.chair)<33*scale && Math.abs(cat.y-(layout.seat-34*scale))<19*scale
      marks(frame.traces?.book && !occupied,art.fine,layout.chair,layout.seat-30*scale,scale,p=>{
        p.ctx.globalAlpha=frame.traces.book
        p.oval('#36162693',0,-2,21,5)
        p.ctx.scale(.94,.48)
        openBook(p)
      })
      pet(cat && !byHand && !nested,art.fine,cat?.x,cat?.y,scale,p=>{
        if(cat.action==='curl') dozingCat(p,time)
        else drawCat(p,{...cat,x:0,y:0},time)
        if(cat.action==='tail' && hem) {
          // The drape belongs to the wall, the cat to the scaled furniture.
          p.ctx.scale(1/scale,1/scale)
          p.ctx.translate(-cat.x*n,-cat.y*n)
          clearBehind(p,hem,n)
          clearBehind(p,chairMasks[n],n)
        }
        if(cat.basket) {
          const n=p.density??1
          // The knitting basket stays put while the paws rise and fall.
          const rim=(layout.seat+9*scale-cat.y)/scale
          const left=(layout.woolX-cat.x)/scale-29-20
          p.ctx.clearRect(Math.round(left*n),Math.round(rim*n),41*n,18*n)
        }
      },cat?.onBed || cat?.action==='tail'?1:4)
    },
  }
}
