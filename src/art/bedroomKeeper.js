import { at, arm, boot, hand, indoorLight, ink, linen, portrait } from './roomKeeper.js'
import { drawCat } from './cat.js'

function blanket(p,kick) {
  const {poly,line,rect}=p
  boot(p,11,3,true)
  boot(p,-12-4*kick,8+2*kick,true)
  poly(ink,-24,-39,-17,-47,0,-43,12,-46,22,-40,24,-14,7,-10,-3,-14,-19,-8,-25,-12)
  poly('#173449',-23,-39,-17,-45,0,-41,12,-44,21,-40,22,-15,7,-12,-3,-16,-19,-10,-23,-13)
  poly('#336373',-22,-39,-14,-45,1,-41,13,-44,19,-40,20,-21,6,-17,-3,-22,-19,-15,-23,-18)
  poly('#538b8b',-22,-39,-13,-45,-6,-37,-16,-31,-19,-19)
  poly('#204254',-7,-39,0,-33,1,-25,6,-19,-3,-23)
  for(const x of [-18,-9,2,12]) {
    const y=x<0?-15-x/5:-19
    line('#efb95f',x,y,x+7,y-2)
    line('#8dd0b7',x,y-2,x+7,y-4)
    for(const j of [1,4]) line('#d6ae77',x+j,y+1,x+j,y+3,p.density===4?.5:1)
  }
  if(p.density===4) for(let i=0;i<30;i++) {
    const x=i-15
    line('#93b5ac55',x,-33,x-2,-22,.5)
    rect('#d6b381',x,-20+(i%6<3?i%3:2-i%3),.75,.75)
  }
}

function shirt(p,breath) {
  const {poly,line,oval}=p
  const y=-73+breath
  poly(ink,-21,-32,-25,-61,-19,y+5,-6,y-1,12,y+1,23,y+9,22,-33)
  poly(linen[1],-20,-35,-23,-61,-17,y+5,-5,y,11,y+2,21,y+9,20,-35)
  poly(linen[2],-15,-44,-19,y+6,-7,y+1,12,y+3,17,y+11,13,-42)
  poly('#8a422e',-9,y+1,9,y+1,1,y+17)
  for(const d of [-1,1]) {
    poly(linen[0],d*15,y+6,d*11,y-3,d*2,y+14,d*11,y+11)
    poly(linen[3],d*15,y+5,d*10,y-4,d*3,y+12,d*10,y+9)
  }
  line(linen[1],0,y+15,2,-42,2)
  for(const b of [-56,-50,-44]) oval('#775041',1,b,1)
  if(p.density===4) {
    for(let i=0;i<9;i++) line('#fff5cc',3,y+14+2*i,3,y+15+2*i,.5)
    line('#fff8d8',-16,y+7,-10,y-3,.75)
  }
}

export function openBook(p) {
  const {poly,line,rect}=p
  poly(ink,-21,-18,-9,-18,0,-14,9,-18,21,-18,18,-1,0,4,-18,-1)
  poly('#972e25',-20,-17,-9,-16,0,-13,9,-16,20,-17,17,-2,0,3,-17,-2)
  for (const d of [-1,1]) {
    poly('#c0804a',0,1,16*d,-3,19*d,-19,8*d,-18,0,-14)
    poly('#ffe1a0',0,-2,15*d,-5,18*d,-19,8*d,-18,0,-14)
    line('#fff6cf',d,-14,11*d,-18)
    line('#fff6cf',11*d,-18,18*d,-19)
    line('#ffcb71',2*d,1,16*d,-3)
    for(let i=0;i<4;i++) {
      const y=-12+i*2
      line('#ac7346',3*d,y,(i===3?10:14)*d,y-3,p.density===4?.5:1)
      if (p.density===4) for(let j=0;j<8;j+=1.75) rect('#a46c48',(j+4)*d,y-j*.27-.75,1,1)
    }
  }
  line('#6c351d',0,-14,0,1)
  rect('#c23e25',1,1,2,7)
}

// From the front of the chair only the top edges of the pages clear the binding.
function heldBook(p,turn) {
  const {poly,line,rect}=p
  const fine=p.density===4
  if(turn>0 && turn<1) {
    const x=-17*Math.cos(turn*Math.PI),y=-19-7*Math.sin(turn*Math.PI)
    poly('#ffe1a0',0,-15,x*.65-2,y+2,x,y,x+2,y+9,0,-9)
    line('#fff6cf',0,-15,x*.65-2,y+2)
    line('#fff6cf',x*.65-2,y+2,x,y)
  }
  poly(ink,-21,-17,-18,-20,-8,-19,0,-16,8,-19,18,-20,21,-17,18,0,2,4,-2,4,-18,0)
  for(const d of [-1,1]) {
    poly('#d59b60',0,-15,8*d,-18,18*d,-19,20*d,-16,0,-10)
    line('#fff1bd',0,-15,8*d,-18)
    line('#fff1bd',8*d,-18,18*d,-19)
    poly('#591f26',0,-13,20*d,-17,17*d,-1,0,3)
    poly(d<0?'#ab4030':'#862a29',2*d,-12,19*d,-16,16*d,-2,2*d,2)
    line('#dd7341',2*d,-13,19*d,-17)
    if(fine) {
      line('#ffe09a',3*d,-14.5,17*d,-17.5,.5)
      line('#d68d4c',4*d,-11,17*d,-14,.5)
      line('#d68d4c',17*d,-14,15*d,-3,.5)
      line('#d68d4c',15*d,-3,4*d,0,.5)
      line('#d68d4c',4*d,0,4*d,-11,.5)
    }
  }
  rect('#541d23',-2,-13,4,16)
  rect('#92302a',-1,-13,2,15)
  for(const y of [-12,-10,0]) rect('#efad55',-2,y,4,fine?.75:1)
  poly('#c23e25',0,4,2,4,3,9,2,8,1,9)
}

export function drawBedroomKeeper(p,pose,frame,kick) {
  const {action,breath,head,bedside,page,turn,t,smooth}=pose
  const pet=pose.pet
  const read=action==='read', doze=action==='doze'
  const nod=doze?3+breath:0
  if(!bedside && frame.snow) {
    p.ctx.save()
    p.ctx.globalAlpha=frame.snow*(.55+.18*Math.sin(frame.time*.65))
    for(let i=-30;i<=30;i++) {
      const y=-78-16*Math.sqrt(1-(i/35)**2)
      p.rect('#b7e6ff',i,y,1,1)
    }
    p.ctx.restore()
  }
  shirt(p,breath)
  blanket(p,kick)
  at(p,(bedside?-2:2)+head*3,-88+nod-head*3,()=>portrait(p,pose),true)
  const x=read?18:6
  const restY=read?-45:-42
  arm(p,linen,17,-62+breath,26,-54,x+5,restY)
  // Release the edge before reaching behind the cover, from our left to our right.
  const across=Math.max(0,(page-.35)/.65)
  const reach=read?Math.sin(turn*Math.PI):0
  const grip=-19-8*Math.sin(page*Math.PI)
  const left=read?grip+across*(15-13*Math.cos(turn*Math.PI)-4*smooth):doze?-9:-29
  const wrist=left-4-7*pet
  const y=restY-12*page-5*reach+14*pet+2*smooth
  arm(p,linen,-18,-62+breath,-28+10*across*turn,-53,wrist,y)
  p.line('#ffc47a',-35,-58,-35,-50)
  const turning=read && across>0
  if(turning) hand(p,left,y)
  if(read) at(p,0,-40,()=>heldBook(p,turn))
  hand(p,x,restY,true)
  if(pose.knee) {
    // At the knee the cat reaches the lowered hand before he scratches.
    const rub=pet===1?Math.round(Math.sin(6*t)):0
    const nuzzle=Math.min(1,Math.max(0,(pet-.65)/.35))
    drawCat(p,{x:-38,y:6,dir:1,action:nuzzle?'gaze':'sit',focus:nuzzle*.5},frame.time)
    if(!turning) hand(p,left-12*pet,y+rub)
  } else if(!turning) hand(p,left,y)
  indoorLight(p,frame,true)
}
