import { random } from './pixels.js'
import { outbuilding } from './construction.js'
import { drift4, snowTint } from './winter.js'
import { amber, bolt, flax, ink, iron, layer, plank, tar, zinc } from './harbour.js'

function crane(p,r) {
  const {rect,oval,line}=p
  rect(ink,-28,-31,5,32)
  plank(p,r,-27,-31,3,31,'#89432c',true)
  line(ink,-38,-30,-26,-18,2.5)
  line('#ae633a',-38,-30,-26,-18,1.5)
  line(amber,-38,-30,-26,-18,.5)
  rect(ink,-40,-32,19,4)
  plank(p,r,-39,-31.5,17,2.5,'#ad6237')
  for(const y of [-30,-19,-5]) {
    rect(iron,-28,y,5,2.5)
    rect(zinc,-28,y,5,.5)
    bolt(p,-25.5,y+1)
  }
  // The return line runs over the sheave to the winding drum.
  line(tar,-37,-30,-26,-11,1.25)
  line('#d9a864',-37,-30,-26,-11,.5)
  rect(tar,-39,-30,1.5,12)
  rect(flax,-39,-30,.75,12)
  oval(ink,-37,-30,2.5)
  oval('#af703c',-37,-30,1.75)
  bolt(p,-37,-30)
  oval(ink,-38.5,-18,2,2.5)
  oval(amber,-38.5,-18,1.5,1.75)
  bolt(p,-38.5,-18)
  for(const [colour,width] of [[ink,2],[zinc,1]]) {
    line(colour,-39,-16,-41,-14,width)
    line(colour,-41,-14,-40,-12,width)
    line(colour,-40,-12,-38,-12,width)
    line(colour,-38,-12,-37,-14,width)
  }
  rect('#ebdebc',-41,-14,.75,1)
  for(const [radius,colour] of [[4.5,ink],[3.75,'#98502b'],[3,flax],[2,tar]])
    oval(colour,-25.5,-10,radius)
  line(zinc,-26,-10,-23,-7,1)
  bolt(p,-25.5,-10)
  rect(ink,-24,-8,3,2)
}

function barrel(p,x,y,h) {
  const {oval,rect,poly,line}=p
  oval('#21192bb0',x+1,y,5.25,1.5)
  poly(ink,x-4,y-h,x+4,y-h,x+5,y-h/2,x+4,y,x-4,y,x-5,y-h/2)
  for(let i=-3;i<=3;i++) {
    const colour=['#925031','#bc7641','#d6914e','#b16b3a','#91502d','#75372a','#49232a'][i+3]
    const a=x+i-.5,b=x+i*1.25-.5
    line(colour,a,y-h,b,y-h/2,1.25)
    line(colour,b,y-h/2,a,y-1,1.25)
    if(p.fine) line('#2b192958',b,y-h+1,b,y-1,.25)
  }
  for(const v of [y-h+2,y-3]) {
    rect(ink,x-4.5,v,9,1.75)
    rect('#616372',x-4.5,v,8.5,1)
    rect('#bec5ba',x-3,v,3,.5)
    rect(zinc,x+2,v,.75,.75)
  }
  oval(ink,x,y-h,4.25,1.75)
  oval('#eba35b',x,y-h,3.75,1.25)
  oval('#935830',x,y-h,3,.75)
  rect('#c67c43',x-2.5,y-h,5,.5)
  rect(tar,x+1,y-h,1,.75)
}

function crate(p,r,x,y,fish=false) {
  const {rect,poly,line}=p
  poly(ink,x,y,x,y-9,x+2,y-11,x+12,y-11,x+12,y-2,x+10,y)
  poly('#d38a4c',x+.5,y-9,x+2,y-10.5,x+11,y-10.5,x+9.5,y-9)
  poly('#6b392c',x+10,y-8.5,x+11.5,y-10,x+11.5,y-2,x+10,y-.75)
  for(let i=0;i<3;i++) plank(p,r,x+.5,y-8.5+i*2.75,9,2.5,fish?'#457471':'#99512c')
  for(const a of [x+.5,x+8.5]) rect(amber,a,y-8.5,1,8)
  if(fish) {
    p.oval('#dce2c4',x+4.5,y-4.5,2,1)
    poly('#dce2c4',x+6,y-4.5,x+8,y-6,x+8,y-3)
    rect(ink,x+3.5,y-5,.5,.5)
  } else {
    line('#d38a4c',x+1,y-8,x+8,y-2,1.25)
    line(flax,x+1,y-2,x+8,y-8,1)
  }
}

function roof(p,snow) {
  const {ctx,line,poly,rect}=p,r=random(654)
  poly(ink,-4,-36,5,-36,25,-22,15,-18)
  for(let j=0;j<5;j++) {
    const x=-4+j*4,y=-35+j*2.75
    for(let i=0;i<2;i++) {
      const a=x+i*4.5
      poly(ink,a,y,a+4.5,y,a+9,y+3.5,a+4.5,y+3.5)
      poly(['#596776','#39485c','#455468'][r(0,2)],a+.75,y+.5,a+4.25,y+.5,a+8,y+3,a+4.5,y+3)
      rect('#95a4ac',a+4.5,y+2.5,3.5,.5)
    }
  }
  if(snow) {
    ctx.save()
    ctx.globalAlpha=snow
    poly('#c4d9ea',-4,-35,5,-35,24,-22,15,-22)
    if(p.fine) {
      drift4(p.fine,-23,-20,19,1.5,-15/19)
      drift4(p.fine,-4,-35,19,1.5,15/19)
    }
    ctx.restore()
  }
  rect(ink,-5,-36,11,2)
  rect(snowTint('#7f8287','#f2faff',snow),-4,-36,9,1)
  for(const d of [-1,1]) {
    line(ink,-5,-35,-5+d*19,-20,3)
    line('#ae5d33',-4.5,-35,-4.5+d*19,-20,1.5)
    line(snowTint(flax,'#effaff',snow),-4,-35,-4+d*19,-20,.75)
    bolt(p,-4+d*14,-23)
  }
  bolt(p,-4,-34)
}

const storehouse=layer(-43,-40,47,(p,stage,snow,wood,fish)=>{
  const {rect,poly,oval,line}=p,r=random(867)
  oval('#15121b88',0,1,24,3)
  if(stage<3) {
    p.ctx.scale(1.7,1.3)
    outbuilding(p,0,0,16,stage,false,2)
    return
  }
  // The shaded return wall meets the boards of the jetty farther back.
  poly(ink,11,-21,22,-24,22,-3,11,1)
  for(let i=0;i<3;i++) plank(p,r,12+i*3,-21,2.75,21-i,'#58302a',true)
  poly(tar,-20,0,-20,-20,-4,-33,12,-20,12,0)
  for(let x=-19;x<12;x+=3) {
    const h=31-Math.abs(x+4)*.75
    plank(p,r,x,-h,2.75,h,'#95492c',true)
  }
  rect(ink,-17,-19,26,19)
  for(let j=0;j<5;j++) plank(p,r,-15,-16+j*3,22,2.75,'#50302d')
  for(const x of [-20,9]) plank(p,r,x,-21,3.25,22,'#bb703d',true)
  plank(p,r,-21,-21,34,2.75,'#8e4226')
  if(stage>=4) roof(p,snow)
  if(stage!==5) return
  rect(ink,-8,-28,8,6)
  rect('#ffbf5b',-7,-27,6,4)
  for(const x of [-5.5,-3]) rect(tar,x,-27,1,4)
  rect(amber,-8,-23,8,1)
  p.glow(-4,-25,8,'#ff912a55')
  // A shaded shelf of cut ends remains visible above the loose cargo.
  for(let i=0;i<5;i++) {
    const x=-12+i*4
    oval(tar,x,-13,2.25)
    oval(i%2?'#b8723c':'#d99b59',x,-13,1.75)
    oval('#79432b',x,-13,1)
    rect(flax,x-.5,-13.5,.75,.5)
  }
  plank(p,r,-16,-11,24,1.75,'#82432a')
  for(const x of [-19,10]) bolt(p,x,-19.5)
  crane(p,r)
  crate(p,r,-19,2)
  if(wood) crate(p,r,-9,1)
  if(fish) crate(p,r,wood?-15:-8,wood?-8:2,true)
  barrel(p,14,1,12)
  barrel(p,6,3,10)
})

export function depot(p,stage,snow,stock) {
  if(stage) storehouse(p,0,0,70,stage,snow,!!stock.wood,!!stock.fish)
}
