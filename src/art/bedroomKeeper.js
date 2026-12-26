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

function shirt(p,breath,turn=0) {
  const {poly,line,oval}=p
  const y=-73+breath
  poly(ink,-21,-32,-25,-61,-19,y+5,-6,y-1,12,y+1,23,y+9,22,-33)
  poly(linen[1],-20,-35,-23,-61,-17,y+5,-5,y,11,y+2,21,y+9,20,-35)
  poly(linen[2],-15,-44,-19,y+6,-7,y+1,12,y+3,17,y+11,13,-42)
  poly('#8a422e',-9+turn,y+1,9+turn,y+1,1+turn,y+17)
  for(const d of [-1,1]) {
    poly(linen[0],d*15,y+6,d*11+turn,y-3,d*2+turn,y+14,d*11,y+11)
    poly(linen[3],d*15,y+5,d*10+turn,y-4,d*3+turn,y+12,d*10,y+9)
  }
  line(linen[1],turn,y+15,2,-42,2)
  for(const b of [-56,-50,-44]) oval('#775041',1+turn*(-42-b)/14,b,1)
  if(p.density===4) {
    for(let i=0;i<9;i++) {
      const x=3+turn*(1-i/8)
      line('#fff5cc',x,y+14+2*i,x,y+15+2*i,.5)
    }
    line('#fff8d8',-16,y+7,-10+turn,y-3,.75)
  }
}

// Seen over his shoulder, with the peak pointing into the upper panes.
function skyProfile({poly,line,oval,rect,density}) {
  poly(ink,-18,0,10,-16,17,-8,23,-6,23,-3,20,-1,22,6,18,14,9,19,-3,18,-15,13)
  poly('#965a42',4,-4,14,-10,17,-6,22,-5,19,-2,16,5,7,10)
  poly('#df8959',15,-5,21,-6,22,-4,17,-2)
  line('#ffe1a0',18,-6,20,-6)
  line('#e1b58d',11,-6,14,-9)
  rect(ink,12,-5,4,2)
  rect(ink,13,-6,3)
  rect('#fff4ca',14,-6)
  // The beard catches the light along the far cheek.
  poly('#79707a',5,1,12,2,19,-2,21,6,17,13,9,18,-3,16)
  poly('#cabaa3',7,4,13,3,19,-1,20,6,17,11,14,9,10,15)
  poly('#fff0c7',12,4,19,-1,21,3,17,2,18,7,15,5,14,9)
  poly('#494350',-17,2,7,-8,10,4,6,13,-2,17,-14,12)
  poly('#918887',-16,3,6,-6,8,2,1,11,0,7,-4,14,-12,10)
  for(const x of [-14,-10,-6,-2]) {
    line('#c4b8a4',x,3-x/3,x+4,9-x/5+x%3)
    if(density===4) line('#5c5562',x+2,3-x/3,x+5,9-x/5,.75)
  }
  oval(ink,5,5,4,5)
  oval('#ba7651',5,5,3,4)
  line('#ffcd8b',3,4,5,2)
  line('#8b4935',5,5,6,6)

  poly(ink,-19,8,-22,2,-22,-6,-17,-14,-7,-20,5,-23,14,-20,17,-15,15,-9,4,1,-9,7)
  poly('#a24d1d',-19,4,-20,-6,-15,-13,-6,-19,6,-21,13,-18,15,-14,4,-5)
  poly('#dc801d',-19,0,-18,-8,-14,-13,-5,-18,6,-21,13,-18,8,-13,-4,-7)
  poly('#ffbb39',-14,-12,-6,-18,6,-21,13,-18,9,-14,0,-12,-8,-9)
  line('#fff0a1',-7,-18,5,-21)
  line('#ffe190',5,-21,12,-18)
  line('#88441f',-13,-11,-11,-4)
  poly(ink,-20,2,-8,-1,4,-7,15,-16,16,-10,6,0,-9,7,-18,8)
  line('#494054',-17,4,-8,2,2)
  line('#494054',-8,2,4,-4,2)
  poly(ink,1,-3,11,-14,22,-23,26,-23,25,-18,17,-10,7,-4)
  poly('#88441f',5,-5,13,-14,23,-22,25,-22,24,-19,16,-11)
  line('#ffbd43',6,-7,22,-22,2)
  line('#fff0a1',17,-18,23,-22)
  oval(ink,3,-4,3)
  oval('#ce7427',3,-4,2)
  oval('#ffe8a6',3,-5,1)
}

function skyPose(p,{bedside,breath}) {
  at(p,bedside?-4:4,-88+breath,()=>skyProfile(p),bedside)
  if(bedside) {
    // With no armrests, lay one hand over the other on the blanket.
    arm(p,linen,-18,-62+breath,-25,-43,-10,-36)
    hand(p,-5,-36)
    arm(p,linen,17,-62+breath,23,-43,6,-39)
    hand(p,1,-39,true)
  } else {
    for(const d of [-1,1]) {
      arm(p,linen,d*17,-62+breath,d*29,-54,d*35,-46)
      at(p,d*35,-41,()=>{
        p.ctx.rotate(Math.PI/2)
        hand(p,0,0)
      },d<0)
    }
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

function kneeCat(p,pet,time) {
  const nuzzle=Math.min(1,Math.max(0,(pet-.65)/.35))
  drawCat(p,{x:-38,y:6,dir:1,action:nuzzle?'gaze':'sit',focus:nuzzle*.5},time)
}

export function drawBedroomKeeper(p,pose,frame,kick) {
  const {action,breath,bedside}=pose
  if(!bedside && frame.snow) {
    p.ctx.save()
    p.ctx.globalAlpha=frame.snow*(.55+.18*Math.sin(frame.time*.65))
    for(let i=-30;i<=30;i++) {
      const y=-78-16*Math.sqrt(1-(i/35)**2)
      p.rect('#b7e6ff',i,y,1,1)
    }
    p.ctx.restore()
  }
  const sky=action==='watch'
  shirt(p,breath,sky?(bedside?-6:6):0)
  blanket(p,kick)
  if(sky) {
    skyPose(p,pose)
    if(pose.knee) kneeCat(p,0,frame.time)
  } else readingOrDozing(p,pose,frame.time)
  indoorLight(p,frame,true)
}

function readingOrDozing(p,pose,time) {
  const {action,breath,head,bedside,page,turn,t,smooth,pet}=pose
  const read=action==='read'
  const nod=action==='doze'?3+breath:0
  at(p,(bedside?-2:2)+head*3,-88+nod-head*3,()=>portrait(p,pose),true)
  const x=read?18:6
  const restY=read?-45:-42
  arm(p,linen,17,-62+breath,26,-54,x+5,restY)
  // Release the edge before reaching behind the cover, from our left to our right.
  const across=Math.max(0,(page-.35)/.65)
  const reach=read?Math.sin(turn*Math.PI):0
  const grip=-19-8*Math.sin(page*Math.PI)
  const left=read?grip+across*(15-13*Math.cos(turn*Math.PI)-4*smooth):-9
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
    kneeCat(p,pet,time)
    if(!turning) hand(p,left-12*pet,y+rub)
  } else if(!turning) hand(p,left,y)
}
