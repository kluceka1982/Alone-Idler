import { surface } from './pixels.js'

const {sin,cos,PI,round,floor,abs,max,min}=Math
const clamp=(v,l,h)=>max(l,min(h,v))
const mix=(a,b,u)=>a+(b-a)*u
const frac=x=>x-floor(x)

// Herring gull, juvenile and great black-backed gull.
// Size, breast, two shadows, three mantle tones, primaries, bill, lower bill, feet.
export const SILVER=0, JUVENILE=1, BLACK_BACK=2
export const flock=[SILVER,JUVENILE,BLACK_BACK]
export const gullSize=kind=>.8*birds[kind][0]
const ink='#192031',milk='#fffef1',gleam='#fff9cc'
const birds=[
  [1,'#faf8ed','#d5dfe6','#9aafc4','#c4d2df','#859cb7','#576986','#293348','#ffb936','#dc6b23','#f58e76'],
  [.86,'#fff2dc','#decab3','#b19786','#c5a48b','#957566','#67504b','#49393c','#615459','#382f3e','#db8877'],
  [1.12,'#fcf9eb','#ced9dd','#97a9ba','#62718a','#3c495e','#262d43','#141928','#ffbf3d','#d37322','#ed8576']
]

// The folded feathers and the moving wrist share the same four-texel grid.
// Rasterise before scaling so head turns and tiny white tips stay sharp.
function plumage({ctx:c,rect:dot}) {
  function rect(col,x,y,w=1,h=1){dot(col,round(x),round(y),max(1,round(w)),max(1,round(h)))}
  function oval(col,x,y,rx,ry){
    x=round(x);y=round(y);rx=max(.5,rx);ry=max(.5,ry)
    for(let i=-floor(ry);i<=ry;i++){
      const dx=floor(rx*Math.sqrt(1-i*i/((ry+.28)**2)))
      rect(col,x-dx,y+i,dx*2+1)
    }
  }
  function line(col,x,y,X,Y,w=1){
    const n=max(1,Math.ceil(max(abs(X-x),abs(Y-y))))
    for(let i=0;i<=n;i++)rect(col,mix(x,X,i/n)-w*.5,mix(y,Y,i/n)-w*.5,w,w)
  }
  function poly(col,...p){
    let low=999,high=-999
    for(let j=1;j<p.length;j+=2){low=min(low,p[j]);high=max(high,p[j])}
    for(let y=Math.ceil(low);y<=high;y++){
      const cross=[]
      for(let j=0,k=p.length-2;j<p.length;k=j,j+=2){
        const a=p[j+1],b=p[k+1]
        if((a<=y&&y<b)||(b<=y&&y<a))cross.push(mix(p[j],p[k],(y-a)/(b-a)))
      }
      cross.sort((a,b)=>a-b)
      for(let j=0;j+1<cross.length;j+=2)rect(col,cross[j],y,round(cross[j+1])-round(cross[j])+1)
    }
  }
  function spreadWing(p,far,beat,tip,bank,open,brake){
    const [,white,shade,shadow,light,back,low,black]=p
    const f=far?-1:1,over=far?shadow:light,mid=far?low:back
    const k=sin(open*PI/2),reach=(far?.85:1)*k
    const a=clamp(beat+f*bank,-1.2,1.22),b=clamp(tip+f*bank,-1.26,1.3)
    const wx=round(mix(20,(far?-13:12)+3*a+5*brake,reach)),wy=round((-26*a-7)*reach-4)
    const tx=round(mix(34,(far?-32:49)+6*brake-8*abs(b),k)),ty=round(wy+(-28*b+7)*reach)
    const bend=(x,y)=>[wx+x,wy+y]
    const bottom=wy+13+4*k
    poly(ink,-10,-6,wx-7,wy-3,wx+6,wy-4,tx,ty,wx+12,bottom-3,16,6,-3,6)
    for(let i=4;i>=0;i--){
      const u=i/5,ex=tx+u*(wx-tx)*.58+u*5,ey=ty+u*(wy-ty)*.41+u*(15+6*brake)
      const sx=wx+u*9-3,sy=wy+u*14-1
      poly(ink,sx-4,sy-2,ex,ey-2,ex+f*2,ey+1,ex-f*4,ey+4,sx+3,sy+6)
      poly(black,sx-2,sy,ex,ey,ex-f*4,ey+2,sx+3,sy+5)
      poly(i===4?shade:mid,sx-3,sy,mix(sx,ex,.53),mix(sy,ey,.53),mix(sx,ex,.39),mix(sy,ey,.39)+4,sx,sy+5)
      line(low,sx,sy+2,mix(sx,ex,.78),mix(sy,ey,.78)+1,1)
      line(over,sx,sy+1,mix(sx,ex,.42),mix(sy,ey,.42),1)
      if(i<3)rect(far?shade:white,mix(sx,ex,.84),mix(sy,ey,.84),3,2)
    }
    poly(ink,-10,-7,wx-5,wy-3,wx+4,wy-3,wx+11,bottom-3,15,7,-4,7)
    poly(far?shadow:shade,-9,-5,wx-3,wy-1,wx+4,wy-1,wx+10,bottom-5,14,5,-4,5)
    for(let i=0;i<5;i++){
      const h=i/5,x=mix(13,wx+9,h),y=mix(3,bottom-5,h)
      line(far?low:shadow,x-6,y-6,x,y,2)
    }
    poly(mid,-10,-5,...bend(-4,-1),wx+4,wy-1,wx+10,wy+10,wx+3,wy+8,wx+4,wy+12,wx-4,wy+9,10,3,-4,3)
    poly(over,-9,-6,wx-5,wy-1,wx+3,wy-1,wx+5,wy+4,wx-3,wy+3,3,0,-6,1)
    line(far?light:white,-7,-6,wx-4,wy-1,2)
    for(let i=0;i<5;i++){
      const x=mix(-6,wx-3,i/5),y=mix(-5,wy,i/5)
      line(mid,x,y,x+2,y+2,1)
      line(far?back:shade,x+2,y+2,x+4,y+1,1)
    }
    if(!far&&p===birds[1])for(let i=0;i<4;i++)rect(low,wx-5+i*3,wy+2+i%2*4,2,3)
  }
  function folded(p,young){
    const [,white,shade,,light,back,low,black]=p
    poly(ink,-11,-6,-5,-11,11,-11,23,-8,37,-9,34,-4,36,-4,32,1,16,7,0,9,-9,5)
    poly(black,3,-7,34,-7,28,-3,33,-3,21,3,6,6)
    poly(white,1,4,24,-1,18,4,3,8,-8,4)
    rect(white,28,-6,3,2);rect(white,25,-2,3,2)
    oval(low,4,-1,14,7)
    poly(low,-6,-6,11,-10,28,-7,23,-4,13,3,4,6,-6,4)
    oval(back,3,-3,13,7)
    poly(back,1,-9,15,-9,23,-6,17,-4,21,-4,13,0,15,1,7,4,-4,3)
    poly(light,-10,-5,-5,-10,10,-10,18,-7,9,-7,13,-4,5,-5,8,-2,1,-4,-1,-1,-7,-2,-8,2,-11,-1)
    line(shade,-7,-8,-3,-10,2)
    for(let j=0;j<3;j++){
      const x=5+j*4,y=-6+j*2
      line(low,x,y,x+6,y+1,1)
      line(light,x+1,y+1,x+5,y+2,1)
      rect(shade,19+j*3,-6+j,2,1)
    }
    for(let j=0;j<3;j++){
      const x=-1+6*j,y=2-j
      line(low,x,y,x+2,y+1,1);line(low,x+2,y+1,x+4,y-1,1)
    }
    if(young)for(let i=0;i<10;i++){
      const x=-7+(i%5)*5+3*(i>4),y=-7+5*floor(i/5)+(i%3)
      rect(low,x,y,3,3);rect(shade,x-1,y,3,1)
    }
  }
  function portrait(type,t,o={}){
    const p=birds[type],[,white,shade,shadow,,,,,bill,orange,feet]=p,young=type===JUVENILE
    const {flight=0,open=flight,brake=0,bank=0,beat=.7,tip=beat,step=0,walk=0,tilt=0,peck=0,tuck=0,gape=0,sleep=0,lean=0,swim=0,lowHead=0,stretch=0}=o
    const breath=sin(t*3.2)*.9,shift=round(-abs(sin(step))*2*walk+breath+lowHead*4+sleep*3)
    const air=flight*(1-brake)
    if(!swim)for(let i=0;i<2;i++){
      if(!i&&sleep>.48)continue
      const phase=step+i*PI,leg=i?-5:6,dx=walk*sin(phase)*6
      const x=round(mix(leg+dx-7*brake,22+i*5,air)),y=round(mix(24-5*max(0,cos(phase))*walk,7+i*2,air))
      const mx=round(mix(leg+2,15+i*3,air)),my=round(mix(17+shift*.6,7,air))
      for(const [color,w] of [[ink,5],[i?feet:'#bb6663',2]]){
        line(color,leg,8,mx,my,w);line(color,mx,my,x,y,w)
      }
      if(air<.6){
        poly(ink,x-1,y-2,x+2,y-2,x+3,y+3,x-8,y+3,x-8,y)
        rect(i?feet:'#bf6262',x-6,y,7,2);rect('#ffd198',x-4,y,3,1)
        line(orange,x-1,y,x-5,y+2,1)
        rect('#ffd9a1',mx-1,my-1,2,1)
      }else line(feet,x-2,y,x+4,y,2)
    }
    c.translate(0,shift)
    const fan=brake*6+open*2
    poly(ink,10,-8,35,-11-fan,33,-6,38,-6,33,1+fan,12,8)
    poly(shadow,10,-6,32,-8-fan,29,-4,35,-4,30,fan,10,6)
    poly(white,11,-4,32,-9-fan,28,-4,32,-4,22,1,11,1)
    line(shadow,18,-2,31,-6-fan,1)
    line(white,23,1,30,fan,1)
    if(open>.06)spreadWing(p,true,beat,tip,bank,open,brake)
    const hx=round(mix(-16-flight*8-9*lean-8*peck,1,tuck)),hy=round(mix(-15+7*flight+20*peck+3*lean+lowHead*4-4*stretch,-13+3*sleep,tuck))
    const b=type===BLACK_BACK?1:0
    function torso(border){
      const ext=border?2:0
      oval(border?ink:shadow,-1,0,22+ext,13+ext+b)
      poly(border?ink:shade,-19-ext,-10,11,-12-ext,25+ext,-7,28+ext,-1,14,10+ext,1,14+ext,-16-ext,10)
      line(border?ink:shade,-13,-2,hx,hy,20+ext*2)
      oval(border?ink:shade,hx,hy,12+ext,12+ext)
    }
    torso(true);torso(false)
    oval(white,-7,-2,15,13)
    poly(shade,-17,6,-9,9,13,6,10,11,0,13,-13,11)
    line(white,-14,-4,hx,hy,16)
    oval(white,hx-1,hy-2,11,10)
    oval(white,hx-3,hy,8,10)
    if(young){
      for(const [x,y] of [[-17,1],[-13,4],[-14,-3],[-9,7],[-18,4],[-11,0]])rect(shadow,x,y,2,2)
    }
    if(open>.06)spreadWing(p,false,beat,tip,bank,open,brake)
    if(open<.42)folded(p,young)
    const turn=tuck>.5?-1:1,angle=tilt-peck*.95-tuck*.76+sleep*.95
    c.save();c.translate(hx,hy);c.scale(turn,1);c.rotate(angle)
    oval(white,0,-2,11,10)
    poly(milk,-10,-5,-7,-10,0,-12,6,-9,-3,-9,-9,-4)
    if(young)for(const [x,y] of [[-5,-9],[-1,-10],[3,-8],[6,-5],[7,-2],[6,2],[8,4]])rect(shadow,x,y,2,2)
    const length=young?22:24+b*2
    if(sleep<.7){
      const gap=round(gape*7)
      poly(ink,-9,-1,-length,1,-length+4,5+gap,-10,6+gap,-7,3)
      poly(orange,-10,1,-length+4,3+gap,-11,4+gap,-9,3)
      if(gap)poly('#813937',-10,2,-length+2,2,-length+3,3+gap)
      poly(ink,-10,-3,-length+4,-3,-length-1,0,-length,5,-length+3,4,-length+4,2,-9,3)
      poly(bill,-10,-2,-length+5,-1,-length+1,1,-length+1,3,-length+4,1,-10,1)
      rect(young?'#af9390':gleam,-length+6,-1,7,1)
      rect(young?'#302936':'#ad6126',-14,-1,2,1)
      line(orange,-18,0,-12,1,1)
      rect(young?shade:gleam,-length+2,1,2,1)
      if(!young)rect('#ef4c29',-length+5,3+gap,3,2)
    }
    const closed=frac(t*.32+type*.24)>.96||sleep>.45||o.close
    line(shadow,-9,-6,-5,-8,1)
    line(shade,-5,-8,-1,-6,1)
    line(shade,1,3,6,1,1)
    line(shade,2,5,7,3,1)
    if(closed){
      line(ink,-8,-3,-5,-1,2);line(ink,-5,-1,-2,-3,2)
    }else{
      oval(young?'#c29b73':'#f9c84e',-5,-3,4,4);oval(ink,-5,-3,3,3)
      rect(milk,-7,-5,2,2);rect('#7f879b',-5,-1,2,1)
    }
    rect(young?'#dea884':'#ffc099',-4,3,5,2)
    if(sleep>.45)poly(shade,-12,4,-6,8,3,9,9,5,8,11,-4,12)
    c.restore()
    return [hx-turn*length*cos(angle),shift+hy-length*sin(angle)+2]
  }
  return portrait
}

// Only one bird is painted at a time. Reuse its transparent sheet for the
// entire flock, including the reflection just below a swimming bird.
let sheet,portrait
export function drawGull(p,x,y,kind,t,o={},dir=1,scale=1) {
  const {ctx}=p
  const u=gullSize(kind)*scale/4
  ctx.save()
  ctx.translate(round(x*4)/4,round(y*4)/4)
  if(o.roll) ctx.rotate(o.roll)
  ctx.scale(dir*u,u)
  if(p.canvas) {
    if(!sheet) {
      sheet=surface(192,192)
      sheet.ctx.translate(96,96)
      portrait=plumage(sheet)
    }
    sheet.ctx.clearRect(-96,-96,192,192)
    sheet.ctx.save()
    const [bx,by]=portrait(kind,t,o)
    sheet.ctx.restore()
    if(o.byBill) ctx.translate(-bx,-by)
    ctx.drawImage(sheet.canvas,-96,-96)
  } else {
    // A brush without a backing sheet draws directly into its parent.
    plumage(p)(kind,t,o)
  }
  ctx.restore()
}

export function fly(p,x,y,kind,t,o={},dir=1,scale=1) {
  const phase=t*(kind===BLACK_BACK?9:11.2)+(o.brake??0)*2,amp=o.flap??1
  drawGull(p,x,y,kind,t,{flight:1,beat:.22+amp*.89*sin(phase),
    tip:-.07+amp*1.04*sin(phase-1.09),bank:.5,...o},dir,scale)
}

export function perch(p,x,y,kind,t,o={},dir=1) {
  const u=gullSize(kind)
  if(!o.noShadow) (p.fine??p).oval('#19203166',x,y,6*u,1.35*u)
  drawGull(p,x,y-6.5*u,kind,t,o,dir)
}
