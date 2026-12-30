import { random } from './pixels.js'

const ink='#100e19', gold='#efaf61', cream='#ffe59e'

// A chipped arris, a thin latewood line and pairs of curves around knots.
export function oak({rect,line,oval,gradient},x,y,w,h) {
  const rand=random(4461+Math.round(71*x+y*19+w))
  rect(ink,x-1,y-1,w+2,h+3)
  rect(gradient(y,y+h,[[0,'#e1a45e'],[.19,'#9b512e'],[.34,'#5d3025'],[.7,'#723b29'],[1,'#291724']]),x,y,w,h)
  rect('#ffe1a0',x,y,w,.5)
  rect('#361b21',x,y+h-1,w,.5)
  for(let i=0;i<w*h/9;i++) {
    const a=rand(1,w*4-4)/4,b=rand(2,h*4-3)/4
    rect(rand()?'#210f1c96':'#ffc17760',x+a,y+b,Math.min(w-a,rand(3,43)/4),.25)
  }
  for(let i=rand(6,24);i<w-7;i+=rand(29,52)) {
    const b=y+h*.57
    oval('#3b1921',x+i,b,2.25,.75)
    oval('#a95e35',x+i-.5,b-.25,1,.25)
    for(const d of [-1,1]) {
      line('#dda35f88',x+i-6,b,x+i-1,b+d*1.25,.25)
      line('#35151a',x+i+1,b+d*1.25,x+i+6,b,.25)
    }
  }
}

export function masonry4(p,{w,h,floor},rand,lights) {
  const {rect,poly,glow,line,gradient}=p
  rect(ink,0,0,w,h)
  const stone=['#414455','#333949','#363d4a','#454655','#514d54','#3b3d4d']
  for(let y=-6;y<floor-12;) {
    const height=rand(13,21)
    for(let x=-rand(2,31);x<w;) {
      const width=rand(19,38), a=x+1,b=y+1,c=x+width-1,d=y+height-1
      const j=rand(1,4),k=rand(1,4)
      poly('#20202e',x,y+j,a+j,y,c-2,y,c+1,y+2,c+1,d-k,c-k,d+1,x+1,d+1)
      poly(stone[rand(0,5)],a,b+j,a+j,b,c-2,b,c,b+2,c,d-k,c-k,d,a+1,d-1,a,d-3)
      poly('#14142599',a,d-4,a+4,d-2,c-6,d-3,c,d-k-2,c,d-k,c-k,d,a+1,d-1)
      poly('#9490a24d',a,b+j,a+j,b,c-2,b,c,b+2,c-9,b+.75,a+5,b+1.5)
      const side=x<w/2?c-1:a+1
      line('#b5835b',side,b+j,side,d-k-1,.5)
      for(let i=0;i<width*1.5;i++) {
        const u=rand(a+1,c-3),v=rand(b+2,d-3)
        const tint=rand()?'#12132654':'#aba5b02e'
        rect(tint,u,v,rand(2,11)/4,rand(1,5)/4)
        rect(tint,u+.5,v-.5,.75,.5)
        if(i%5===0) rect('#eab16d69',side+rand(-6,3)/4,v,rand(1,5)/4,rand(1,9)/4)
      }
      if(!rand(0,3)) {
        const u=a+rand(6,14)
        line('#1b1e2c',u,b,u+2,b+4,.5)
        line('#242435',u+2,b+4,u-1,b+9,.25)
        line('#8d7f7855',u+2.5,b+4,u-.5,b+9,.25)
      }
      x+=width
    }
    y+=height
  }
  rect(gradient(0,floor,[[0,'#070a19bb'],[.4,'#10142718'],[1,'#0b0716ab']]),0,0,w,floor)
  for(const [x,y,r] of lights) glow(x,y,r,'#fe8c394c')
  // Curved ring beam under the radial joists.
  const bow=x=>15-13*(2*x/w-1)**2
  for(let x=0;x<w;x+=.5) {
    const y=bow(x)
    rect('#090a15b8',x,y,.5,10)
    rect('#432528',x,y,.5,6)
    for(const [i,c] of ['#976040','#251720','#683723','#ab6637'].entries()) rect(c,x,y+1.5*i,.5,.5)
    if(rand(0,4)===0) rect('#e2a35a',x,y+4.5,.75,.5)
  }
  for(let i=1;i<=6;i++) {
    const x=i*w/7,start=x+(x-w/2)*.24,y=bow(x)+2
    line(ink,start-9,-10,x-9,y-9,15)
    for(let a=-7;a<=4;a+=.5) line(['#79432b','#4a2926','#623423','#392028'][rand(0,3)],start+a,-6,x+a,y,.75)
    line('#d69952',start-7,-6,x-7,y,.5)
    rect('#171624',x-8,y-3,13,3)
    for(const a of [-6,2]) rect('#cf8549',x+a,y-2,1,.75)
  }
  const top=floor-12,depth=h-top
  rect('#180f1e',0,top,w,depth)
  const grain=random(784)
  for(let x=-24;x<w;x+=24) {
    const dx=(x-w/2)*.24
    poly(['#61362e','#512d2c','#60342a','#56302a'][rand(0,3)],x,top,x+23,top,x+dx+28.75,h,x+dx,h)
    line('#cb8450',x,top,x+dx,h,.5)
    line('#271622',x+1,top,x+dx+1,h,.5)
    for(let i=0;i<depth*.55;i++) {
      const a=rand(1,22),b=rand(0,depth),end=b+rand(3,22)
      const at=t=>x+a+(dx+a*.24)*t/depth
      line(rand()?'#23152488':'#dc8e5238',at(b),top+b,at(end),top+end,rand(1,3)/4)
    }
    for(const a of [3,20]) {
      const b=x+a+dx*4/depth
      p.oval(ink,b,top+4,.75,.5)
      rect('#ba8252',b-.25,top+3.5,.75,.25)
    }
    // Butt joints stagger across the boards. Project the nail heads
    // and the grain with the same widening as the floor below them.
    const point=(a,t)=>x+dx*t+a*(1+.24*t)
    const join=grain(21,88)/100,b=top+depth*join
    const l=point(0,join),r=point(23,join)
    line('#21101dc9',l,b,r,b,.75)
    line('#d988526b',l+.5,b+.75,r-1,b+.75,.25)
    for(const a of [2.5,20.5]) {
      const u=point(a,join)
      p.oval('#2c1722',u,b+2,.75,.5)
      rect('#d18c56',u-.5,b+1.5,.75,.25)
    }
    const t=grain(16,87)/100,v=top+t*depth,a=grain(5,17)
    if(Math.abs(b-v)>6 && grain(0,3)) {
      const length=grain(10,21)/4
      for(const d of [-1,1]) {
        const colour=d<0?'#281526af':'#db915068'
        const z=length/depth
        line(colour,point(a,t-z),v-length,point(a+d*1.25,t),v,.25)
        line(colour,point(a+d*1.25,t),v,point(a,t+z),v+length,.25)
      }
      p.oval('#301a24',point(a,t),v,.75,1.5)
      rect('#cc7848a1',point(a,t)+.25,v-.75,.25,1.5)
    }
    for(let i=0;i<9;i++) {
      const s=grain(1,22),z=grain(0,78)/100
      const colour=i%2?'#3619238a':'#d0915b45'
      line(colour,point(s,z),top+depth*z,point(s+.5,z+.12),top+depth*(z+.12),.25)
      line(colour,point(s+.5,z+.12),top+depth*(z+.12),point(s,z+.22),top+depth*(z+.22),.25)
    }
  }
  rect(gradient(top,h,[[0,'#110c1ccf'],[.42,'#210f1f22'],[1,'#120d2066']]),0,top,w,depth)
}

export function window4(p,{x,y,width,height,bottom,cols,rows}) {
  const {rect,line,ctx}=p
  rect(ink,x-6,y-6,width+12,height+12)
  oak(p,x-5,y-5,width+10,4)
  for(const a of [x-5,x+width]) {
    for(const [i,c] of ['#884529','#bf8651','#492529','#79412f',ink].entries()) rect(c,a+i,y-1,1,height+2)
    for(let j=1;j<height-7;j+=11) {
      rect('#f1b962',a+1,y+j,.5,4)
      rect('#22141e',a+3,y+j+2,.5,7)
    }
  }
  // The pane remains open to the live sea. Reuse the exact bar footprints
  // used by the droplet tracks, frost and the sight-line checks.
  ctx.clearRect(x*4,y*4,width*4,height*4)
  for(let i=1;i<cols;i++) {
    const a=x+Math.round(i*width/cols),w=i%3===0?5:3
    rect('#12131e',a-2,y,w,height)
    rect('#ad6739',a-2,y,.5,height)
    rect('#5b4038',a-1.5,y,w-2,height)
    rect('#768495',a+w-3,y,.5,height)
    rect('#262535',a-1,y,w-2.5,height)
    for(let j=2;j<height-7;j+=17) rect('#f5b571',a-2,y+j,.25,6)
  }
  for(let j=1;j<rows;j++) {
    const b=y+Math.round(j*height/rows)
    rect('#141520',x,b,width,3)
    rect('#98a7af',x,b,width,.5)
    rect('#64433a',x,b+1,width,.75)
    for(let i=1;i<cols;i++) {
      const a=x+Math.round(i*width/cols)
      rect('#352632',a-2,b,3,3)
      rect('#dea668',a-1.75,b+.25,.75,.5)
      rect('#bddee7',a+2,b,5,.25)
    }
  }
  for(let i=0;i<cols;i++) {
    const a=x+Math.round(i*width/cols)+5
    line('#bdeaff30',a,y+12,a+5,y+1,.5)
    line('#c5ebff29',a+1.5,y+15,a+6,y+5,.25)
  }
  oak(p,x-7,bottom,width+14,6)
  rect('#cadce4',x,bottom,width,.5)
}

export function rug4({rect,line,poly},x,y,r,h,blue=false,stars=false) {
  const [field,light,trim,dark]=blue?['#1f3551','#b2cfbe','#558f9c','#111d38']:['#651f30','#eab271','#bb5934','#241528']
  const bands=[ink,light,dark,trim,field,dark,light,dark]
  for(let i=0;i<h;i+=.25) {
    const a=r+i/2
    const band=Math.floor(2*Math.min(i,h-i))
    rect(bands[band]??field,x-a,y+i,2*a,.25)
    for(const d of [-1,1]) {
      const b=x+d*a
      for(let j=0;j<8;j++) rect(bands[j],b-d*j,y+i,1,.25)
      if(i%1.5===0) {
        line('#dcac7b',b,y+i,b+d*(4+i%2),y+i+.75,.5)
        rect(light,b-5*d,y+i,1,.5)
      }
    }
  }
  const n=Math.max(1,Math.floor((2*r-12)/38)),step=(2*r-12)/n
  for(let j=0;j<n;j++) {
    const a=x+(j+.5-n/2)*step,b=y+h/2
    const diamond=(x,y,r,c)=>poly(c,x-r,y,x,y-r*.55,x+r,y,x,y+r*.55)
    for(const [i,t] of [19,17,16,13,12,8,7,4].entries()) diamond(a,b,t,[dark,trim,dark,light,field,dark,trim,light][i])
    if(stars) {
      poly(light,a-10,b,a-2,b-1.5,a,b-6,a+2,b-1.5,a+10,b,a+2,b+1.5,a,b+6,a-2,b+1.5)
      diamond(a,b,3,cream)
    }
    for(const d of [-1,1]) {
      for(let k=-15;k<=15;k+=3) diamond(a+k,b+d*(10-Math.abs(k)*.5),1.25,light)
      for(let k=-15;k<=15;k+=6) diamond(a+k,b+d*(h/2-2),1.75,trim)
    }
  }
  for(let i=0;i<h;i+=.75) {
    const a=r+i/2
    rect('#0f0d2659',x-a,y+i,2*a,.25)
    for(let j=-a+1;j<a-1;j+=3) rect('#ffe1a23b',x+j,y+i,1,.25)
  }
}

export function binding({rect,oval,line},x,y,w,h,index) {
  const c=['#84322c','#2b4950','#683042','#80502c','#465441','#563341'][index%6]
  rect(ink,x-.5,y-h-.5,w+.5,h+.5)
  rect(c,x,y-h,w-.5,h)
  rect('#eeb1698a',x+.5,y-h,.5,h)
  rect('#21152a88',x+w-2,y-h,1.5,h)
  for(const a of [2,3.5,h-3,h-2]) {
    rect('#301820',x,y-a,w-.75,1)
    rect('#c48241',x,y-a,w-1,.5)
    rect(cream,x+1,y-a,1,.25)
  }
  const m=x+w/2-.5,top=y-h+5
  rect('#2417269e',x+.75,top,w-2,5)
  if(index%2) {
    for(let i=1;i<5;i++) rect(gold,x+1.5,top+i,w-3-i%2*.75,.25)
  } else {
    oval(gold,m,top+2.5,1.25,1.75)
    oval(c,m,top+2.5,.75,1.25)
    line(cream,m,top+2,m,top+3,.25)
  }
}

export function ivyLeaf({poly,line},x,y,d,i) {
  const a=x+d*(3+i%3),tip=a+d*(1+i%2),b=y+3+i%4
  poly('#111d24',x,y,x+2*d,y-2,a+2*d,y-1,a+d,y+1,a+3*d,y+2,tip,b+1,a-d,b-1,x,y+3)
  poly(['#65813b','#315447','#778338'][i%3],x,y,x+2*d,y-1.5,a+d,y-1,a,y+1,a+2*d,y+2,tip,b,x+d,y+2)
  poly('#214135',x,y,a,y+2,tip,b,x+d,y+2)
  line('#babb62',x,y,tip-d,b-1,.25)
  line('#c8b663',x+d*2,y+1,a,y,.25)
  line('#879952',x+d*1.5,y+1,x+d*2,y-1,.25)
  line('#9ba558',a-d,y+2,a+d,y+1.75,.25)
  line('#527145',a-d,y+2,a-2*d,b-1.5,.25)
  line('#dfd980',x+d,y-.75,x+2*d,y-1.5,.25)
}

export function stud({oval,rect},x,y,r=1) {
  oval(ink,x,y+.5,r+.5)
  oval('#925026',x,y,r)
  oval(gold,x-r*.25,y-r*.25,r*.65)
  rect(cream,x-r*.5,y-r*.5,r*.75,.5)
}
