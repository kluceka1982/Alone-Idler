import { lightOn } from '../game/lights.js'
import { random, surface, weatherSurface } from './pixels.js'
import { skyWash, weatherLayer } from './weatherLayer.js'
import { sideWind, sprayDrift, wrap } from './wind.js'
import { moisture, puddles, rainRing } from './moisture.js'
import { surfaceLight } from './lighting.js'

// A low, ragged shelf over the water. Keep its silhouette legible even
// without flashes, motion or sound.
export function stormShelf(width,horizon,electric,fine=false,seed=0,target) {
  const p=target??(fine?weatherSurface:surface)(width*2,horizon)
  p.shelfSeed=seed
  const brush=p.fine??p
  // Wrap the individual billows before duplicating the tile. The two
  // edges then meet even for a strong wind blowing from the right.
  function oval(color,x,y,w,h) {
    x=wrap(x,width)
    brush.oval(color,x,y,w,h)
    if(x<w) brush.oval(color,x+width,y,w,h)
    if(x+w>=width) brush.oval(color,x-width,y,w,h)
  }
  const rand=random((electric?637:941)+seed)
  const fray=random((electric?129:871)+seed)
  const curl=random(1521+seed)
  p.rect(p.gradient(0,horizon,electric ? [
    [0,'#1d1b3a'],[0.65,'#493f68'],[0.9,'#a791b3'],[1,'#c7c1d9'],
  ] : [
    [0,'#162b40'],[0.65,'#2c5060'],[0.92,'#72929c'],[1,'#b3c2c3'],
  ]),0,0,width,horizon)
  // Long billows overlap above a few torn wisps on the leading edge.
  for(let i=0;i<3;i++) {
    const base=horizon*(0.82-i*0.16)
    for(let x=0;x<width;x+=rand(7,22)) {
      const angle=2*Math.PI*x/width
      const y=base+Math.sin(angle*Math.round(width/295)+i*3+seed)*11+
        Math.sin(angle*Math.round(width/119)+i+seed)*4+rand(-3,3)
      const w=rand(16,54),h=rand(5,15)
      if(fine) for(let j=-4;j<=4;j++) {
        const top=y-h-h*Math.sqrt(1-(j/5)**2)
        const span=w*curl(16,28)/100
        oval(electric?'#33295153':'#12293e52',x+w*j/5,top,span,curl(4,17)*.25)
        oval('#1623384d',x+w*j/5-1,top+1,span*.7,1.25)
      }
      oval(electric?'#28204465':'#10283866',x,y-h,w,h)
      oval('#11193055',x-3,y-h-3,w-3,h-2)
      if(rand()) oval('#15253a48',x+6,y+rand(1,6),rand(4,21),rand(1,3))
      if(fine) {
        for(let j=0;j<5;j++) {
          const a=x+fray(-w,w),b=y-h*.33+fray(-4,3)
          const span=fray(4,17),depth=fray(3,14)/4
          oval(electric?'#9987bc19':'#acd7e019',a,b,span,depth)
          oval('#141a3755',a+1,b-1,span,depth)
          // Scud tears away from the rolling front in thin horizontal curls.
          const low=b+depth,tip=a+span*.62
          oval(electric?'#b59dd52e':'#8fcad12e',a,low,span*.7,.5)
          for(let k=0;k<4;k++) {
            const u=tip-k*span*.4,v=low+curl(-6,4)*.25
            const radius=span*curl(3,10)/24
            oval('#0c1a3444',u,v,radius,depth*.53)
            oval(electric?'#d7c6f22b':'#e2f5eb25',u-.5,v+depth*.5,radius*.7,.25)
          }
        }
      }
    }
  }
  const scale=fine?4:1
  p.ctx.drawImage(p.canvas,0,0,width*scale,horizon*scale,width,0,width,horizon)
  return p
}

export function shelfOffset(driftTime,width,electric,scale) {
  return wrap(Math.round(driftTime*(electric?1.12:.84)*scale),width*scale)/scale-width
}

function strikePath(p,horizon,strike,boltX) {
  const rand=random(Math.round(strike*1000))
  const w=p.canvas.width/(p.fine?4:1)
  const forks=random(Math.round(strike*1000)+612)
  const foot=Math.round(w*boltX)
  p.ctx.clearRect(0,0,w,horizon)
  p.glow(foot,horizon-52,122,'#c3c6ffba')
  p.glow(foot,horizon-6,43,'#e1f4ffce')
  let x=foot,y=horizon
  while(y>horizon*0.39) {
    const dx=Math.max(6-x,rand(-7,8)),dy=rand(4,11)
    if(!rand(0,3)) {
      let a=x,b=y
      for(let j=0;j<4;j++) {
        const c=a+rand(1,8)*Math.sign(dx),d=b+rand(1,6)
        if(p.fine) {
          p.fine.line('#e2eaffc0',a,b,c,d,j<2 ? .5 : .25)
          p.fine.line('#cbd5ff80',a,b,c+forks(-4,4),d-2)
          if(j===1) {
            const tip=c+(c-a)*.75
            p.fine.line('#ecfaffad',c,d,tip,d+3,.25)
            p.fine.line('#b8caff80',tip,d+3,tip+2,d+6,.25)
          }
        } else p.line('#dce5ff9a',a,b,c,d)
        a=c
        b=d
      }
    }
    if(p.fine) {
      p.glow(x,y,10,'#b4baff3c')
      const a=x+dx/2+forks(-7,7)/4,b=y-dy/2
      p.fine.line('#b7caff22',x-2,y-2,a-2,b-2,3.5)
      for(const [color,size] of [['#939eff22',2.5],['#d7e4ff78',1.25],['#ffffff',.75]]) {
        const r=size/2
        p.fine.line(color,x-r,y-r,a-r,b-r,size)
        p.fine.line(color,a-r,b-r,x+dx-r,y-dy-r,size)
      }
      p.fine.line('#f5fcffcb',x+.25,y,a+.25,b,.25)
      p.fine.line('#ffffffcc',a+.25,b,x+dx,y-dy,.25)
    } else {
      p.line('#aeacff75',x-1,y,x+dx-1,y-dy,3)
      p.line('#f9fdff',x,y,x+dx,y-dy)
    }
    x+=dx
    y-=dy
  }
  p.glow(x,y,39,'#ece8ffb0')
}

export function stormSky(layer,width,horizon,cache) {
  const gale=weatherLayer(layer,stormShelf(width,horizon,false),()=>cache.gale??=stormShelf(width,horizon,false,true))
  const clouds=weatherLayer(layer,stormShelf(width,horizon,true),()=>cache.thunder??=stormShelf(width,horizon,true,true))
  const lightning=weatherLayer(layer,surface(width,horizon),()=>weatherSurface(width,horizon))
  const afterglow=skyWash(layer,width,horizon,(p,w)=>{
    p.rect(p.gradient(0,horizon,[[0,'#a8b6ff22'],[.65,'#d7e2ffac'],[1,'#e1f4ff77']]),0,0,w,horizon)
  })
  // All four bearings can be visible together. Cache one period per
  // bearing and keep the scrolling sprite at its normal two periods.
  const shelves=new Map()
  function showShelf({sprite,pixels},electric,alpha,fine,seed,driftTime) {
    sprite.visible=alpha>0
    sprite.x=shelfOffset(driftTime,width,electric,fine?4:1)
    if(alpha && pixels.shelfSeed!==seed) {
      const key=(fine?'fine':'base')+(electric?~seed:seed)
      if(!shelves.has(key)) {
        stormShelf(width,horizon,electric,fine,seed,pixels)
        const n=fine?4:1
        const tile=surface(width*n,horizon*n)
        tile.ctx.drawImage(pixels.canvas,0,0)
        shelves.set(key,tile.canvas)
      } else {
        const tile=shelves.get(key)
        pixels.ctx.drawImage(tile,0,0,width,horizon)
        pixels.ctx.drawImage(tile,width,0,width,horizon)
        pixels.shelfSeed=seed
      }
      sprite.texture.source.update()
    }
    sprite.alpha=alpha
  }
  return ({storm,thunderstorm,flash,strike,boltX,driftTime},fine,seed=0)=>{
    showShelf(gale(fine),false,storm*.67,fine,seed,driftTime)
    showShelf(clouds(fine),true,thunderstorm*.77,fine,seed,driftTime)
    afterglow(fine).alpha=boltX==null?flash:0
    const {sprite:light,pixels:bolt}=lightning(fine)
    if(flash && boltX!=null && strike!==bolt.last) {
      strikePath(bolt,horizon,strike,boltX)
      light.texture.source.update()
      bolt.last=strike
    }
    light.alpha=boltX==null?0:flash
  }
}

// The white lip and the airborne spray break on the same three rocks.
// The third coordinate is the half-width of each fixed rock.
export const outcrop=[[-9,5,10],[-36,17,15],[5,20,19]]

export function impactStrength(surf,time,side) {
  const phase=time*.51+side*.32+.08
  return surf*(.65+.35*Math.sin(phase*Math.PI)**2)
}

export function spray(p,x,y,frame,{gale,drift,foam,surf}) {
  const {time,particleStep=1}=frame
  const rand=random(801)
  const impact=outcrop.map((_,i)=>impactStrength(surf,time,i))
  for(let i=0;i<112;i++) {
    const side=i%3, fine=rand(0,3)===0
    const age=(time*0.51+side*0.32+rand(0,16)/100)%1
    const [dx,dy,w]=outcrop[side]
    const a=dx+rand(-w,2)
    const spread=rand(-20,20)
    const height=rand(14,32)+(fine?19:0)
    if(i%particleStep) continue
    const blow=sprayDrift(frame,age/.51,drift)
    const strength=gale*(.12+.88*impact[side])
    const vx=spread*strength+blow*(fine?46:26)
    const left=x+a+vx*age
    const top=y+dy-4*age*(1-age)*height*strength
    p.ctx.globalAlpha=foam*strength*(1-age**2)
    if(p.fine) {
      const {rect,line}=p.fine
      const trail=blow*age*3
      if(fine) line('#ebfcff',left,top,left+trail,top+.25,.5)
      else {
        line('#73a0b7',left,top+1,left+3,top,1)
        line('#e1fbff',left,top,left+2+trail,top-.75,.5)
        rect('#ffffff',left+2+trail,top-2-age*3,.5,.5)
        rect('#bbdfed',left-.5,top+.75,.75,.5)
        rect('#d7f6ff',left+1+trail*.5,top-1.25,.25,.5)
        rect('#8ecfdeb0',left+trail*1.4,top-1-age*4,.5,.25)
        line('#cff4ff8c',left+1,top,left+trail,top+1.5,.25)
      }
      continue
    }
    p.rect(fine?'#e7f8ff':'#a2c5d5',left,top,fine?1:4,fine?1:2)
    if(!fine) p.rect('#ebffff',left+1,top-1,2)
  }
  p.ctx.globalAlpha=1
}

// Local coordinates follow the same stone courses, lamp and planks as
// the island. Water in the hollows lingers after the roof stops dripping.
export function wetShore(p,layout,frame,water=moisture(frame)) {
  const {end,lampPost,compact}=layout
  const {drips=0,sky,time,flash}=frame
  const {film:wet,damp,ice}=water
  const light=surfaceLight(frame,water)
  const lantern=lightOn(frame.fixtureLights,'dock')?light.lamp:0
  const drift=sideWind(frame)
  const {ctx,rect,line}=p
  const rand=random(460)
  const sun=sky.daylight*sky.direct
  const lamp=lampPost-13
  ctx.globalAlpha=wet*0.46
  rect('#162b42',end+4,82,-end-25,5)
  for(let x=end+5;x<-24;x+=5) {
    const d=Math.abs(x-lamp)
    const warmth=lantern*Math.max(0,1-d/24)
    const gleam=0.5+0.5*Math.sin(time*1.6+x)
    ctx.globalAlpha=wet*Math.min(1,0.24+warmth*0.54+sun*0.22+flash*0.5)
    line(warmth>.25?'#ffcd79':'#a8c9df',x,86,x+2,82,p.fine ? .5 : 1)
    ctx.globalAlpha*=0.5+0.5*gleam
    rect(warmth>.25 || sun>0.6?'#fff5b9':'#e3f7ff',x,rand(83,86),rand(2,5),p.fine ? .5 : 1)
  }
  drawPuddles(p,layout,frame,damp,ice,light)
  for(const [x,y,n] of [[-98,43,12],[-67,65,8],[48,30,12]]) {
    for(let i=0;i<n;i++) {
      const row=y-(x>0?i*2:0)
      const left=x+i*8
      ctx.globalAlpha=wet*0.55
      rect('#233d54',left,row,7,2)
      ctx.globalAlpha=wet*Math.min(1,0.55+sun*0.35+flash*0.4)
      rect(sun>0.55?'#ffe9b2':'#c3e3ed',left+1,row,rand(2,6),p.fine ? .5 : 1)
    }
  }
  // Condensation can glint on wood but cannot feed the roof or rivulets.
  if(!damp && !drips) {
    ctx.globalAlpha=1
    return
  }
  for(let i=0;i<26;i++) {
    const x=rand(-87,6), y=rand(26,38)
    ctx.globalAlpha=damp*(1-ice)*(0.21+0.12*Math.sin(time*1.2+i))
    line('#bde8f7',x,y,x-3,y+rand(4,8),p.fine ? .5 : 1)
  }
  for(let i=0;i<13;i++) {
    const x=Math.round(rand(-142,-26)*(compact?0.78:1))
    const age=(time*rand(56,97)/100+rand(0,99)/100)%1
    ctx.globalAlpha=damp*0.55
    const span=rand(2,5)
    if(p.fine) {
      p.fine.rect('#badee7',x,-22,span,.5)
      p.fine.rect('#e8faff',x,-20.5,span*.6,.25)
    } else rect('#badee7',x,-22,span)
    // As the rain stops, only the deepest pockets keep dripping.
    const flow=Math.max(0,Math.min(1,drips*3-i/6))
    ctx.globalAlpha=.84*flow*flow*(3-2*flow)
    if(p.fine) {
      const fall=Math.max(0,(age-.44)/.56)**2
      const a=x+drift*fall*6,b=-20+fall*40
      const r=fall ? .55 : age*1.6
      p.fine.line('#b8def4ac',a-drift*fall*.5,b-1-fall*3,a,b,.5)
      p.fine.oval('#7caacb',a,b,r,r+.25)
      p.fine.rect('#f2fdff',a-.25,b-.25,.5,.5)
    } else if(age<0.44) rect('#c9eeff',x,-21,1,1+age*3)
    else {
      const fall=((age-0.44)/0.56)**2
      line('#c4e6f4',x+drift*fall*5.5,-21+fall*37,x+drift*fall*6,-20+fall*40)
    }
  }
  ctx.globalAlpha=1
}

export function drawPuddles(p,layout,frame,damp,ice,light=surfaceLight(frame)) {
  const {ctx,rect,line}=p
  const {time,fog=0}=frame
  const {lamp,sun,moon,flash}=light
  const wind=frame.wind*(1-ice),drift=sideWind(frame)
  for(const {x,y,radius,fill} of puddles(layout,frame,damp)) {
    const key=x===layout.lampPost-13?'dock':x===-20?'foot':'stairs'
    const local=lightOn(frame.fixtureLights,key)?lamp*(x===layout.lampPost-13?1:x===-20?.65:x===23?.4:0):0
    const gold=local>.3 || sun>.55
    const wave=(1-wind)*Math.sin(time*1.2+x)+wind*Math.sin(time*4.2+x)
    const brightness=Math.min(1,.17+.63*local+.54*sun+.48*moon+.65*flash)
    const span=radius*(.86-.34*wind)
    const center=x+.32*span*drift*wave
    ctx.globalAlpha=fill*.8
    p.oval('#1b344c',x,y,radius,1)
    ctx.globalAlpha=fill*brightness*(1-.55*fog)*(1-ice)*(.86+.14*wave)
    rect(gold?'#ffbf6c':'#98bdcf',center-span,y,2*span,p.fine?.5:1)
    rect(gold?'#fff0ab':'#ccedfc',center-span*.4,y-1,span,p.fine?.5:1)
    if(p.fine) {
      p.fine.rect('#fffce3',center-span*.26,y-.5,span*.48,.25)
      p.fine.rect('#85bfd688',center-span*.6,y+.5,span*.94,.25)
    }
    if(ice) {
      ctx.globalAlpha=Math.sqrt(fill)*ice
      p.oval('#99b7c9',x,y,radius,1)
      line('#e0f7ff',x-radius*.7,y,x+radius*.3,y-1,p.fine?.5:1)
      if(p.fine) for(const d of [-1,1]) {
        p.fine.line('#ccedfbbc',x+d*radius*.2,y-.25,x+d*radius*.45,y+.75)
        p.fine.rect('#fafcff',x+d*radius*.64,y,.5,.5)
      }
    }
    rainRing(p,frame,x,y,radius,Math.sqrt(fill)*(1-ice))
  }
  ctx.globalAlpha=1
}
