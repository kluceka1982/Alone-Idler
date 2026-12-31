import { knot } from './ground.js'
import { random } from './pixels.js'
import { amber, bolt, flax, ink, iron, layer, plank, rust, shutter, strap, tar, zinc } from './harbour.js'
import { drift4, snowTint } from './winter.js'
import { arch, fascia, rivet, timber } from './architecture.js'
import { harbourLamp } from './pathLanterns.js'
import { fender, ladder, postBand, postCap } from './pierFittings.js'
import { surveySite } from './construction.js'

function roof(p,snow) {
  const {ctx,poly,rect,line}=p,r=random(318),chips=random(739)
  poly(ink,-49,-34,0,-71,24,-71,63,-39,45,-33,0,-62)
  // Overlapping slate courses recede towards the far end of the ridge.
  for(let j=0;j<8;j++) {
    const y=-70+j*4,left=j*5.5,right=23+j*4.75
    for(let x=left;x<right;) {
      const w=Math.min(right-x,j%2 && x===left?3:6)
      const tone=['#435266','#334154','#536072','#3a485a'][r(0,3)]
      poly(ink,x,y,x+w,y,x+w+5,y+4.75,x+5,y+4.75)
      poly(snowTint(tone,'#acc4d7',snow),x+.5,y+.5,x+w,y+.5,x+w+4,y+4,x+4.75,y+4)
      rect('#96a7ad',x+4.75,y+3.5,w-.5,.5)
      if(p.fine) {
        line('#81939e',x+1,y+.75,x+4.5,y+3.5,.25)
        rect('#c2cacc',x+5,y+3.5,w*.4,.25)
        rect('#19243988',x+2,y+1,w-.5,.5)
        if(w>=4) for(let k=0;k<4;k++) {
          const v=chips(6,12)*.25
          rect(chips()?'#9db8c075':'#15223799',x+v+chips(4,11)*.25,y+v,.75,.25)
        }
      }
      x+=w
    }
  }
  if(snow) {
    ctx.save()
    ctx.globalAlpha=snow
    poly('#d1e4ee',0,-71,24,-71,61,-39,45,-38)
    for(let i=0;i<36;i++) {
      const row=r(0,29)
      rect(i%3?'#a1bdd4':'#f3fcff',4+row*1.35+r(0,12),row-70,r(1,4),.75)
    }
    ctx.restore()
  }
  rect(ink,-1,-72,26,2)
  for(let i=0;i<24;i+=6) {
    plank(p,r,i,-72,5.75,2,'#8a4c34')
    rect(amber,i,-72,5,.5)
  }
  rect(snowTint('#9c978e','#f4fbff',snow),0,-72,24,.5+snow)
  poly(ink,43,-38,63,-39,61,-36,45,-33)
  line('#99735a',46,-37,61,-38,.75)
  for(const d of [-1,1]) {
    // Double bargeboards, with a cast shadow beneath the eaves.
    const x=d*48
    line('#1b1421a8',0,-64,x,-31,3)
    line(ink,-2,-70,x-2,-36,4)
    line('#773825',-1,-70,x-1,-36,2.75)
    line('#c57a42',-.5,-70,x-.5,-36,1.5)
    line(flax,0,-70,x,-36,.75)
    line(ink,0,-66,x,-32,1.75)
    line('#487169',0,-66,x,-32,1)
    line('#a0bfa1',0,-66,x,-32,.25)
    if(p.fine) for(let i=5;i<=46;i+=8) {
      const a=d*i,b=-65+i*34/48
      rect('#4e3028',a-1.25,b,2.5,1.5)
      rect('#a16138',a-.75,b+.25,1.5,.75)
      rect('#e29952',a-.75,b+.25,.75,.25)
    }
    for(let i=6;i<48;i+=8) bolt(p,d*i,-68.5+i*34/48)
    if(snow && p.fine) {
      ctx.save()
      ctx.globalAlpha=snow
      drift4(p.fine,d<0?-48:0,d<0?-36:-70,48,2,d*34/48)
      ctx.restore()
    } else if(snow) line(snowTint(flax,'#effbff',snow),0,-70,x,-36,1+snow)
  }
  for(const [color,r] of [[ink,4.5],[amber,3.75],['#284745',3]]) {
    poly(color,0,-70-r,r,-70,0,-70+r,-r,-70)
  }
  rect(flax,-.5,-72,1,4)
  rect(flax,-2,-70.5,4,1)
  bolt(p,0,-70)
}

function windowFrame(p,warmth) {
  const {rect,oval,line}=p,grid=p.fine??p
  const glass=(day,night)=>snowTint(day,night,warmth)
  rect('#1a132494',-11,-52,23,13)
  for(const d of [-1,1]) {
    shutter(p,14*d-3,-51,6,10)
    // Knee braces connect the gable posts to the roof.
    line(ink,18*d-1,-42,23*d-1,-48,2)
    line(amber,18*d,-42,23*d,-48,.75)
    for(const i of [19,23]) bolt(p,i*d,i===19?-42:-47)
  }
  arch(grid,0,-51,8,2.25,-42)
  for(const [w,c] of [[8,ink],[7,glass('#425c75','#d36626')],[6,glass('#6991a0','#ffbe55')]]) {
    oval(c,0,-51,w)
    rect(c,-w,-51,2*w,9)
  }
  for(const x of [-5.5,-1.5,2.5]) for(const y of [-51,-46.5]) {
    rect(glass('#98c4c6','#ffe195'),x,y,3.25,3.75)
    rect(glass('#c4ddd4','#fff4ba'),x,y,3,1)
    if(p.fine) line(glass('#e7fffb','#fffed6'),x+.25,y+2.25,x+1.75,y+.75,.5)
  }
  for(const d of [-1,1]) line(tar,0,-51,d*4,-55.5,.75)
  rect(tar,-.5,-57,1,6)
  for(const x of [-2.5,1.5]) {
    rect(tar,x,-51,1,9)
    rect(amber,x+.75,-51,.25,9)
  }
  for(const y of [-51.75,-47.5]) {
    rect(tar,-7,y,14,1)
    rect(amber,-7,y,14,.25)
  }
  rect(ink,-11,-43,22,2.5)
  rect('#ad6939',-10,-43,20,1.75)
  rect(flax,-10,-43,20,.75)
  for(const x of [-9,9]) rivet(grid,x,-42)
}

// The small framed rubbing only appears once the keeper has come home.
function rubbing({rect,line}) {
  rect(ink,-15.75,-25.5,14,10.75)
  rect('#ae6739',-15.25,-25,13,9.5)
  rect(flax,-14.75,-24.75,12,.5)
  rect('#f1cf94',-14.25,-24,11,7.5)
  for(const y of [-22.75,-20.75]) {
    line('#683d31',-13,y,-5,y+.75,.5)
    line('#ac7753',-12,y+.5,-6,y+1.25,.25)
  }
  line(tar,-9,-22.25,-10,-21,.25)
  line(tar,-10,-21,-8,-18.5,.25)
  line(tar,-8,-18.5,-9,-18,.5)
}

function corkLine(p) {
  const {line,rect,oval}=p
  rect(ink,3,-26,11,1.75)
  rect('#af7449',3,-26,10,.5)
  for(const [x,y,c] of [[5,-19,'#c44928'],[9,-16,'#3f7a76'],[13,-20,'#d58b39']]) {
    line('#b88757',x,-25,x,y+1,.5)
    bolt(p,x,-25.5)
    oval(ink,x,y,1.75,2.75)
    oval(c,x,y,1.25,2.25)
    rect('#f6d692',x-1.25,y-.75,2.75,1.25)
    rect('#fff2c2',x-.75,y-1.75,.5,1.75)
    rect(amber,x-.5,y+2.5,1,1.5)
  }
}

function interior(p,print,warmth,lit) {
  const {rect,line,poly}=p,r=random(537)
  rect(ink,-23,-36,46,37)
  rect('#42262b',-16,-30,32,22)
  for(let i=-16;i<16;i+=4) {
    plank(p,r,i,-28,3.75,19,'#4e2c29',true)
    rect('#2b1d28',i,-30,.5,22)
    rect('#77402c',i+1,-27,.5,18)
  }
  for(const d of [-1,1]) {
    poly('#2f212a',d*22,-34,d*15,-28,d*15,-8,d*22,0)
    for(let i=0;i<5;i++) line('#57302a',d*21,-30+i*6,d*15,-26+i*4,.75)
    line('#513029',d*14,-28,d*14,-8,2)
  }
  rect('#211923',-17,-30,34,3)
  rect('#71402c',-16,-30,32,.75)
  for(const d of [-1,1]) {
    line(ink,d*21,-24,d*11,-35,2.5)
    line('#85432a',d*21,-24,d*11,-35,1.5)
    line('#c18146',d*21,-24,d*11,-35,.5)
  }
  // Foreshortened floorboards running down to the open slip.
  poly('#63392d',-15,-9,15,-9,22,0,-22,0)
  for(let i=-18;i<22;i+=5) line('#2c1f28',i*.66,-9,i,0,.75)
  for(const y of [-8,-6,-3]) rect('#d6955355',-14,y,29,.5)
  if(p.fine) for(let i=-18;i<22;i+=5) {
    line('#efad638c',i*.66+.5,-9,i+.5,-.5,.25)
    line('#3c1f2c99',i*.66+1.25,-8,i+1,-2,.25)
    rect('#d38c57',i+1,-1,.75,.25)
  }
  if(p.fine) for(let j=0;j<36;j++) {
    const x=r(-14,14),y=r(-8,-1)
    rect(r()?'#efa85976':'#26192199',x,y+r(0,3)*.25,r(1,4),.25)
  }
  corkLine(p)
  if(print) {
    rubbing(p)
  } else {
    for(const a of [-13,-9]) {
      line('#b46c39',a,-9,a+4,-25,1)
      poly('#96542e',a+1,-10,a-1,-10,a,-16,a+2,-17)
      line('#f4b756',a,-11,a+1,-16,.5)
    }
  }
  rect(ink,-2,-36,1,6)
  for(let i=-35;i<-30;i+=2) rect(amber,-2,i,1,.75)
  if(p.fine) harbourLamp(p,-1.5,-28,true,lit)
  else {
    rect(ink,-4,-31,5,6)
    rect(lit?'#f09836':'#395161',-3,-30,3,4)
    rect(lit?flax:'#69818a',-2.5,-29.5,2,3)
  }
  p.ctx.save()
  p.ctx.globalAlpha=lit?.22+.78*warmth:0
  p.glow(-1.5,-28,12,'#ff912a88')
  p.ctx.restore()
  // The keeper sits on the low crate beside the slip.
  rect(ink,5,-4,14,6)
  rect('#84412a',6,-3,12,4)
  rect('#db9251',6,-4,12,1)
  rect('#623027',6,-1,12,.5)
  for(const a of [7,15]) {
    rect(iron,a,-3,2,4)
    rect(zinc,a,-3,.5,3)
    bolt(p,a+1,-2)
  }
}

function door(p,r,x) {
  const {rect,line}=p
  rect(ink,x,-36,17,36)
  for(let i=0;i<4;i++) plank(p,r,x+1+i*3.75,-35,3.5,34,i%2?'#91422c':'#a75531',true)
  const a=x<0?x+1:x+14,b=x<0?x+14:x+1
  line(tar,a,-6,b,-30,2.5)
  line('#bb6939',a,-7,b,-31,1.75)
  line('#eeaa64',a,-7,b,-31,.5)
  for(const y of [-32,-6]) {
    plank(p,r,x+.5,y,16,3.75,'#ad5830')
    const hinge=x<0?x+8:x-1
    strap(p,hinge,y+.75,10)
    const pin=x<0?x+16:x
    rect(ink,pin-1,y-.5,2.5,5)
    rect('#a16a38',pin-.5,y,1.5,4)
    rect(flax,pin-.5,y+.5,.5,2.5)
    for(const b of [y,y+3]) rect(iron,pin-1,b,2.5,.75)
    bolt(p,x<0?x+2:x+15,y+2)
  }
  rect('#20132670',x,-36,17,5)
}

function tackle(p) {
  const {rect,line}=p
  for(const [x,y] of [[-32,-27],[32,-28]]) {
    rect(iron,x-1,y,2,4)
    bolt(p,x,y)
  }
  // Leave the planking visible inside the ring. Shade its rounded face
  // across both the red canvas and the four white bands.
  const step=p.fine?.25:1
  const red=['#71252a','#b83924','#e85b2e','#ff9e59']
  const white=['#ab7660','#dfbd95','#fff0c1','#fff9e0']
  for(const d of [-1,1]) for(const e of [-1,1]) {
    for(const [c,w] of [[ink,1.25],[flax,.5]]) {
      line(c,-32+d*3,-18+e*7,-32+d*7,-18+e*7,w)
      line(c,-32+d*7,-18+e*7,-32+d*7,-18+e*3,w)
    }
  }
  for(let y=-8;y<=9;y+=step) for(let x=-8;x<=8;x+=step) {
    const radius=Math.hypot(x,y)
    const shadow=Math.hypot(x-.5,y-1)
    if(shadow>=3.75 && shadow<=8) rect('#21142399',x-32,y-18,step,step)
    if(radius<3.75 || radius>7.75) continue
    const colours=Math.min(Math.abs(x),Math.abs(y))<radius*.26?white:red
    const light=-(x+y)*(radius-5.75)
    const shade=light>6?3:light>0?2:light>-6?1:0
    const seam=Math.abs(Math.min(Math.abs(x),Math.abs(y))-radius*.26)<.14
    rect(radius<4.25 || radius>7.25 || seam?tar:colours[shade],x-32,y-18,step,step)
  }
  for(let j=0;j<3;j++) {
    const steps=48
    for(const [colour,width] of [[tar,1.75],[amber,1.25],[flax,.5]]) {
      let a=34.5+j,b=-18+j
      for(let i=1;i<=steps;i++) {
        const t=2*Math.PI*i/steps,x=30.5+j+4*Math.cos(t),y=-18+j+7*Math.sin(t)
        line(colour,a,b,x,y,width)
        a=x
        b=y
      }
    }
  }
  line(tar,34,-15,36,-5,1.5)
  line(amber,34,-15,36,-5,1)
  line(flax,34,-15,36,-5,.5)
  for(let i=0;i<3;i++) rect(flax,30,-25+i,4,.5)
  if(p.fine) for(let i=0;i<28;i++) {
    const t=i*Math.PI/14,a=33+4*Math.cos(t),b=-16+7*Math.sin(t)
    line('#784329',a-.5,b-.5,a+.5,b+.25,.25)
  }
}

function anchorPlate(p) {
  const {rect,poly,oval,line}=p
  for(const [color,r] of [[ink,5],[amber,4.5],['#254448',4]]) {
    poly(color,-r,-38-r*.6,r,-38-r*.6,r,-38+r*.35,0,-38+r,-r,-38+r*.35)
  }
  oval(flax,0,-39,1)
  oval(tar,0,-39,.5)
  rect(flax,-.25,-38.5,.75,3.25)
  rect(flax,-1.75,-38,3.75,.5)
  for(const d of [-1,1]) {
    line(flax,0,-35.25,d*2.25,-36.5,.5)
    rect(flax,d*2.25,-37,.5,1)
  }
}

const facade=layer(-53,-76,94,(p,n,snow,print,warmth,lit)=>{
  const {rect,line,poly}=p,r=random(568)
  for(const x of [-39,-21,18,37]) plank(p,r,x,-39,3,42,'#75412d',true)
  rect(ink,-40,0,81,3)
  rect(amber,-39,0,79,1)
  for(const d of [-1,1]) {
    line(ink,d*20,11,d*11,2,2)
    line(rust,d*20,10,d*11,1)
  }
  if(n===2) {
    for(const d of [-1,1]) {
      if(p.fine) {
        timber(p.fine,0,-66,d*44,-37,3)
        timber(p.fine,d*38,-3,d*20,-34,1.75)
        timber(p.fine,d*18,-53,d*18,-39,1.5)
        for(const a of [6,18,30]) rivet(p.fine,d*a,-66+a*.66)
        for(const a of [20,38]) strap(p,a*d-2,-7,4.5)
        continue
      }
      line(ink,0,-66,d*44,-37,4)
      line(amber,0,-66,d*44,-37,2)
      line(rust,d*38,-3,d*20,-34,2)
    }
  } else {
    if(n>=4) {
      poly(ink,40,-37,55,-39,55,-6,40,0)
      for(let x=41;x<55;x+=3) {
        const depth=(x-41)*.4
        plank(p,r,x,-36,2.75,35-depth,'#57302a',true)
      }
      poly('#1716269c',40,-37,55,-40,55,-33,41,-28)
      line('#ac6840',41,-3,54,-8,.75)
      if(n===5) {
        for(const [r,c] of [[4.5,ink],[3.75,amber],[3,tar],[2.5,'#527586']])
          p.oval(c,48,-24,r*.8,r)
        line('#acd7d2',47,-24,49,-26,.5)
        rect(ink,47.75,-27,.5,6)
        rect(ink,45,-24,6,.5)
        strap(p,49,-11,5)
      }
    }
    poly(tar,-41,0,-41,-38,0,-66,41,-38,41,0)
    for(let i=-40;i<40;i+=4) {
      const top=-65+Math.round(.68*Math.abs(i+2))
      plank(p,r,i,top,3.75,-top,['#964829','#a8532d','#813827','#b35d33'][r(0,3)],true)
    }
    interior(p,print && n===5,warmth,lit)
    for(const x of [-24,21]) plank(p,r,x,-36,3,36,'#a95930',true)
  }
  if(n===5) {
    door(p,r,-41)
    door(p,r,24)
    tackle(p)
    windowFrame(p,lit?warmth:0)
  }
  rect(ink,-43,-41,86,5)
  plank(p,r,-42,-40,84,3.5,'#8e462c')
  for(let i=-40;i<=40;i+=10) bolt(p,i,-38.5)
  if(n===5) {
    fascia(p.fine??p,0,-38.5,40,6)
    anchorPlate(p.fine??p)
  }
  if(n>=4) roof(p,snow)
})

// Keep moving drops and glints off the cached boards and out of the doorway.
function weathering(p,n,{stone,light,melt,time,motion,lit=true}) {
  const {ctx,poly,rect,line}=p.fine??p
  const {film,rime}=stone
  if(film) {
    ctx.globalAlpha=film
    poly('#152c487d',4,-69,23,-69,60,-39,45,-39)
    for(let i=0;i<7;i++) {
      const x=12+i*5,y=-66+i*4
      rect('#bed6eb9c',x,y,4+i%3,.75)
      rect('#9dbeda8c',x+6,y,3,.5)
    }
    for(const d of [-1,1]) {
      rect('#20203554',d<0?-41:24,-34,17,34)
      for(let i=0;i<4;i++) rect('#aed0db66',d*(25+i*4),-6-(i*7%5),.5,2+i%3)
      line('#b7d6de',0,-70,d*47,-37,.75)
    }
    rect('#b9dae5',46,-37,13,.75)
  }
  if(rime) {
    ctx.globalAlpha=rime
    for(const d of [-1,1]) {
      line('#d8effa',0,-71,d*47,-37.5,1.25)
      rect('#d9f4fc',d<0?-41:24,-36,17,1)
    }
    line('#b2d8ed',45,-37,61,-38,1.5)
    rect('#eafaff',1,-72,22,1)
  }
  if(melt) {
    ctx.globalAlpha=Math.min(1,3*melt)
    for(const a of [-47,47,58]) {
      const u=motion?(time*1.35+Math.abs(a)*.37)%1:0
      rect('#c4ecfa',a,-35,1,1.5)
      rect('#dcfaff',a,-34+25*u*u,.75,1+u)
    }
  }
  if(n===5) {
    ctx.globalAlpha=light.sun*.47+light.moon*.28
    for(const a of [-5,0,5]) line('#f1fbff',a-1,-50,a+1,-52,.75)
    ctx.globalAlpha=lit?light.twilight*.36:0
    p.glow(-1.5,-21,16,'#ffb655b0')
  }
}

export function boathouse(p,x,y,n,snow,print,weather) {
  if(n===1) surveySite(p,x,y,27)
  if(n<2) return
  const warmth=Math.round(16*weather.light.twilight)/16
  facade(p,x,y,118,n,snow,print,warmth,weather.lit!==false)
  if(n<4) return
  p.ctx.save()
  p.ctx.translate(x,y)
  weathering(p,n,weather)
  p.ctx.restore()
}

function pile(p,x,top,bottom) {
  const {rect,oval,line}=p
  const r=random(176+x*137)
  rect(ink,x-2.5,top,5,bottom-top)
  plank(p,r,x-2,top,4,bottom-top,'#875039',true)
  rect('#1a1c29aa',x+.5,top,1.5,bottom-top)
  rect('#da8b50',x-2,top,.5,14-top)
  // The old tidemark and barnacles stay on the timber when the tide falls.
  rect('#193039af',x-2,14,4,bottom-14)
  for(let i=0;i<12;i++) {
    const u=x+r(-7,6)/4,v=14+r(0,29)/4
    if(v+.75>=bottom) continue
    rect('#1a2935',u-.25,v-.25,1,1)
    rect(i%3?'#799382':'#cec799',u,v,.5,.5)
  }
  if(p.fine) for(const d of [-1,1]) {
    const a=x+d*1.75,h=r(4,11)*.25
    line('#264346',a,14,a+d*.5,14+h,.75)
    line('#758b58',a,14,a+d*.25,14+h*.6,.5)
  }
  oval('#23304699',x,bottom,5,1)
  rect('#8ab4b5',x-3,bottom,5,.5)
  rect('#cae5ce',x-2,bottom,2,.5)
}

function hawser(p,x,y,w,sag) {
  const step=p.fine?.25:1
  for(let i=0;i<w;i+=step) {
    const t=i/w,b=y+4*sag*t*(1-t)
    const twist=i%1.75
    p.rect(ink,x+i,b-.5,step,2.25)
    p.rect(twist<.5?'#925132':'#cf8949',x+i,b,step,1.25)
    p.rect(twist<.5?amber:flax,x+i,b+.5-twist*.25,step,.5)
  }
}

// Keep the far edge behind the stores and the passing supply boats.
const walkway=layer(-84,-34,40,(p,end,split,snow)=>{
  const {rect,line,poly}=p,r=random(753)
  for(let x=45;x<end;x+=19) {
    rect(ink,x-.5,-31,3.5,14)
    plank(p,r,x,-31,2.5,14,'#985839',true)
    hawser(p,x+2,-28,17,2)
    p.oval(ink,x+1,-31,2,1)
    p.oval(amber,x+1,-31,1.5,.5)
    for(const b of [-29,-27.75]) {
      rect(tar,x-.5,b,3.5,1.25)
      rect(flax,x-.5,b,2.75,.5)
    }
    strap(p,x-.75,-22,4)
  }
  function boards(a,b) {
    rect(ink,a,-19,b-a,19)
    // Narrower boards at the rear, with staggered butt joints.
    let y=-18
    for(const depth of [2.5,3,3.5,4,4.5]) {
      for(let x=a;x<b;) {
        const w=Math.min(r(17,34),b-x)
        plank(p,r,x,y,w-.5,depth-.25,['#9e6340','#b57548','#ab6740','#c78753'][r(0,3)])
        if(p.fine && w>12) {
          const a=x+w*(.5+.2*Math.sin(x+y))
          knot(p.fine,a,y+depth*.46,1.25)
          line('#4a233291',x+2,y+depth-.75,a+1,y+depth-.75,.25)
          line('#ffca7b88',a,y+.25,x+w-1,y+.25,.25)
        }
        if(w>3) for(const a of [x+1,x+w-2]) {
          rect(tar,a,y+1,.75,.75)
          if(p.fine) rect('#ffce8f',a,y+1,.5,.25)
        }
        x+=w
      }
      y+=depth
    }
    line(snowTint('#ffd598','#ecf6fb',snow),a,-19,b,-19,1+snow)
    rect('#23182d66',a,-18,b-a,3)
  }
  if(split) {
    boards(-82,-20)
    boards(20,end)
    poly('#20182977',36,-18,55,-18,48,-3,36,-3)
  } else boards(-82,end)
  for(let x=45;x<end;x+=19) poly('#2b223055',x,-17,x+2,-17,x+8,-10,x+6,-10)
})

const apron=layer(-88,-6,36,(p,end,split,drop,snow)=>{
  const {rect,line,oval}=p,r=random(320),grain=random(986)
  function span(a,b) {
    const water=17+drop
    const posts=[]
    for(let x=a+4;x<b;x+=19) {
      // The four taller railing posts carry the deck as well.
      if([-81,-65,46,62].some(u=>Math.abs(x-u)<8)) continue
      posts.push(x)
    }
    for(const x of posts) {
      const direction=x+10<b?1:-1
      line(ink,x,14,x+direction*9,5,3)
      line('#77402d',x,13,x+direction*9,4,2)
      line('#ba7440',x,13,x+direction*9,4,.5)
      if(p.fine) line('#e39756',x+direction*3,11,x+direction*6,8,.5)
      pile(p,x,3,water)
      rect('#1f19278c',x-2,6,4,4)
      postBand(p,x,10.5)
    }
    rect(ink,a,-4,b-a,11)
    for(let x=a;x<b;x+=5) {
      const w=Math.min(b-x,5)
      plank(p,r,x,-4,w-.25,6,['#af6f43','#c38450','#b7794b','#d39860'][r(0,3)],true)
      rect('#ffcf89',x,1,w-.5,.5)
      if(w>2) {
        rect(tar,x+1,0,.75,.75)
        if(p.fine) {
          rect('#ffe5a0',x+1,0,.5,.25)
          const a=x+grain(3,8)/4
          line('#54291eaa',a,-4,a+.25,grain(-12,-5)/4,.25)
          rect('#ffce8066',x+.5,-3.75,w-1,.5)
          if(w>=4 && grain(0,4)===0) {
            oval('#79432e',x+3,-1.5,.75,1.25)
            oval('#cb8346',x+3,-1.5,.25,.75)
          }
        }
      }
    }
    for(let x=a;x<b;x+=38) plank(p,r,x,2,Math.min(37.5,b-x),4,'#84472e')
    rect('#321e29',a,1.75,b-a,1)
    rect('#d48a4a',a,2.75,b-a,.5)
    rect('#633025',a,5,b-a,.75)
    for(const x of posts) {
      rect(ink,x-2.5,0,5,7)
      rect('#3f605f',x-2,.5,4,5.75)
      rect('#233d46',x+1,.5,1,5.75)
      rect('#9caf9b',x-2,.5,.5,5)
      for(const y of [1.5,5]) bolt(p,x,y)
    }
    if(snow) {
      p.ctx.save()
      p.ctx.globalAlpha=snow
      if(p.fine) drift4(p.fine,a,1,b-a,1)
      else rect('#deeaf0',a,1,b-a,1)
      p.ctx.restore()
    }
    for(let i=a;i<b-5;i+=8) oval('#24364b66',i+4,water+2,r(3,8),.75)
  }
  if(split) {
    span(-83,-20)
    span(20,end)
  } else span(-83,end)
  // Clear of the keeper at -33, the cat on the sill and the boat in the slip.
  fender(p,-54,11)
  fender(p,34,11.5,6.25)
  if(end>117) fender(p,110,10)
  ladder(p,72,17+drop)
})

const railing=layer(-7,-22,50,(p,drop)=>{
  const {rect,line}=p
  for(const x of [0,16]) {
    const top=x?-12:-18
    line(ink,x,14,x+8,6,2.5)
    line('#83432d',x,13,x+8,5,1.5)
    line('#bb7c4c',x,13,x+8,5,.5)
    pile(p,x,top,17+drop)
    postCap(p,x,top)
    postBand(p,x,top+1)
    postBand(p,x,5)
    for(let i=0;i<3;i++) {
      const y=-9+i*1.5
      rect(ink,x-3,y-.25,6,1.75)
      line('#a56236',x-2.75,y,x+1.5,y+.25,1)
      for(let j=0;j<4;j++) line(flax,x-2.5+j*1.25,y+.5,x-2+j*1.25,y,.5)
    }
  }
  hawser(p,2,-8,12,2.75)
})

export function pierBack(p,x,y,w,house,snow) {
  walkway(p,x,y,w-x+84,w-x,house>=2,snow)
}

export function pierFront(p,x,y,w,house,drop,snow) {
  apron(p,x,y,w-x+88,w-x,house>0,drop,snow)
}

export function pierRailing(p,x,y,drop) {
  railing(p,x,y,36,drop)
}
