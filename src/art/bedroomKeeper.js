import { at, arm, boot, hand, ink, linen, portrait } from './roomKeeper.js'
import { roomMask } from './roomArt.js'
import { drawCat } from './cat.js'

// The keeper lies on his side with his cheek turned towards the stove.
export function sleepingPortrait({oval,poly,line,rect,density}) {
  const fine=density===4, thin=fine ? .5 : 1
  oval(ink,33,-43,14,11)
  oval('#625766',32,-43,12,10)
  poly('#a3968d',21,-47,30,-49,29,-38,26,-35,26,-38,22,-40)
  oval('#814535',36,-43,10,8)
  oval('#d68559',37,-43,9,6)
  poly('#f6b77a',29,-44,37,-45,44,-43,44,-40,34,-38,30,-40)
  oval('#8c483a',26,-41,3,3)
  oval('#eea56b',26,-41,2,2)
  line('#ae5b40',25,-41,26,-42,thin)
  oval('#e58257',32,-40,2,1)
  oval('#e58257',43,-40,2,1)

  // Silver locks flatten against the pillow and curl up at the chin.
  poly('#504653',27,-46,30,-44,30,-40,37,-39,45,-40,48,-37,47,-31,39,-31,30,-33,26,-37)
  poly('#958886',27,-45,29,-44,30,-39,34,-38,39,-39,45,-39,47,-36,45,-32,41,-33,40,-32,32,-34,27,-37)
  poly('#d4c6ad',28,-42,31,-38,36,-38,39,-37,45,-39,46,-35,44,-33,43,-35,41,-33,34,-35,35,-34,30,-37)
  poly('#ffebc1',32,-38,38,-36,45,-38,44,-35,42,-36,40,-34,37,-36,37,-35)
  if(fine) {
    for(const [x,y,a,b] of [[22,-46,23,-42],[24,-47,25,-44],[28,-40,30,-36],
      [31,-37,35,-34],[35,-36,39,-33],[39,-36,42,-33],[45,-37,44,-34]]) {
      line('#594d5877',x,y,a,b,.5)
      line('#fff0c8cc',x+.5,y,a+.5,b,.5)
    }
  }
  // Closed lids, pale brows and the two halves of the moustache.
  for(const [x,y,w] of [[30,-43,5],[40,-42,4]]) {
    line('#934f40',x,y-2,x+w-1,y-2)
    line('#ffebbf',x,y-2,x+2,y-3,thin)
    line('#ffebbf',x+2,y-3,x+w-1,y-2,thin)
    const lid=fine ? .75 : 1
    line('#392332',x,y,x+1,y+1,lid)
    line('#392332',x+1,y+1,x+w-2,y+1,lid)
    line('#392332',x+w-2,y+1,x+w-1,y,lid)
  }
  line('#7d4d40',37,-37.5,38,-37,thin)
  line('#7d4d40',38,-37,40,-37,thin)
  line('#7d4d40',40,-37,41,-37.5,thin)
  poly('#fff1cd',38,-41,39,-39,36,-37,31,-38,34,-39)
  poly('#eed4ab',39,-40,42,-40,45,-38,42,-37,39,-38)
  oval('#a95540',38,-40,3,2)
  oval('#f5a46d',38,-41,2,2)
  rect('#ffe1a0',37,-42,2)

  // A soft knitted cap folds back towards the pillow.
  poly(ink,17,-47,19,-54,27,-60,34,-62,41,-60,46,-55,47,-45,25,-47,21,-50)
  poly('#a13e25',18,-48,20,-54,28,-59,35,-61,41,-59,45,-54,46,-47,26,-49,22,-52)
  poly('#dc652b',20,-52,27,-58,34,-60,40,-59,44,-54,44,-49,26,-51,28,-55)
  poly('#f58f36',24,-55,31,-59,37,-59,41,-57,34,-57,28,-54)
  line('#ffbd62',27,-57,34,-60,thin)
  line('#9a3823',24,-52,30,-56)
  poly('#682b28',23,-52,28,-53,43,-51,47,-49,47,-44,38,-45,29,-46,23,-47)
  poly('#d5622d',24,-51,28,-52,43,-50,46,-49,46,-46,25,-48)
  line('#ffb353',25,-49,45,-47)
  if(fine) {
    for(let i=0;i<14;i++) {
      const x=25+i*1.5,y=-51+i*.16
      line('#923724',x,y,x-.5,y+3,.5)
      line('#ffc267',x+.5,y,x,y+2.5,.25)
    }
    for(let i=0;i<7;i++) {
      const x=29+2*i
      line('#a537225e',x,-53+(i*.25),x+(3-i)*.8,-56-i%2,.5)
    }
  }
  oval('#936045',18,-47,3)
  oval('#f6ce92',18,-48,3)
  oval('#fff1bd',17,-49,2)
  if(fine) for(const [x,y] of [[15,-48],[17,-50],[19,-50],[20,-48],[17,-46]]) oval('#ffe8b2',x,y,.75)
  if(fine) {
    for(let i=0;i<6;i++) {
      const x=27+i*2.75
      line('#ffbc635e',x,-53,x+(34-x)*.35,-56-i%2,.5)
      line('#ae4328',x,-49,x+1,-48.5,.25)
    }
    line('#eda65c',16,-47,18,-46,.5)
    line('#fff8d5',16,-49,18,-50,.5)
  }
}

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

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// Each return towards the stove loads the toes for the next, smaller push.
// The near boot follows a fraction later. The first push starts from rest.
export function rockingMotion(age) {
  const duration=8, period=duration/3
  const strength=Math.max(0,1-age/duration)**1.4
  const sway=t=>Math.sin(2*Math.PI*t/period)*strength*smooth(t/.32)
  const swing=sway(age)
  function foot(x,y,lag) {
    const cycle=Math.min(2,Math.floor((age-lag+.5)/period))
    const t=age-lag-cycle*period
    const push=strength*smooth((age-lag)/.24)*smooth((t+.43)/.6)*smooth((.88-t)/.62)
    const lift=strength*smooth((t-.24)/.54)*smooth((1.62-t)/.84)
    return {x:x-5*lift,y:y-6*lift,ground:y,angle:-.34*push+.1*lift,push,lift}
  }
  const far=foot(-36,13,0),near=foot(-16,17,.06)
  const reach=(far.lift+near.lift)/2, bend=(far.push+near.push)/2
  // Lean into the push, then settle against the backrest. The neck follows
  // a little later. All three motions share the same decay and stop time.
  const lean=sway(age-.12)-.48*bend
  const tilt=.07*(sway(age-.26)-.3*bend)
  return {swing,far,near,kneeX:-2*reach-bend,kneeY:-1.5*reach-bend,lean,tilt}
}

// Rotate the sole around the front of the welt. The shaft hinges separately
// at the ankle, pointing up at the knee underneath the blanket.
function rockingBoot(p,foot,kneeX,kneeY,near) {
  const {line,rect}=p
  // The quarter grid snaps polygon vertices itself. At 1x snap before
  // rasterising so a fractional scanline cannot slip below the floor.
  const poly=p.density===4?p.poly:(colour,...points)=>p.poly(colour,...points.map(Math.round))
  const {x,y,angle,lift}=foot, c=Math.cos(angle),s=Math.sin(angle)
  const sole=(u,v)=>[x+c*(u+17)-s*(v-5),y+s*(u+17)+c*(v-5)]
  const [ax,ay]=sole(0,-9)
  const slope=(kneeX-ax)/(ay-kneeY)
  const shin=(u,v)=>[ax+u+v*slope,ay-v]
  const leather=near?'#804731':'#64362c'
  p.ctx.save()
  p.ctx.globalAlpha*=1-.8*lift
  p.oval('#0b0b1988',x+5,foot.ground,9,1)
  p.ctx.restore()
  poly(ink,...shin(-8,18),...shin(8,18),...shin(7,-4),...shin(-9,-2))
  poly('#43272b',...shin(-6,17),...shin(6,17),...shin(5,-3),...shin(-7,-1))
  poly(leather,...shin(-5,15),...shin(3,15),...shin(2,-2),...shin(-7,-1))
  for(let i=0;i<3;i++) {
    const v=2+2*i
    line('#bb7543',...shin(-6,v),...shin(-1,v-1),p.density===4?.75:1)
    if(p.density===4) {
      line('#cd8750',...shin(-6,v-1),...shin(-2,v+.75),.5)
      rect('#422631',...shin(-1,v-.5),1,1)
    }
  }
  poly(ink,...sole(-9,-9),...sole(7,-9),...sole(7,-2),...sole(1,1),...sole(-2,1),
    ...sole(-11,5),...sole(-17,5),...sole(-20,3),...sole(-20,0),...sole(-18,-4))
  poly('#43272b',...sole(-7,-10),...sole(5,-10),...sole(5,-4),...sole(-12,2),...sole(-18,1),...sole(-17,-3))
  poly(leather,...sole(-6,-11),...sole(2,-11),...sole(4,-6),...sole(-11,0),...sole(-18,0),...sole(-16,-3))
  poly('#9d5834',...sole(-17,-2),...sole(-9,-7),...sole(-4,-7),...sole(-10,-3))
  poly('#532d2a',...sole(-3,-8),...sole(2,-11),...sole(5,-10),...sole(5,-5),...sole(-1,-3))
  line('#d68d4d',...sole(-16,-3),...sole(-10,-6))
  line('#ae633a',...sole(-17,1),...sole(-12,2))
  line('#ad6840',...sole(-12,2),...sole(5,-4))
  if(p.density===4) {
    line('#f1b571',...sole(-15,-3),...sole(-12,-4.5),.5)
    line('#bd7345',...shin(2,10),...shin(1,3),.5)
    line('#341f26',...sole(-8,-7),...sole(-6,-3),.75)
    for(let i=0;i<9;i++) rect('#efad64',...sole(-11+1.75*i,1.5-.625*i),.75,.5)
  }
}

export function drawRockingBoots(p,motion,plane=[1,0,0,1,0,0]) {
  const [a,b,c,d,dx,dy]=plane
  for(const near of [false,true]) {
    const x=(near?-6:-23)+motion.kneeX,y=(near?-34:-38)+motion.kneeY
    rockingBoot(p,near?motion.near:motion.far,a*x+c*y+dx,b*x+d*y+dy,near)
  }
}

function rockingLap(p) {
  const {poly,line,rect}=p
  // Two knees, then the retreating edge of the blanket over the near thigh.
  poly(ink,-33,-37,-27,-46,-13,-48,-5,-44,8,-47,22,-42,18,-23,4,-12,-10,-8,-18,-13,-30,-12)
  poly('#173449',-31,-36,-26,-44,-14,-46,-5,-42,8,-45,20,-41,16,-24,3,-14,-10,-10,-18,-15,-28,-14)
  poly('#336373',-31,-36,-26,-43,-15,-44,-5,-40,14,-43,3,-33,1,-17,-10,-13,-18,-18,-29,-17)
  poly('#538b8b',-31,-36,-26,-43,-16,-42,-25,-33,-28,-20)
  poly('#204254',-21,-40,-16,-36,-18,-25,-17,-16,-22,-20)
  poly('#538b8b',-15,-35,-6,-39,8,-41,-6,-34,-13,-22)
  poly('#265063',4,-33,19,-41,15,-26,2,-17)
  for(const [x,y,a,b] of [[-28,-17,-19,-18],[-16,-17,-10,-14],[-9,-14,1,-17],[2,-17,14,-26]]) {
    line('#8dd0b7',x,y-2,a,b-2)
    line('#efb95f',x,y,a,b)
    for(const t of [.2,.7]) {
      const u=x+(a-x)*t,v=y+(b-y)*t
      line('#d6ae77',u,v+1,u,v+3,p.density===4?.5:1)
    }
  }
  if(p.density===4) for(let i=0;i<12;i++) {
    line('#93b5ac44',i-27,-32,i-29,-21,.5)
    line('#93b5ac66',i-10,-33,i-14,-21,.5)
    line('#93b5ac44',i+6,-34-i*.5,i+3,-22-i*.7,.5)
    rect('#d6b381',i-11,-18-i*.25,.5,.5)
  }
}

// Rotate the finished portrait about the base of the neck to keep the fine
// lines of the beard and cap on the pixel grid. The later glance is independent.
const rockingHeads=[]
function rockingHead(p,pose,x,y) {
  const {head,rock:{tilt}}=pose
  at(p,5+x-head*2,-88+y-head*3,()=>{
    if(!tilt) return portrait(p,pose)
    const n=p.density??1
    const sprite=rockingHeads[n]??=roomMask(n,-24,-24,48,52,q=>{
      portrait(q,{action:'rock',head:0,brim:0})
    })
    p.ctx.translate(0,17*n)
    p.ctx.rotate(-tilt)
    p.ctx.drawImage(sprite.canvas,sprite.x*n,(sprite.y-17)*n)
  },true)
}

function rockingKeeper(p,pose) {
  const {poly,line,oval}=p
  const {lean,kneeX,kneeY}=pose.rock
  const breath=p.density===4?.8*Math.sin(pose.t*1.65):pose.breath
  const x=2.5*lean, y=-73+(p.density===4?breath-lean:Math.round(breath-lean))
  // Pivot at the waist. The sleeves flex between moving shoulders and
  // elbows resting on the arms of the chair.
  arm(p,linen,-15+x,y+10,-29,-55,-24,-44)
  poly(ink,-20,-39,-18+x,y+11,-7+x,y+1,7+x,y-2,24+x,y+10,23,-37,6,-32)
  poly(linen[1],-18,-40,-16+x,y+11,-6+x,y+2,7+x,y,22+x,y+10,21,-39,6,-34)
  poly(linen[2],-17,-42,-15+x,y+11,-5+x,y+2,9+x,y+3,17+x,y+14,9,-45)
  poly('#8a422e',-11+x,y+4,10+x,y+2,-6+x*.6,y+17)
  poly(linen[3],-15+x,y+9,-10+x,y+2,-7+x*.6,y+16)
  poly(linen[0],-5+x*.6,y+18,10+x,y+1,17+x,y+9,4+x,y+12)
  poly(linen[3],-5+x*.6,y+16,10+x,y,16+x,y+8,4+x,y+10)
  line(linen[1],-7+x*.6,y+16,-10,-42,2)
  for(let i=0;i<3;i++) oval('#775041',-6-i+x*(.5-.2*i),y+18+5*i,1)
  if(p.density===4) line('#fff5cc',-4+x*.6,y+16,-7,-44,.5)
  at(p,kneeX,kneeY,()=>rockingLap(p))
  rockingHead(p,pose,1.25*x,.45*breath-1.25*lean)
  hand(p,-19,-44)
  arm(p,linen,20+x,y+11,24,-54,0,-40)
  hand(p,-7,-40,true)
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
  if(density===4) {
    for(let i=0;i<10;i++) {
      const x=-17+i*2,y=5-i*.5-Math.max(0,i-4)*.5
      line('#d59f60',x,y,x+1,y-.5,.5)
    }
    line('#8d401e',-5,-17,-3,-5,.75)
    line('#ffcc55',-6,-17,-4,-5,.5)
    line('#ffc460',2,-3,4,-4,.5)
    line('#f5a647',9,-7,22,-19,.5)
  }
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
  if(action==='rock') return rockingKeeper(p,pose)
  const sky=action==='watch'
  shirt(p,breath,sky?(bedside?-6:6):0)
  blanket(p,kick)
  if(sky) {
    skyPose(p,pose)
    if(pose.knee) kneeCat(p,0,frame.time)
  } else readingOrDozing(p,pose,frame.time)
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
