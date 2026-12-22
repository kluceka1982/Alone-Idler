import { detailSurface, random } from './pixels.js'

const wood=['#211825','#472124','#703224','#944526','#c47439','#efaa5a','#ffe3a1']
const wool=['#101e35','#19364a','#23546a','#307080','#449094','#70b3ab','#a9d2b9']
const gold=['#583022','#a95d26','#dc9340','#ffcf75','#fff3b7']

// Use the original furniture grid to locate the posts. Rasterize the grain,
// stitches and brass directly at 4×, even in portrait.
export function bedDetail({bed,floor,scale,w,h},sleeping) {
  const density=4
  const x=bed-5, y=floor-Math.ceil(71*scale)
  const p=detailSurface(x,y,Math.ceil(160*scale)+6,floor-y+Math.ceil(7*scale),density)
  const sx=w/Math.round(w/scale), sy=h/Math.round(h/scale)
  const X=value=>Math.round(value*sx*density)
  const Y=value=>Math.round(value*sy*density)
  p.ctx.translate(X(Math.round(bed/scale))-x*density,Y(Math.round(floor/scale))-y*density)
  const {rect,oval,line,poly}=p
  const rand=random(7719)
  const n=scale*density

  // Pine rail with a rebated edge and brass pins. The boots rest in front.
  const end=X(sleeping?120:144)
  for(let i=Y(-31);i<Y(-9);i++) {
    const t=i/n
    if(t< -17) {
      const tone=t< -29?0:t< -27?1:t< -26?4:t< -20?3:t< -19?2:1
      rect(['#996342','#bd7954','#b87950','#edbf84','#ffe0a2'][tone],X(9),i,X(51))
      continue
    }
    const base=t< -16?wood[0]:t< -15?wood[5]:t< -11?wood[3]:wood[1]
    rect(base,X(9),i,end-X(9))
    for(let a=X(10);a<end-X(9);a+=rand(12,48)) {
      rect(rand()?'#38152260':'#ffd58455',a,i,rand(3,X(8)))
    }
  }
  for(let i=11;i<49;i+=5) {
    rect('#774c39',X(i),Y(-20),X(2))
    line('#d79760',X(i),Y(-26),X(i+1),Y(-21))
    line('#ffdd9e',X(i+.6),Y(-26),X(i+1.6),Y(-21))
  }
  for(const a of sleeping?[14]:[14,135]) {
    oval(wood[0],X(a),Y(-13),X(1.6))
    oval(gold[2],X(a),Y(-13),X(1.2))
    rect(gold[4],X(a-.6),Y(-13.8),X(1))
  }

  for(const a of [0,143]) {
    const cx=X(a+4.5), top=a?-41:-59
    const bottom=a && sleeping?-14:4
    for(let i=Y(top);i<Y(bottom);i++) {
      const t=i/n-top
      const r=X(t<2 || (t>5 && t<7) || (i/n> -6 && i/n< -3)?4.9:4)
      for(let j=-r;j<=r;j++) {
        const d=j/r
        let tone=d<-.92?0:d<-.72?3:d<-.46?5:d<-.13?4:d<.42?3:d<.75?2:1
        if(tone>1 && rand(0,20)===0) tone--
        rect(wood[tone],cx+j,i)
      }
    }
    for(const dy of [1,5,7]) {
      rect(wood[0],cx-X(5),Y(top+dy),X(10),Math.max(1,Y(.55)))
      rect(gold[3],cx-X(4),Y(top+dy)+1,X(6))
    }
    const cy=Y(top-3)
    for(let r=5;r>=1;r--) {
      oval(gold[5-r],cx-X((5-r)*.52),cy-Y((5-r)*.57),X(r))
    }
    line(gold[4],cx-X(3),cy-Y(2),cx-X(1),cy-Y(3))
  }

  if(!sleeping) {
    // Ticking folds radiate from a tucked corner of the down pillow.
    poly('#995737',X(10),Y(-30),X(11),Y(-46),X(15),Y(-50),X(44),Y(-45),X(51),Y(-31))
    for(let a=X(11);a<X(47);a++) {
      const t=a/n
      const upper=Y(-49+Math.max(0,15-t)+.14*(t-15)+Math.max(0,t-41)*1.2-1.6*Math.sin((t-11)*.09))
      const lower=Y(-32+Math.sin(t*.2))
      rect('#f8daaa',a,upper,1,lower-upper)
      rect('#fff5cc',a,upper,1,Y(1.2))
      rect('#fff1bd',a,upper+Y(1.2),1,Y(2+Math.sin(t*.35)))
      rect('#edbb84',a,lower-Y(3.5+Math.cos(t*.43)),1,Y(2.5))
      rect('#eab97d',a,lower-Y(2),1,Y(2))
      if(a%3===0) rect('#be8155',a,upper+Y(1.8))
    }
    for(const [a,b,c,d] of [[12,-45,17,-43],[13,-34,20,-38],[42,-43,37,-41],[46,-34,39,-36]]) {
      line('#ce915e',X(a),Y(b),X(c),Y(d))
      line('#fff0b8',X(a),Y(b)-1,X(c),Y(d)-1)
    }
  }

  // The embroidered band follows the hump of the raised quilt. Keep the
  // keeper's fingers, pillow and left turn-back in the original silhouette.
  const top=sleeping?-47:-39
  for(let a=X(57);a<X(142);a++) {
    const t=a/n
    const edge=top+Math.min(1,Math.max(0,(t-68)/28))*(-38-top)
      +Math.max(0,t-96)*.055+Math.max(0,t-133)*.39
    const upper=Y(edge), lower=Y(-16)
    const fold=Math.sin(t*.48)+.58*Math.sin(t*.97)
    const start=sleeping && t<63?Y(top+11):upper
    const stop=sleeping && t>=120?Y(-19):lower
    const centre=Y(edge*.46-7.9+fold*.36)
    const dx=Math.abs((t-58)%16-8)
    for(let b=start;b<stop;b++) {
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
  for(let a=62;a<(sleeping?119:140);a+=4) {
    const length=rand(2,4)
    line(wool[1],X(a),Y(-16),X(a-.4),Y(-16+length),X(1))
    line(wool[5],X(a),Y(-16),X(a+.4),Y(-16+length))
    rect(gold[3],X(a),Y(-18),X(.7))
  }
  // The rolled linen edge casts a narrow shadow on the woven wool.
  for(let b=Y(top);b<Y(-15);b++) {
    const t=(b/n-top)/(-15-top)
    if(sleeping && t<.34) continue
    const a=46+5*t, width=11-3*t
    for(let i=0;i<X(width);i++) {
      const u=i/X(width)
      rect(u<.09?'#9d5738':u<.22?'#fff5cd':u<.55?'#f8d4a0':u<.8?'#efbd81':'#b87852',X(a)+i,b)
    }
    rect('#381f2899',X(a+width),b,X(1.2))
    if(b%3) rect('#a56a45',X(a+width-3),b)
  }
  if(sleeping) {
    for(const [a,b] of [[135,1],[146,5]]) {
      const x=X(a),y=Y(b)
      rect('#351a20',x-X(5),y-Y(17),X(10),Y(14))
      rect('#86432a',x-X(4),y-Y(16),X(6),Y(11))
      rect('#c57a42',x-X(5),y-Y(16),X(10),Y(1))
      for(let j=7;j<15;j+=2) line('#e0a466',x-X(4),y-Y(j),x-X(1),y-Y(j+1))
      oval('#562722',x-X(6),y-Y(5),X(7),Y(3))
      line('#c07940',x-X(11),y-Y(6),x-X(6),y-Y(7))
      rect('#21131a',x-X(13),y-Y(3),X(17),Y(2))
    }
  }
  return p
}
