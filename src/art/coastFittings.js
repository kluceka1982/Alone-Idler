import { rivet, snowOn, sprite, timber } from './architecture.js'
import { random } from './pixels.js'
import { drift4 } from './winter.js'

const ink='#111724', bronze='#995128', gold='#eea549', light='#ffe5a0', teal='#44736d'

// Lay twisted hemp over the grain, with a dark edge against the wood.
function lashing({rect,line},x,y,w) {
  rect('#40242a',x-.25,y-.25,w+.5,1.5)
  rect('#ad6939',x,y,w,1)
  for(let i=0;i<w-.5;i+=1) {
    line('#f3ba6a',x+i,y+.5,x+i+.5,y,.5)
    rect(light,x+i+.5,y,.25,.25)
  }
}

export function cliffSign(p,x,y,snow) {
  const {ctx,rect,line,poly}=p
  ctx.save()
  ctx.translate(x,y-44)
  timber(p,0,-5,0,43,2.5)
  for(const h of [6,14,39]) {
    rect(ink,-2,h,4,2)
    rect('#536472',-1.75,h+.25,3.5,1.25)
    rect('#b9c9ae',-1.5,h+.25,2,.25)
    rivet(p,0,h+1)
  }
  for(let i=0;i<3;i++) lashing(p,-2,9+i*1.25,4)
  // The lower edge shows the thickness of the carved board.
  poly(ink,-11,-4.75,-1.25,-4.75,-1.25,-8.25,12.5,0,-1.25,8.5,-1.25,5.25,-11,5.25)
  poly('#783627',-10.5,-4,-.75,-4,-.75,-7.5,11.5,0,-.75,7.5,-.75,4.5,-10.5,4.5)
  poly('#edaa50',-10,-3.75,0,-3.75,0,-6.5,10.5,-.25,0,6,0,3.5,-10,3.5)
  rect('#ffdc83',-10,-3.75,10,.5)
  rect('#a45529',-10,3,10,.5)
  line(light,-.5,-7.25,11,-.25,.5)
  line('#c47534',0,6,10.5,-.25,.5)
  line('#ffcd6d',-10,-.5,9,-.5,.5)
  line('#aa582c',-10,0,9,0,.25)
  for(const [a,b,w] of [[-8,-2.75,4],[-5,-2,3],[.5,-4.25,2],[4,-1.5,2],[-8,2.5,5],[1,3.5,1.5]]) {
    rect('#ab582e99',a,b,w,.25)
    rect('#ffda7c',a+.5,b+.25,w*.6,.25)
  }
  // Two dark peaks, a sunlit ridge and a spruce above the path.
  poly('#192b36',-6,2,-3.5,-1.5,-2.25,-.5,.75,-4,5,2)
  poly('#406469',-5.5,1.5,-3.5,-1.25,-4,1.5)
  poly(teal,-3.5,1.5,.75,-3.5,.25,-1.5,1.5,1.5)
  poly('#fff1bd',-1,-1.5,.75,-3.5,2.25,-1.5,.5,-2.25,0,-1.5)
  rect(ink,-7,0,.5,2)
  for(let i=0;i<3;i++) {
    const r=1+i*.25
    poly('#172935',-6.75,-2.5+i,-6.75-r,i-.5,-6.75+r,i-.5)
  }
  rect(ink,-8,1.75,13,.5)
  for(const d of [-1,1]) {
    line('#854228',5.5,d*2,8,0,.75)
    rivet(p,-9,2*d)
  }
  snowOn(p,snow,()=>{
    drift4(p,-10.5,-4.5,9.5,1)
    drift4(p,-1,-8,12,1,7.5/12)
  })
  ctx.restore()
}

// One crate per store level. Repaint only when stock capacity or snow changes.
export const crateStack=sprite(25,17,0,2,(p,count,snow)=>{
  const {rect,line}=p,rand=random(129)
  for(let i=0;i<count;i++) {
    const x=i%3*8,y=7-Math.floor(i/3)*7
    const oak=['#a4542b','#77402b','#b46231','#894228','#a35a32'][i]
    rect(ink,x,y,8.75,7.75)
    for(let j=0;j<3;j++) {
      const b=y+1+j*1.75
      rect(oak,x+.75,b,7,1.5)
      rect('#e29956',x+1,b,6.5,.25)
      for(let k=0;k<4;k++) {
        rect(k%2?'#59262699':'#ffb55d88',x+rand(5,22)*.25,b+rand(1,4)*.25,rand(2,7)*.25,.25)
      }
    }
    if(i===1 || i===3) {
      for(const a of [x+1.5,x+6]) {
        rect(ink,a-.25,y+.75,1.75,6)
        rect(teal,a,y+.75,1.25,6)
        rect('#97b096',a,y+1,.25,5.5)
      }
      if(i===3) {
        lashing(p,x+.25,y+2.25,8)
        lashing(p,x+.25,y+3.5,8)
      } else {
        rect(ink,x+3,y+1,2.75,2.75)
        rect('#cf8640',x+3.25,y+1,2.25,2.25)
        rivet(p,x+4.25,y+2.25)
      }
    } else {
      const a=i===2?y+1:y+5.25,b=i===2?y+5.25:y+1
      line('#462328',x+1,a,x+6.25,b,1.5)
      line('#dc8b45',x+1,a,x+6.25,b,1)
      line('#ffd584',x+1,a,x+6.25,b,.5)
      for(const t of [.18,.82]) rect('#703b29',x+1.25+t*5.25,a+.25+(b-a)*t,.5,.5)
    }
    for(const b of [y+.5,y+6.25]) {
      rect('#8c4327',x+.5,b,7.75,1)
      rect(b<y+1?'#ffc372':'#cd7538',x+.5,b,7.75,.5)
      for(const a of [x+.5,x+7]) {
        rect(ink,a-.25,b-.25,1.75,1.5)
        rect('#576473',a,b,1.25,1)
        rect('#a7ae9d',a,b,1,.25)
        rect(light,a+.25,b+.25,.5,.5)
      }
    }
    if(i+3>=count) snowOn(p,snow,()=>drift4(p,x+.25,y+.25,8,1))
  }
})

function collar({rect},x,y,r) {
  rect(ink,x-r-.25,y-.25,2*r+.5,1.75)
  rect(bronze,x-r,y,2*r,1.25)
  rect(gold,x-r,y,2*r-.5,.5)
  rect(light,x-r+.5,y,.75,1)
  rect('#622e26',x+r-.5,y,.5,1)
}

// The shaft occludes the receding half whenever the vane turns end-on.
export function brassVane(p,x,angle,drawSpindle,stage=5) {
  const {rect,poly,oval,line}=p
  const dx=12*Math.sin(angle),dy=-5*Math.cos(angle)
  const u=3*Math.cos(angle),v=3.5*Math.sin(angle)
  const y=-61
  function blade(d) {
    const pt=(t,r=0)=>[x+d*dx*t+u*r,y+d*dy*t+v*r]
    const point=pt(1.12),base=pt(.5)
    line(ink,x,y,...pt(1),1.25)
    line(gold,x,y+.25,...pt(1),.75)
    line(light,x,y+.25,...pt(.88))
    if(stage<5) return
    if(d>0) {
      poly(ink,...point,...pt(.45,1.15),...pt(.54),...pt(.45,-1.15))
      for(const s of [-1,1]) {
        poly(s*v<0?'#ffd477':'#cd702d',...pt(1.04),...pt(.51,s*.9),...pt(.6))
        line(light,...pt(.53,s*.85),...pt(1.02),.5)
      }
      poly('#22424a',...pt(.88),...pt(.6,.45),...pt(.65),...pt(.6,-.45))
      line(gold,...base,...pt(.96),.5)
    } else {
      for(const s of [-1,1]) {
        poly(ink,...pt(.4),...pt(.56,s),...pt(1.15,s),...pt(.97))
        poly(s*v<0?'#c75432':'#893732',...pt(.47),...pt(.6,s*.86),...pt(1.07,s*.86),...pt(.93))
        line(gold,...pt(.57,s*.88),...pt(1.09,s*.88),.5)
        for(const t of [.5,.69,.88]) line('#ffac54',...pt(t),...pt(t+.15,s*.8),.5)
      }
      line(light,...pt(.45),...pt(.97),.5)
    }
    rivet(p,...pt(.48))
  }
  const near=dy<0?-1:1
  if(stage>=4) blade(-near)
  if(stage>=2) drawSpindle()
  // Turned finial, compass cross and a patinated copper foot.
  for(const [b,r] of [[-69,2],[-61.5,2],[-56,1.75],[-52,2.25]]) {
    if(b>=[0,0,-52,-62,-62,-69][stage]) collar(p,x,b,r)
  }
  poly(ink,x-5,-46,x-2,-52,x+2,-52,x+5,-46)
  poly(teal,x-4,-47,x-1.5,-51,x+1.5,-51,x+4,-47)
  line('#a2c8a9',x-3,-47,x-1.5,-50.5,.5)
  collar(p,x,-48,4.75)
  if(stage<3) return
  for(const d of [-1,1]) {
    const a=x+d*6
    line(ink,x,-54,a,-54,1.5)
    line(gold,x,-53.75,a,-53.75,.75)
    poly(ink,a,-55,a+1.5,-53.25,a,-51.5,a-1.5,-53.25)
    poly(gold,a,-54.25,a+.75,-53.25,a,-52.25,a-.75,-53.25)
  }
  if(stage===3) return
  if(stage===4) return blade(near)
  oval(ink,x,-71,2.75)
  oval(bronze,x,-71,2.25)
  oval(gold,x-.5,-71.5,1.5)
  oval(light,x-1,-72,.75)
  rect(ink,x-.5,-76,1,3)
  rect(gold,x-.25,-75.5,.5,2)
  blade(near)
  oval(ink,x,y+.75,1.75)
  oval(gold,x,y+.75,1.25)
  oval(teal,x,y+.75,.75)
  rect(light,x-.5,y+.25,.5,.5)
}

const cask=sprite(18,46,9,23,(p,stage)=>{
  const {rect,oval,line}=p,rand=random(572)
  for(const y of [-20,-10,2]) {
    collar(p,-3,y,2)
    rivet(p,-3,y+.5)
  }
  line(ink,-3.75,4.5,-.5,7,2)
  line(bronze,-3.5,4.5,-.25,7,1.25)
  line(light,-3,4.5,.25,7,.5)
  if(stage===2) return
  oval('#13162999',0,20.5,7.5,1.25)
  const oak=['#62302a','#aa542b','#d88842','#bd6e33','#9d4829','#763727','#4d2527']
  for(let i=0;i<48;i++) {
    const y=9+i*.25,r=5.5+Math.sin(i*Math.PI/48)
    rect(ink,-r-.5,y,2*r+1,.25)
    for(let j=0;j<7;j++) {
      const w=2*r/7,x=-r+j*w
      rect(oak[j],x,y,w-.25,.25)
      rect('#ffd57e88',x+.25,y,.25,.25)
      if(!rand(0,6)) rect('#501e2266',x+.75,y,.5,.25)
    }
  }
  for(const [y,r] of [[11.75,6.5],[17.5,6.75],[20,6]]) {
    if(stage===3 && y<20) continue
    rect(ink,-r-.5,y,r*2+1,1.75)
    rect('#526071',-r,y+.25,r*2,1)
    rect('#c2c6af',-r+.25,y+.25,r+.75,.5)
    for(const a of [-4,0,4]) rivet(p,a,y+.75)
  }
  oval(ink,0,9,6.5,2.25)
  oval('#c58241',0,9,6,1.75)
  oval('#ffe196',-.75,8.75,5,1.5)
  oval('#371f26',0,9,5,1.25)
  if(stage<5) return
  // Small brass tap and its cross-handle.
  oval(ink,2.75,15,1.5)
  oval(bronze,2.75,15,1)
  rect(ink,2.5,14.5,3.75,1.5)
  rect(gold,2.75,14.75,3,.75)
  rect(light,5.25,15,.5,1.5)
  rect(ink,4,13.25,.75,2)
  rect('#ffcd64',3.25,13,2.25,.75)
})

export function rainCask(p,x,fill,stage=5) {
  p.ctx.drawImage(cask(stage),x-9,-23,18,46)
  if(fill) {
    p.oval('#2a7487',x,9,4.75,1)
    p.rect('#83d4db',x-3.5,8.75,7*fill,.75)
    p.rect('#dcffff',x-3.5,8.75,3*fill,.25)
  }
}

export const landingDeck=sprite(53,15,1,7,p=>{
  const {rect,line,oval}=p,rand=random(765)
  rect(ink,0,-6,51,10)
  for(let i=0;i<10;i++) {
    const x=i*5+.5
    rect(['#89402b','#a55a32','#91452a'][i%3],x,-5.75,4.75,5.75)
    rect('#e19853',x,-5.75,.75,5.75)
    rect('#ffcc81',x,-5.75,4.5,.5)
    rect('#50222b',x+4,-5.25,.5,5)
    for(let j=0;j<7;j++) {
      const a=x+rand(2,14)*.25,b=rand(-20,-10)*.25
      line(j%2?'#f3ac5c99':'#542527aa',a,b,a+.25,b+rand(2,8)*.25,.25)
    }
    if(i%3===0) {
      oval('#612b24',x+2.25,-3,.75,1)
      oval('#cd7839',x+2.25,-3,.25,.5)
    }
    rivet(p,x+2.25,-1.25)
  }
  timber(p,1,1.75,50,1.75,2.75)
  for(const x of [3,22,41,48]) {
    rect(ink,x-1.5,0,3.5,4)
    rect('#4d6170',x-1.25,.25,3,3.5)
    rect('#adbaa5',x-1,.25,2,.5)
    for(const y of [1,2.75]) rivet(p,x,y)
  }
})
