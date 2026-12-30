import { archX, buoyPositions } from './anchors.js'
import { discoveryGlints, floatingPost, west } from './discoveries.js'
import { channelDistance, pennant, reef, vesselVisibility } from './navigation.js'
import { seaState, waterLight } from './sea.js'
import { sprayDrift } from './wind.js'
import { weatherSurface } from './pixels.js'
import { lensFlare } from './lighting.js'

const ink = '#141d32'

export function buoy({rect, oval, line, glow, fine,ctx}, x, y, lit, strength=1) {
  oval(ink,x,y,6,2)
  oval('#ba462d',x,y-1,5,2)
  rect('#fa8045',x-4,y-2,5)
  for (const sign of [-1,1]) line(ink,x+sign*3,y-2,x+sign,y-10)
  rect('#ffdda3',x-2,y-5,5)
  rect(ink,x-2,y-12,5,5)
  rect(lit?'#ffba47':'#84726e',x-1,y-11,3,3)
  if(fine) {
    fine.oval('#e76534',x,y-1,4.75,1.5)
    fine.line('#ffd894',x-4,y-1.5,x,y-2,.5)
    fine.line('#753331',x+1,y,x+4,y-.75,.75)
    fine.poly(ink,x-3,y-12,x,y-14,x+3,y-12)
    fine.line('#d09048',x-2.5,y-12,x,y-14,.5)
    for(const s of [-1,1]) fine.line('#ffa64c',x+3*s,y-2,x+s,y-8,.5)
  }
  if (lit) {
    ctx.globalAlpha=strength
    glow(x,y-10,9,'#ffb13777')
    if(fine) lensFlare(fine,x,y-10,4.5)
    ctx.globalAlpha=1
    rect('#fffad4',x-1,y-11,2,2)
  }
}

export function raft({rect, line, oval, poly, fine}, x, y,frame) {
  for (let i=0;i<4;i++) {
    const left=x-12+i*2, top=y-6+i*2
    rect(ink,left,top,21,4)
    rect(i%2?'#965235':'#b97645',left+1,top+1,19,2)
    rect('#ffbd6a',left+2,top+1,14)
    oval('#603b32',left+19,top+1,1)
    if(fine) {
      fine.rect('#6a3528',left+3,top+2,9+i,.5)
      fine.oval('#e29853',left+19,top+1.5,1.25,1.5)
      fine.oval('#723425',left+19,top+1.5,.75,1)
      fine.rect('#ffc465',left+18.75,top+1,.5,.75)
    }
  }
  for (const dx of [-8,5]) line(ink,x+dx,y-6,x+dx+6,y+3,2)
  const [dx,dy]=frame?pennant(frame,10):[9,0]
  const hoist=dx<0?x-2:x
  poly('#d85a36',hoist,y-16,hoist+dx,y-14+dy,hoist,y-11)
  line('#ffe0a2',hoist,y-15,hoist+dx*.5,y-15+dy*.5)
  if(fine) {
    fine.poly('#9d3831',hoist,y-13,hoist+dx*.7,y-14+dy*.7,hoist,y-11)
    fine.line('#ffb15c',hoist,y-16,hoist+dx,y-14+dy,.5)
  }
  rect(ink,x-2,y-16,2,15)
  rect(ink,x+2,y-9,6,5)
  rect('#ce8445',x+3,y-8,4,3)
  rect('#ffdc94',x+3,y-8,4)
  if(fine) {
    for(const a of [-8,5]) for(let i=0;i<5;i++) {
      fine.line('#d2a572',x+a+i*1.25,y-5+i*2,x+a+1.5+i*1.25,y-6+i*2,.5)
    }
    fine.line('#b17a50',x-1.5,y-16,x-1.5,y-2,.5)
    fine.line('#72402d',x+3,y-6,x+6,y-8,.75)
  }
}

function fishingBoat({rect, poly, line, glow, fine,ctx}, x, y, lit, frame) {
  const rough=reef(frame)
  ctx.save()
  if(rough) {
    // Reef towards the right edge of the mast where the jib is fastened.
    ctx.translate(x,y-7)
    ctx.scale(1-.38*rough,1-.75*rough)
    ctx.translate(-x,7-y)
  }
  poly('#c08058',x-2,y-20,x-2,y-7,x-10,y-7)
  poly('#ffd99c',x-3,y-18,x-3,y-9,x-9,y-8)
  poly('#ede2c6',x,y-18,x+8,y-7,x,y-8)
  if(fine) {
    fine.line('#ffe1a3',x-2,y-20,x-10,y-7,.5)
    fine.poly('#a99e91',x,y-18,x+3,y-12,x+8,y-7,x+2,y-8)
    for(let i=0;i<3;i++) {
      fine.line('#c18a5b',x-7+i*2,y-8,x-2,y-16+i*3,.25)
      fine.line('#fff5d5',x+.5,y-16+i*3,x+3+i*2,y-9,.5)
    }
  }
  ctx.restore()
  const [dx,dy]=pennant(frame,6)
  const hoist=dx<0?x-1:x
  poly('#b85a31',hoist,y-21,hoist+dx,y-20+dy,hoist,y-19)
  if(fine) {
    fine.line('#fdd491',hoist,y-21,hoist+dx,y-20+dy,.5)
    fine.line('#665050',x-1,y-19,x+10,y-5,.25)
  }
  rect(ink,x-1,y-21,1,17)
  if(fine) fine.line('#d0904e',x-1,y-18,x-1,y-5,.5)
  poly(ink,x-11,y-5,x+12,y-5,x+7,y+1,x-8,y+1)
  rect('#c45f39',x-8,y-3,16,2)
  rect('#ffce80',x-10,y-5,20)
  if(fine) {
    fine.poly('#783136',x-9,y-4,x+10,y-4,x+7,y,x-6,y)
    fine.line('#e97239',x-8,y-3.5,x+9,y-3.5,.75)
    fine.line('#ffe3a2',x-10,y-5,x+11,y-5,.5)
    for(let i=-6;i<7;i+=3) fine.oval('#ffca76',x+i,y-2,.5)
  }
  if (lit) {
    glow(x+6,y-6,5,'#ffb95588')
    rect('#fff0ae',x+5,y-7,2,2)
    if(fine) lensFlare(fine,x+6,y-6,3.75)
  }
}

// Small, broken crests at the waterline. The parent supplies the same
// visibility and scale as the hull, both in the channel and in the bay.
function wash(p,frame,x,y,length,visibility) {
  const sea=seaState(frame)
  const force=.65*sea.surf+.35*sea.wind
  const phase=frame.time*2+x*.15
  const drift=sprayDrift(frame,.6,sea.drift)
  const width=length*(.66+.32*force+.09*Math.sin(phase))
  const left=x-width/2+drift*2
  const h=p.fine?.5:1
  p.ctx.save()
  p.ctx.globalAlpha=visibility*sea.foam*(.48+.52*force)
  p.rect('#a3d8e6',left,y,width*.58,h)
  p.rect('#e1faf9',left+width*.67,y+Math.sin(phase)*force,width*.33,h)
  if(p.fine) {
    p.rect('#679eba',left+width*.3,y+1,width*.45,.25)
    for(let i=0;i<4;i++) {
      const a=left+width*(.12+i*.22),b=y+Math.sin(phase+i)*force
      p.fine.rect('#cbf3f5',a,b-.5,1.25,.25)
      p.fine.rect('#7ac1c9',a+drift,b+1.5,width*.12,.25)
    }
  }
  if(force>.25) p.rect('#e1faf9',left+width*.35+drift*2,y+2,width*.24,h)
  p.ctx.restore()
}

function vessel(p,frame,cutter,x,y,lit) {
  p.oval('#10243c99',x,y+(cutter?2:3),15,2)
  if(cutter) fishingBoat(p,x,y,lit,frame)
  else raft(p,x,y,frame)
}

// Rotate the finished hull as a single layer. Rotating individual texels
// leaves hairline gaps through which the rain behind the boat can show.
let vesselSheet
export function serviceVessel(p,frame,cutter,x,y,lit,distance) {
  const {ctx}=p
  ctx.save()
  const visibility=vesselVisibility(frame.fog??0,distance)
  ctx.globalAlpha=visibility
  const roll=reef(frame)*Math.sin(frame.time*1.6+(cutter?2:3))
  if(roll) {
    ctx.translate(x,y)
    ctx.rotate(roll*(cutter ? .13 : .06))
    ctx.translate(-x,-y)
  }
  if(p.fine && ctx.drawImage) {
    const sheet=vesselSheet??=weatherSurface(36,34)
    sheet.ctx.clearRect(0,0,36,34)
    vessel(sheet,frame,cutter,18,26,lit)
    ctx.drawImage(sheet.canvas,x-18,y-26,36,34)
  } else vessel(p,frame,cutter,x,y,lit)
  ctx.restore()
  wash(p,frame,x,y+(cutter?1:4),cutter?17:18,visibility)
}

// The distant sail belongs to the view from the gallery. It never docks.
export function passingBoat(p,{horizon,layout},frame,passage) {
  const {time,fog=0,date}=frame
  const edge=layout.centre-(layout.compact?114:164)
  const x=Math.round(-9+(edge+32)*passage)
  const y=horizon+10+Math.round(date.drop*.4+Math.sin(time*1.6))
  p.ctx.save()
  p.ctx.translate(x,y)
  p.ctx.scale(.62,.62)
  p.ctx.globalAlpha=vesselVisibility(fog,1)
  fishingBoat(p,0,0,false,frame)
  const sea=seaState(frame)
  p.ctx.globalAlpha=vesselVisibility(fog,1)*sea.foam
  p.rect('#b5e3eb',-14,2,16+6*sea.surf)
  p.rect('#88aecb',-22+sprayDrift(frame,1,sea.drift)*3,3,5+3*sea.wind)
  p.ctx.restore()
}

// The channel passes behind the gate. The buoys and raft are on its near side.
export function shipping(p, world, frame, state, {passage,spots,glints=true}={}) {
  if(passage!==undefined) passingBoat(p,world,frame,passage)
  if(!state.buoys && !state.provisions) return west(p,world,frame,state,spots)
  const {w,horizon}=world, {time,date,swell,fog=0}=frame
  const x = archX(w), y = horizon + Math.round(date.drop * 0.6)
  const lit = state.light > 0
  const scale=p.fine?4:1
  const snap=v=>Math.round(v*scale)/scale
  const bob = phase => snap(Math.sin(time*1.6+phase)*(.6+swell+reef(frame)))
  if (state.buoys) {
    const narrow = w < 450
    const distance=channelDistance(state.buoys)
    const offshore=narrow?Math.max(14,x-39):w*.245
    const near=narrow?Math.max(14,x-19):w*.245+21
    const bx=snap(near+(offshore-near)*distance+Math.sin(time*.08)*(narrow?2:6))
    const by=y+(narrow?24:34)+snap(12*(1-distance))+bob(2)
    serviceVessel(p,frame,true,bx,by,lit,distance)
  }
  west(p,world,frame,state,spots)
  if (state.buoys) {
    const gleam=lit && waterLight(frame)
    for (const [i,left] of buoyPositions(w).entries()) {
      const sign=i===0?-1:1
      const top = y+52-sign*3+bob(sign)
      buoy(p,left,top,lit,gleam.lamp)
      wash(p,frame,left,top+2,10,1-.48*fog)
      if (lit) for (let i=0;i<6;i++) {
        p.ctx.globalAlpha=gleam.reflection
        const x=left-2+Math.sin(i+time*2)*2*gleam.ripple+i*.6*gleam.drift,y=top+3+i*2
        const color=i<3?'#ed9a4c':'#db763888'
        if(p.fine) {
          p.fine.rect(color,x,y,5-i%3,.5)
          p.fine.rect(i<3?'#ffcd77':color,x+.75,y+.75,2-i*.25)
        } else p.rect(color,x,y,5-i%3)
      }
      p.ctx.globalAlpha=1
    }
  }
  if (state.provisions) {
    const distance=channelDistance(state.provisions)
    const waterline=y+75-snap(9*distance)
    const rx=x-5+snap(4*Math.sin(time*.13)-(x-20)*distance)
    const ry=waterline+bob(3)
    if(spots) {
      floatingPost(p,world,frame,state,spots,waterline-horizon)
      if(glints) discoveryGlints(p,spots,frame,true)
    }
    serviceVessel(p,frame,false,rx,ry,lit,distance)
  }
}
