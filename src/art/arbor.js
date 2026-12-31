import { lightOn } from '../game/lights.js'
import { flowerHead, leafBlade } from './foliage.js'
import { boards, surveySite } from './construction.js'
import { surfaceLight } from './lighting.js'
import { snowTint, winterDepth } from './winter.js'
import { fascia, rivet, timber } from './architecture.js'

const ink='#191b28', dark='#4b2929', oak='#9b5031', honey='#df8e48', gold='#ffcf79'

function frame({rect,line,fine},stage) {
  rect(ink,-19,-1,40,5)
  rect('#713c2c',-18,0,38,3)
  rect(honey,-19,0,40)
  for(let x=-15;x<20;x+=6) {
    rect(dark,x,0,1,3)
    if(fine) {
      fine.rect('#e9a658',x+.5,0,5,.5)
      fine.rect('#914b2b',x+.75,1,5,1.25)
      fine.rect('#c67539',x+1,1.5,3+(x%2)*.5,.25)
      fine.rect('#421f25',x+.5,2.5,5,.5)
      rivet(fine,x+1.25,1.25)
    }
  }
  if(stage===1) return
  const h=stage===2?12:26
  for(const x of [-17,18]) {
    rect(ink,x-2,-h,4,h+1)
    rect(oak,x-1,1-h,2,h-1)
    rect(honey,x-1,1-h,1,h-2)
    rect('#343341',x-2,-3,4,3)
    rect('#98928a',x-1,-3,2)
    if(fine) {
      if(stage<5) timber(fine,x,-h+.5,x,-2,2.25)
      fine.rect('#773c2a',x-.25,2-h,.5,h-6)
      fine.rect(gold,x-1,-11,.25,6)
      fine.rect('#d79a5a',x-.5,-2,1,.75)
      fine.rect(ink,x-2,-.25,4,3.5)
      fine.rect('#51616b',x-1.75,0,3.5,2.5)
      fine.rect('#a1b3ac',x-1.5,.25,2.5,.5)
      rivet(fine,x,1.25)
    }
  }
  if(stage===2) return
  rect('#10172b88',-15,-24,31,5)
  for(const d of [-1,1]) {
    line(ink,17*d-1,-18,10*d-1,-25,3)
    line(oak,17*d,-18,10*d,-25,2)
    line(honey,17*d,-18,10*d,-25)
  }
  rect(ink,-20,-27,42,4)
  rect(oak,-19,-26,40,2)
  rect(honey,-19,-26,40)
  for(const x of [-17,18]) rect(gold,x,-25)
  if(fine && stage<5) {
    timber(fine,-19,-25,20,-25,2.5)
    for(const x of [-17,18]) rivet(fine,x,-25)
  }
}

function roof({rect,poly,fine},cover) {
  const shadow=snowTint('#415448','#b0c9d4',cover)
  const tiles=['#466462','#37525b','#59736a'].map(c=>snowTint(c,'#e1f1f8',cover))
  const rim=snowTint('#a6b96b','#f4fcff',cover)
  poly(ink,-21,-25,-15,-33,17,-33,23,-25)
  rect(ink,-16,-34,34,2)
  rect(rim,-15,-33,32)
  for(let i=0;i<3;i++) {
    const left=-16-2*i,y=-32+2*i,right=18+2*i
    rect(shadow,left,y,right-left,2)
    for(let x=left,j=0;x<right;j++) {
      const w=Math.min(!j && i===1?3:5,right-x)
      const tile=tiles[(j*2+i)%3]
      rect(tile,x,y,w-1)
      if(fine) {
        const lip=(j+i)%3===1?1.5:1.25
        fine.rect(tile,x,y+.75,w-.5,lip-.5)
        fine.rect(rim,x+.25,y+lip,w-.75,.25)
        fine.rect('#21364155',x,y,w,.5)
        fine.line('#162b3777',x+w-.75,y,x+w-.5,y+1.5,.5)
      }
      x+=w
    }
  }
  rect(ink,-21,-26,44)
  if(fine) {
    for(const d of [-1,1]) {
      const a=1+d*16,b=1+d*21
      fine.line(ink,a,-34,b,-27,1.75)
      fine.line('#a75432',a,-34,b,-27,1.25)
      fine.line(snowTint(gold,'#f3fbff',cover),a,-34,b,-27,.5)
      rivet(fine,a+.5,-33)
      rivet(fine,d*17,-18.5)
    }
    fine.rect('#a85732',-14,-34,30,1)
    fine.rect(snowTint(gold,'#f3fbff',cover),-14,-34,30,.5)
    fascia(fine,1,-25,21,4.75)
  }
}

function seat({rect,oval,fine}) {
  oval('#130f2088',0,0,15,1)
  for(const x of [-12,13]) {
    rect(ink,x-2,-16,4,17)
    rect(oak,x-1,-15,2,15)
    rect(honey,x-1,-4,1,4)
  }
  // Two back rails above the cat's perch, then the deeper seat and its apron.
  for(const y of [-16,-12,-8]) {
    const base=y===-8
    rect(ink,-15,y,32,base?4:3)
    rect(base?'#a65329':oak,-14,y,30,base?3:2)
    rect(base?'#e8994e':'#c57338',-14,y,30)
    if(fine) {
      fine.rect(gold,-14,y,29,.5)
      fine.rect('#693425',-14,y+(base?2.5:1.75),30,.5)
      for(const x of [-12,13]) {
        fine.rect('#65332977',x-1.5,y,3,2)
        fine.oval(dark,x,y+1,.5)
        fine.rect(gold,x-.25,y+.75,.5,.5)
      }
      for(let j=0;j<4;j++) {
        const x=-10+j*5+(j+y+16)%3
        fine.rect('#ec9b4e',x,y+1,2+j,.25)
        fine.rect('#733426',x-1,y+1.25,2,.25)
      }
      if(base) fine.rect('#ffd480',-14,y+1,30,.5)
    }
  }
  for(const x of [-15,13]) {
    rect(ink,x,-11,4,4)
    rect(oak,x+1,-10,2,3)
    rect(honey,x,-11,4)
  }
  // Follow the folds all the way down to the wool fringe.
  rect('#452334',5,-9,9,6)
  rect('#c55945',5,-9,10,2)
  for(let x=6;x<13;x++) {
    const fold=x===7 || x===11
    const hem=fold?-4:-3
    rect(fold?'#762433':'#af3b39',x,-9,1,hem+9)
    rect(fold?'#c55945':'#ed7651',x,-9,1,2)
    rect(fold?'#cd865a':'#ffce94',x,hem-2)
    if(fine) {
      fine.rect('#ffd398',x,-7.75,1,.5)
      if(fold) fine.rect('#ffce8b',x+.75,-9,.5,5)
      fine.rect('#e49b72',x,hem,.5,1+(x%2)*.5)
    }
  }
}

function vine({rect,line,poly,fine},season,cover) {
  const leaf=['#80aa4d','#569053','#c97436','#44665c'][season]
  const tip=snowTint(['#cadd66','#b4c957','#ffbd4c','#89a79a'][season],'#f0fcff',cover)
  line('#254435',18,-12,18,-26)
  line('#254435',18,-26,9,-25)
  for(const [x,y] of [[8,-26],[11,-27],[13,-25],[15,-27],[17,-24],[19,-26],
      [15,-22],[18,-21],[16,-19],[19,-17],[17,-14],[19,-12]]) {
    const d=x%2?1:-1
    if(fine) {
      leafBlade(fine,x,y,x+d*2,y+3.5,1.5,leaf,tip)
      leafBlade(fine,x,y+.5,x-d*1.5,y+2,.875,leaf,tip)
      continue
    }
    poly('#1b372d',x-1,y,x+2,y,x+2,y+2,x+d,y+4,x-1,y+2)
    rect(leaf,x-1,y+1,3)
    rect(leaf,x,y+2)
    rect(tip,x-1,y,2)
  }
  if(season<2) for(const [x,y] of [[12,-26],[16,-23],[19,-18]]) {
    if(fine) {
      flowerHead(fine,x,y+1,season,'#ffc3bc',1.375)
      continue
    }
    rect('#97507a',x-1,y,2,2)
    rect('#ffc3bc',x-1,y,2)
  }
}

function lantern({rect,glow,ctx,fine},light,lit) {
  rect(ink,-14,-24,1,3)
  rect(ink,-16,-22,5,6)
  rect('#b16530',-15,-20,3,4)
  rect(lit?'#ffc764':'#47637b',-15,-20,2,3)
  rect(honey,-16,-21,5)
  rect(honey,-15,-17,3)
  if(fine) {
    fine.rect(gold,-14,-23,.5,2)
    fine.rect('#873c20',-15,-22,3,1)
    fine.rect(gold,-16,-21,5,.5)
    fine.rect('#ffecad',-14.75,-19.75,.5,2.25)
  }
  if(!lit) return
  ctx.globalAlpha=light
  glow(-13.5,-18.5,13,'#ff852a99')
  glow(-13.5,-18.5,5,'#ffde72cc')
  rect('#fffacc',-15,-20,3,3)
  ctx.globalAlpha=1
}

// The project icon shares the finished drawing, in summer light.
export function arbor(p,stage,c) {
  frame(p,stage)
  if(stage===1) return surveySite(p,0,0,11)
  if(stage===2) return
  if(stage===3) return boards(p,-8,0,14)
  const cover=c?winterDepth(c).cover:0
  roof(p,cover)
  if(stage===4) return
  seat(p)
  vine(p,c?.date.season??1,cover)
  lantern(p,c?surfaceLight(c).lamp:.5,lightOn(c?.fixtureLights,'arbor'))
}
