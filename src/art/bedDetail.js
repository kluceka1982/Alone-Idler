import { detailSurface, logicalBrush, quarterGrid, random } from './pixels.js'

const wood=['#211825','#472124','#703224','#944526','#c47439','#efaa5a','#ffe3a1']
const wool=['#101e35','#19364a','#23546a','#307080','#449094','#70b3ab','#a9d2b9']
const gold=['#583022','#a95d26','#dc9340','#ffcf75','#fff3b7']
const leather=['#171321','#351a22','#542421','#753324','#984929','#bc6837','#e39957','#ffd28b']

export function boots(p) {
  const {ctx,rect,oval,poly,line,density=1}=p
  const fine=density===4, stroke=fine ? .5 : 1
  const [ink,shade,dark,brown,tan,rust,light,glint]=leather
  for(const [a,b] of [[135,1],[146,5]]) {
    ctx.save()
    ctx.translate(a*density,b*density)
    oval('#0a0c1b9c',-5,0,13,3)
    // A hollow cuff, with the back seam on the shaded side of the shaft.
    rect(ink,-6,-17,12,16)
    rect(dark,-5,-16,10,13)
    rect(brown,-4,-15,7,11)
    rect(tan,-3,-15,4,8)
    rect(shade,-6,-17,12,3)
    rect(rust,-5,-17,10,2)
    oval(ink,0,-17,6,1)
    oval(tan,0,-17,5,1)
    if(fine) {
      oval(shade,0,-17,4.5,.75)
      line(light,-4,-16.5,1,-16.25,.5)
      rect(shade,3,-15,.5,10)
      for(let y=-14;y<-6;y+=1.25) rect(rust,2.5,y,.25,.75)
      line(dark,-2,-9,2,-10,.5)
      line(rust,-1,-8.5,1,-9,.25)
      line(shade,-3,-7,3,-8,.5)
    } else rect(shade,-4,-17,8)

    // The tongue bends forward under the laces as it meets the toe.
    poly(shade,-5,-15,-2,-15,-2,-10,-6,-6,-10,-6,-6,-11)
    oval(ink,-7,-4,8,4)
    oval(brown,-7,-5,7,3)
    oval(tan,-9,-5,5,2)
    line(rust,-13,-6,-9,-7,stroke)
    if(fine) {
      line(light,-12,-6,-10,-6.5,.5)
      rect(glint,-11.5,-6.25,1,.25)
      line(dark,-9,-7.5,-7,-6,.5)
      line(dark,-7,-6,-6,-3,.5)
      for(let i=0;i<4;i++) rect(light,-9+i*.625,-6.75+i,.5,.25)
      poly(dark,-6,-3,-2,-6,4,-7,5,-3)
      line(tan,-2,-6,4,-7,stroke)
    }
    for(let i=0;i<4;i++) {
      const x=-2-Math.max(0,i-1),y=-14+2*i
      if(fine) {
        line(rust,x-3,y-.25,x,y+1,.5)
        oval(shade,x,y,.875)
        oval(gold[2],x,y,.625)
        oval(ink,x,y,.375)
      }
      line(light,x-3,y+1,x,y,stroke)
      if(fine) rect(glint,x-.5,y,.5,.25)
    }

    // Stitched welt above a separate heel and tread.
    rect(ink,-14,-3,20,3)
    rect(dark,-14,-3,19,1)
    rect(ink,0,-2,6,3)
    if(fine) {
      rect(rust,-13.5,-3.25,18,.5)
      for(let x=-13;x<4;x+=1.5) rect(light,x,-3,.75,.25)
      for(let x=-13;x<-3;x+=2) rect(shade,x,-1,1.5,1)
      rect(brown,0,-1.75,5,.5)
    } else rect(rust,-13,-3,12)
    ctx.restore()
  }
}

// The pillow casts a deeper shadow when the keeper settles into it.
export function mattress({rect,poly,oval,line,density},sleeping) {
  const fine=density===4, thin=fine ? .5 : 1
  const left=fine?9:10, width=57-left
  rect('#c79468',left,-31,width,14)
  rect('#eebd89',left,-29,width,10)
  rect('#ffdda5',left,-27,width,5)
  poly('#95583f',left,-31,57,-31,57,-29,33,sleeping?-27:-29,17,-29,left,-28)
  rect('#b77a51',left,-28,width)
  rect('#ffedbf',left,-27,width)
  rect('#925339',left,-19,width)
  rect('#ffda94',left,-20,width,thin)
  if(fine) {
    // Fine ticking and running stitches along the two piped edges.
    for(let x=11;x<50;x+=2) {
      line('#98593640',x,-26,x+.5,-20.5,.25)
      line('#fff5cc66',x+.5,-26,x+1,-20.5,.25)
      for(const y of [-27.75,-18.75]) rect('#ffe5a7',x,y,1,.25)
    }
  }
  // Short folds pull the cloth in around each covered button.
  for(const x of [15,24,33,42]) {
    for(const side of [-1,1]) {
      line('#d59e6c',x+side*3,-26,x,-23,thin)
      line('#ffeebb',x+side*3,-21,x,-23,thin)
      if(fine) line('#c98858',x+side*3,-20.5,x,-23,.25)
    }
    oval('#b97550',x,-23,2,1)
    oval('#784234',x,-23,1)
    if(fine) {
      oval('#d19660',x,-23,.75)
      line('#ffedbc',x-.5,-23.25,x,-23.5,.5)
    } else rect('#ffdc97',x,-23)
  }
  rect('#5b2b284d',left,-31,2,14)
  poly('#602e2c4d',46,-31,52,-31,54,-17,49,-17)
}

// The pillowcase is tucked under the quilt. Its piping dips under the head.
export function pillow({poly,line,rect,oval,density},sleeping) {
  const top=sleeping?-49:-51
  const thin=density===4 ? .5 : 1
  poly('#754337',9,-31,10,-44,12,-49,12,-53,18,-51,28,top,41,-48,48,-49,51,-31)
  poly('#dea576',10,-32,11,-45,14,-49,13,-52,19,-50,28,top+1,41,-47,47,-48,50,-32)
  poly('#ffe1ac',11,-35,12,-45,15,-49,21,-49,28,top+1,43,-46,48,-37,43,-34,23,-34,15,-36)
  poly('#fff4ca',12,-43,15,-49,20,-49,28,top+1,41,-46,27,top+4,18,-47)
  poly('#f2bf89',11,-34,16,-38,24,-37,32,-35,44,-37,47,-33,22,-33)
  poly('#ffe8b5',12,-34,17,-37,23,-37,17,-36)
  for(const [x,y,a,b] of [[13,-51,19,-45],[11,-42,18,-44],[12,-34,21,-39],[46,-47,38,-43],[46,-34,40,-37]]) {
    line('#c5885c',x,y,a,b,thin)
    line('#fff5cc',x,y-1,a,b-1,thin)
  }
  // Two woven stripes turn over the plump edge towards the seam.
  for(const x of [16,18]) {
    line('#8daca1',x,-49,x-2,-41,thin)
    line('#70908c',x-2,-41,x,-35,thin)
    line('#806852',x,-35,x-1,-33,thin)
  }
  if(density===4) {
    line('#ffe4a7',11,-33,22,-32.5,.5)
    line('#ffe4a7',22,-32.5,46,-33,.5)
    for(let x=12;x<46;x+=1.5) rect('#a86946',x,-32,.75,.25)
    for(let x=17;x<45;x+=2) line('#fff8d44d',x,-45,x-1,-37,.25)
  }
  if(sleeping) {
    oval('#62383666',32,-39,14,7)
    oval('#66384380',35,-36,14,5)
  }
}

export function restingHand({oval,poly,line,density}) {
  const fine=density===4
  oval('#361f3177',55,-42,6,4)
  poly('#633435',49,-45,50,-49,55,-50,60,-46,60,-42,57,-40,51,-41)
  poly('#db8251',50,-45,51,-48,55,-49,59,-46,59,-43,53,-42)
  poly('#ffb87a',50,-45,52,-48,55,-48,58,-46,56,-45)
  for(const [x,y] of [[52,-41],[54,-40],[56,-41],[58,-42]]) {
    oval('#83412f',x,y,1,2)
    line('#eea66b',x-1,-45,x,y)
    if(fine) {
      line('#ffd698',x-1.25,-45,x-.5,y,.5)
      line('#ba6242',x+.75,-42,x+.75,y,.5)
      line('#fbb477',x-.5,y,x+.25,y,.5)
    }
  }
  line('#ffce8b',52,-47,54,-48)
}

// The rail sits behind the turned posts. Grain bends around the knots.
export function frameDetails({rect,oval,line,poly,density}) {
  const fine=density===4, thin=fine ? .5 : 1
  const [ink,shade,brown,oak,amber,honey,cream]=wood
  rect(shade,9,-11,135,2)
  rect(amber,10,-11,133,thin)
  if(fine) {
    rect(cream,10,-15.75,133,.25)
    rect(ink,10,-15,133,.5)
    rect(ink,10,-9.5,133,.5)
    for(const [x,r] of [[31,3],[57,2],[96,2.5],[123,1.75]]) {
      for(const d of [-1,1]) {
        line('#f4ba696e',x-6-r,-13,x-r+1,-13+d*1.5,.25)
        line('#321323aa',x+r-1,-13+d*1.5,x+6+r,-13,.25)
      }
      oval(amber,x,-13,r,1.25)
      oval(shade,x,-13,r-.5,1)
      oval(oak,x-.5,-13,r/2,.5)
      rect(ink,x-1,-13,2,.25)
    }
  }
  // Tapered straps and slotted brass bolts at the two joints.
  for(const [x,d] of [[14,1],[138,-1]]) {
    poly(ink,x-5*d,-16,x+2*d,-16,x+5*d,-13,x+2*d,-10,x-5*d,-10)
    poly(gold[0],x-5*d,-15,x+2*d,-15,x+4*d,-13,x+2*d,-11,x-5*d,-11)
    line(gold[2],x-5*d,-15,x+d,-15,thin)
    oval(ink,x,-13,2)
    oval(gold[2],x,-13,fine?1.5:1)
    if(fine) {
      oval(gold[3],x-.25,-13.25,1)
      rect(gold[4],x-.75,-14,.75,.5)
      line(gold[0],x-.75,-12.5,x+.5,-13.75,.5)
      rect(gold[2],x+2.5*d,-13,.5,.5)
    }
  }

  for(const [x,top] of [[4,-59],[147,-41]]) {
    // Recessed flutes leave a raised bead of wood on the lit edge.
    const neck=top+9
    for(const a of [-2,1]) {
      rect(shade,x+a,neck,1,-18-neck)
      rect(amber,x+a+1,neck,thin,-18-neck)
      if(fine) {
        line(brown,x+a,neck,x+a+.5,neck-1,.5)
        rect('#ffce8080',x+a-.5,neck,.25,-19-neck)
      }
    }
    // The small brass diamond echoes the pattern woven into the quilt.
    poly(ink,x,-17,x+4,-13,x,-9,x-3,-13)
    if(fine) {
      poly(amber,x,-16,x+3,-13,x,-10,x-2,-13)
      poly(shade,x,-15,x+2,-13,x,-11,x-1,-13)
      rect(gold[3],x,-14,1,2)
      rect(gold[4],x-.5,-13.5,2,.5)
    } else poly(honey,x,-15,x+2,-13,x,-11,x-2,-13)

    // Turned collars at the neck and foot, with a narrow polished rim.
    for(const y of [top+2,top+6,-7,-4,1]) {
      rect(ink,x-5,y,11,3)
      rect(brown,x-4,y,9,2)
      rect(amber,x-3,y,5,2)
      rect(honey,x-3,y,2,2)
      rect(cream,x-3,y,4,thin)
      if(fine) {
        rect(oak,x+2,y,1.5,1.5)
        rect('#59231599',x-4,y+1.25,9,.75)
        rect(amber,x-4,y+2.25,7,.25)
      }
    }
    const cy=top-3
    if(fine) {
      // The window reflects in the brass, with a warm bounce from the floor.
      oval(gold[1],x+.5,cy+3,3,.75)
      line(gold[2],x-2,cy+3,x+1,cy+3.5,.25)
      line(gold[3],x+2.5,cy-3,x+4,cy-1,.5)
      rect(gold[2],x-2.5,cy-3,2.5,2.5)
      for(const dx of [-2.5,-1]) for(const dy of [-3,-1.5]) {
        rect('#fff7c6',x+dx,cy+dy,1,1)
      }
      rect(gold[4],x+4,cy,.5,.75)
    } else {
      oval(gold[2],x-1,cy-1,3)
      rect(gold[4],x-2,cy-3,2,2)
    }
  }
}

// Use the original furniture grid to locate the posts. Rasterize the grain,
// stitches and brass directly at 4×, even in portrait.
export function bedDetail({bed,floor,scale,w,h},sleeping) {
  const density=4
  const x=bed-5, y=floor-Math.ceil(71*scale)
  const p=detailSurface(x,y,Math.ceil(160*scale)+6,floor-y+Math.ceil(10*scale),density)
  const sx=w/Math.round(w/scale), sy=h/Math.round(h/scale)
  const X=value=>Math.round(value*sx*density)
  const Y=value=>Math.round(value*sy*density)
  p.ctx.translate(X(Math.round(bed/scale))-x*density,Y(Math.round(floor/scale))-y*density)
  const {rect,oval,line,poly}=p
  const rand=random(7719)
  const n=scale*density
  const brush={...logicalBrush(quarterGrid(p)),density}
  p.ctx.save()
  p.ctx.scale(sx,sy)
  mattress(brush,sleeping)
  p.ctx.restore()

  // Pine rail and the rounded shafts beneath the carved details.
  const end=X(144)
  for(let i=Math.ceil(-17*n);i<Y(-9);i++) {
    const t=i/n
    const base=t< -16?wood[0]:t< -15?wood[5]:t< -11?wood[3]:wood[1]
    rect(base,X(9),i,end-X(9))
    for(let a=X(10);a<end-X(9);a+=rand(12,48)) {
      rect(rand()?'#38152247':'#ffd58435',a,i,rand(3,X(8)))
    }
  }
  for(const a of [0,143]) {
    const cx=X(a+4.5), top=a?-41:-59
    for(let i=Y(top);i<Y(4);i++) {
      const t=i/n-top
      const r=X(t<2 || (t>5 && t<7) || (i/n> -6 && i/n< -3)?4.9:4)
      for(let j=-r;j<=r;j++) {
        const d=j/r
        let tone=d<-.92?0:d<-.72?3:d<-.46?5:d<-.13?4:d<.42?3:d<.75?2:1
        if(tone>1 && rand(0,20)===0) tone--
        rect(wood[tone],cx+j,i)
      }
    }
    const cy=Y(top-3)
    for(let r=5;r>=1;r--) {
      oval(gold[5-r],cx-X((5-r)*.52),cy-Y((5-r)*.57),X(r))
    }
    line(gold[4],cx-X(3),cy-Y(2),cx-X(1),cy-Y(3))
  }
  p.ctx.save()
  p.ctx.scale(sx,sy)
  frameDetails(brush)
  p.ctx.restore()

  // The embroidered band follows the hump of the raised quilt.
  const top=sleeping?-47:-39
  for(let a=X(57);a<X(142);a++) {
    const t=a/n
    const edge=top+Math.min(1,Math.max(0,(t-68)/28))*(-38-top)
      +Math.max(0,t-96)*.055+Math.max(0,t-133)*.39
    const upper=Y(edge), lower=Y(-16)
    const fold=Math.sin(t*.48)+.58*Math.sin(t*.97)
    const centre=Y(edge*.46-7.9+fold*.36)
    const dx=Math.abs((t-58)%16-8)
    for(let b=upper;b<lower;b++) {
      const v=(b-upper)/n, dy=Math.abs(b-centre)/n
      const d=dx+dy*1.14
      let tone=v<.8?6:v<3.6?5:v<5?4:2
      if(fold>1) tone++
      if(fold<-.65) tone--
      let color=wool[Math.max(0,Math.min(6,tone))]
      if(d<6.7) color=d>5.9?wool[5]:d>4.7?wool[1]:wool[3]
      if(d<4.2 && (dx*dy<1.6 || (dx<1.8 && dy<1.8))) color=gold[3]
      if(dx<.7 && dy<.7) color=gold[4]
      if(b>=Y(-20)) color=wool[0]
      if(b===Y(-19) || b===Y(-17)) color=gold[2]
      rect(color,a,b)
      if(v<2 && fold>.7) rect('#c5edff77',a,b)
      if((a+b)%5===0) rect('#fff6bf26',a,b)
      if((a-b)%7===0) rect('#10172e35',a,b)
    }
  }
  for(let a=62;a<140;a+=4) {
    const length=rand(2,4)
    line(wool[1],X(a),Y(-16),X(a-.4),Y(-16+length),X(1))
    line(wool[5],X(a),Y(-16),X(a+.4),Y(-16+length))
    rect(gold[3],X(a),Y(-18),X(.7))
  }
  // The rolled linen edge casts a narrow shadow on the woven wool.
  for(let b=Y(top);b<Y(-15);b++) {
    const t=(b/n-top)/(-15-top)
    const a=46+5*t, width=11-3*t
    for(let i=0;i<X(width);i++) {
      const u=i/X(width)
      rect(u<.09?'#9d5738':u<.22?'#fff5cd':u<.55?'#f8d4a0':u<.8?'#efbd81':'#b87852',X(a)+i,b)
    }
    rect('#381f2899',X(a+width),b,X(1.2))
    if(b%3) rect('#a56a45',X(a+width-3),b)
  }
  if(sleeping) {
    // Both the fingers and the boots overlap the finished embroidery.
    p.ctx.save()
    p.ctx.scale(sx,sy)
    restingHand(brush)
    boots(brush)
    p.ctx.restore()
  }
  return p
}
