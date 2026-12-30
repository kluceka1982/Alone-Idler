import { detailSurface, random, surface } from './pixels.js'
import { fittings, flowers } from './furnishings.js'
import { binding, ivyLeaf, masonry4, oak, rug4, stud, window4 } from './roomMaterials4.js'
import { deskJoinery, enamel, ironwork, plaid, ropeAndMap, seaChart } from './study4.js'
import { inset } from './roomArt.js'
import { deskDetail } from './detail.js'
import { clearsDesk } from './detail4.js'
import { contact } from './lighting.js'

const ink='#100f19', edge='#e3a65c', brass='#a45b25', cream='#ffe59b'
const wood='#643421'

export function roomLayout(w,h) {
  const narrow=w<410
  const floor=h-25, desk=floor-76
  const left=narrow?76:Math.round(w*0.26)
  const right=w-(narrow?24:Math.round(w*0.14))
  const chair=left+Math.round((right-left)*0.25)
  const pane={
    x:narrow?54:left+3, y:narrow?Math.min(66,h-252):27,
    width:narrow?w-109:Math.round(w*0.42), bottom:desk-27,
  }
  pane.height=pane.bottom-pane.y
  pane.cols=narrow?3:7
  pane.rows=Math.max(3,Math.round(pane.height/53))
  const stove=narrow?36:Math.round(w*0.121)
  // Keep the inkwell clear of the lamp. The armillary takes another 26
  // pixels on the wide desk, before the bottle, shell and second cup.
  const lamp=right-Math.min(87,Math.max(narrow?44:70,Math.round((right-left)*0.2)))
  const book=Math.min(chair+49,lamp-51)
  const scope=pane.x+Math.round(pane.width*0.23)
  const mapX=pane.x+pane.width+12
  const chart={x:mapX,y:desk-104,w:Math.min(w<530?62:80,w-mapX-7),h:narrow?55:64}
  const station={x:right-44,y:floor-36}
  // In landscape the clock sits over the top shelf. Park the gramophone
  // beside the schooner, or one shelf below it on a narrow wall.
  const low=h<350
  // Store the easel on a shelf in portrait and beside the workbench in landscape.
  const easelX=narrow?pane.x-26:station.x-56
  const easelY=narrow?floor-(low?195:232):floor
  return {w,h,narrow,pane,chart,station,second:right-9,desk,floor,stove,chair,book,left,right,lamp,scope,tea:left+14,
    playerX:pane.x-(low && !narrow?Math.min(pane.x-42,Math.max(74,Math.round(w*.12))):26),playerY:floor-(low?(narrow?121:158):195),
    easelX,easelY}
}

function local(p,x,y,draw) {
  p.ctx.save()
  p.ctx.translate(x*(p.density??1),y*(p.density??1))
  draw(p)
  p.ctx.restore()
}

export function plank(p,x,y,w,h) {
  if(p.density===4) return oak(p,x,y,w,h)
  const {rect}=p
  rect(ink,x-1,y-1,w+2,h+3)
  rect(wood,x,y,w,h)
  rect('#b57143',x,y,w,2)
  rect('#e8ac63',x,y,w,1)
  rect('#382028',x,y+h-2,w,2)
  for(let i=3;i<w-6;i+=13) {
    rect('#351d22',x+i,y+2,8,1)
    rect('#8c492a',x+i+5,y+h-3,4)
  }
}

export function masonry(p,l,rand,lights) {
  if(p.density===4) return masonry4(p,l,rand,lights)
  const {w,h,floor}=l
  const {rect,line,poly}=p
  rect(ink,0,0,w,h)
  for(let row=0;row<floor;row+=16) {
    for(let x=-rand(0,27);x<w;) {
      const width=rand(20,34)
      rect('#1b1b2a',x,row,width-1,15)
      rect(['#41424c','#353947','#2e3341','#4b4b54'][rand(0,3)],x+1,row+1,width-3,13)
      rect('#61606a',x+2,row+1,width-6)
      rect('#252534',x+1,row+12,width-4,2)
      const rim=x<w/2?x+width-4:x+1
      rect('#896649',rim,row+3,2,9)
      for(let j=0;j<20;j++) {
        const a=x+rand(2,width-5), b=row+rand(1,12)
        rect(rand()?'#090f2148':'#d99b6d45',a,b,rand(1,3),rand(1,2))
        if(j%6===0) rect('#e8ac677e',rim+rand(-2,1),b,rand(1,2),2)
      }
      rect('#121725',x+1,row+1,rand(1,4),2)
      rect('#171c29',x+width-5,row+11,3,rand(1,4))
      x+=width
    }
  }
  rect(p.gradient(0,floor,[[0,'#080c19a0'],[0.4,'#10142710'],[1,'#09081589']]),0,0,w,floor)
  for(const [x,y,r] of lights) {
    p.glow(x,y,r,'#e795464c')
  }
  for(let i=0;i<4;i++) {
    const x=(i+1)*w/5
    const start=x+(x-w/2)*0.17
    poly(ink,start-8,0,x-8,20,x+9,20,start+9,0)
    for(let j=-6;j<=5;j++) line(['#75452d','#472c27','#9b6440'][(j+6)%3],start+j,0,x+j,17)
    line('#df9956',start-7,0,x-7,17)
  }
  for(let x=0;x<w;x+=3) {
    const y=15-Math.round(13*((x-w/2)/(w/2))**2)
    rect(ink,x,y,3,7)
    rect('#58352a',x,y,3,4)
    rect('#98572e',x,y+3,3)
  }
  rect('#342129',0,floor-12,w,h)
  for(let x=-50;x<w+50;x+=24) {
    const dx=Math.round((x-w/2)*0.24)
    poly('#59352e',x,floor-11,x+23,floor-11,x+dx+27,h,x+dx,h)
    line('#a3643e',x,floor-11,x+dx,h)
    for(let i=0;i<9;i++) {
      const a=rand(0,24), b=rand(0,21)
      line('#2c1e2b88',x+b+dx*a/36,floor-11+a,x+b+dx*(a+9)/36,floor-2+a)
    }
  }
}

function walls(p,l,rand,blue,lit) {
  const {w,floor,pane}=l
  const lights=[[l.stove,floor-60,112]]
  if(lit) lights.push([l.lamp,l.desk-33,125])
  masonry(p,l,rand,lights)
  const {rect,line,poly}=p
  const rug=Math.round(w*0.23)
  if(p.density===4) {
    rug4(p,w/2,floor-4,w/2-rug,31,blue)
    p.oval('#080c1988',l.chair,floor+7,36,6)
    p.oval('#080b19a4',w/2,floor-5,Math.round((l.right-l.left)/2),8)
    for(const x of [l.left+14,l.right-12,l.right-70]) contact(p,x,floor,8)
    for(const x of [l.chair-20,l.chair+20]) contact(p,x,l.desk+91,7)
    contact(p,l.stove,floor+11,37)
    if(!l.narrow) contact(p,l.left-18,floor,15)
    return window4(p,pane)
  }
  const border=blue?['#101427','#e4ba70','#263655','#618998','#152239']:['#120f19','#c1864d','#59242b','#9c5330','#241421']
  const weave=blue?['#305074','#638999']:['#76332c','#ad6437']
  const pattern=blue?['#c8d3b9','#365d85','#101c37','#f5cd79']:['#a86644','#742b28','#301c2c','#c98448']
  for(let i=0;i<31;i++) {
    const x=rug-Math.floor(i/2)
    rect(border[Math.min(i,4)],x,floor-4+i,w-x*2)
    if(i>4) {
      for(let j=x+5;j<w-x-4;j+=6) rect(weave[(i+j)%3?0:1],j,floor-4+i,3)
    }
  }
  for(let x=rug+20;x<w-rug-12;x+=45) {
    for(const [i,r] of [17,14,9,5].entries()) {
      const c=pattern[i]
      poly(c,x-r,floor+11,x,floor+11-r/2,x+r,floor+11,x,floor+11+r/2)
    }
    for(let i=-12;i<=12;i+=4) {
      rect(pattern[0],x+i,floor+3+Math.abs(i)/2,2)
      rect(pattern[0],x+i,floor+19-Math.abs(i)/2,2)
    }
  }
  for(let i=0;i<28;i+=2) for(const side of [-1,1]) {
    const x=side<0?rug-i/2:w-rug+i/2
    line('#b1845a',x,floor-4+i,x+side*5,floor-3+i)
  }
  p.oval('#080c1988',l.chair,floor+7,36,6)
  p.oval('#080b19a4',w/2,floor-5,Math.round((l.right-l.left)/2),8)
  windowFrame(p,pane,rand)
}

export function windowFrame(p,pane,rand) {
  if(p.density===4) return window4(p,pane)
  const {rect}=p
  const {x,y,width,height,bottom}=pane
  rect(ink,x-6,y-6,width+12,height+12)
  rect('#5b4035',x-4,y-4,width+8,height+8)
  rect('#271b22',x-2,y-2,width+4,height+4)
  for(let k=0;k<height;k+=4) {
    rect('#b78350',x-5,y+k,1,rand(1,5))
    rect('#8c684d',x+width+3,y+k,1,rand(1,5))
  }
  p.ctx.clearRect(x,y,width,height)
  const cols=pane.cols
  for(let i=1;i<cols;i++) {
    const a=x+Math.round(i*width/cols)
    rect(ink,a-2,y,i%3===0?5:3,height)
    rect('#986345',a-2,y,1,height)
    rect('#5d7186',a,y,1,height)
    if(i%3===0) rect('#835339',a+1,y,1,height)
    for(let j=0;j<height;j+=12) rect('#d89258',a-2,y+j,1,rand(1,3))
  }
  const rows=pane.rows
  for(let i=1;i<rows;i++) {
    const top=y+Math.round(i*height/rows)
    rect('#171923',x,top,width,3)
    rect('#8b96a0',x,top,width)
    for(let j=0;j<width;j+=14) rect('#cad6d8',x+j,top,rand(2,7))
  }
  plank(p,x-7,bottom,width+14,6)
}

function shelves(p,l,rand) {
  const {rect,line,oval}=p
  const right=l.pane.x-10, left=l.narrow?1:26
  const low=l.floor-119
  for(let y=low;y>47;y-=37) {
    rect('#14121f',left,y-36,right-left,36)
    for(let x=left+4;x<right-8;x+=7) {
      const h=rand(17,29)
      if(p.density===4) {
        binding(p,x,y,7,h,rand(0,5))
        continue
      }
      rect(ink,x-1,y-h-1,8,h+1)
      rect(['#6e2922','#47303c','#284344','#813c26'][rand(0,3)],x,y-h,6,h)
      rect('#e58a4066',x,y-h,1,h)
      rect('#120e2077',x+4,y-h,2,h)
      for(const a of [y-h+2,y-h+5,y-4]) rect('#cf8b45',x,a,5)
      rect('#e7c585',x+1,y-h+9,3,2)
      rect('#311c25',x+2,y-h+9)
      rect('#fbce82',x+1,y-4,2)
    }
    plank(p,left-2,y,right-left+5,5)
    rect(wood,right-3,y+5,3,7)
  }
  if(!l.narrow) {
    const x=right-16,y=low-38
    rect('#151521',x-17,y-30,34,30)
    for(const i of [-14,0,14]) line(edge,x,y-25,x+i,y-5,2)
    for(let a=-14;a<=14;a++) rect(brass,x+a,y-3-a*a/31,2,3)
    oval(ink,x,y-24,4)
    oval(edge,x,y-24,2)
    if(p.density===4) {
      stud(p,x,y-24,2)
      for(let i=-13;i<=13;i+=1.5) {
        const b=y-4-i*i/31
        line(cream,x+i,b,x+i*1.1,b+2,.5)
      }
      line(cream,x-10,y-12,x+9,y-12,.5)
    }
    for(let i=0;i<4;i++) {
      const top=low-112, x=right-8-i*10
      rect(ink,x-4,top-12,9,13)
      rect('#304241',x-3,top-11,6,11)
      rect('#203033',x-1,top-19,3,10)
      rect(edge,x-2,top-19,5)
      rect('#d7b172',x-3,top-10,1,7)
      if(p.density===4) {
        oval('#355c59',x,top-11,3,2)
        rect('#c4ecce',x-2,top-12,.5,8)
        rect('#799176',x+2,top-10,.5,9)
        rect('#c88642',x-1,top-21,2.5,2)
        rect('#f1c47b',x-1,top-21,2,.5)
        rect('#82bda2',x-.75,top-18,.5,6)
        for(const z of [-17,-14]) rect('#548276',x-1.5,top+z,3.75,.5)
        rect('#171629',x-2,top-9,5,6)
        rect(i%2?'#e4b46a':'#deb888',x-2,top-9,4.5,5.5)
        rect('#fff0ad',x-1.75,top-8.75,4,.5)
        oval(i%2?'#8f3626':'#385149',x,top-7,1)
        rect('#825331',x-1.5,top-5.5,3,.5)
        rect('#90ae94',x-2,top-1.5,4,.5)
      }
    }
  }
  for(let i=0;i<3;i++) {
    let x=right-(l.narrow?21:53)+i*6
    for(let j=0;j<7+i*5;j++) {
      x+=rand(-3,2)
      const y=19+j*4
      const s=j%2?1:-1
      line('#66703a',x,y,x,y+5)
      if(p.density===4) {
        ivyLeaf(p,x,y,s,j)
        ivyLeaf(p,x,y+2,-s,j+1)
        continue
      }
      p.poly('#192528',x,y-1,x+6*s,y-2,x+9*s,y+7,x,y+4)
      p.poly(rand()?'#48542c':'#69703b',x,y,x+5*s,y-1,x+8*s,y+5,x+2*s,y+3)
      line('#b3aa5e',x+s,y,x+5*s,y)
    }
  }
}

export function stove(p,l) {
  const {rect,oval,line,poly}=p
  const {floor,stove:x,narrow}=l
  const top=floor-91
  rect(ink,x-36,0,20,top)
  rect('#282838',x-32,0,11,top)
  rect('#635054',x-23,0,2,top)
  rect('#c78348',x-20,0,1,top)
  rect('#485267',x-33,0,1,top)
  for(let i=10;i<top;i+=46) {
    rect(ink,x-37,i,23,5)
    rect('#4c4648',x-36,i,21)
    rect(edge,x-20,i,4,2)
  }
  local(p,x,top,()=>{
    const rand=random(824)
    const left=narrow?-38:-55
    for(let i=left;i<36;i+=19) {
      rect(ink,i,86,20,16)
      rect('#494049',i,92,18,8)
      rect('#90735e',i,86,18,7)
      rect('#efb776',i,92,17)
      for(let j=0;j<20;j++) rect('#3d314483',i+rand(0,15),rand(86,99),rand(1,3))
    }
    for(const a of [-23,19]) {
      rect(ink,a,72,6,19)
      rect('#985632',a+4,75,1,14)
      rect(ink,a-2,88,10,3)
    }
    rect(ink,-30,0,60,78)
    rect('#32303b',-27,3,55,72)
    rect('#20202b',-25,4,9,69)
    rect('#665455',-15,4,2,69)
    rect('#b67c47',-13,5,1,66)
    rect('#97623d',26,5,1,68)
    for(let i=0;i<145;i++) rect(rand()?'#9aa5ae35':'#13192785',rand(-27,26),rand(4,72),rand(1,3))
    for(let i=-22;i<27;i+=7) {
      oval(ink,i,9,2,3)
      rect('#aa6f45',i-1,7,2)
    }
    for(const y of [0,73]) {
      rect(ink,-34,y,68,6)
      rect('#655152',-33,y+1,65,2)
      rect(edge,-13,y+1,45)
    }
    for(const [r,c] of [[20,ink],[18,'#8e5c40'],[16,ink]]) {
      oval(c,6,29,r,r)
      rect(c,6-r,29,2*r+1,26)
    }
    rect(brass,-13,43,5,3)
    for(const dy of [17,47]) {
      rect(ink,-16,dy,7,5)
      rect('#8d665a',-15,dy+1,5,2)
      rect(edge,-12,dy+1,2)
    }
    oval(ink,6,64,8)
    oval(edge,6,64,7)
    oval('#3b2923',6,64,6)
    for(let i=0;i<8;i++) line(edge,6,64,6+Math.cos(i*Math.PI/4)*6,64+Math.sin(i*Math.PI/4)*6)
    oval(cream,6,64,1)
    // Copper kettle and bail
    oval(ink,1,-11,15,12)
    oval('#9e4823',1,-11,13,10)
    oval('#602c21',-4,-11,7,8)
    rect('#fda84b',-10,-13,1,6)
    oval('#de7729',6,-11,7,9)
    rect('#ffb450',4,-18,3,11)
    rect('#913f22',7,-17,2,10)
    rect('#ffdb78',10,-16,2,9)
    rect('#fff7da',11,-13,1,5)
    line(cream,-7,-18,6,-19)
    rect('#573032',-14,-5,30,4)
    rect(edge,-12,-5,27)
    poly('#bd692a',10,-10,19,-12,25,-20,29,-20,21,-8,12,-7)
    line(cream,19,-12,25,-20)
    rect(ink,-10,-22,22,3)
    rect(edge,-8,-22,18)
    oval(brass,1,-24,3,2)
    if(p.density!==4) for(let i=0;i<16;i++) rect(edge,1+Math.cos(i/5)*12,-17-Math.sin(i/5)*15,2,2)
    rect(wood,-7,-34,17,4)
    if(p.density===4) ironwork(p,top)
    if(!narrow) {
      rect(ink,-50,64,35,34)
      rect('#78402b',-47,68,29,28)
      for(const a of [70,90]) rect('#d48346',-48,a,31,2)
      for(let i=-45;i<-18;i+=4) rect(i<-33?'#532d27':'#99512c',i,73,2,16)
      for(let i=0;i<14;i++) {
        const x=-46+i*2, y=65-Math.round(Math.sin(i/4)*6)+rand(-2,1)
        oval(i%2?'#292232':'#12111a',x,y,4,4)
        rect('#a77c5c',x+1,y-3,2)
      }
      rect('#eea85f',-47,69,28)
      if(p.density===4) {
        for(let i=0;i<=192;i++) {
          const angle=Math.PI*i/192,a=-34+Math.cos(angle)*15,b=78-Math.sin(angle)*25
          oval('#452526',a,b,1.25)
          oval(i%6<3?'#ac6231':'#d18b4b',a,b,.75)
          if(i%6===0) line('#ffd18c',a-.5,b-.75,a+.5,b,.5)
        }
        for(let b=73;b<89;b+=2) for(let a=-46;a<-20;a+=4) {
          const start=a+b%4
          rect('#3d2022',start,b,4,.5)
          rect('#bd7543',start,b+.5,2,.5)
          rect('#391f29',start+3,b+.5,.5,1.5)
        }
        for(const a of [-46,-20]) for(const b of [71,91]) stud(p,a,b,1)
      } else for(let i=0;i<46;i++) rect(edge,-34+Math.cos(i/15)*15,78-Math.sin(i/15)*25,1,2)
    }
  })
}

function chart(p,l,rand) {
  const {rect,poly,line,oval}=p
  const {x:start,y,w,h}=l.chart
  local(p,start,y,()=>{
    rect(ink,-2,-2,w+5,h+6)
    rect('#ce9e69',0,0,w,h)
    rect('#e4bb83',2,2,w-4,h-4)
    for(let a=6;a<w;a+=9) rect('#67452a44',a,1,1,h-2)
    for(let a=6;a<h;a+=9) rect('#67452a44',2,a,w-4)
    for(let i=0;i<7;i++) line('#75462855',w*0.7,h*0.7,rand(1,w-1),rand(0,h-1))
    for(const [t,c] of [[3,'#967244'],[1,'#304151'],[0,'#557276']]) {
      for(let i=0;i<34;i++) {
        const x=w*(0.25+i/68)+Math.sin(i/3)*3
        rect(c,x-t,44-i,3+t*2+Math.floor(Math.sin(i/2)*2),3)
      }
    }
    for(const x of [2,w-3]) for(const y of [2,h-3]) oval(ink,x,y,1)
    if(!l.narrow) {
      oval('#65432c',w-14,h-14,10)
      oval('#eac486',w-14,h-14,9)
      for(let i=0;i<8;i++) line('#603c32',w-14,h-14,w-14+Math.cos(i*0.785)*9,h-14+Math.sin(i*0.785)*9)
      rect('#251e26',-5,31,25,31)
      rect('#edc481',-4,32,23,29)
      poly('#553434',3,56,6,40,9,40,12,56)
      rect(ink,4,39,7,2)
      rect('#876246',1,56,14,2)
      rect('#95442c',5,46,6,4)
      rect('#ffe5a7',7,41,2,3)
      rect('#443c37',2,43,11)
      line('#804630',-1,53,4,52)
      rect('#302c2c',7,52,2,4)
      // Small pinned sketch of a two-masted cutter.
      rect('#4d3327',-8,1,25,24)
      rect('#ecc58b',-7,1,23,22)
      for(const a of [1,9]) {
        rect('#593b32',a,5,1,12)
        poly('#8d6544',a-1,7,a-5,15,a-1,15)
        line('#634735',a,6,a+5,15)
      }
      poly('#543d38',-4,17,14,17,10,20,0,20)
      oval(ink,4,3,1)
      if(p.density===4) {
        line(ink,-4,17,8,6,.25)
        line(ink,8,6,14,17,.25)
        line('#99522f',-5,21,12,21,.5)
        stud(p,4,3,1)
        stud(p,7,34,1)
      }
    }
    if(p.density===4) seaChart(p,w,h)
  })
  for(let x=start+6;x<start+w;x+=16) {
    const top=Math.max(30,y-53)
    line('#b47735',x,top-7,x,top+9,2)
    for(let i=0;i<12;i++) {
      const a=rand(-7,7), end=top+rand(17,36)
      if(p.density===4) {
        line(i%2?'#bb8942':'#846036',x,top+4,x+a,end,.5)
        for(let j=0;j<5;j++) {
          const b=end-j*2.25,u=x+a*(b-top-4)/(end-top-4)
          for(const d of [-1,1]) line(rand()?'#f6c26c':'#bd8543',u,b,u+d,b+1.5,.5)
        }
      } else {
        line('#946333',x,top+4,x+a,end)
        for(let j=0;j<5;j++) rect(rand()?'#dfa550':'#8a6939',x+a+rand(-2,2),end-j*3,2,2)
      }
    }
    rect(edge,x-3,top+4,8,2)
  }
}

function steps(p,l) {
  const {w,h,narrow}=l
  const {rect,line,poly,oval}=p
  const post=w-(narrow?5:13)
  if(!narrow && w>480) {
    const x=w-64
    rect(ink,x-11,64,28,5)
    rect('#9e653c',x-11,64,26)
    rect(edge,x,67,2,11)
    poly(ink,x-4,74,x+5,74,x+16,107,x+11,164,x-10,170,x-15,137,x-8,105)
    poly('#9f4f1b',x,77,x+11,110,x+9,162,x-9,167,x-6,106)
    poly('#da8320',x,78,x-4,116,x-10,164,x-13,147)
    poly('#f5ae39',x-1,86,x-4,111,x-10,151,x-7,112)
    poly('#482922',x,93,x+7,107,x+3,131,x+3,157,x-2,146)
    poly('#d78625',x,76,x+12,101,x+9,104,x+2,91)
    line('#ffcf6a',x-2,79,x-6,105,2)
    line('#854427',x-9,128,x-6,151)
    line('#ffd169',x-10,164,x-5,163)
    rect(ink,x-2,110,2,41)
    if(p.density===4) {
      poly('#c46a19',x,79,x+7,96,x+10,102,x+4,98,x-2,90,x-8,103,x-6,92)
      line('#ffcf6a',x-8,103,x-2,90,.75)
      line('#f1a82d',x-2,90,x+8,102,.75)
      for(let i=0;i<4;i++) {
        line('#f1a23e',x+6+i,109,x+5+i,158,.5)
        stud(p,x-3,110+i*11,.75)
      }
      for(let i=0;i<2;i++) line('#eb9037',x-7,161+i*1.5,x+8,156+i*1.5,.5)
      plank(p,x-11,64,26,4)
      for(const d of [-7,1,9]) stud(p,x+d,66,1.25)
      line(brass,x+.75,68,x+.75,74,1)
      for(let j=0;j<20;j++) {
        line('#fcca6b',x-7+j*.25,158-j*2.5,x-6.75+j*.25,157-j*2.5,.5)
        line('#9a4f24',x+8,109+j*2.5,x+8,110+j*2.5,.5)
      }
      poly('#79351d',x-9,134,x-3,133,x-4,145,x-10,146)
      poly('#bc6020',x-8.5,135,x-4,134,x-5,144,x-9,145)
      line('#ffd779',x-9,134,x-3,133,.75)
      stud(p,x-6.25,136,1)
    }
  }
  rect(ink,post-5,0,16,h)
  rect('#363346',post-3,0,5,h)
  rect('#b37539',post-3,0,1,h)
  const radius=narrow?13:Math.min(50,Math.round(w*0.1))
  const rail=i=>post-Math.round(radius*Math.cos(i*0.38))
  for(let i=0;i<Math.ceil(h/18);i++) {
    const y=h-i*18, x=rail(i)
    if(x<post) {
      poly(ink,x-4,y-3,post,y-10,w,y-8,w,y+5,x-4,y+3)
      poly('#434353',x-3,y-3,post,y-9,w,y-7,w,y-3,x-3,y)
      line(edge,x-3,y-3,post,y-9)
      line('#895936',x-3,y,w,y-3)
      if(p.density===4) {
        line('#ffd18c',x-3,y-3,post,y-9,.5)
        line('#a09989',x-2,y-2,post,y-7,.5)
        line('#754732',x-3,y+1,w,y-2,.5)
        line('#c4ac8688',x-2,y-.5,w-1,y-3.5,.25)
        line('#202031',x-2,y-.25,post,y-4,.25)
        for(let a=x;a<post-2;a+=4) {
          const b=y-2-5*(a-x)/(post-x)
          line('#171b2a',a,b,a+1,b+1,.5)
          rect('#c7a687',a+.25,b,.75,.25)
          rect('#e7c89273',a+1.5,b-.25,1.5,.25)
        }
      }
      for(let j=x+4;j<post-5;j+=6) {
        const a=y+4-Math.round(3*(j-x)/radius)
        rect('#272a37',j-3,a,7,9)
        oval(ink,j,a+4,2,3)
        rect('#9b7655',j-2,a+1,2)
        if(p.density===4) {
          rect('#a87850',j-1,a+7,2,.5)
          stud(p,j-2.5,a+1,.5)
        }
      }
      rect(ink,x-2,y-54,5,52)
      rect('#525764',x-1,y-53,2,48)
      rect(edge,x-2,y-52,1,46)
      for(const a of [-44,-12]) {
        oval(ink,x,y+a,3,3)
        rect('#98633b',x-3,y+a,5)
        rect(cream,x-2,y+a,2)
      }
    }
    const next=rail(i+1)
    line(ink,x-2,y-53,next-2,y-71,6)
    line('#4f4850',x-2,y-53,next-2,y-71,3)
    line(edge,x-2,y-53,next-2,y-71)
    if(p.density===4) {
      line(cream,x-2,y-53,next-2,y-71,.5)
      line('#8d715c',x,y-51,next,y-69,.5)
      rect('#495061',post-1,y-22,2,15)
      rect('#b58653',post+1,y-22,.5,15)
      for(const a of [-4,6]) stud(p,post+a,y-4,.75)
    }
    rect(ink,post-6,y-7,17,6)
    rect('#67524e',post-6,y-7,15)
    rect(edge,post-6,y-7,3)
  }
}

export function study(l,workshop,p=surface(l.w,l.h),action,stage,lit=true) {
  const rand=random(1893)
  walls(p,l,rand,workshop?.pieces.rug?.shown,lit)
  shelves(p,l,rand)
  chart(p,l,rand)
  stove(p,l)
  const {pane}=l
  if(workshop?.pieces.flowers?.shown && !workshop.pieces.curtains?.shown) flowers(p,pane.x+pane.width-21,pane.bottom)
  furniture(p,l,rand,workshop,stage)
  // Keep the actual silhouettes for anything moving between the desk and window.
  if(p.density===4) {
    deskItems(p,l,rand,action)
    p.deskMask=deskDetail(l,action)
    inset(p,p.deskMask)
  } else {
    const items=detailSurface(l.left-2,l.desk-55,l.right-l.left+4,70,1)
    items.ctx.translate(-items.x,-items.y)
    deskItems(items,l,rand,action)
    p.ctx.drawImage(items.canvas,items.x,items.y)
    p.deskMask=items
  }
  // Keep the shawl in front of the desk even when nobody occupies the chair.
  local(p,l.chair,l.desk,()=>chairBack(p))
  steps(p,l)
  if(workshop) fittings(p,l,workshop,action)
  return p
}

function armillary({rect,line,oval,density},x,y) {
  oval(ink,x,y,14,3)
  oval(brass,x,y-1,12,2)
  rect(cream,x-8,y-2,12)
  rect(ink,x-3,y-10,7,9)
  rect(edge,x-2,y-9,3,7)
  const top=y-21
  for(const [a,b,angle] of [[12,12,0],[6,12,0.42],[13,4,-0.27],[2,12,0.42]]) {
    const ring=[]
    const n=density===4?240:80
    for(let i=0;i<n;i++) {
      const u=a*Math.cos(i*Math.PI/(n/2)), v=b*Math.sin(i*Math.PI/(n/2))
      const tx=x+u*Math.cos(angle)-v*Math.sin(angle)
      const ty=top+u*Math.sin(angle)+v*Math.cos(angle)
      if(density===4) rect(ink,tx-.5,ty-.5,1.75,1.75)
      else rect(ink,tx-1,ty-1,3,3)
      ring.push([tx,ty])
    }
    for(const [tx,ty] of ring) {
      if(density===4) rect(tx<x?cream:edge,tx,ty,.75,.75)
      else rect(tx<x?cream:edge,tx,ty)
    }
  }
  line('#ffe092',x-7,top+14,x+7,top-14)
  oval(edge,x,top,2)
}

function fishingNet({rect,oval,line,density},x,y) {
  // A glass float in knotted twine next to the wicker basket.
  oval(ink,x,y-13,11,15)
  oval('#233744',x,y-13,9,13)
  oval('#395465',x-3,y-16,5,8)
  rect('#c7d7bf',x-5,y-21,2,5)
  rect(ink,x-4,y-32,9,9)
  rect('#3a5054',x-3,y-30,7,5)
  rect('#d1bd86',x-4,y-32,9)
  if(density===4) {
    rect('#91c7c1',x-2,y-30,.75,5)
    oval('#cfe7c9',x-4,y-22,1.25,.75)
    for(let j=0;j<7;j++) for(let i=0;i<10;i++) {
      const a=x-43+i*3+j*1.5,b=y-36-Math.sin(Math.PI*i/10)*7+j*2.5
      for(const d of [-1,1]) {
        const c=b+2.5-2*d*Math.cos(Math.PI*i/10)
        line(d===1?'#e7be81':'#976443',a,b,a+1.5+3*d,c,.5)
      }
      rect('#f1c47f',a,b,.75,.75)
    }
    for(let i=-9;i<9;i+=4.5) for(let j=-24;j<-5;j+=5) {
      line('#ffc376',x+i,y+j,x+i+4.5,y+j+5,.5)
      line('#af6637',x+i,y+j+5,x+i+4.5,y+j,.5)
      oval('#edb878',x+i,y+j,.65)
    }
    return
  }
  for(let i=0;i<3;i++) {
    const top=y-24+i*7
    for(let a=-9;a<9;a+=6) {
      line('#c58548',x+a,top,x+a+6,top+7)
      line('#dca765',x+a,top+7,x+a+6,top)
    }
  }
  for(let i=0;i<7;i++) {
    const top=y-42+Math.round(Math.abs(i-3)*1.5)
    line('#ab845c',x-42+i*4,top,x-25+i*3,y-27+i)
    line('#88654a',x-44+i*4,y-28,x-28+i*3,top+3)
  }
}

function furniture(p,l,rand,workshop,stage) {
  const {left,right,desk,floor,chair,book,scope,pane,narrow}=l
  const {rect,poly,oval,line}=p
  // Telescope on the sill.
  local(p,scope,pane.bottom,()=>{
    rect(ink,-20,-7,42,8)
    rect('#794528',-19,-6,39,5)
    rect('#f1b86d',-19,-6,38)
    for(const x of [-18,-11,11,17]) {
      rect(ink,x-1,-9,5,10)
      rect(brass,x,-8,3,8)
      rect(cream,x,-8,1,6)
    }
    rect('#5b8190',20,-6,2,5)
  })
  // Table, turned legs and drawer pulls.
  for(const x of [left+10,right-16,right-74]) {
    rect(ink,x-2,desk+2,12,74)
    rect(wood,x,desk+2,8,72)
    rect('#b77041',x,desk+2,2,70)
    for(let j=0;j<20;j++) rect('#3a2024',x+rand(2,7),desk+rand(27,65),1,rand(1,5))
    for(const dy of [22,30,51,61]) {
      oval(ink,x+4,desk+dy,6,3)
      rect('#91532f',x,desk+dy-2,9,2)
      rect(edge,x,desk+dy-2,3)
    }
  }
  rect(ink,left+3,desk+5,right-left-7,22)
  for(let i=0;i<right-left;i++) rect('#301e22',left+rand(3,right-left-13),desk+rand(9,24),rand(2,10))
  for(const x of [left+17,book+10]) {
    rect('#48272a',x,desk+8,34,16)
    rect('#78402b',x+2,desk+10,30,12)
    for(let j=0;j<21;j++) rect('#432527',x+rand(2,25),desk+rand(11,21),rand(1,6))
    oval(ink,x+17,desk+16,6,4)
    oval(brass,x+17,desk+15,5,3)
    rect(cream,x+15,desk+13,5)
  }
  plank(p,left,desk,right-left,7)
  for(let x=left;x<right;x+=4) {
    rect('#301b21',x,desk+rand(2,5),rand(1,3))
    if(!rand(0,4)) rect('#eeb878',x,desk+1,2)
  }
  // Reed basket and a ball of wool.
  if(p.density===4) deskJoinery(p,l)
  if(!workshop && !stage) {
    const basket=right-44
    rect(ink,basket-19,floor-28,38,28)
    for(let y=0;y<8;y++) for(let i=0;i<6;i++) {
      rect('#865033',basket-17+i*5+y%2*2,floor-26+y*3,5,2)
      rect('#c78948',basket-17+i*5+y%2*2,floor-26+y*3,3)
    }
    oval(ink,basket,floor-29,19,4)
    oval('#823536',basket+5,floor-31,7,6)
    for(let i=-1;i<=1;i++) line('#d7825b',basket+1+i*3,floor-34,basket+7+i*3,floor-28)
    for(let i=-17;i<18;i+=6) rect('#482723',basket+i,floor-26,1,24)
    if(!narrow) fishingNet(p,basket+26,floor)
  }
  if(!narrow) {
    // A coil of rope on the barrel beside the stove.
    const bx=left-18
    rect(ink,bx-14,floor-58,28,58)
    for(let i=-12;i<=12;i+=4) {
      rect(i<3?'#713c22':'#43262a',bx+i,floor-56,3,54)
      rect('#99562e',bx+i,floor-56,1,54)
    }
    for(const dy of [-52,-33,-9]) {
      rect('#171923',bx-14,floor+dy,30,5)
      rect('#735753',bx-13,floor+dy,25)
      for(let j=-11;j<11;j+=5) rect(edge,bx+j,floor+dy+1)
    }
    for(let j=0;j<4;j++) {
      oval('#402626',bx,floor-56-j*3,15-j,3)
      oval('#b97940',bx,floor-57-j*3,14-j,2)
      rect('#e7ab60',bx-9,floor-58-j*3,10)
    }
    for(let dy=-66;dy<-10;dy+=3) {
      const x=bx+7+Math.sin(dy/16)*3
      rect('#492623',x,floor+dy,5,4)
      rect('#b3743b',x+1,floor+dy,3,3)
      rect('#ffc775',x+2,floor+dy,2)
    }
  }
  // Spindle chair and checked blanket.
  local(p,chair,desk,()=>{
    for(const x of [-16,13]) {
      line(ink,x,45,x*1.4,87,5)
      line('#a5683a',x,45,x*1.4,87)
      for(const a of [51,64,78,83]) {
        const b=x+(a-45)*x*0.01
        oval(ink,b,a,4,2)
        rect(edge,b-2,a-1,3)
      }
    }
    line(edge,-19,73,18,73)
    plank(p,-22,43,46,6)
  })
}

export function chairBack(p) {
    const {line,rect,oval}=p
    for(let i=0;i<6;i++) {
      const x=-23+i*7
      line(ink,x,-9,x+5,43,4)
      line('#a46637',x+1,-9,x+6,43)
      if(p.density===4) {
        line('#dc9856',x+1,-9,x+6,43,.5)
        line('#592a22',x+2.5,-9,x+7.5,43,.75)
      }
      for(const j of [3,20,37]) {
        oval('#382025',x+2+j/10,j,3,2)
        rect(edge,x+j/10,j-1,3)
      }
    }
    const step=p.density===4 ? .25 : 1
    for(let i=-26;i<=16;i+=step) {
      const y=-12+step*Math.round(((i+6)/7)**2/step)
      rect(ink,i,y,step,6)
      rect('#9e542d',i,y+1,step,3)
      rect(edge,i,y+1,step,p.density===4 ? .5 : 1)
    }
    if(p.density===4) return plaid(p)
    for(let i=0;i<18;i++) {
      const len=61+Math.round(Math.sin(i/3)*3)
      for(let j=0;j<len;j++) {
        const stripe=i%9<3, cross=j%17<6
        const a=i-28-Math.floor(j/13)
        rect(stripe?(cross?'#ebbc85':'#b4896a'):(cross?'#a4674d':'#7a2c31'),a,j-11)
        if((i+j)%5===0) rect('#37213966',a,j-11)
        if(i%9===6 && j%17<14) rect('#f1bd836e',a,j-11)
      }
      if(i%2===0) rect('#d7a268',i-32,len-11,1,6)
    }
}

function deskItems(p,l,rand,action) {
  const {lamp,desk,narrow,tea,right,book}=l
  const {oval,rect,line,poly}=p
  // Brass oil lamp.
  if(p.density!==4) local(p,lamp,desk-4,()=>{
    oval(ink,0,0,13,3)
    oval(brass,0,-1,11,2)
    rect(edge,-8,-2,15)
    rect(brass,-2,-18,5,16)
    oval(ink,0,-14,11,6)
    oval('#915321',0,-15,10,5)
    oval('#522d1d',-3,-15,6,4)
    rect('#ffd478',-8,-17,1,4)
    rect('#ffc566',-2,-10,2,7)
    rect('#3e2921',-5,-8,11,2)
    rect(edge,-4,-8,6)
    rect(cream,3,-18,3,6)
    rect(edge,-10,-20,21,2)
    for(const sign of [-1,1]) {
      const shape=[[4,-48],[4,-39],[9,-29],[7,-21]]
      for(let i=1;i<shape.length;i++) {
        const [x,y]=shape[i-1],[a,b]=shape[i]
        line('#fce0a4',x*sign,y,a*sign,b)
      }
    }
    rect(cream,-5,-48,11)
    rect(ink,-7,-22,15,2)
  })
  if(!narrow) {
    armillary(p,lamp+26,desk-3)
    for(let i=0;i<4;i++) {
      rect(ink,tea+11,desk-5-i*5,25,5)
      rect('#c19166',tea+13,desk-4-i*5,22,3)
      rect(i%2?'#842f26':'#364245',tea+10,desk-5-i*5,26)
    }
    local(p,right-36,desk,()=>{
      poly(ink,-32,-1,-21,-17,30,-16,20,4)
      poly('#ebc589',-30,-2,-20,-16,28,-15,19,2)
      for(let i=-20;i<28;i+=7) line('#956d4a',i,-15,i-9,0)
      if(p.density===4) {
        for(let i=0;i<29;i+=.25) {
          const b=-7-i*.16+Math.sin(i/2)*1.3
          rect('#394658',i-15,b,.25,1.25)
          rect('#8caca9',i-15,b+.25,.25,.5)
        }
      } else for(let i=0;i<29;i++) rect('#394658',i-15,-7-i*0.16+Math.sin(i/2)*1.3,2,2)
      line(ink,8,1,23,-14,2)
      line(edge,9,1,24,-14)
    })
  }
  // Blue enamel cup.
  if(p.density===4) {
    if(!narrow) ropeAndMap(p,l)
    if(action!=='tea') enamel(p,tea,desk,-1)
    return
  }
  if(action!=='tea') {
    oval(ink,tea-8,desk-8,5,5)
    oval('#987058',tea-8,desk-8,3,3)
    rect(ink,tea-6,desk-14,13,14)
    rect('#26395a',tea-5,desk-12,11,11)
    rect('#84a8b7',tea+4,desk-12,1,10)
    oval(cream,tea,desk-14,7,2)
    oval('#632e1d',tea,desk-14,5,1)
  }
  // Open log and quill.
  if(clearsDesk(action)) return
  local(p,book,desk,()=>{
    rect('#842323',0,0,2,13)
    for(const sign of [-1,1]) {
      poly(ink,0,1,sign*27,1,sign*22,-17,0,-16)
      poly('#ddad73',0,-1,sign*25,-1,sign*20,-17,sign*7,-18,0,-15)
      poly('#ffe1a3',0,-3,sign*24,-3,sign*20,-17,sign*6,-18,0,-15)
      for(let i=0;i<5;i++) {
        const a=sign*rand(14,19)
        line('#965737',sign*3,-5-i*2,a,-6-i*2)
        rect('#f6d292',sign*rand(6,13),-6-i*2,2)
      }
    }
    if(action==='write') return
    rect('#091421',27,-11,12,11)
    rect('#3d3843',28,-9,4,8)
    rect('#dfad68',28,-7,1,5)
    rect(edge,29,-11,8,2)
    rect(cream,28,-1,11)
    poly('#fae3af',32,-10,34,-23,45,-34,41,-21)
    line('#654232',33,-10,44,-32)
    for(let i=0;i<6;i++) line('#b59061',34+i,-16-2*i,35+i,-14-2*i)
  })
}
