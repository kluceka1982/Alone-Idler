import { random } from '../random.js'

// Coordinates run from the left to the right edge of a face, then down
// towards its foot. All marks use the same local seed at every tide.
export function strata({poly,line,rect},x,y,u,v,dx,depth,seed,wet=false) {
  const width=u-x
  if(width<2 || depth<1.5) return
  const r=random(seed*173+571)
  const pale=wet?'#98c2ce91':'#dfd5ba7a'
  const glint=wet?'#caedf0ae':'#f0d7a399'
  const dark=wet?'#07182ab0':'#0a1426a8'
  const slope=(v-y)/width
  const reach=depth>12?5:2.5
  // Split ledges into slivers of different thicknesses. The lower lip
  // stays in shade even where a mineral vein catches the light.
  for(let t=r(2,5)/4;t<depth-.75;t+=reach*r(5,14)/10) {
    const offset=r(2,24)/100,span=width*r(35,72)/100
    const a=x+t*dx/depth+offset*width,b=y+t+offset*(v-y)
    const c=a+span,d=b+slope*span
    const h=Math.min(depth-t,r(3,10)/4)
    const m=a+span*r(2,7)/10,n=b+(m-a)*slope-h*.23
    poly(dark,a,b,m,n,c,d,m+h*.13,n+h*.55,a+.25,b+.5)
    poly(r()?'#9ca8af33':'#090e232f',a,b+.5,m,n+h*.55,c,d,m-h*.5,n+h)
    line(pale,a,b-.25,m,n-.25,.25)
    if(r()) line(pale,m+.5,n,c,d,.25)
    if(span>4) {
      line(dark,m,n,m+dx*h/depth-.75,n+h,.25)
      rect(glint,m-.5,n-.5,.5,.25)
    }
    for(let i=0;i<span*.66;i++) {
      const z=r(2,94)/100
      const j=a+z*span,k=b+z*(d-b)+r(1,5)*h/6
      rect(i%3?dark:pale,j,k,r(1,4)/4,.25)
    }
  }
  if(depth<4 || width<4) return
  // A forked joint cuts across the beds. Short runs of quartz follow
  // just one edge of the joint, leaving gaps in the mineral deposit.
  let a=x+width*r(32,68)/100,b=y+(a-x)*slope
  const length=Math.min(depth,18)
  const offset=(depth-length)*r(1,9)/10
  a+=dx*offset/depth
  b+=offset
  for(let i=0;i<5;i++) {
    const c=a+dx*length/depth*.17+width*r(-9,9)/100,d=b+length*.17
    line(dark,a,b,c,d,.5)
    line(i%3===0?glint:pale,a-.25,b,c-.25,d,.25)
    if(i===2) {
      line(dark,c,d,c+width*.18,d+.5,.25)
      line(dark,c+width*.18,d+.5,c+width*.23,d+1,.25)
    }
    a=c
    b=d
  }
}

// Broad, polygonal top above a narrow shaded skirt. Varying the corner
// cut keeps adjacent stones from looking like a row of identical ovals.
export function chip({poly,line,rect},x,y,r,h,face,rim,side='#332e3c',cut=.4) {
  const a=x-r,b=x+r,u=x-r*cut,v=x+r*(.9-cut),top=y-h
  poly(side,a,y,u,top+.25,v,top,b,y,b-.25,y+h*.63,x,y+h,a+.25,y+h*.65)
  poly(face,a,y,u,top,v,top+.25,b,y,x+r*.35,y+h*.38,x-r*.6,y+h*.25)
  line(rim,a,y,u,top,.25)
  line(rim,u,top,x+.25,top,.25)
  if(r>=1.5) {
    poly('#17223555',v,top+.25,b,y,x+r*.35,y+h*.38)
    rect(rim,x-r*.3,y-.25,.5,.25)
  }
}

// Stones embedded in mortar, paving or sand. Keep the shadow offset
// small so these read as grit in the path, not obstacles above it.
export function grit(p,x,y,r,light,dark,face) {
  p.rect(dark,x,y+.25,r+.25,.5)
  p.rect(face,x,y,r,.5)
  p.rect(light,x,y,r*.6,.25)
}

export function flagstone(p,x,y,w,h,seed) {
  const r=random(seed*499+701)
  const cut=r(3,7)/4
  const {rect,poly,line}=p
  poly('#332833a8',x,y,x+cut,y,x+.5,y+.5,x,y+h*.6)
  line('#ffe3b494',x+.5,y+.5,x+cut,y,.25)
  rect('#2b233580',x+w-.75,y+.25,.5,h-.25)
  rect('#211e326b',x+.25,y+h-.5,w-.5,.5)
  const a=x+w*r(3,7)/10
  if(r()) {
    line('#231f3199',a,y,a-.75,y+h*.45,.25)
    line('#231f3199',a-.75,y+h*.45,a+.5,y+h-.25,.25)
    line('#ffeac792',a-.5,y+h*.45,a+.75,y+h-.25,.25)
  }
  for(let i=0;i<w*.62;i++) {
    const u=x+r(2,Math.floor(w*4)-6)/4,v=y+r(1,Math.floor(h*4)-3)/4
    rect('#33233473',u,v,r(1,5)/4,.25)
    rect('#ffe5b780',u+.25,v+.25,.5,.25)
  }
}

// A shallow knot in a board, surrounded by two curving growth rings.
export function knot({line,oval},x,y,r) {
  for(const d of [-1,1]) {
    const c=d<0?'#3219299c':'#ffce8080'
    line(c,x-2*r,y+d*.25,x-r*.5,y+d*r*.48,.25)
    line(c,x-r*.5,y+d*r*.48,x+r*.5,y+d*r*.44,.25)
    line(c,x+r*.5,y+d*r*.44,x+2*r,y,.25)
  }
  oval('#361b2599',x,y,r*.53,r*.25)
  line('#f2b66e9e',x-.25,y,x+r*.5,y,.25)
}
