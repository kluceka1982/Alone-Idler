// Detail brushes work in island coordinates. The stem, insect landing
// point and centre of the petals all use the same moving anchor.
const bloomShades=['#b66826','#a83456','#744387','#778cab']
const bloomRims=['#fff5b4','#ffdad0','#efdaff','#ffffff']

export function flowerHead(p,x,y,season,colour,r=1.75,closed=0) {
  const {oval,rect,line}=p
  const rim=bloomRims[season],shade=bloomShades[season]
  const outer=Math.max(.5,r*(.64-.5*closed))
  const width=Math.max(.5,r*(season===2?.27:.4))
  const petals=[5,7,10,5][season]
  const tilt=closed*r*.4
  oval('#233431',x,y+.25,outer+width,outer*.73+width)
  for(let i=0;i<petals;i++) {
    const angle=(i/petals-.25)*Math.PI*2
    const u=Math.cos(angle),v=Math.sin(angle)
    const a=x+outer*u,b=y+outer*v*.82-tilt
    const depth=width*(.85+.55*closed)
    oval(shade,a,b+.25,width,depth)
    oval(colour,a,b,width-.125,depth-.125)
    if(r>2) line(shade+'93',x,y,a,b,.25)
    rect(rim,a-width*.48,b-depth*.66,width,.25)
  }
  if(closed>.5) {
    for(const d of [-1,1]) {
      line('#467047',x,y+r*.5,x+d*r*.59,y-.25,.5)
      line('#a2b857',x,y+r*.5,x+d*r*.4,y,.25)
    }
    line(rim,x-.25,y-tilt-width,x-.25,y-tilt*.3,.25)
  } else {
    const centre=Math.max(.25,r*(.31-.23*closed))
    oval('#b05220',x,y,centre+.25,centre)
    oval('#ffb537',x,y-.25,centre,centre*.75)
    rect('#fff6a4',x-centre*.65,y-.5,.5,.5)
    if(r>2) for(const [a,b] of [[-.5,.25],[.5,0],[.25,-.75]])
      rect('#fff6bb',x+a,y+b,.25,.25)
  }
}

// Two faces meet along the midrib. Vary the width independently of
// the length for narrow herb leaves and rounder leaves on the vines.
export function leafBlade({poly,line,rect},x,y,u,v,width,green,rim) {
  const d=u<x?-1:1
  const a=x+(u-x)*.54,b=y+(v-y)*.54
  poly('#172f2c',x,y+.5,a-width*d*.3,b-width,u,v,a+width*d*.65,b+width,x,y+.5)
  poly(green,x,y,a-width*d*.3,b-width,u,v,a+width*d*.3,b+.25)
  line(rim,x,y,a,b-.25,.25)
  line(rim,a,b-.25,u,v,.25)
  if(width>=1) {
    line(rim+'a6',a,b,a+d*.5,b-width*.75,.25)
    rect(green,a+d*.25,b+.25,.5,.25)
  }
}

// The grain hangs on alternate sides of the awn. Keep the end of the
// rachis on the wind-bent grass tip, even under the weight of snow.
export function seedHead({line,rect},x,y,lean,stem,light) {
  line(stem,x,y,x+lean,y-2.25,.25)
  for(let j=0;j<4;j++) {
    const d=j%2?1:-1,a=x+lean*j/4,b=y-j*.5
    line(stem,a,b,a+d*.5,b-.5,.5)
    rect(light,a+d*.5,b-.5,.5,.25)
  }
  rect(light,x+lean,y-2.5,.25,.5)
}

export function needles({line,rect},x,y,d,depth,dark,green,light) {
  const tip=x+d*2.75
  line(dark,x,y,tip,y+depth,.5)
  for(let j=0;j<5;j++) {
    const u=x+d*j*.5,v=y+depth*j*.18
    line(j%2?dark:green,u,v,u+d*.5,v+1.5-j*.125,.5)
    line(green,u,v,u+d*1.25,v-.75+j*.125,.5)
    line(light,u,v-.25,u+d,v-.75+j*.125,.25)
  }
  rect(light,tip,y+depth-.25,.5,.25)
}

export function snowCap({rect,line},x,y,side,shade,ice,rim) {
  for(let i=-5;i<=6;i++) {
    const a=x+i*.25,b=y+Math.abs(i)*.125+side*i*.07
    const depth=1.5+.25*Math.cos(i*1.6+x)
    rect(shade,a,b,.25,depth+.5)
    rect(ice,a,b-.25,.25,depth)
    rect(rim,a,b-.25,.25,i<3?.5:.25)
  }
  line(ice,x+side*.75,y+1,x+side,y+2,.25)
  rect(rim,x+side,y+2,.25,.25)
}

// A curled leaf and a folded petal share a spine. The projected width
// narrows as they turn edge-on and flattens once they touch the sea.
export function fallenLeaf({poly,line},x,y,w,rise,fold,colour,autumn) {
  const h=w*fold,mid=x+w*.5,b=y+rise*.5
  const shade=autumn?'#933622':'#bb626c',rim=autumn?'#ffcd68':'#fff7e2'
  poly(shade,x,y,mid,b+h*.3,x+w,y+rise,mid,b-.25)
  if(autumn) {
    poly(colour,x,y,x+w*.16,b-h*.35,mid-.25,b-h*.2,mid,b-h*.46,
      mid+w*.22,b-h*.26,x+w,y+rise,mid+.25,b+.25)
    line(shade,x-.5,y+.5,x,y,.25)
    line(rim,mid,b,mid-.25,b-h*.32,.25)
    line(shade,mid,b,mid+.5,b+h*.21,.25)
  } else {
    poly(colour,x,y,mid,b-h*.38,x+w,y+rise-h*.25,x+w*.82,y+rise,
      x+w,y+rise+h*.18,mid,b+h*.15)
    line(rim,mid,b-h*.34,x+w-.25,y+rise-h*.25,.25)
  }
  line(rim,x,y,mid,b,.25)
  line(rim,mid,b,x+w,y+rise,.25)
}

export const herbs=[
  ['#487043','#a4bc51'],['#396340','#96ab45'],
  ['#854433','#dc8b37'],['#465855','#8da6ae'],
]

export function shrub(p,x,y,season,bend=0,snow=0) {
  const [green,rim]=herbs[season]
  for(let j=-2;j<=2;j++) {
    const height=5.5-Math.abs(j)*.9+Math.sin(j*3.7+x)
    const dx=j*1.65+bend*height*.11
    p.line('#271f27',x,y,x+dx,y-height,.75)
    p.line('#89533a',x,y,x+dx,y-height,.25)
    for(let k=1;k<=4;k++) {
      const u=x+dx*k/4,v=y-height*k/4,d=k%2?-1:1
      if(season===3 && k%2) p.line('#795548',u,v,u+d,v-1,.25)
      else leafBlade(p,u,v,u+d*2,v-1.25,1,green,rim)
      if(k===4 && season===2) {
        p.oval('#9b2729',u,v,.625,.625)
        p.rect('#ffb15e',u-.5,v-.5,.5,.25)
      }
    }
    if(snow && Math.abs(j)<2) {
      const alpha=p.ctx.globalAlpha
      p.ctx.globalAlpha=alpha*snow
      snowCap(p,x+dx+.75,y-height-2,j,'#61839a','#bfd9e4','#f2ffff')
      p.ctx.globalAlpha=alpha
    }
  }
}
