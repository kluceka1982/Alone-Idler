import { dozingCat } from './cat.js'
import { fire, steam } from './interior.js'
import { stove } from './study.js'
import { stud } from './roomMaterials4.js'

const ink='#100e1d', gold='#ffc069', piping='#e88a47'

// The feet, padded back and arms share a centre line with the wool seat.
function armchair(p) {
  const {rect,line,poly,oval,gradient}=p
  oval('#0809188c',3,0,53,7)
  for(const x of [-32,26]) {
    rect(ink,x,-16,8,18)
    rect('#91432b',x+2,-13,4,12)
    oval(ink,x+3,-5,5,3)
    oval('#a35731',x+3,-6,3,2)
    rect(gold,x+1,-7,3)
  }
  for(const [i,c] of [ink,ink,'#9b462e',piping,'#5d2031','#8c3033'].entries()) {
    oval(c,0,-78,36-i,18-i)
    rect(c,-36+i,-78,73-2*i,51)
  }
  rect(gradient(-84,-29,[[0,'#b74733'],[0.6,'#7e2534'],[1,'#371529']]),-27,-78,55,47)
  // Diamond tufting, with the fabric pulled in around brass buttons.
  for(let i=0;i<3;i++) {
    for(let x=-18+i%2*9;x<=18;x+=18) {
      const y=-77+i*11
      for(const d of [-1,1]) {
        line('#69213099',x,y,x+8*d,y+9)
        line('#f3784055',x,y+2,x+7*d,y+10)
      }
      oval('#602032',x,y,3,2)
      rect('#e68445',x-1,y-1,2,2)
      if(p.density===4) {
        for(const d of [-1,1]) {
          line('#40192c',x,y,x+8*d,y+9,.5)
          line('#ffd08388',x,y+1,x+8*d,y+10,.5)
          for(let j=1;j<8;j+=1.5) rect('#f0a563',x+j*d,y+j+.75,.5,.5)
        }
        stud(p,x,y,1.25)
      }
    }
  }
  for(const d of [-1,1]) {
    const x=32*d
    oval(ink,x,-72,9,13)
    oval('#742233',x,-72,7,11)
    rect(ink,x-8,-73,17,45)
    rect('#722236',x-6,-75,13,43)
    rect('#a63632',x-4,-78,9,33)
    line('#ee8341',x-5,-78,x-5,-45,2)
    line('#ffb058',x-4,-80,x+2,-82)
  }
  rect(ink,-38,-34,77,24)
  rect('#672033',-36,-33,73,20)
  rect('#ad3d32',-35,-23,71,6)
  rect('#db6535',-35,-24,71,2)
  rect('#3f1625',-35,-15,71,2)
  for(let x=-32;x<33;x+=5) rect(piping,x,-17,2)
  // Sheepskin, with a folded end and a row of knotted tassels.
  oval('#61202a',0,-32,37,10)
  rect('#a85435',-31,-34,61,9)
  oval('#ffd18a',0,-34,35,7)
  rect('#e29155',-31,-32,62,5)
  rect('#ffc478',-28,-32,56,2)
  for(let i=-26;i<30;i+=4) oval('#ffe1a0',i,-32+(i%3),3,2)
  for(let i=0;i<19;i++) {
    const x=6+i,y=-12+Math.round(Math.sin(i/5)*2)
    rect(['#d88748','#faaa59','#ffcf80','#ffb868','#dc8549'][i%5],x,-31,1,32+y)
    for(const k of [3,6]) rect('#a44233',x,y-k)
    if(i%3===0) line(gold,x,y,x-1,y+4)
  }
  for(const d of [-1,1]) {
    const x=d*35
    poly(ink,x-10,-37,x+10,-37,x+6,-13,x-6,-13)
    rect('#752438',x-5,-35,11,19)
    rect('#b74332',x-4,-35,4,18)
    for(const [i,c] of [ink,ink,'#d96136','#86202b','#a1322c'].entries()) oval(c,x,-38,11-i,10-i)
    oval('#c74730',x-1,-40,7,5)
    line(gold,x-7,-43,x-4,-46)
    line('#f98e46',x-4,-46,x+3,-46)
    oval('#742033',x,-37,4,4)
    oval('#dc6032',x,-38,3,3)
    rect(gold,x-2,-40,3)
    rect('#ff984b',x-5,-29,2,9)
    if(p.density===4) {
      for(let i=0;i<32;i++) {
        const t=i*Math.PI/16
        line('#ffb961',x+8*Math.cos(t),-38+7*Math.sin(t),x+8.5*Math.cos(t+.09),-38+7.5*Math.sin(t+.09),.5)
      }
      stud(p,x,-38,2)
      for(let i=-5;i<5;i+=1.25) line(i<0?'#f787454d':'#34122666',32*d+i,-73,32*d+i,-51,.5)
    }
  }
  if(p.density===4) {
    for(let i=0;i<18;i++) {
      const b=-12+Math.sin(i/5)*2
      rect('#ffecae',6+i,-32,.25,32+b)
      for(let j=0;j<7;j++) rect('#8d433a88',6+i,b-2-j*2,.75,.25)
      line(gold,6+i,b,5+i,b+3+i%3,.5)
    }
    for(let i=-22;i<22;i+=1.5) rect('#ffa05e',i,-18,.75,.5)
  }
}

function at(p,x,y,draw) {
  p.ctx.save()
  p.ctx.translate(x*(p.density??1),y*(p.density??1))
  draw()
  p.ctx.restore()
}

function knitting({rect,oval,line,density},x,y) {
  oval('#0a091a91',x+5,y,31,5)
  oval(ink,x,y-17,21,6)
  for(const a of [-6,0]) {
    line(ink,x+a,y-12,x+a-12,y-39,2)
    line('#d79755',x+a,y-13,x+a-12,y-39)
    oval(gold,x+a-12,y-39,2)
  }
  for(const [a,b,c,rim] of [[-11,-21,'#a13e37','#f58153'],[1,-25,'#ca8854','#ffe2a2'],[11,-20,'#285562','#64a3a2'],[29,-7,'#a13e37','#ff875b']]) {
    oval(ink,x+a,y+b,9)
    oval(c,x+a,y+b,8)
    for(let i=-6;i<=0;i+=3) line(rim,x+a+i,y+b+3,x+a+i+6,y+b-5)
    line(rim,x+a-6,y+b-3,x+a,y+b-7)
    if(density===4) for(let i=-6;i<=4;i+=1.25) {
      const u=x+a+i,v=y+b-i/2
      line(rim,u-1.5,v-3,u+1,v,.5)
      line('#32182a88',u,v-3,u+2,v,.5)
      line(rim,u+1,v,u+2,v+3,.5)
    }
  }
  rect(ink,x-20,y-16,41,17)
  for(let i=0;i<5;i++) {
    const b=y-16+i*3
    rect('#733424',x-18,b,37,3)
    for(let a=-18+i%2*3;a<17;a+=6) rect('#c4723e',x+a,b,4,2)
  }
  rect(gold,x-20,y-17,40)
  if(density===4) for(let i=0;i<7;i++) {
    const b=y-15+2*i
    for(let a=-18+i%2*2;a<17;a+=4) {
      rect('#482021',x+a,b,4,.5)
      rect('#ec934b',x+a,b+.5,2,.5)
      rect('#3c1e24',x+a+3,b,.5,2)
    }
  }
  const step=density===4 ? .25 : 1
  for(let i=0;i<37;i+=step) {
    const b=y+1+step*Math.round(3*Math.sin(i/4)/step)
    rect('#411829',x+29+i,b,step,2)
    rect('#d35438',x+29+i,b,step)
  }
}

export function hearth(p,{stove:x,chair,floor,seat}) {
  const {oval,glow}=p
  oval('#0b0a1c99',x,floor+9,51,7)
  glow(x+13,floor-43,119,'#ff632966')
  stove(p,{stove:x,floor,narrow:x<57})
  at(p,chair,seat,()=>armchair(p))
  glow(x+34,floor-39,68,'#ff76222e')
  knitting(p,Math.min(x,Math.round(x/2)+23),seat+26)
}

export function firelight(p,{stove:x,chair,floor,seat},time,withCat=true) {
  at(p,x,floor,()=>{
    fire(p,6,-37,time)
    p.ctx.globalCompositeOperation='screen'
    p.glow(6,-53,43,'#ff681e66')
    p.glow(6,-49,17,'#ffad3077')
    p.ctx.globalCompositeOperation='source-over'
    steam(p,25,-111,time*0.9,0.42)
  })
  if(withCat) at(p,chair,seat-35,()=>dozingCat(p,time))
}
