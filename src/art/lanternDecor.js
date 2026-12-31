import { brushes, sailcloth } from './lanternProps.js'
import { halo } from './fresnel.js'
import { random } from '../random.js'

// Coordinates share an 800-wide drawing board with the horizon at 195.
// A crop isolates each item for both the workshop and the room. Rasterise
// once so the stitching, grain and metalwork need no per-frame path work.
const bounds={
  grain:[0,260,800,171], wovenMat:[238,342,324,80], frame:[0,0,800,290],
  towerClock:[604,85,42,44], barometer:[154,85,42,44],
  towerHat:[42,72,54,67], towerHerbs:[726,65,28,63],
  towerIvy:[0,68,46,83], towerWeights:[36,68,12,93], towerChains:[171,34,161,45],
  chartDesk:[0,230,207,101], deskChart:[73,231,84,34], deskJournal:[43,234,51,36],
  deskLamp:[14,198,40,50], deskQuill:[145,207,26,45], deskCompass:[35,246,21,15],
  chartCase:[0,248,32,74], towerRug:[506,291,178,54], towerChair:[534,195,132,137],
  towerThrow:[600,200,56,120], towerShelf:[691,236,109,82], towerShip:[702,192,50,51],
  towerPhoto:[745,215,23,29], towerJug:[757,189,43,54],
  teaTable:[640,259,80,70], teaLight:[676,224,28,51], towerBooks:[662,288,39,26],
  towerCup:[651,255,28,25], towerBasket:[660,329,116,54], towerYarn:[728,333,52,37],
  towerTools:[0,301,96,79], coil:[8,359,97,48], slippers:[555,331,54,39],
  polishingRoll:[482,286,56,39], stairLight:[145,348,42,38],
}

const sprites=new Map()
function sprite(key,lit=true) {
  const id=lit?key:key+'Dark'
  if(!sprites.has(id)) {
    const [x,y,w,h]=bounds[key]
    const canvas=document.createElement('canvas')
    canvas.width=w*2
    canvas.height=h*2
    const ctx=canvas.getContext('2d')
    ctx.scale(2,2)
    ctx.translate(-x,-y)
    paint(ctx,key,lit)
    sprites.set(id,canvas)
  }
  return sprites.get(id)
}

export function drawDetail(ctx,key,lit=true) {
  ctx.drawImage(sprite(key,lit),...bounds[key])
}

export function detailIcon(ctx,key,density) {
  if(!Object.hasOwn(bounds,key)) return false
  const [,,w,h]=bounds[key]
  const scale=Math.min(34/w,30/h)*density
  ctx.drawImage(sprite(key),18*density-w*scale/2,16*density-h*scale/2,w*scale,h*scale)
  return true
}

function paint(c,key,lit) {
  const {path:L,oval:E,box:B,metal:M}=brushes(c)
  const P=(col,...v)=>L(col,0,...v)
  const rand=random(847), pick=a=>a[rand(0,a.length-1)]
  const ink='#190f22',dark='#351c27',mah='#60302a',oak='#9c5030',honey='#df8e45',gold='#ffd379',milk='#ffedb5',sea='#2f6763'
  const {sin,cos,PI}=Math,T=2*PI
  const at=(x,y,fn,s=1,t=s)=>{c.save();c.translate(x,y);c.scale(s,t);fn();c.restore()}
  const grad=(x,y,w,h,...cols)=>{
    const g=c.createLinearGradient(x,y,x+w,y+h)
    cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
    return g
  }
  function stud(x,y,r=1.35){
    E(ink,x,y+.5,r+.55);E('#a1582e',x,y,r);E(gold,x-.3*r,y-.38*r,r*.59)
    if(r>1.55)L(mah,.55,x-.6*r,y+.45*r,x+.6*r,y-.45*r)
  }
  function sparkle(x,y,r=2){
    L('#ffe797a3',.6,x-r,y,x+r,y);L('#ffeca4ac',.7,x,y-r*1.6,x,y+r*1.6);E('#ffffd6',x,y,.8)
  }
  function timber(x,y,w,h,base=oak,n=18){
    B(ink,x-1,y-1,w+2,h+2)
    B(grad(x,y,0,h,base,mah,dark),x,y,w,h)
    B(honey,x,y,w,.9)
    for(let i=0;i<n;i++)B(i%2?'#ffcd8044':'#260f2080',x+rand(0,w*.7),y+rand(2,h-1),rand(1,w*.26),.55)
  }
  function braid(x,y,a,b,r){
    L(ink,r+1.6,x,y,a,b);L('#935333',r,x,y,a,b)
    const n=Math.hypot(a-x,b-y),dx=(a-x)/n,dy=(b-y)/n
    for(let i=0;i<n-1;i+=2.35){
      const p=x+i*dx,q=y+i*dy
      L('#edb963',1.25,p-dy*r*.4,q+dx*r*.4,p+dy*r*.4+1.35*dx,q-dx*r*.4+1.35*dy)
      B('#ffe3a3',p-.55,q-.5,.8,.8)
    }
  }
  function ring(col,x,y,a,b,width=1,start=0,end=T){
    c.beginPath();c.ellipse(x,y,a,b,0,start,end);c.lineWidth=width;c.strokeStyle=col;c.stroke()
  }
  function diamond(x,y,a,b,col){P(col,x-a,y,x,y-b,x+a,y,x,y+b)}
  if(key==='grain') {
    // Grain converges along the joints of the existing floor.
    for(let i=0;i<1750;i++){
      const x=rand(0,800),y=rand(265,426),d=(x-400)/(y-82),l=rand(1,13)
      L(pick(['#160a1e51','#ffe69434','#ed944532']),rand(3,8)/10,x,y,x+d*l*.5+.45,y+l*.5,x+d*l,y+l)
    }
    for(let i=0;i<32;i++){
      const x=rand(0,800),y=rand(285,429)
      L('#ffcd8b59',.6,x,y,x+rand(-9,8),y-3,x+rand(3,10),y-4)
    }
    return
  }
  if(key==='wovenMat') {
    // Perspective-woven Kilim with a stepped compass rose.
    for(let y=0;y<70;y++){
      const half=117+y*.43
      for(const d of [-1,1]){
        const x=400+half*d
        L(y%2?'#8f422c':'#f6c68b',1.15,x,347+y,x+d*rand(5,9),347+y+.32)
      }
    }
    for(const [i,col] of [ink,'#9b462e','#f5b657','#783328','#18333c','#e4bc75','#214651','#327073','#122f3a','#bd5730','#e4b46e','#12404a'].entries()){
      const a=i*1.6,b=i*1.04
      P(col,282+a,346+b,518-a,346+b,548-a,417-b,252+a,417-b)
    }
    for(let j=0;j<2;j++){
      const y=j?410:352,z=j?14:11
      for(let i=-9;i<=9;i++){
        diamond(400+i*z,y,z*.45,2.4,i%2?gold:'#a9c8a4')
        diamond(400+i*z,y,z*.2,1.3,mah)
      }
      for(let i=0;i<9;i++){
        const x=j?508:292, d=j?1:-1
        diamond(x+d*i*3.1,357+6*i,4,2.2,i%2?gold:honey)
      }
    }
    for(let i=-2;i<=2;i++){
      const x=400+i*42,y=380
      for(let j=0;j<8;j++){
        const a=j*PI/4
        diamond(x+cos(a)*17,y+sin(a)*11,4,2,i%2?'#b67a46':'#90b89b')
      }
      if(i){
        diamond(x,y,20,10,'#7cb69f');diamond(x,y,16,8,'#143542')
        diamond(x,y,11,6,gold);diamond(x,y,7,4,'#a13e2b');diamond(x,y,3,2,milk)
        for(const d of [-1,1])diamond(x,y+17*d,7,3,'#e88648')
      }
    }
    for(const [r,col] of [[37,gold],[34,'#af4b2d'],[29,'#602330'],[26,'#ffb657'],[23,'#18444b']])diamond(400,380,r,r*.58,col)
    for(let j=0;j<8;j++){
      const a=j*PI/4,r=j%2?11:21
      for(const d of [-1,1])P(d===1?milk:honey,400,380,400+cos(a)*r,380+sin(a)*r*.58,400+cos(a+d*.67)*6,380+sin(a+d*.67)*3.48)
    }
    E(mah,400,380,4,2);E(gold,400,380,2,1)
    for(let i=0;i<1450;i++){
      const y=rand(348,415),a=113+(y-348)*.415
      B(i%2?'#190f224d':'#fff3b638',400+rand(-a,a),y+rand(0,1)*.5,rand(1,4),.55)
    }
    c.save();c.beginPath();c.moveTo(282,346);c.lineTo(518,346);c.lineTo(548,417);c.lineTo(252,417);c.clip()
    B(grad(0,346,0,71,'#1e0a1a39','#ffdb7110','#11091c50'),245,346,310,71);c.restore()
    return
  }
  function dial(x,y,clock){
    at(x,y,()=>{
      E('#0c112581',1,3,19)
      for(const [r,col] of [[18,ink],[17,M(-17,34)],[15,mah],[14,gold],[13,'#462834'],[12.4,grad(0,-12,0,24,'#ad7551','#ffefb5','#dfac70')]])E(col,0,0,r)
      for(let i=0;i<60;i++){
        const a=i*T/60, b=i%5?10.8:9.1
        if(!clock&&sin(a)>.63)continue
        L(!clock&&i>30&&i<45?'#9e3026':dark,i%5?.4:1.13,11.8*cos(a),11.8*sin(a),b*cos(a),b*sin(a))
      }
      if(!clock){
        ring('#773823',0,0,8,8,.7,PI,1.8*PI)
        E(mah,0,5,3);E(M(-3,6),0,5,2.4)
        L(dark,.8,-5,4,5,-9)
        L('#af3924',.7,3,2,-7,-6)
      }else{
        L('#ab3533',.6,2,2,-6,-7)
      }
      stud(0,0,1.45)
      for(let i=0;i<8;i++)E(gold,cos(i*PI/4)*16,sin(i*PI/4)*16,.71)
      ring('#fff5cc',0,0,13,13,.75,3.55,4.87)
      sparkle(-11,-11)
    })
  }
  function trailing(x,y,side){
    at(x,y,()=>{
      for(let i=0;i<6;i++){
        let a=i*4,b=0
        for(let j=0;j<rand(6,11)-i*.7;j++){
          const u=a+rand(-2,3),v=b+rand(4,8)
          L('#44342b',1.45,a,b,u,v)
          const d=j%2?1:-1
          P('#1c3031',u,v-4,u+d*6,v-3,u+d*8,v+4,u+d*3,v+3,u,v)
          P(pick(['#547241','#848336','#3c6b55','#ac9b4d']),u,v-3,u+d*5,v-2,u+d*7,v+3,u+d*3,v+2,u,v)
          L('#ced475',.65,u,v-2,u+d*4,v)
          if(j%4===0){E('#8d3525',u,v,1.75);E('#f38b36',u-.5,v-.6,1)}
          a=u;b=v
        }
      }
    },side,1)
  }
  const xs=[0,175.36,327.68,472.32,624.64,800],ys=[88,54,37,37,54,88]
  if(key==='frame') {
    const end=x=>400+(x-400)*.82
    // Oak planks and inset copper bands along the roof.
    for(let i=0;i<5;i++){
      const x=xs[i],y=ys[i],z=xs[i+1],v=ys[i+1],m=(v-y)/(z-x)
      const board=(a,b,h,d,col)=>P(col,a,y+m*(a-x)-h,b,y+m*(b-x)-h,end(b),d,end(a),d)
      for(let j=0;j<12;j++){
        const a=x+j*(z-x)/12,b=a+(z-x)/12,q=y+(a-x)*m
        board(a,b,7,-4,pick(['#59302a','#67362a','#51302e','#73402c','#46272c']))
        for(let t=0;t<27;t++){
          const k=rand(1,98)/100,l=rand(1,12),d=rand(3,24)/100
          const X=k=>a+l+(end(a+l)-a-l)*k
          L(pick(['#ffbe6936','#1c0c226a','#240e134c']),rand(4,10)/10,X(k),q-7-k*q,X(k+d)+.55,q-7-(k+d)*q)
        }
        L(ink,1.6,a,q-7,end(a),-2);L('#d88340',.7,a+1.3,q-7,end(a)+1.3,-2)
        stud(a+7+(end(a)-a)*.28,q*.72-6,1)
      }
      for(const [h,r,col] of [[-8,20,ink],[-9,15,mah],[-15,1,honey],[-9,8,'#3f2028'],[-4,2,'#b56332'],[-2,1.1,gold],[3,4,ink],[3,1.3,honey]]){
        L(col,r,x-1,y+h,z+1,v+h)
      }
      for(let j=0;j<20;j++){
        const a=x+(j+.5)*(z-x)/20,b=y+m*(a-x)
        B('#bb703a',a-2,b-12,4,5);B('#563033',a-.7,b-12,2.8,5);B('#e59b55',a-2,b-12,4,.85)
        if(j%3===0)stud(a,b-2,1.1)
      }
      // Sections of the outer gallery rail and the inside sill.
      for(let j=1;j<6;j++){
        const a=x+(z-x)*j/6
        for(const h of [220,234]){E(ink,a,h,2.6,1.6);E(M(a-2,4),a,h-.3,2,1)}
      }
      for(const h of [217,240]){
        B('#ffdc83',x,h,z-x,.78)
        for(let j=0;j<12;j++)B('#ffeabd77',x+rand(1,z-x-11),h+.9,rand(1,9),.55)
      }
      timber(x,245,z-x,5,oak,32)
      for(let j=0;j<15;j++){
        const u=x+rand(3,z-x-4)
        B('#f1fff960',u,rand(236,243),.7,rand(1,4))
      }
      if(!i)continue
      const top=end(x)
      for(const [r,col,off] of [[19,ink,0],[16,'#552927',0],[10,'#8d452b',-1],[4,'#653027',-1],[1.3,'#ec9c4a',-6],[1,'#391824',3]])L(col,r,x+off,y-1,top+off,-6)
      for(let j=0;j<3;j++){
        const t=.32*j+.14,a=x+(top-x)*t,b=y*(1-t)
        B(ink,a-10,b-4,20,7);B('#475357',a-9,b-3,18,4)
        B(honey,a-9,b-3,18,1)
        for(const d of [-6,6])stud(a+d,b-1,1.05)
      }
      for(const d of [-1,1]){
        L('#a66433',1,x+d*4,y+12,x+d*4,239)
        L('#ffd685',.5,x+d*5,y+22,x+d*5,238)
        at(x,y,()=>{
          L(ink,4,6,46,8,33,13,23,26,13,44,6)
          L('#cb8545',1.25,6,46,8,33,13,23,26,13,44,6)
          ring(ink,18,14,5,5,3);ring('#df9254',18,14,5,5,1)
          stud(18,14,1.6)
          L(ink,4,4,34,4,14,32,5);L('#ae633a',1,6,31,6,15,30,6)
        },d,1)
      }
      for(const row of [y+13,y+55,162,211,243]){
        B(ink,x-8,row-1,16,6);B(M(x-7,14),x-7,row,14,3)
        for(const d of [-4,4])stud(x+d,row+1.4,1)
      }
    }
    for(const d of [-1,1])at(d>0?0:800,0,()=>{
      P('#301b24',0,-4,76,-4,0,88)
      for(let j=0;j<7;j++)L(j%2?'#663121':'#130e1c',3,0,j*12,j*11,0)
      L(ink,9,0,88,74,-4);L('#9b5031',2,3,87,77,-4)
      timber(0,0,9,287,mah)
      for(let j=0;j<6;j++){
        const a=j*14
        L('#b86b36',1.1,a,83-j*2,a+72-j*2,0)
      }
    },d,1)
    return
  }
  if(key==='towerWeights') {
    braid(42,72,42,128,2.8)
    for(let i=0;i<4;i++){E(ink,42,128+2*i,4,2);E('#c18040',42,127.6+2*i,3.6,1)}
    B(M(39,6),39,135,6,19);B(ink,38,151,8,2);stud(42,154,2)
    return
  }
  if(key==='towerIvy') {
    trailing(4,74,1)
    return
  }
  if(key==='towerClock') {
    dial(625,106,true)
    return
  }
  if(key==='barometer') {
    dial(175,106,false)
    return
  }
  if(key==='towerChains') {
    // Chain runs follow a shallow catenary between steel knees.
    {
      const x=xs[1], y=ys[1], z=xs[2], v=ys[2]
      for(let i=0;i<=48;i++){
        const t=i/48,a=x+t*(z-x),b=y+(v-y)*t+4+sin(t*PI)*23
        E(ink,a,b,2.5,1.5);E('#c98541',a,b-.35,2,1)
        if(i%2===0)E(dark,a,b,1.15,.62)
      }
    }
    return
  }
  if(key==='towerHerbs') {
    const x=739
    for(let j=0;j<15;j++){
      const a=x+rand(-7,6),b=rand(103,122)
      L('#8e7738',.8,x,69,a,b)
      for(let k=0;k<8;k++)E(pick(['#773828','#da8539','#ffcb6e','#af4641']),a+rand(-2,2),b-rand(0,9),1.2,1.5)
    }
    for(let j=0;j<4;j++)B(j%2?honey:dark,x-4,87+j*1.4,8,1.5)
    return
  }
  function leg(x,y,h,w=5){
    B(ink,x-w/2-1,y,w+2,h)
    B(grad(x-w/2,y,w,0,oak,honey,mah,dark),x-w/2,y,w,h-2)
    for(const i of [3,6,h-6,h-4]){
      E(ink,x,y+i,w*.77,1.9);E(M(x-w*.7,w*1.4),x,y+i-.5,w*.7,1.25)
    }
  }
  function books(x,y,n){
    const covers=['#9b3429','#2b585b','#a15e2e','#5b3041','#75492e']
    for(let i=0;i<n;i++){
      const a=x+rand(-3,3),b=y-6*(i+1),w=rand(19,26)
      B(ink,a-1,b-1,w+2,8);B(pick(covers),a,b,w,6)
      B(honey,a,b,w,.7);B('#e6b16b',a+w*.4,b+1.5,w*.6,3)
      B('#85442e',a+w*.4,b+3,w*.5,.6)
      for(const k of [1,3,7])B(gold,a+k,b+.5,.8,4)
    }
  }
  function shelf(x,y,w,h){
    timber(x,y,w,h,mah);B(ink,x+4,y+2,w-8,h-4)
    let a=x+5
    while(a<x+w-9){
      const b=rand(4,7),d=rand(h-12,h-5),v=y+h-3-d
      const col=pick(['#913c30','#295456','#275067','#954f2d','#64333a','#60693f'])
      B(col,a,v,b,d);B('#fad57b62',a+.55,v,1,d)
      for(const k of [1,3,d-3])B('#edb662',a,v+k,b-.2,.65)
      B('#351a26',a+.7,v+5,b-1.6,4);B('#c8904d',a+1,v+6,b-2,1.25)
      a+=b+.8
    }
    timber(x-1,y+h-3,w+2,4,oak,10)
  }
  function drawer(x,y,w,h){
    timber(x,y,w,h)
    B(dark,x+2,y+2,w-4,h-4);B(oak,x+3,y+3,w-6,h-6)
    E(mah,x+w/2,y+h/2,4,3);stud(x+w/2,y+h/2,2)
    ring(gold,x+w/2,y+h/2+1,3,2.1,.7,0,PI)
    for(const a of [x+2,x+w-2])B(honey,a,y+2,.65,h-4)
  }
  function lamp(x,y,green){
    at(x,y,()=>{
      E(ink,0,0,12,3);E(M(-11,22),0,-1.3,11,2.8)
      if(green){
        B(M(-3,6),-3,-30,6,29)
        for(const h of [-4,-7,-24]){E(ink,0,h,5,2);E(M(-4,8),0,h-.6,4.4,1.6)}
        L(ink,3,-17,-34,-16,-28,-8,-25,9,-25,16,-28,17,-34)
        L(honey,1.35,-17,-34,-16,-28,-8,-25,9,-25,16,-28,17,-34)
        L(mah,.7,12,-30,12,-13);E(gold,12,-13,1.4)
        E(ink,0,-34,18,8);B(ink,-18,-34,36,5)
        E(grad(0,-41,0,11,'#31926e','#266251','#10453d','#142629'),0,-34,17,7)
        B('#144138',-17,-34,34,4)
        L('#96e1a3',.9,-14,-36,-10,-39,0,-40,6,-39)
        B(honey,-18,-31,36,1.2);E(lit?'#fff9b4':'#364849',0,-29,14,1.8)
        if(lit) E('#fff29b',0,-28,5,2)
        for(const a of [-17,17])stud(a,-33)
      }else{
        ring(ink,0,-30,8,11,2);ring(honey,0,-30,8,11,.8)
        E(ink,0,-15,10,14);E(lit?'#fda43d':'#395161',0,-15,8.6,13);E(lit?'#fff785':'#69818a',0,-14,6,9)
        if(lit) P('#fffdea',-3,-10,-4,-14,1,-23,1,-17,4,-13,2,-9)
        for(const d of [-1,1]){
          L(ink,2.6,d*7,-26,d*10,-17,d*8,-4)
          L(gold,.9,d*7,-26,d*10,-17,d*8,-4)
          L('#87442c',.75,d*7,-22,-d*7,-6)
        }
        for(const h of [-7,-25]){
          B(ink,-10,h,20,5);B(M(-9,18),-9,h,18,4);B(gold,-8,h,16,.7)
        }
        P(ink,-11,-25,-6,-30,-5,-34,5,-34,6,-30,11,-25)
        P(M(-9,18),-9,-26,-5,-30,-4,-33,4,-33,5,-30,9,-26)
        B(honey,-5,-34,10,1)
        for(let i=-3;i<=3;i+=2)B(ink,i,-32,.85,2.5)
      }
    })
  }
  if(key==='chartDesk') {
    E('#1c0b21b5',88,312,92,11)
    E('#1b0d1b75',94,315,110,14)
    for(const x of [26,54,126,161])leg(x,265,54,8)
    shelf(20,271,43,37)
    shelf(119,271,47,37)
    for(let i=0;i<3;i++)drawer(119,269+12*i,47,12)
    drawer(64,268,54,13)
    for(const x of [18,61,115,165]){
      B(ink,x,268,5,41);B(M(x,4),x,269,3.8,39)
      for(const y of [273,305])stud(x+2,y)
    }
    timber(12,259,164,9,oak,65)
    P(ink,11,260,21,236,163,236,177,260)
    P('#ae6235',13,258,22,237,162,237,175,258)
    for(let i=0;i<70;i++)B(i%2?'#401c2266':'#ffce7466',rand(24,147),rand(238,257),rand(4,16),.6)
    B(gold,14,258,160,1)
    for(let x=14;x<175;x+=13)stud(x,263,1.1)
    return
  }
  if(key==='deskChart') {
    // Coast survey, soundings and a route in red ink.
    P(mah,75,257,90,234,143,239,153,257,145,261,116,261)
    P('#efd194',77,256,89,235,142,239,151,257,142,260,116,260)
    for(let i=1;i<9;i++)L('#9e7043',.32,88+i*6,236+i*.36,86+i*7,256+i*.3)
    for(let i=0;i<4;i++)L('#926840',.38,88-i,239+i*5,143+i*2,242+i*5)
    P('#63908a',97,237,106,237,112,242,119,242,127,245,122,248,112,247,109,252,95,250)
    P('#73978a',127,254,132,250,138,251,140,258,131,259)
    for(let i=0;i<15;i++)E('#af3228',96+3*i,247+4*sin(i*.55),.78,.65)
    ring(mah,132,245,4,3,.65);diamond(132,245,1,4,mah);diamond(132,245,5,.65,dark)
    return
  }
  if(key==='deskJournal') {
    // Bound journal with two bowed pages.
    for(const d of [-1,1])at(69,255,()=>{
      P('#542330',0,4,22,1,19,-16,0,-13)
      P('#c1874b',0,2,20,0,18,-16,1,-12)
      P('#ffdfa0',0,0,7,-3,20,-2,18,-17,7,-17,0,-14)
      L(milk,.9,1,-1,7,-4,19,-3)
      for(let j=0;j<5;j++)for(let i=0;i<5;i++){
        const a=3+i*2.7,b=-12+j*2-Math.min(i,2)*.7
        B(j?'#925438':'#a8392b',a,b,rand(1,2),.7)
      }
    },d,1)
    L('#a62727',2,69,250,69,260,71,267)
    return
  }
  if(key==='deskLamp') {
    lamp(34,243,true)
    return
  }
  if(key==='deskQuill') {
    // Quill in a cobalt glass inkpot.
    B(ink,148,239,10,10);B('#284258',149,240,8,7);B('#83bfbc',150,241,1,4)
    B(M(149,8),149,237,8,3)
    P('#61352b',153,238,156,221,166,210,168,218,163,226,160,226,161,228)
    P('#fde9b6',153,238,157,221,166,211,167,217,162,225,158,226,160,227)
    L(mah,.9,153,240,165,216)
    for(let i=0;i<6;i++)L('#b5824e',.6,157+i,231-i*2,160+i,230-i*2)
    return
  }
  if(key==='deskCompass') {
    E(ink,46,253,8,4);E('#f8c46a',46,252,7.5,3.6);E(sea,46,252,5.5,2.6)
    L(milk,1,42,253,50,251);ring(honey,40,256,2,1.6,.8)
    return
  }
  if(key==='chartCase') {
    for(let i=0;i<4;i++)at(12+i*4,303,()=>{
      c.rotate((i-2)*.14)
      B(ink,-3,-34,7,34);B('#e4aa68',-2,-34,5,33);B(milk,-2,-33,1.5,32)
      E('#f9d697',.5,-34,3,1.5);E('#713b29',.5,-34,1.6,.8)
      B('#913326',-2,-20,5,2)
    })
    B(M(1,25),1,285,25,32);E(mah,13,316,12.5,2)
    for(const y of [285,289,311,314])B(y%2?dark:honey,1,y,25,1.5)
    return
  }
  if(key==='towerRug') {
    for(const [r,col] of [[85,'#261626'],[83,'#b65532'],[80,'#f8bb6a'],[78,'#6b2828'],[72,'#e4974b'],[70,'#7c3029']])E(col,595,318,r,r*.275)
    for(let i=0;i<60;i++)diamond(595+75*cos(i*T/60),318+20*sin(i*T/60),2.65,1.3,gold)
    return
  }
  if(key==='towerChair') {
    E('#1c1027b2',599,314,63,12)
    at(593,317,()=>{
      for(const x of [-36,36])leg(x,-32,33,7)
      c.beginPath()
      c.roundRect(-42,-109,84,86,[20,20,7,7])
      c.fillStyle=grad(-41,-100,85,0,'#2d4d47','#447966','#397362','#1a4744','#112c34')
      c.fill()
      for(const [col,w] of [[ink,9],[oak,6],[honey,2.4],['#ffcb71',.85]]){
        c.lineWidth=w;c.strokeStyle=col;c.stroke()
      }
      c.save();c.clip()
      for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
        const x=i*18+j%2*9,y=-100+j*13
        diamond(x,y,10,13,'#153f3d')
        diamond(x,y,8.8,11.8,grad(x-7,y-8,11,15,'#2b584c','#4f9374','#2c6555','#173838'))
        L('#96c383',.65,x-7,y,x,y-10,x+3,y-6)
        for(let k=0;k<8;k++)B('#b9da943b',x+rand(-4,4),y+rand(-5,5),.85,.85)
        if((i+j)%2===0) stud(x,y+11,1.25)
      }
      c.restore()
      for(let i=-2;i<=2;i++)stud(i*9,-109,1.3)
      timber(-44,-27,88,11,oak,32)
      for(let x=-38;x<=38;x+=5)stud(x,-22,1.2)
      P(ink,-45,-25,-43,-45,-32,-53,33,-53,44,-45,45,-25)
      P(grad(0,-51,0,24,'#163837','#57896b','#2d6152','#132c33'),-43,-27,-41,-43,-32,-51,32,-51,42,-43,43,-27)
      L('#9fc38c',1,-40,-40,-31,-42,33,-42,42,-40)
      L('#609b70',.7,-40,-30,39,-30)
      for(let x=-40;x<40;x+=3)B('#d9b874',x,-28,1.5,.7)
      // Upholstered rolled arms, turned supports and brass tacks.
      for(const d of [-1,1])at(d*43,-24,()=>{
        leg(0,-29,32,8)
        P(ink,-9,-41,5,-45,12,-31,10,-16,-11,-16)
        P('#366750',-8,-40,4,-43,10,-29,8,-18,-9,-18)
        L('#759664',1.8,-7,-37,3,-41,7,-31)
        for(const [r,col] of [[12,ink],[10.5,oak],[9.3,gold],[8.4,'#173835'],[6.5,'#356550']])E(col,0,-23,r)
        stud(0,-23,2)
        for(let i=0;i<12;i++)E(gold,7.6*cos(i*T/12),-23+7.6*sin(i*T/12),.65)
      },d,1)
    })
    return
  }
  if(key==='towerThrow') {
    at(593,317,()=>{
      // A checked woollen throw folds over the right arm.
      c.beginPath()
      const v=[14,-111,27,-113,38,-110,43,-103,42,-77,47,-68,55,-60,57,-15,49,-12,41,-14,34,-10,27,-12,24,-47,16,-56,13,-75]
      c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1])
      c.closePath();c.fillStyle='#ab3826';c.fill();c.strokeStyle=dark;c.lineWidth=2;c.stroke()
      c.save();c.clip()
      for(let i=0;i<6;i++){
        const a=12+i*7
        for(const [offset,w,col] of [[0,3.8,'#5e1e2bb8'],[2,.84,'#ffb659'],[4,.6,'#ffdd9a']]){
          const x=a+offset
          L(col,w,x,-114,x-2,-83,x+3,-63,x+11,-50,x+14,-10)
        }
      }
      for(let j=0;j<11;j++){
        const y=-110+j*10
        for(const [off,w,col] of [[0,4,'#3b1a2e82'],[2,1.25,'#e59a50'],[4,.68,milk]])L(col,w,12,y+off,25,y+off-1,39,y+off+2,57,y+off-2)
      }
      B(grad(0,-105,0,92,'#ffad5755','#34132299','#ffb54d50','#310f2477'),12,-113,45,103)
      c.restore()
      for(let i=0;i<15;i++){
        const x=27+i*2,y=-12+sin(i)*1.5
        L(i%2?honey:'#fedc85',1.2,x,y,x+1,y+rand(3,6))
      }
    })
    return
  }
  if(key==='towerShelf') {
    E('#1b0e22ba',748,306,55,9)
    shelf(706,272,86,33);shelf(706,243,86,32);timber(702,240,94,5)
    return
  }
  if(key==='towerShip') {
    // Miniature two-masted cutter.
    at(727,239,()=>{
      B(ink,-15,-3,31,4);B(honey,-14,-2,28,1)
      P(ink,-22,-12,23,-12,13,-3,-14,-3)
      P(oak,-20,-11,20,-11,13,-5,-14,-5)
      B(gold,-17,-10,34,1)
      for(let i=-12;i<=12;i+=4)B(ink,i,-8,2,1.5)
      for(const x of [-6,7]){
        L(dark,1.5,x,-11,x,-39+x*.4)
        P('#963328',x,-39+x*.4,x+10,-37+x*.4,x,-35+x*.4)
        P('#ffe0a6',x-.75,-34+x*.4,x-2,-14,x-14,-14)
        L('#a66441',.8,x-2,-32+x*.4,x-14,-14,x-1,-14)
        L('#c49262',.62,x-7,-23,x-1,-23)
      }
      P(milk,9,-30,10,-14,21,-14);L(mah,.7,7,-34,24,-12)
    })
    return
  }
  if(key==='towerPhoto') {
    B(ink,748,218,17,22);B(honey,749,219,15,20);B(milk,751,221,11,16)
    B('#946e4c',752,222,9,13);E('#462835',757,227,3,4);E('#603435',757,234,4,3);E('#e3ab6e',756,227,2,2.5)
    return
  }
  if(key==='towerJug') {
    // Ceramic jug with dried meadow flowers.
    for(let j=0;j<23;j++){
      const x=rand(764,794),y=rand(196,219)
      L('#485a32',1,779,230,x,y)
      for(let i=0;i<6;i++)E(pick(['#e3ac48','#a52e24','#eb8742','#fbdfa0']),x+rand(-2,2),y+rand(-2,2),1.2)
    }
    E(ink,779,232,10,9);E(grad(770,0,18,0,'#965137','#ffe9b7','#cfa076','#663633'),779,232,9,8)
    B('#f1c891',774,220,10,6)
    for(const y of [221,225,230,235])B('#2d6068',y<230?773:771,y,y<230?12:16,1.5)
    return
  }
  if(key==='teaTable') {
    E('#160b21ae',680,319,35,7)
    for(const x of [659,699])leg(x,273,46,5)
    timber(654,279,51,5)
    timber(658,310,43,4,oak,10)
    E(ink,679,276,36,9);E(M(643,72),679,274,35,9)
    E(ink,679,271,36,9);E('#9f522e',679,271,35,8)
    for(let j=0;j<24;j++)B('#ffb45861',rand(655,690),rand(266,275),rand(2,15),.6)
    return
  }
  if(key==='teaLight') {
    lamp(690,269,false)
    return
  }
  if(key==='towerCup') {
    E(ink,666,274,11,3.4);E(milk,666,273,11,3);E('#8a5136',666,272,7,2.5)
    ring(ink,658,266,4,4,3);ring('#fff6c1',658,266,4,4,1.6)
    P(ink,658,260,674,260,672,273,661,273)
    P(grad(660,0,13,0,'#955f40','#f7d99b','#fff7cb'),659,260,673,260,671,272,662,272)
    E('#ffefbb',666,260,8,2.4);E('#763420',666,260,6.6,1.5)
    for(const y of [263,269])B(sea,660,y,12,1)
    diamond(666,266,2,2,sea)
    return
  }
  if(key==='towerYarn') {
    E('#923324',739,343,7.8,7.6)
    for(let i=0;i<5;i++)ring(i%2?'#f1904b':'#c55836',739+i-2,343,4.5,6.6,.9)
    L('#ec7745',1.15,741,348,747,350,757,350,758,354,754,358,764,365,773,365)
    E('#67272a',765,366,4,2);E('#ec7745',765,365,3,1.5)
    return
  }
  if(key==='towerTools') {
    E('#190e22b8',45,366,48,9)
    at(42,363,()=>{
      // The toolbox has a leather handgrip, a small plane and a folded rag.
      timber(-33,-39,65,21,mah)
      P(ink,-34,-35,31,-35,37,-25,36,0,-38,0,-38,-25)
      P('#3c2027',-33,-34,29,-34,35,-24,-36,-24)
      B('#35232b',-22,-47,43,4);B('#995032',-21,-46,41,2)
      for(const d of [-1,1]){
        B(M(20*d-2,5),20*d-2,-46,5,21)
        stud(20*d,-44,1.8)
      }
      timber(-37,-26,73,25,oak,62)
      for(const y of [-20,-11,-4]){B(dark,-36,y,72,1.4);B('#d27a3c',-36,y+1.4,72,.5)}
      for(const x of [-32,21]){
        B(ink,x,-27,9,27)
        B('#834532',x+1,-26,7,25)
        B('#c38845',x+2,-25,1,24)
        for(const y of [-22,-15,-6])stud(x+4,y,1.35)
      }
      B(dark,-7,-26,13,13);B(M(-6,11),-6,-25,11,11)
      B(ink,-3,-23,6,6);stud(0,-20,1.7)
      at(-19,-24,()=>{
        c.rotate(-.64)
        B(ink,-2,-26,5,26);B(honey,-1,-25,3,24)
        B(ink,-10,-26,21,8);B('#566167',-9,-25,19,6);B('#bec090',-9,-25,19,1);B('#35222a',-3,-25,6,6)
      })
      for(let j=0;j<3;j++){
        const a=6+j*5
        B('#a96236',a,-40+j*2,4,14-j*2)
        B('#f1b957',a,-38+j*2,1.3,9)
        B('#554650',a,-46+j*2,4,6);B('#fff5b4',a,-46+j*2,4,.8)
      }
      P(ink,5,-29,26,-32,35,-25,33,-12,24,-8,12,-11,11,-22)
      P('#e1b478',7,-28,25,-31,34,-24,32,-13,24,-9,13,-12,12,-23)
      for(let i=0;i<4;i++)L(i%2?'#fce0a4':'#965135',1,12+i*5,-28,16+i*5,-22,15+i*5,-12)
      L(sea,1.6,13,-16,24,-13,33,-16)
    })
    return
  }
  if(key==='coil') {
    for(let j=0;j<6;j++){
      const x=52-j*2,y=385-j*2.7
      ring(ink,x,y,29,8,5);ring(oak,x,y,29,8,3.8)
      for(let i=0;i<48;i++){
        const a=i*T/48+j*.095,b=x+29*cos(a),v=y+8*sin(a)
        L('#e5a159',1.45,b-1,v-1.6,b+1,v+1.4)
        B(milk,b-1,v-1,.8,.8)
      }
    }
    braid(29,377,44,395,4);braid(44,395,75,402,4);braid(75,402,99,397,4)
    return
  }
  if(key==='slippers') {
    for(const i of [0,1])at(573+i*19,350+i*3,()=>{
      c.rotate(.28)
      E('#211326b0',0,1,9,12);E(ink,0,0,8,11)
      E('#934931',0,-2,7,10);E('#f4bf72',0,-6,6,5);E('#4b2628',0,-6,5,4)
      E('#ad5031',0,1.5,7,6);L('#ffcf7e',.85,-6,2,-3,-1,3,-1,6,2)
      for(let j=-1;j<2;j++)B('#e1984c',j*3,3,1.5,.9)
    })
    return
  }
  if(key==='towerHat') {
    L(ink,2,64,76,64,94,67,97)
    E(honey,64,93,2)
    P(ink,46,124,51,110,53,100,60,95,67,96,73,102,76,110,85,115,93,132,73,128,62,117)
    P('#c97425',48,121,52,111,55,101,60,97,66,98,72,102,75,112,84,116,90,130,73,126,60,115)
    P('#ffc248',53,111,56,101,61,97,68,101,71,109,66,107)
    P('#874529',48,122,56,110,71,108,81,114,64,112)
    L('#ffe58e',1.2,47,122,55,111,71,108,84,116,91,130)
    L('#e69028',1.5,68,112,75,122,87,127)
    L(dark,1,59,117,60,129,66,134,73,126)
    for(let i=0;i<3;i++)stud(58+i*4,106,1)
    return
  }
  if(key==='polishingRoll') {
    at(509,305,()=>{c.rotate(.18);sailcloth(c)},.8)
    return
  }
  if(key==='towerBooks') {
    books(669,310,3)
    return
  }
  if(key==='towerBasket') {
    at(718,368,()=>{
      E('#150c20b5',0,2,54,10)
      E(ink,0,-8,46,16)
      for(let i=0;i<5;i++){
        const b=-9-i*2.9
        E(i%2?'#683322':'#a05a2e',0,b,45+i,14)
        for(let j=0;j<52;j++){
          const a=j*PI/52+i%2*.032,u=cos(a)*(45+i),v=b+sin(a)*14
          L(j%2?honey:'#ffbd69',1.45,u-1.6,v+1,u+1,v-.7)
          B('#492029',u+1,v,1.1,1.6)
        }
      }
      E(ink,0,-21,47,13);E('#487a70',0,-20,45,11);E('#234453',0,-20,36,8)
      for(let i=0;i<60;i++){
        const a=i*T/60
        L('#b0c686',.8,39*cos(a),-20+9*sin(a),42*cos(a+.03),-20+10*sin(a+.03))
      }
      ring('#e9ac5b',0,-20,47,13,2.2)
      for(let i=0;i<80;i++)E(i%2?'#793823':gold,47*cos(i*T/80),-20+13*sin(i*T/80),1.2,1.25)
      E(ink,0,-6,5,4);E(M(-5,10),0,-6,4.3,3.4);E(mah,0,-6,1.1)
    })
    for(let i=0;i<18;i++){
      const a=i*T/18
      E('#f5ab5c',719+31*cos(a),347+5*sin(a),.8,.48)
    }
    return
  }
  if(key==='stairLight') {
    // A small caged lamp fixed to the inside rim of the stairwell.
    L(ink,3,155,354,166,356,166,362)
    L(honey,1,155,353,166,355,166,362)
    stud(155,353,1.9)
    E(ink,166,367,7,10)
    E(lit?'#fa9c33':'#395161',166,367,6,9)
    E(lit?'#fff599':'#69818a',166,367,4.5,7)
    for(const y of [358,373]){
      B(ink,158,y,16,5)
      B(M(159,14),159,y+1,14,3)
      B(gold,160,y+1,12,.7)
    }
    for(const d of [-1,1]) L(mah,1,166+d*4,362,166+d*5,368,166+d*4,373)
    if(lit) halo(c,166,367,18,'#ffb1489a')
  }
}
