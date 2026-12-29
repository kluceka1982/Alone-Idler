import { random } from './pixels.js'
import { amber, bolt, flax, ink, iron, layer, plank, rust, tar, zinc } from './harbour.js'
import { drift4, snowTint } from './winter.js'
import { surveySite } from './construction.js'

function roof(p,snow) {
  const {ctx,poly,rect,line}=p,r=random(318)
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
  for(let i=0;i<24;i+=6) plank(p,r,i,-72,5.75,2,'#5a626b')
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
    line('#c99767',0,-65,x,-31,.5)
    for(let i=6;i<48;i+=8) bolt(p,d*i,-68.5+i*34/48)
    if(snow && p.fine) {
      ctx.save()
      ctx.globalAlpha=snow
      drift4(p.fine,d<0?-48:0,d<0?-36:-70,48,2,d*34/48)
      ctx.restore()
    } else if(snow) line(snowTint(flax,'#effbff',snow),0,-70,x,-36,1+snow)
  }
  poly(ink,-2,-71,0,-73,2,-71,2,-67,0,-65,-2,-67)
  poly('#aa623a',-1.5,-71,0,-72,1.5,-71,1.5,-67.5,0,-66.5,-1.5,-67.5)
  bolt(p,0,-69)
}

function windowFrame(p,warmth) {
  const {rect,oval,line}=p
  const glass=(day,night)=>snowTint(day,night,warmth)
  rect('#1a132494',-11,-52,23,13)
  for(const [w,c] of [[10,ink],[9,'#deb172'],[8,'#693826'],[7,glass('#41556c','#ffb04f')]]) {
    oval(c,0,-52,w,w*.75)
    rect(c,-w,-52,2*w,10)
  }
  rect(glass('#66869a','#ffe194'),-6,-52,12,9)
  rect(glass('#b2d8de','#fff4be'),-5,-51,10,5)
  for(const x of [-3,2]) {
    rect('#713625',x,-55.5,1,13)
    rect('#f89849',x+1,-55,.5,12)
  }
  for(const y of [-53,-48]) rect('#763c27',-7,y,14,1)
  line('#713625',-3,-53,0,-57,.75)
  line('#713625',3,-53,0,-57,.75)
  rect(ink,-11,-43,22,2.5)
  rect('#ad6939',-10,-43,20,1.75)
  rect(flax,-10,-43,20,.75)
}

function interior(p,print,warmth) {
  const {rect,line,poly,oval}=p
  rect(ink,-23,-36,46,37)
  rect('#42262b',-16,-30,32,22)
  for(let i=-16;i<16;i+=4) {
    rect('#2b1d28',i,-30,1,22)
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
  if(print) {
    rect('#9e623b',-15,-26,14,10)
    rect('#ffdda0',-14,-25,12,8)
    line(tar,-12,-20,-9,-23)
    line(tar,-9,-23,-4,-20)
  } else {
    for(const a of [-13,-9]) {
      line('#b46c39',a,-9,a+4,-25,1)
      poly('#96542e',a+1,-10,a-1,-10,a,-16,a+2,-17)
      line('#f4b756',a,-11,a+1,-16,.5)
    }
  }
  rect('#b57a45',-2,-36,1,6)
  for(let i=-35;i<-30;i+=2) rect(ink,-2,i,1,.75)
  rect(ink,-4,-31,5,6)
  rect('#f09836',-3,-30,3,4)
  rect(flax,-2.5,-29.5,2,3)
  oval('#ffedac',-1.5,-28,.5,1)
  p.ctx.save()
  p.ctx.globalAlpha=.22+.78*warmth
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
    const hinge=x<0?x+9:x-1
    rect(ink,hinge,y+1,9,2)
    rect('#656167',hinge,y+1,9,.5)
    for(const i of [1,6]) bolt(p,hinge+i,y+2)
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
  for(let y=-8;y<=9;y+=step) for(let x=-8;x<=8;x+=step) {
    const radius=Math.hypot(x,y)
    const shadow=Math.hypot(x-.5,y-1)
    if(shadow>=3.75 && shadow<=8) rect('#21142399',x-32,y-18,step,step)
    if(radius<3.75 || radius>7.75) continue
    const colours=Math.min(Math.abs(x),Math.abs(y))<radius*.26?white:red
    const light=-(x+y)*(radius-5.75)
    const shade=light>6?3:light>0?2:light>-6?1:0
    rect(radius<4.25 || radius>7.25?tar:colours[shade],x-32,y-18,step,step)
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
}

const facade=layer(-53,-76,94,(p,n,snow,print,warmth)=>{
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
    }
    poly(tar,-41,0,-41,-38,0,-66,41,-38,41,0)
    for(let i=-40;i<40;i+=4) {
      const top=-65+Math.round(.68*Math.abs(i+2))
      plank(p,r,i,top,3.75,-top,['#964829','#a8532d','#813827','#b35d33'][r(0,3)],true)
    }
    interior(p,print && n===5,warmth)
    for(const x of [-24,21]) plank(p,r,x,-36,3,36,'#a95930',true)
  }
  if(n===5) {
    door(p,r,-41)
    door(p,r,24)
    tackle(p)
    windowFrame(p,warmth)
  }
  rect(ink,-43,-41,86,5)
  plank(p,r,-42,-40,84,3.5,'#8e462c')
  for(let i=-40;i<=40;i+=10) bolt(p,i,-38.5)
  if(n>=4) roof(p,snow)
})

// Keep moving drops and glints off the cached boards and out of the doorway.
function weathering(p,n,{stone,light,melt,time,motion}) {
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
    ctx.globalAlpha=light.twilight*.36
    p.glow(-1.5,-21,16,'#ffb655b0')
  }
}

export function boathouse(p,x,y,n,snow,print,weather) {
  if(n===1) surveySite(p,x,y,27)
  if(n<2) return
  const warmth=Math.round(16*weather.light.twilight)/16
  facade(p,x,y,118,n,snow,print,warmth)
  if(n<4) return
  p.ctx.save()
  p.ctx.translate(x,y)
  weathering(p,n,weather)
  p.ctx.restore()
}

function pile(p,x,top,bottom) {
  const {rect,oval}=p
  const r=random(176+x*137)
  rect(ink,x-2.5,top,5,bottom-top)
  plank(p,r,x-2,top,4,bottom-top,'#875039',true)
  rect('#1a1c29aa',x+.5,top,1.5,bottom-top)
  rect('#19303999',x-2,bottom-5,4,5)
  for(let i=0;i<9;i++) {
    const u=x+r(-7,6)/4,v=bottom-r(2,18)/4
    rect(i%3?'#799382':'#cec799',u,v,.5,.5)
  }
  oval('#23304699',x,bottom,5,1)
  rect('#8ab4b5',x-3,bottom,5,.5)
  rect('#cae5ce',x-2,bottom,2,.5)
}

function hawser(p,x,y,w,sag) {
  const step=p.fine?.5:1
  for(let i=0;i<w;i+=step) {
    const t=i/w,b=y+4*sag*t*(1-t)
    p.rect(tar,x+i,b,step,1.75)
    p.rect(i%1?'#e4ad69':flax,x+i,b,step,1)
  }
}

// Keep the far edge behind the stores and the passing supply boats.
const walkway=layer(-84,-34,40,(p,end,split,snow)=>{
  const {rect,line,poly}=p,r=random(753)
  for(let x=45;x<end;x+=19) {
    plank(p,r,x,-31,2.5,14,'#754433',true)
    rect(flax,x,-31,2.5,.75)
    hawser(p,x+2,-29,17,2)
  }
  function boards(a,b) {
    rect(ink,a,-19,b-a,19)
    // Narrower boards at the rear, with staggered butt joints.
    let y=-18
    for(const depth of [2.5,3,3.5,4,4.5]) {
      for(let x=a;x<b;) {
        const w=Math.min(r(17,34),b-x)
        plank(p,r,x,y,w-.5,depth-.25,['#9e6340','#b57548','#ab6740','#c78753'][r(0,3)])
        if(w>3) rect(tar,x+1,y+1,.75,.75)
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
  const {rect,line,oval}=p,r=random(320)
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
      pile(p,x,3,water)
      rect('#1f19278c',x-2,6,4,4)
      bolt(p,x,12)
    }
    rect(ink,a,-4,b-a,11)
    for(let x=a;x<b;x+=5) {
      const w=Math.min(b-x,5)
      plank(p,r,x,-4,w-.25,6,['#af6f43','#c38450','#b7794b','#d39860'][r(0,3)],true)
      rect('#ffcf89',x,1,w-.5,.75)
      if(w>2) rect(tar,x+1,0,.75,.75)
    }
    for(let x=a;x<b;x+=38) plank(p,r,x,2,Math.min(37.5,b-x),4,'#84472e')
    for(const x of posts) {
      rect(ink,x-2,2,4,4.5)
      rect(iron,x-1.5,2,3,4)
      rect(zinc,x-1.5,2,3,.5)
      bolt(p,x,4)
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
})

const railing=layer(-7,-22,50,(p,drop)=>{
  const {rect,oval,line}=p
  for(const x of [0,16]) {
    const top=x?-12:-18
    line(ink,x,14,x+8,6,2.5)
    line('#83432d',x,13,x+8,5,1.5)
    line('#bb7c4c',x,13,x+8,5,.5)
    pile(p,x,top,17+drop)
    oval(ink,x,top,2.5,1)
    oval('#e3ab6a',x,top,2,.5)
    for(const y of [top+2,5]) {
      rect(ink,x-2.5,y,5,2)
      rect('#61616a',x-2,y+.5,3.5,.75)
      rect(zinc,x-2,y+.5,1,.75)
    }
    for(let i=0;i<3;i++) {
      rect('#683724',x-2.5,-9+i*1.25,5,1.5)
      rect('#d9a362',x-2.5,-9+i*1.25,4.5,1)
      rect(flax,x-2,-9+i*1.25,1.75,.5)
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
