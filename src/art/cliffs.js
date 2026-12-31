import { lightOn } from '../game/lights.js'
import { random } from './pixels.js'
import { starlight } from './celestial.js'
import { plantWind, wrap } from './wind.js'
import { coastalPine, hutSites, prepareRidge, ridgeLight, ridgeShadow } from './cliffTerrain.js'
import { surfaceLight } from './lighting.js'
import { drawHeadland, tidalShelf } from './headland.js'
import { seaState, waterLight } from './sea.js'
import { bell, bellStand, cliffCottage, dome, lantern, observatoryBody, rackTimber, shutterTravel } from './cliffBuildings.js'
import { snowTint, winterDepth } from './winter.js'
import { cliffMeadow, LAMP_Y, moonFraction, moonTravel, nearMoon, slingDrop } from './anchors.js'
import { boards, dryingRack, outbuilding, phase, post, storageHut } from './construction.js'
import { survey, upright } from './buildSite.js'
import { chimneySmoke, smokehouse } from './terrace.js'
import { patterns } from '../game/chapters.js'
import { drawHammock, drawKeeper } from './keeper.js'
import { leisurePose } from './leisure.js'
import { followRoute, retreat, stance, withdraw } from './outings.js'
import { calendar } from '../game/calendar.js'
import { constellations, nightSky, starAt } from '../game/cliffs.js'

const ink='#191927', gold='#e6a650', sun='#fff0b0'
const origin={x:0,y:0}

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

function site(p,x,y,r) {
  if(p.fine) return survey(p.fine,x,y,r)
  boards(p,x-r+4,y,2*r-9)
  for(const a of [x-r,x+r]) post(p,a,y,12)
  p.line(sun,x-r,y-10,x,y-6)
  p.line(sun,x,y-6,x+r,y-10)
  p.line(gold,x+4,y-3,x+9,y-13,2)
  p.line(ink,x+6,y-14,x+12,y-11,3)
}

function belfry(p,x,y,n,angle,snow,grip,c) {
  if(!n) return
  if(n===1) return site(p,x,y,23)
  bellStand(p,x,y,n,angle,snow,grip,c)
  if(n<5) site(p,x+1,y+3,25)
}

function observatory(p,x,y,n,open,snow,optics) {
  if(!n) return
  if(n===1) return site(p,x,y,34)
  observatoryBody(p,x,y,n,open,snow,optics)
  if(n<5) {
    for(const a of [-37,37]) {
      if(p.fine) upright(p.fine,x+a,y,49)
      else post(p,x+a,y,49)
    }
    site(p,x-5,y+4,25)
  }
}

function drawHut(p,{key,stage,x,y,base,scale},c,snow,ridge,burning) {
  if(key==='rack') {
    if(stage>=2) for(const d of [-11,11]) ridgeShadow(p,x+d,y,1.5,stage===2?11:24,ridge)
    p.ctx.save()
    p.ctx.translate(x,y)
    dryingRack(p,stage,c)
    if(stage===5 || !p.fine && stage>=3) rackTimber(p,stage,snow)
    p.ctx.restore()
    return
  }
  const store=key==='hut'
  if(stage>=2) ridgeShadow(p,x,base,12*scale,base-y+23*scale,ridge)
  p.ctx.save()
  p.ctx.translate(x,y)
  p.ctx.scale(scale,scale)
  if(stage>=4) {
    if(key==='smokehouse' && stage===5 && burning) chimneySmoke(p,0,0,c)
    cliffCottage(p,key,stage,snow,burning,c)
  } else if(key==='chartroom') outbuilding(p,0,0,18,stage,snow)
  else if(store) storageHut(p,0,0,stage,snow)
  else smokehouse(p,0,0,stage,c,burning)
  p.ctx.restore()
}

function pineGrove(p,{x,y,width},c,snow,ridge) {
  const {oval,line,poly}=p.fine??p
  const foot=y+14,ring=y-slingDrop
  const bend=3*plantWind(c)
  oval('#20213455',x,foot,width*.39,2)
  for(const d of [-1,1]) {
    const a=x+d*width/2
    const crown=width+(d===1?18:7)
    ridgeShadow(p,a,foot,5,crown+26,ridge)
    oval('#201b2b88',a,foot,9,2)
    // Let each trunk flare into its roots and lean away from the ropes.
    poly(ink,a-5,foot,a-3,foot-6,a-2,ring,a+d*2-2,ring-10,
      a+d*2+2,ring-10,a+2,ring,a+3,foot-6,a+5,foot)
    poly('#704032',a-4,foot,a-2,foot-8,a-1.5,ring,a+d*2-1,ring-7,
      a+d*2+1,ring-7,a+1,ring,a+1.5,foot-6,a+3,foot)
    line('#ba7451',a-2,foot-4,a-1.5,ring,.75)
    for(let i=0;i<11;i++) {
      const b=ring+2*i,u=a-1.75+(i*7%5)*.75
      line(i%3?'#3e252a':'#95543b',u,b,u+.25,b+1+i%4,.5)
    }
    for(const side of [-1,1]) {
      line(ink,a,foot-4,a+side*7,foot,1.5)
      line('#895234',a,foot-4,a+side*7,foot,1)
      for(let i=0;i<5;i++) {
        const b=a+side*(2+i)
        line(snowTint(i%2?'#586b32':'#b9b94e','#e6f4fb',snow),b,foot+1,b+side,foot-1-i%3,1)
      }
    }
    coastalPine(p,a+d*2,ring-12,Math.round(crown*.8),snow,bend+5*d,false,c.date.season)
    coastalPine(p,a+d,ring-3,crown,snow,bend+6*d,false,c.date.season)
    coastalPine(p,a+d,ring-2,Math.round(crown*.86),snow,bend+4*d,false,c.date.season)
    for(const v of [-2,0,2]) {
      line(ink,a-3,ring+v-.5,a+2,ring+v-1,1.75)
      line('#b17b42',a-3,ring+v,a+2,ring+v-.5,1)
      line('#ffe09a',a-3,ring+v,a,ring+v-.25,.5)
    }
  }
  const trunk=x+width/2
  line(ink,trunk,ring+8,trunk+8,ring+3,2)
  line('#935636',trunk,ring+7,trunk+8,ring+2,1)
  line(ink,trunk+7,ring+3,trunk+7,ring+9,1)
  return {x:trunk+7,y:ring+13}
}

function ship(p,left,right,y,age,c,sea) {
  const {ctx,rect,poly,line,glow,oval}=p
  const {lamp,reflection,ripple,drift}=waterLight(c,sea)
  const still=!c.motion, t=still?0:age
  const swell=Math.sin(t*1.6)*(.25+1.6*sea.surf)
  const billow=drift*(4+Math.sin(t*3))
  ctx.save()
  const alpha=(1-.48*c.fog)*(still?1:Math.min(1,.74+age/3,(26-age)/5))
  ctx.globalAlpha=alpha
  // The sail crosses the far channel, well beyond the bell and the dome.
  const scale=Math.min(.45,(right-left)/150)
  const travel=Math.min(19.5,(right-left)/2-32*scale)
  ctx.translate((left+right)/2+(still?0:travel*(age-13)/13),y+swell)
  ctx.scale(scale,scale)
  oval('#23303d8a',0,1,27,3)
  ctx.save()
  ctx.rotate(.07*drift+.13*sea.surf*Math.sin(t*1.6))
  poly(ink,-29,-9,31,-10,20,0,-17,0)
  line('#c78144',-26,-8,27,-9)
  rect(ink,-2,-50,2,42)
  poly('#d5b68b',-4,-46,-6+billow,-13,-24+billow,-13)
  poly('#f2dcb2',1,-46,13+billow,-39,22+billow,-24,24,-14,1,-13)
  poly('#ab412c',6+billow,-28,12+billow,-26,17+billow,-30,13+billow,-23,10+billow,-20,10+billow,-24)
  line('#846450',1,-46,26,-12)
  line('#d5ba95',-29,-10,-2,-48)
  ctx.globalAlpha=alpha*lamp
  glow(18,-12,16,'#ffb631b0')
  rect(sun,17,-14,3,4)
  ctx.restore()
  for(let i=0;i<6;i++) {
    ctx.globalAlpha=alpha*reflection*(1-i/7)
    rect('#ffbf64',15+Math.sin(t*2+i)*3*ripple+i*drift,i*2+2,6+i%3)
  }
  ctx.restore()
}

export function skyLayout({w,horizon,skyInset=0},points) {
  const xs=points.map(([x])=>3*x), ys=points.map(([,y])=>2.7*y)
  const left=Math.min(...xs),top=Math.min(...ys)
  const width=Math.max(...xs)-left,height=Math.max(...ys)-top
  const anchor=points===constellations.anchor.points, skiff=points===constellations.skiff.points
  const margin=9, floor=horizon-(anchor?76:skiff?29:56)
  const start=Math.ceil(w*(moonFraction+moonTravel))+17
  // Move the chart to port for the Anchor, leaving the sky over the dome free.
  const chartX=Math.round(anchor?start+38:w*.77)
  const min=anchor?chartX+46:skiff?Math.max(start,w*.33+12):start
  const max=anchor?w-margin:skiff?w*.78-61:chartX-46
  const scale=Math.max(.35,Math.min(1,(max-min)/width,(floor-skyInset-2*margin)/height))
  const cx=Math.max(min+width*scale/2,Math.min(max-width*scale/2,w*(anchor?.78:skiff?.49:.43)))
  const cy=Math.max(skyInset+margin+height*scale/2,Math.min(floor-margin-height*scale/2,
    skiff?horizon-61:horizon*(anchor?.39:.32)))
  const x=cx-(left+width/2)*scale,y=cy-(top+height/2)*scale
  return {x,y,cx,cy,scale,chartX,chartY:Math.round(Math.max(skyInset+10,horizon*.25))}
}

// Ambient stars belong behind the moving clouds, alongside the coastal field.
export function cliffStars(p,{w,horizon},c) {
  const {ctx,rect}=p,rand=random(348)
  ctx.save()
  ctx.globalAlpha=c.sky.stars*(1-c.sky.mist)
  for(let i=0;i<115;i++) {
    const x=rand(1,w),y=rand(2,horizon-71)
    if(nearMoon(c.sky,x,y)) continue
    const colour=i%3?'#ffefcc99':'#b0e2f9'
    if(p.fine) starlight(p,x,y,colour,i%12===0,.5+.5*Math.sin(i+c.time))
    else rect(colour,x,y)
    if(i%12===0) p.glow(x,y,4,'#c6daff66')
  }
  ctx.restore()
}

const clamp=v=>Math.min(1,Math.max(0,v))
const shutterSeconds=2.2
export function observatoryView(world,c,s,scene,betweenTicks=0) {
  if(scene?.key!=='telescope') return {open:0}
  const active=scene.badWeather==null && nightSky(c.date,c)
  const elapsed=s.elapsed+betweenTicks
  const turn=retreat({motion:c.motion,elapsed},scene)
  if(c.motion && turn.reverse) {
    // On a longer interruption retrace the walk promptly enough to show
    // the sky again during the new observation.
    const duration=(scene.resume.at-scene.resume.from)/1000
    turn.seconds=Math.max(0,duration-(elapsed-scene.resume.at)/1000*Math.max(1,duration/6))
  }
  // Rewind the same movement after a brief interruption. The journal and
  // the observation timer only see the actual activity, never this afterglow.
  const at=turn.at
  const age=clamp(((at??elapsed)-scene.since)/(1000*shutterSeconds))
  const opening=1-(1-age)**2
  const closing=clamp(turn.seconds/shutterSeconds)
  let open=opening*(1-closing*closing)
  if(turn.reverse) {
    const duration=scene.resume.at-scene.resume.from
    open+=(1-opening)*clamp((elapsed-scene.resume.at)/Math.min(duration,2200))
  }
  if(!c.motion || at==null && !active) open=Number(active)
  const key=starAt(active || at==null?c.date:calendar(Math.max(0,at-1)))
  const points=constellations[key].points
  const layout=skyLayout(world,points)
  const dx=Math.round(world.w*.78)-layout.cx, dy=world.horizon-23-layout.cy
  // Raise the pivot for shallow sightings so the barrel clears the left shutter.
  const lift=clamp((1.45-Math.atan2(dy,dx))/.9)*31*clamp((open-.45)/.45)
  const angle=Math.atan2(dy-lift,dx)
  return {open,turn,points,layout,angle,lift}
}

export function starVisibility(c,open,b) {
  const sky=c.sky
  const clarity=sky.stars*(1-sky.mist)*(1-.32*sky.moonlight*sky.direct)
  // A low star slips out first. The last glint is the tip of the mast.
  return (.42+.58*clarity)*clamp((open-b*.031)*3)
}

function skyWatch(p,c,{open,points,layout},chart) {
  if(!open) return
  const {ctx,rect,line,oval}=p
  ctx.save()
  if(chart) {
    ctx.globalAlpha=.88*open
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
  let last
  for(const [a,b] of points) {
    const x=Math.round(layout.x+a*3*layout.scale), y=Math.round(layout.y+b*2.7*layout.scale)
    const alpha=starVisibility(c,open,b)
    if(last) {
      ctx.globalAlpha=Math.min(alpha,last.alpha)
      line('#f5e1b688',last.x,last.y,x,y,p.fine?.5:1)
    }
    ctx.globalAlpha=alpha
    p.glow(x,y,6+Math.sin(c.time*2+a),'#f4cb8577')
    if(p.fine) starlight(p,x-.5,y-.5,'#fff1bd',true,.5+.5*Math.sin(c.time*2+a),1.6)
    else oval('#fff1bd',x,y,1.4)
    last={x,y,alpha}
  }
  ctx.restore()
}

export function drawCliffs(p,world,c,s,scene,shipSince,beat=Infinity,betweenTicks=0) {
  const {w,h,horizon}=world,{ctx,rect,oval,line}=p
  const x=Math.round(.78*w), y=horizon+32
  const bx=Math.round(.33*w),by=horizon+69
  const snow=winterDepth(c).cover,sea=seaState(c)
  const light=surfaceLight(c),ridge=ridgeLight(c)
  const {moon,twilight,flash,lamp:warmth}=light
  const domeStage=phase(s,'observatory'), bellStage=phase(s,'fogBell')
  const optics=observatoryView(world,c,s,scene,betweenTicks)
  const {open,turn}=optics
  const lx=Math.round(.19*w),ly=horizon+23
  const source={x:lx,y:ly,scale:.47,depth:36+c.date.drop*.65,mirrored:true}
  const lamp=ly+LAMP_Y*source.scale
  const sites=hutSites(world,bx,s)
  const {terrain,cape}=prepareRidge(p,world,c,x,y,bx,by,s.light>0,snow,ridge,sites)
  const halo=drawHeadland(p,world,c,sea,source,()=>{
    ctx.drawImage(cape.canvas,lx-88,ly-84,224,168)
    tidalShelf(p,c,sea,lx+78,ly+13,1)
  })
  ctx.drawImage(terrain.canvas,0,0,w,h)
  const age=(s.elapsed-shipSince)/1000, visible=age>=0 && age<26
  const haze=visible?Math.max(.7,c.fog):c.fog
  if(haze) {
    ctx.save()
    // Fog over the open water is already painted behind the headland.
    // Keep the remembered ship's bank even when the real weather is clear.
    const top=horizon-75+53*c.lowFog
    ctx.globalAlpha=haze*(visible?.58:.22)
    const fog=p.gradient(top,horizon+66,[[0,'#b3c5ce00'],[.35,'#b3c5ce'],[.59,'#bec9d0'],[1,'#b3c5ce00']])
    rect(fog,0,top,w,horizon+66-top)
    for(let i=0;i<12;i++) {
      const x=wrap((i+.5)*(w+160)/12+c.driftTime*3.8,w+160)-80
      oval('#c9d3d888',Math.round(x),horizon-24+Math.sin(i)*17+30*c.lowFog,74,14)
    }
    ctx.restore()
  }
  if(visible) ship(p,bx+31,x-39,horizon+8,age,c,sea)
  const ringing=scene?.key==='listenBell' && scene.badWeather==null
  const swing=c.motion && beat>=0 && beat<10?Math.sin(beat*4.8)*.45*Math.exp(-beat*.5):0
  const grip={x:10+Math.round(6*swing),y:-12+Math.round(6*swing)}
  if(bellStage>=2) ridgeShadow(p,bx,by,20,bellStage>=4?62:36,ridge)
  if(domeStage>=2) ridgeShadow(p,x,y,33,domeStage>=4?66:34,ridge)
  belfry(p,bx,by,bellStage,swing,snow,grip,c)
  observatory(p,x,y,domeStage,open,snow,{...optics,light,lit:lightOn(c.fixtureLights,'observatory'),slant:ridge.dx(x),rime:ridge.rime})
  for(const site of sites) drawHut(p,site,c,snow,ridge,s.smokeUntil)
  let pineLamp
  if(s.workshop?.pieces?.hammock?.shown) {
    const {hammock,base}=cliffMeadow(world)
    pineLamp=pineGrove(p,hammock,c,snow,ridge)
    const path=Math.round(w*.4)-19
    const hammockExit=[[hammock.x-8,base+6],[path,base],[path,h+22]]
    const pose=scene?.action==='hammock'?leisurePose(s,{hammock,hammockExit},scene,0):null
    drawHammock(p,hammock,c,pose)
    if(pose?.action==='walk') drawKeeper(p,origin,c,pose)
  }
  if(turn && (turn.seconds>shutterSeconds || (!c.motion && !open))) {
    const pose={task:null,breath:0,x:x-5,y:y+3,right:false,look:-1}
    const outside=c.motion?turn.seconds-shutterSeconds:3.4
    const pace=followRoute(pose,[[x-39,y+4]],clamp(outside/3.4),turn.reverse)
    Object.assign(pose,stance(1,pace))
    ctx.save()
    ctx.globalAlpha=clamp(outside*2)
    drawKeeper(p,origin,c,withdraw(pose,[[x-9,y+3]],turn,10))
    ctx.restore()
  } else if(scene?.room==='cliffs' && scene.action!=='hammock' && !turn) {
    const pose={task:null,breath:Math.round(Math.sin(c.time*2)*.65),x:bx+39,y:by+6}
    if(scene.key==='listenBell') Object.assign(pose,stance(1),{x:bx+21,y:by+1})
    if(ringing) Object.assign(pose,{handX:grip.x-21,handY:grip.y-1})
    drawKeeper(p,origin,c,withdraw(pose,[[bx+21,by+1],[bx-19,by+3]],retreat(s,scene),10))
  }
  ctx.save()
  ctx.globalCompositeOperation='source-atop'
  ctx.globalAlpha=Math.min(.57,twilight*.48+c.rain*.13)*(1-.29*moon)*(1-.66*flash)
  rect('#121c3b',0,horizon-106,w,h)
  if(moon || flash) {
    ctx.globalAlpha=.09*moon+.31*flash
    rect('#b9daff',0,horizon-106,w,h)
  }
  ctx.restore()
  skyWatch(p,c,optics,s.journal?.starChart!==undefined)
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
  if(halo) {
    ctx.globalAlpha=halo*(visible?1-.58*haze:1)
    p.glow(lx,lamp,9,'#ffdc82b0')
    ctx.globalAlpha=1
  }
  if(domeStage===5 && lightOn(c.fixtureLights,'observatory')) {
    ctx.globalAlpha=warmth
    for(const a of [-20,20]) p.glow(x+a,y-20,14,'#ffac447d')
    ctx.globalAlpha=1
  }
  if(bellStage===5) lantern(p,bx-21,by-20,warmth,lightOn(c.fixtureLights,'fogBell'))
  if(pineLamp) lantern(p,pineLamp.x,pineLamp.y,warmth,lightOn(c.fixtureLights,'hammock'))
  for(const {key,stage,x,y,scale} of sites) {
    if(stage!==5 || (key!=='smokehouse' && !lightOn(c.fixtureLights,key))) continue
    if(key==='hut') {
      ctx.globalAlpha=warmth
      p.glow(x+6*scale,y-10*scale,11*scale,'#ffb64282')
    } else if(key==='chartroom') {
      ctx.globalAlpha=warmth
      p.glow(x+5*scale,y-8*scale,13*scale,'#ffb541a0')
    } else if(key==='smokehouse' && s.smokeUntil) {
      ctx.globalAlpha=light.fire
      p.glow(x+7*scale,y-3*scale,10*scale,'#ff8321c0')
    }
    ctx.globalAlpha=1
  }
}
