import { stud } from './roomMaterials4.js'

const ink='#100e1d', gold='#ffc069', piping='#e88a47'

// The feet, padded back and arms share a centre line with the wool seat.
export function armchair(p) {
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
  for(let x=-25;x<4;x+=4) line('#ffc376',x,-23,x+1,-22,p.density===4?.5:1)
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
  for(const [a,b,c,rim] of [[-11,-21,'#a13e37','#f58153'],[1,-25,'#ca8854','#ffe2a2'],[11,-20,'#285562','#64a3a2']]) {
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
}

export function yarnBall({oval,line,rect,density},travel,lift) {
  const step=density===4 ? .25 : 1
  const length=Math.max(16,36-travel*.5)
  for(let i=0;i<=length;i+=step) {
    const y=8+lift*Math.min(1,i/12)+step*Math.round(3*Math.sin(i/4)/step)
    rect('#411829',i,y,step,2)
    rect('#d35438',i,y,step)
  }
  oval('#0a091a91',1,8,11,3)
  oval(ink,0,0,9)
  oval('#a13e37',0,0,8)
  // Parallel strands follow the rolling ball. The highlight stays by the fire.
  const a=travel/8+.65,c=Math.cos(a),s=Math.sin(a)
  for(let i=-6;i<=6;i+=2) {
    const r=Math.sqrt(56-i*i)
    const x=i*c,y=i*s,dx=r*s,dy=r*c
    line('#702134',x-dx,y+dy,x+dx,y-dy)
    line('#ff875b',x-dx,y+dy-1,x+dx,y-dy-1,Math.max(step,.5))
    if(density===4) line('#f4ae6e',x-dx*.8,y+dy*.8-1,x,y-1,.25)
  }
  line('#ffbd83',-6,-3,-1,-7)
}

// A small enamelled stove with a round fire door and a narrow, offset flue.
// The stone slab rests on the local floor line.
function bedroomStove(p,floor) {
  const {rect,oval,line,poly}=p
  const fine=p.density===4
  const edge=fine?.5:1
  for(const [w,c] of [[14,ink],[10,'#303443'],[6,'#1c2030'],[2,'#45404a']]) {
    rect(c,-21-w/2,-floor,w,floor-87)
    poly(c,-21-w/2,-87,-21+w/2,-87,w/2,-70,-w/2,-70)
    rect(c,-w/2,-70,w,12)
  }
  rect('#976647',-17,-floor,edge,floor-87)
  line('#c58b56',-17,-86,4,-69,edge)
  for(let b=-89;b>-floor;b-=43) {
    rect(ink,-29,b,16,5)
    rect('#535260',-28,b+1,14,2)
    rect('#cd8750',-18,b+1,3)
  }

  // Slate plinth and short splayed feet.
  oval('#0b0a1c99',0,8,35,5)
  poly(ink,-25,-6,25,-6,30,4,30,10,-30,10,-30,4)
  poly('#75605a',-24,-5,24,-5,28,4,-28,4)
  rect('#3d3843',-28,4,56,4)
  rect('#bd8455',-28,4,56)
  for(const d of [-1,1]) {
    line(ink,d*12-3,-14,d*16-3,-3,6)
    line('#57505a',d*12-1,-12,d*16-1,-2,2)
    rect(ink,d*16-5,-2,10,3)
    rect('#b16a3f',d*16-3,-2,5,edge)
  }

  // A rounded belly below the stepped cap. The warm rim faces the chair.
  for(const [r,c] of [[23,ink],[21,'#373947'],[19,'#182232'],[16,'#253743']]) {
    oval(c,0,-34,r,r+2)
  }
  for(const d of [-1,1]) {
    const c=d<0?'#687081':'#b26b40'
    line(c,d*18,-46,d*21,-38,edge)
    line(c,d*21,-38,d*21,-31,edge)
    line(c,d*21,-31,d*17,-22,edge)
  }
  for(const [y,r] of [[-65,10],[-60,18],[-56,21],[-15,18]]) {
    rect(ink,-r,y,2*r+1,6)
    rect('#47404a',1-r,y+1,2*r-1,3)
    rect('#cb8753',2-r,y+1,2*r-3,edge)
    rect('#ffcf7e',2,y+1,r-4,edge)
  }
  for(const [r,c] of [[17,ink],[15,'#b97945'],[14,'#5d3426'],[13,ink],[11,'#842914']]) oval(c,0,-35,r)
  for(const y of [-44,-31]) {
    rect(ink,-20,y,7,5)
    rect('#946344',-19,y+1,5,2)
    rect(gold,-19,y+1,4,edge)
  }
  rect(ink,14,-38,11,6)
  rect('#d68544',15,-37,9,2)
  oval(ink,24,-35,3,4)
  oval(gold,24,-36,2)
  for(let a=-6;a<=6;a+=3) rect('#ff9c40',a,-18,1,2)
  if(fine) {
    for(let i=0;i<16;i++) {
      const t=i*Math.PI/8
      stud(p,14.5*Math.cos(t),-35+14.5*Math.sin(t),.65)
    }
    for(const d of [-1,1]) {
      stud(p,d*15,-53,1)
      stud(p,d*13,-12,1)
      line('#92969e',d*18,-44,d*19,-40,.5)
      line('#bb8157',d*19,-29,d*16,-23,.5)
    }
    stud(p,24,-35,2.25)
    rect('#ffdf9a',-7,-50.5,8,.5)
    rect('#cea776',-10,-11.5,20,.5)
  }
}

export function hearth(p,{stove:x,chair,floor,seat}) {
  const {glow}=p
  glow(x+6,floor-35,90,'#ff63295c')
  at(p,x,floor,()=>bedroomStove(p,floor))
  at(p,chair,seat,()=>armchair(p))
  glow(x+26,floor-32,54,'#ff76222e')
  knitting(p,Math.min(x,Math.round(x/2)+23),seat+26)
}

export function firelight(p,{stove:x,floor},time) {
  at(p,x,floor-35,()=>{
    const {ctx,line,poly,rect,glow}=p
    const flicker=.86+.08*Math.sin(5*time)+.05*Math.sin(11*time)
    for(const i of [-6,-2,3,6]) {
      const lean=2*Math.sin(i+time*3)
      const h=12-Math.abs(i)+2*Math.cos(i+time*6)
      for(const [c,f] of [['#fa5417',1],['#ffae22',.75],['#fff394',.45]]) {
        const tip=5-h*f
        if(p.fine) {
          const curl=Math.sin(time*6+i)*.88
          poly(c,i-3,5,i-2+curl,2,i-1.25+lean*.42,3+(tip-3)*.65,
            i+lean,tip,i+1+lean*.45,3+(tip-3)*.56,i+2+curl,2,i+3,5)
        } else poly(c,i-3,5,i-2,1,i+lean,tip,i+2,1,i+3,5)
      }
    }
    for(const d of [-1,1]) {
      line('#391723',-7,5+d,6,5-d,2)
      line('#fc7521',-7,5+d,6,5-d,p.fine?.5:1)
      if(p.fine) line('#ffcf528e',-5,4.75+d,4,4.75-d,.25)
    }
    for(const d of [-1,1]) {
      rect(ink,5*d,-9,1,19)
      rect('#d37b38',5*d+1,-7,p.fine?.5:1,15)
    }
    rect(ink,-11,0,23,1)
    rect('#d46628',-10,1,21,p.fine?.5:1)
    ctx.globalAlpha=flicker
    ctx.globalCompositeOperation='screen'
    glow(0,0,34,'#ff681e7c')
    glow(0,1,14,'#ffad3077')
    ctx.translate(0,40)
    ctx.scale(1,.24)
    glow(0,0,46,'#ff92277a')
  })
}
