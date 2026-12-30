import { ink } from './roomKeeper.js'

const shade='#4b2327', oak='#8c4026', amber='#bc6030', gold='#ef9a48', glint='#ffdb87'

// Each side has its own runner. Depth increases towards the bed, so the
// front feet and both upturned toes are to the left of the rear feet.
const sides=[-29,32]
const contact=swing=>4*swing-6
const railY=(x,swing)=>5-.021*(x-contact(swing))**2

function runner(p,centre,swing) {
  const {rect,oval}=p
  const step=p.density===4?.25:1
  for(let i=-23;i<=24;i+=step) {
    const x=centre+i,y=railY(i,swing)
    const round=Math.max(0,Math.abs(i-.5)-20)
    rect(ink,x,y-1+round*.6,step,8-round*2)
    if(round>=3) continue
    rect(shade,x,y+round*.5,step,6-round*1.5)
    if(round>=2) continue
    rect(oak,x,y,step,4)
    rect(amber,x,y,step,2)
    rect(i<-12?glint:gold,x,y,step,1)
    if(step<1) {
      rect('#d57939',x,y+2.25+.5*Math.sin(i*.27),step,.5)
      rect('#682d24',x,y+4+.5*Math.cos(i*.32),step,.5)
    }
  }
  for(const i of [-10,10]) {
    const y=railY(i,swing)+3
    oval(shade,centre+i,y,1)
    if(p.density===4) {
      oval(amber,centre+i,y,.75)
      rect(glint,centre+i-.5,y-.5,.75,.5)
    } else rect(gold,centre+i-1,y-1)
  }
}

// Lathe-turned shafts with a narrow strip of firelight on the left.
function post(p,x,top,bottom,r) {
  const {rect,oval}=p
  const h=bottom-top
  rect(ink,x-r-1,top,2*r+2,h)
  rect(shade,x-r,top,2*r,h)
  rect(oak,x-r,top,2*r-1,h)
  rect(amber,x-r,top,r,h)
  if(p.density===4) {
    rect(gold,x-r+.5,top,.5,h)
    rect('#713020',x+.25,top,.5,h)
    rect('#d97a36',x-r+1,top+h*.2,.25,h*.45)
    if(r===3) {
      const mid=top+h/2
      oval('#653022',x,mid,1,Math.round(h/5))
      oval(amber,x-.25,mid,.5,Math.round(h/5)-1)
      rect(gold,x-.5,mid-2,.5,3)
    }
  }
  const inset=h>40?11:4
  for(const y of [top+inset,bottom-inset]) {
    oval(ink,x,y,r+1,3)
    oval(shade,x,y,r,2)
    oval(amber,x-1,y-1,r-1,1)
    rect(gold,x-r+1,y-2,r,1)
    if(p.density===4) {
      rect(glint,x-r+1,y-2,.75,.75)
      rect('#351b23',x-r,y+2,r*2,.5)
      rect(amber,x-r,y+2.5,r*2-1,.5)
    }
  }
}

function base(p,swing) {
  const {rect,line}=p
  rect(ink,-38,-14,61,5)
  rect(oak,-38,-13,61,3)
  rect(amber,-38,-13,61,1)
  for(const x of sides) {
    const back=railY(10,swing),front=railY(-10,swing)
    post(p,x+10,-37,back,3)
    line(ink,x-10,front-17,x+9,back-18,5)
    line(oak,x-9,front-16,x+9,back-17,3)
    line(amber,x-9,front-16,x+9,back-17)
    post(p,x-10,-30,front,3)
  }
  runner(p,sides[0],swing)
}

function backrest(p) {
  const {rect,oval,poly,line}=p
  for(let x=-11;x<=29;x+=10) post(p,x,-94,-41,2)
  for(const x of [-21,39]) {
    post(p,x,-99,-39,3)
    oval(ink,x,-102,5,6)
    oval(shade,x,-102,4,5)
    oval(amber,x-1,-103,3,3)
    oval(gold,x-2,-104,2,2)
    rect(glint,x-2,-105,1,2)
    rect(ink,x-5,-98,10,3)
    rect(amber,x-4,-98,8,2)
    rect(gold,x-4,-98,5,1)
    if(p.density===4) {
      line('#ffefb0',x-3,-103,x-1.5,-105,.5)
      line(oak,x,-100,x+2,-102,.5)
      rect(glint,x-3,-98,2,.5)
    }
  }
  // Arched crest rail and a compass rose inlaid between two grooves.
  poly(ink,-19,-98,-9,-101,1,-105,9,-106,17,-105,27,-101,37,-98,37,-87,9,-90,-19,-87)
  poly(shade,-18,-97,2,-104,9,-105,16,-104,36,-97,36,-88,9,-91,-18,-88)
  poly(oak,-18,-97,2,-104,9,-105,16,-104,36,-97,36,-91,9,-93,-18,-91)
  for(const d of [-1,1]) {
    line(gold,9,-104,9+d*7,-103)
    line(amber,9+d*7,-103,9+d*26,-96)
    line(shade,9+d*8,-96,9+d*24,-94)
    line(amber,9+d*8,-95,9+d*24,-93)
    if(p.density===4) {
      line(glint,9+d*7,-103,9+d*22,-97.5,.5)
      line('#bf6630',9+d*7,-100,9+d*18,-96.5,.5)
      line(amber,9+d*7,-91.5,9+d*26,-90,.5)
    }
  }
  oval(shade,9,-97,7,6)
  poly(gold,9,-103,11,-99,17,-97,11,-96,9,-91,7,-96,1,-97,7,-99)
  poly(glint,9,-103,9,-97,1,-97,7,-99)
  poly(amber,9,-97,17,-97,11,-96,9,-91)
  rect(glint,8,-98,2,2)
  if(p.density===4) {
    for(let x=-11;x<=29;x+=10) {
      for(const y of [-80,-56]) {
        rect(shade,x-2,y,4,1)
        rect(gold,x-2,y+.75,2.5,.5)
      }
      line('#df7936',x-.75,-76,x-.5,-63,.5)
      line('#562528',x+.5,-69,x+.5,-57,.5)
    }
  }
}

function seat(p) {
  const {rect,line,poly,oval}=p
  poly(ink,-43,-32,-23,-46,43,-46,46,-37,26,-23,-42,-23)
  poly(shade,25,-30,44,-43,44,-38,25,-25)
  rect(oak,-41,-30,66,5)
  rect(amber,-41,-30,66,2)
  rect(gold,-41,-30,66,1)
  for(const x of [-39,22]) {
    oval(shade,x,-28,2)
    oval(gold,x,-28,1)
    if(p.density===4) rect(glint,x-.5,-28.75,.75,.75)
  }
  poly(ink,-40,-36,-23,-48,38,-48,40,-41,24,-30,-40,-30)
  poly('#173242',-39,-36,-22,-47,37,-47,38,-42,23,-31,-39,-31)
  poly('#2a5960',-38,-36,-21,-46,37,-46,23,-32,-38,-32)
  poly('#438383',-38,-36,-23,-45,35,-45,22,-36)
  poly('#61a293',-37,-36,-24,-44,-13,-43,1,-44,31,-44,21,-37,-16,-38)
  line('#aed099',-37,-36,22,-36)
  line('#81b392',22,-36,36,-45)
  for(let x=-18;x<=22;x+=10) {
    oval('#326565',x,-41,2,1)
    rect('#a9c797',x-1,-41,1,1)
  }
  if(p.density===4) {
    for(let x=-37;x<22;x+=2) {
      line('#67988a',x,-34,x+.75,-34.5,.5)
      line('#72ab973d',x,-37,x+9,-43,.5)
    }
    line('#602422',-35,-26.5,18,-27,.5)
    line('#c86835',-34,-26,4,-26,.5)
    line(amber,27,-28,43,-39,.5)
  }
}

function armrest(p,x) {
  const {poly,line,oval,rect}=p
  post(p,x-10,-48,-30,3)
  poly(ink,x-16,-49,x+6,-62,x+14,-61,x+14,-55,x-8,-42,x-16,-43)
  poly(shade,x-15,-49,x+7,-61,x+13,-60,x+13,-56,x-8,-43,x-15,-44)
  poly(oak,x-15,-49,x+7,-61,x+13,-60,x-8,-46,x-15,-46)
  poly(amber,x-15,-49,x+6,-61,x+12,-60,x-9,-48)
  line(gold,x-15,-49,x+6,-61)
  oval(ink,x-12,-47,6,5)
  oval(shade,x-12,-47,5,4)
  oval(amber,x-13,-48,4,3)
  oval(oak,x-12,-47,3,2)
  line(gold,x-16,-49,x-13,-51)
  rect(gold,x-14,-48,3,1)
  if(p.density===4) {
    line('#e1883d',x-7,-50,x+11,-60,.5)
    line('#ee9144',x-10,-50,x+3,-57,.5)
    line('#904523',x-10,-49.25,x+3,-56.5,.5)
    line('#d57836',x-6,-48,x+12,-58,.5)
    line('#6a3024',x-6,-47,x+11,-57,.5)
    line(glint,x-15,-49.5,x-12,-51,.5)
    line(amber,x-11,-48,x-11,-46,.5)
    line(amber,x-11,-46,x-14,-46,.5)
    rect(glint,x-14,-48,1,.75)
  }
}

export function rocker(p,swing=0,occupant) {
  base(p,swing)
  // Project the pitch along the runners. The two sides stay level and
  // the top travels further than the seat as the keeper leans back.
  p.ctx.save()
  p.ctx.transform(1,0,-.065*swing,1+.03*swing,0,0)
  backrest(p)
  seat(p)
  armrest(p,sides[0])
  if(occupant) occupant()
  armrest(p,sides[1])
  p.ctx.restore()
  runner(p,sides[1],swing)
}

export function rockerShadow(p,swing) {
  p.oval('#110d2099',-3,8,51,7)
  for(const x of sides) p.oval('#0a0c1acc',x+contact(swing),11,13,2)
}
