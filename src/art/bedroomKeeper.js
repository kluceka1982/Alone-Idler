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

export function book(p,turn) {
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
  if(turn>0 && turn<1) {
    const x=17*Math.cos(turn*Math.PI),h=10*Math.sin(turn*Math.PI)
    poly('#fff8dc',0,-2,x,-6-h,x,-19-h,0,-14)
    line('#cc9154',0,-2,x,-6-h)
    line('#ce995c',0,-9,x*.82,-13-h)
  }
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
  const reach=read?Math.sin(turn*Math.PI):0
  const left=read?-19+page*(32-27*turn+10*smooth):doze?-9:-29
  const wrist=left-4-7*pet
  const y=restY-7*page-6*reach+14*pet+6*smooth
  arm(p,linen,-18,-62+breath,-28,-53,wrist,y)
  p.line('#ffc47a',-35,-58,-35,-50)
  if(read) at(p,0,-40,()=>book(p,turn))
  hand(p,x,restY,true)
  if(pose.knee) {
    // At the knee the cat reaches the lowered hand before he scratches.
    const rub=pet===1?Math.round(Math.sin(6*t)):0
    const nuzzle=Math.min(1,Math.max(0,(pet-.65)/.35))
    drawCat(p,{x:-38,y:6,dir:1,action:nuzzle?'gaze':'sit',focus:nuzzle*.5},frame.time)
    hand(p,left-12*pet,y+rub,false,3*smooth)
  } else hand(p,left,y)
  indoorLight(p,frame,true)
}
