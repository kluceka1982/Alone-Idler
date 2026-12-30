import { clearBehind, random } from './pixels.js'
import { createGlassRain, createWinterGlass, fogGlass } from './glass.js'
import { paneMoisture } from './moisture.js'
import { stove, study } from './study.js'
import { drawCat } from './cat.js'
import { discoveryGlints, keepsakes } from './discoveries.js'
import { createCurtains, workInProgress } from './furnishings.js'
import { deskLight, reflectedLight, roomLight, roomShadows } from './studyLight.js'
import { surfaceLight } from './lighting.js'
import { roomActor, roomArt, roomMask } from './roomArt.js'
import { at, roomPose } from './roomKeeper.js'
import { backrest, drawStudyKeeper } from './studyKeeper.js'
import { weatherBuffer } from './weatherLayer.js'
import { wickFlame, wickSmoke } from './candlelight.js'
import { rainSlope, streak } from './particles.js'
import { sideWind, wrap } from './wind.js'
import { enamel } from './study4.js'
import { feeder } from './home.js'
import { looseThread } from './traces.js'

export function glass(p,{width,height},frame,drawDrops) {
  const {time,rain,sky,particleStep=1}=frame
  const {ctx,rect,line}=p
  ctx.clearRect(0,0,width,height)
  rect(p.gradient(0,height,[[0,'#08162466'],[0.62,'#142d3e12'],[1,'#0c182b3d']]),0,0,width,height)
  for(let i=0;i<5;i++) {
    const x=(i+0.38)*width/5
    if(p.fine) {
      line('#d6edff0d',x,0,x-16,38,1.25)
      line('#d6edff1a',x+2.25,0,x-13.75,38,.5)
      line('#d6edff13',x+4,0,x-12,38,.5)
    } else {
      line('#d6edff19',x,0,x-16,38,2)
      line('#d6edff12',x+4,0,x-12,38)
    }
  }
  ctx.globalAlpha=sky.daylight*0.085
  rect('#e6f4ff',0,0,width,height)
  ctx.globalAlpha=1
  if(rain) {
    const rand=random(149)
    const slope=rainSlope(frame)
    ctx.globalAlpha=Math.min(0.38,Math.sqrt(rain)*0.5)
    for(let i=0;i<width*height/320/particleStep;i++) {
      const speed=rand(80,138), len=Math.max(1,Math.round(rand(4,12)*rain))
      const y=(rand(0,height)+time*speed)%(height+12)
      const x=wrap(rand(0,width)+speed*(frame.rainDrift??time*slope),width)
      if(p.fine) streak(p,x,y,len,slope,1)
      else line('#bed5e6',x,y,x-len*slope,y-len)
    }
  }
  const residue=paneMoisture(frame)
  if(rain || residue) drawDrops(p,time,rain,particleStep,residue)
}

export function steam(p,x,y,time,strength) {
  for(let i=0;i<16;i++) {
    const t=(i/16+time*0.37)%1
    const dx=Math.sin(t*7-time*2)*3*t+Math.cos(i)*t*2
    p.ctx.globalAlpha=(1-t)*strength
    if(p.fine) {
      p.oval('#fff1d4bb',x+dx+1,y-t*23,1+t*1.5,1.25)
      p.oval('#fffaf080',x+dx+2.5,y-t*23-.5,.75+t,.75)
    } else p.rect('#fff1d4',x+dx,y-t*23,2+t*3,2)
  }
  p.ctx.globalAlpha=1
}

export function fire(p,x,y,time) {
  const {rect,poly,oval,line}=p
  const flare=Math.sin(time*7)*0.08+Math.sin(time*13)*0.05
  p.ctx.save()
  p.ctx.translate(x,y)
  oval('#7f3015',0,-20,14,13)
  rect('#832613',-14,-20,29,19)
  for(let i=-11;i<14;i+=5) {
    const top=-20-6*Math.sin(i+time*6)-4*Math.cos(i*3+time*8)
    const lean=Math.sin(time*3+i)*3
    const tip=i+(p.fine?lean:Math.round(lean))
    for(const [color,f] of [['#f65a18',1],['#ffb82b',0.76],['#fff691',0.46]]) {
      if(p.fine) {
        const bend=1.5*Math.sin(i+time*5),h=top*f
        poly(color,i-4,-3,i-3+bend,h*.53,i-1-bend,h*.75,tip,h,
          i+1.5-bend,h*.74,i+3+bend,h*.44,i+3,-2)
      } else poly(color,i-4,-3,i-3,top*f*0.52,tip,top*f,i+4,-6,i+3,-2)
    }
  }
  for(const i of [-1,1]) {
    line('#391720',-12,-6+i*3,10,-6-i*3,3)
    line('#f88323',-12,-6+i*3,10,-6-i*3)
    if(p.fine) line('#ffcf4c',-10,-6.5+i*2.75,7,-6.5-i*2.75,.5)
  }
  for(let i=0;i<10;i++) {
    const age=(i*0.31+time*0.75)%1
    rect('#fff4ab',10*Math.sin(i*3+age),-6-age*21,p.fine ? .5 : 1,1)
  }
  p.ctx.globalAlpha=0.82+flare
  for(let i=0;i<5;i++) {
    const age=(time*0.42+i*0.2)%1
    const a=-11+5*i+Math.sin(i+time*3),b=-7-age*18
    if(p.fine) {
      rect('#ffbf56',a,b,.5,1)
      rect('#fffacd',a,b,.25,.5)
      rect('#ff6e2b99',a-.25,b+1,.25,.75)
    } else rect('#ffbf56',a,b)
  }
  // Both showers of sparks rise behind the ironwork.
  p.ctx.globalAlpha=1
  for(const a of [-9,0,9]) {
    rect('#201620',a,-30,2,31)
    rect('#be6628',a+2,-25,1,25)
    for(const s of [-1,1]) line('#291b20',a,-28,a+4*s,-33,2)
    if(p.fine) {
      rect('#533032',a+.25,-27,.5,26)
      rect('#ffa53d',a+1.75,-19,.5,15)
    }
  }
  rect('#241720',-15,-19,31,2)
  rect('#f89536',-15,-17,30)
  p.ctx.globalAlpha=0.82+flare
  p.glow(0,-11,49,'#ff751740')
  p.glow(0,-11,18,'#ffb1344e')
  p.ctx.translate(-2,38)
  p.ctx.scale(1,0.28)
  p.glow(0,0,63,'#ff9b398a')
  p.line('#ffe7a4',-9,-29,6,-29)
  p.ctx.restore()
}

function lampFlame(p,l,time,fine,brightness) {
  const {rect,oval,poly,ctx}=p
  const {lamp,desk}=l
  const y=desk-28
  const wave=Math.sin(time*4)+Math.sin(time*8)
  const flicker=fine?wave:Math.round(wave)
  ctx.globalAlpha=brightness**2
  if(!fine) {
    oval('#ff9522',lamp,y-3,4,6)
    poly('#ffb332',lamp-4,y,lamp+flicker,y-16,lamp+4,y)
    oval('#ffffbe',lamp,y-3,2,5)
    rect('#fff7cb',lamp,y-9,1,5)
  }
  ctx.globalAlpha=brightness*(0.87+0.06*flicker)
  p.glow(lamp,y-4,62,'#ff9e343b')
  p.glow(lamp,y-4,22,'#ffb42987')
  ctx.save()
  ctx.translate(lamp,desk-4)
  ctx.scale(1,0.18)
  p.glow(-13,0,92,'#ffcf6742')
  ctx.restore()
  p.glow(l.book,desk-8,31,'#ffbc4820')
  if(fine) {
    ctx.globalAlpha=brightness**2
    wickFlame(p,lamp,y,15,time)
  } else {
    oval('#fff9b4',lamp,y-4,2,5)
    rect('#ffe7a7',lamp-6,y+9,13)
    rect('#eeaa56',lamp-9,y+22,17)
    p.line('#fff5b4',lamp-8,y-7,lamp-4,y-15)
    rect('#fff6ba',lamp+7,y-6,1,6)
    rect('#fff4b7',lamp-4,y-20,8)
    rect('#fff4bb',lamp+4,y+11,2,4)
  }
  ctx.globalAlpha=1
}

function fireAndLamp(p,l,{time,wicks},fine,action) {
  const {stove,floor,desk}=l
  fire(p,stove+6,floor-37,time)
  const {brightness,smoke}=wicks.study
  if(brightness) lampFlame(p,l,time,fine,brightness)
  else p.rect('#171420',l.lamp-1,desk-30,2,3)
  wickSmoke(p,l.lamp,desk-53,smoke)
  if(!fine) p.rect('#fff2b3',stove+11,floor-105,1,4+Math.round(Math.sin(time*4)+Math.sin(time*8)))
  steam(p,stove+25,floor-111,time*0.9,0.42)
  if(action!=='tea') steam(p,l.tea,desk-17,time,0.7)
}

export function createWindowGlass(pane,layer,room) {
  const buffer=weatherBuffer(layer,room,pane.width,pane.height,pane.x,pane.y)
  const drawDrops=createGlassRain(pane)
  const drawWinter=[createWinterGlass(pane),createWinterGlass(pane)]
  return (frame,fine,reflection,glint=0)=>{
    const {pixels:window,sprite:drops}=buffer(fine)
    drops.label='window-glass'
    // Each resolution owns a pane. Repaint dry glass once more when
    // the cat's glint fades or the weather clears.
    const {rain,snow,frost,sky,fog}=frame
    const wet=rain || snow || fog || frame.wet
    if(!wet && window.daylight===sky.daylight && window.frost===frost && window.glint===glint) return
    window.daylight=wet ? undefined : sky.daylight
    window.frost=frost
    window.glint=glint
    glass(window,pane,frame,drawDrops)
    // Reflected waves belong behind the sash, curtains and flowers.
    if(glint) {
      window.ctx.save()
      window.ctx.globalAlpha=glint
      for(let i=0;i<5;i++) {
        const x=pane.width*(.73+.1*glint)+Math.sin(i*4)*6,y=pane.height*.78+i*2
        window.rect('#ffedb3',x,y,9-i,1)
        if(window.fine) {
          window.fine.rect('#fffae1',x+2,y-.25,3,.5)
          window.fine.rect('#ffce74b0',x-1.5,y+.75,2,.25)
        }
      }
      window.ctx.restore()
    }
    if(fog) fogGlass(window,pane,frame,room==='room',reflection)
    drawWinter[Number(fine)](window,frame)
    drops.texture.source.update()
  }
}

export function createInterior(layout,layer,lightLayer) {
  const {x,y,width,height}=layout.pane
  const drop=Math.round(Math.min(52,height*.48))
  const outside=roomActor(layer,'room',86,62,58,54)
  const drawGlass=createWindowGlass(layout.pane,layer,'room')
  const art=roomArt('room',layout,layer)
  const curtains=[],kettles=[]
  const lighting=weatherBuffer(layer,'room',layout.w,layout.h)
  // Both lighting textures stay above the two moving strips of cloth.
  const hems=[1,-1].map(()=>roomActor(layer,'room',52,height+8,0,0,lighting(false).sprite))
  const light=lightLayer('room',0,layout.floor-130,layout.lamp+44,155)
  const keeper=roomActor(layer,'room',152,180,40,82)
  const pet=roomActor(layer,'room',60,60,30,44)
  let hornAt
  return {
    layout,
    showDetail:art.showDetail,
    draw(frame,cat,second,journal,workshop,scene,horn,order,stage,discoveries) {
      const {elapsed}=frame
      const action=scene?.room==='study'?scene.action:null
      if(horn && action==='write') hornAt=elapsed
      const appearance=workshop ? [Object.values(workshop.pieces).map(p=>p.shown),workshop.bound.length,workshop.plans.length,workshop.active].join() : ''
      const {brightness}=frame.wicks.study
      const key=[appearance,art.fine && second,art.fine && Object.keys(journal),journal.herb,action,order,stage].join()
      const furniture=art.paint(key,brightness,(walls,lit)=>{
        study(layout,workshop,walls,action,stage,lit)
        if(stage) workInProgress(walls,layout.station,order,stage)
        if(art.fine) {
          keepsakes(walls,layout,journal)
          if(second) enamel(walls,layout.second,layout.desk,1)
        }
      })
      const {deskMask}=furniture
      const levels=roomLight(frame)
      const lightLevels=surfaceLight(frame)
      lightLevels.lamp*=brightness
      levels.shade+=.37*(1-brightness)*(1-frame.sky.daylight)
      const {pixels:front,sprite:warmth}=lighting(art.fine)
      warmth.label='study-lighting'
      levels.shade=Math.max(0,levels.shade-.12*lightLevels.moon)*(1-.55*lightLevels.flash)
      roomShadows(front,layout,levels)
      if(frame.traces?.ring) {
        front.ctx.save()
        front.ctx.globalAlpha=frame.traces.ring
        const x=layout.chair+30,y=layout.desk+2
        for(let i=0;i<38;i++) front.rect(i<22?'#53241b':'#e99e58',x+9*Math.cos(i*.16),y+2*Math.sin(i*.16),1.5)
        front.ctx.restore()
      }
      if(frame.traces?.rug) at(front,layout.w*.77-29,layout.floor+9,()=>looseThread(front,frame.traces.rug))
      // The cord, roof and visiting bird all hang outside the glass and sash.
      outside(workshop?.pieces.feeder?.shown,art.fine,x+Math.round(width*.73),y+drop,1,p=>{
        const n=p.density??1
        const swing=frame.motion?sideWind(frame)*(.065+.07*Math.max(frame.storm,frame.thunderstorm)):0
        p.ctx.translate(0,-drop*n)
        p.ctx.rotate(swing*(.7+.36*Math.sin(frame.time*2.7)+.16*Math.sin(frame.time*4.1)))
        p.ctx.translate(0,drop*n)
        p.line('#3d2430',0,-drop,0,-28,2)
        p.line('#d1984e',0,-drop,0,-28)
        feeder(p,frame.date.season===3,frame.wildlife.feeder,frame)
      },-1)
      if(frame.wetBoots) {
        const {ctx,oval,rect}=front
        for(let i=0;i<6;i++) {
          const x=layout.w-12-i*17,y=layout.floor+15-i+(i%2?4:-3)
          ctx.globalAlpha=frame.wetBoots*(.65-i*.08)
          oval('#110f20',x,y,5,2)
          rect('#191322',x+6,y-1,4,3)
          rect('#9ca4b785',x-3,y+1,6,front.fine?.5:1)
        }
        ctx.globalAlpha=1
      }
      const draped=workshop?.pieces.curtains?.shown
      const n=art.fine?4:1
      if(draped) curtains[n]??=createCurtains(layout.pane,n)
      let rightHem
      hems.forEach((show,i)=>{
        const left=i?x+width-40:x-12
        const canvas=show(draped,art.fine,left,y-4,1,p=>{
          p.ctx.translate(-n*left,-n*(y-4))
          curtains[n](p,frame,i && workshop.pieces.flowers?.shown,i?-1:1)
          if(i) clearBehind(p,deskMask,n)
          else if(layout.narrow) {
            kettles[n]??=roomMask(n,layout.stove,layout.floor-130,34,40,q=>stove(q,layout))
            clearBehind(p,kettles[n],n)
          }
        })
        if(i && canvas) rightHem={canvas,x:left,y:y-4}
      })
      reflectedLight(front,layout,frame,levels,backrest(furniture))
      fireAndLamp(front,layout,frame,art.fine,action)
      light(art.fine,p=>deskLight(p,layout,frame,lightLevels,action))
      if(!art.fine) keepsakes(front,layout,journal)
      if(second && !art.fine) {
        const {second:x,desk:y}=layout
        front.oval('#0e1725',x+8,y-7,5)
        front.oval('#9c6846',x+8,y-7,3)
        front.rect('#101727',x-7,y-14,15,14)
        front.rect('#243857',x-6,y-12,13,11)
        front.rect('#7493a5',x-5,y-12,2,10)
        front.oval('#ffe1a3',x,y-14,7,2)
        front.oval('#632e1d',x,y-14,5,1)
      }
      if(second) steam(front,layout.second,layout.desk-17,frame.time+0.7,0.82)
      if(discoveries) discoveryGlints(front,discoveries,frame)
      const reflection=keeper(action,art.fine,action==='warm'?layout.stove+16:layout.chair,layout.desk,1,p=>{
        drawStudyKeeper(p,layout,roomPose(scene,elapsed,frame.motion,hornAt),frame,cat)
      },2)
      const glint=cat?.window?.light
      drawGlass(frame,art.fine,reflection,glint>.02?glint:0)
      const sill=cat && cat.y===layout.pane.bottom && cat.x>=layout.pane.x && cat.x<layout.pane.x+layout.pane.width
      // The sill is behind the easel. Keep the story clue visible.
      pet(cat,art.fine,cat?.x,cat?.y,1,p=>{
        drawCat(p,{...cat,x:0,y:0,sill},frame.time)
        const {chair,desk,lamp}=layout
        if(sill || cat.behindDesk && cat.y<desk-4) {
          p.ctx.translate(-cat.x*n,-cat.y*n)
          clearBehind(p,deskMask,n)
          if(cat.action==='tail' && rightHem) clearBehind(p,rightHem,n)
          // The flame moves inside the transparent chimney.
          p.ctx.globalCompositeOperation='destination-out'
          at(p,lamp,desk,()=>p.poly('#000',-4,-52,4,-52,4,-43,9,-33,7,-25,-7,-25,-9,-33,-4,-43))
        } else if((cat.action==='jump' || cat.y===desk+43) && Math.abs(cat.x-chair)<56) {
          p.ctx.globalCompositeOperation='destination-out'
          p.ctx.drawImage(backrest(p),(chair-cat.x-35)*n,(desk-cat.y-14)*n)
        }
      },cat?.behindDesk || sill && cat.place!=='clue'?1:3)
      warmth.texture.source.update()
    },
  }
}
