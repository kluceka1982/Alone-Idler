const {sin,cos,PI,abs,min,round,floor} = Math
const clamp = x => Math.max(0, min(1,x))

function smooth(value) {
  const x = clamp(value)
  return x*x*(3-2*x)
}

function layerCanvas(width,height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

// The first three illustrations already contain distant gulls. Rebuild only
// the small patches of sky behind them when the flock is in flight.
const skyPatches = [
  [[905,248,27,12],[944,209,26,12],[983,229,24,12]],
  [[444,275,26,11],[496,234,25,11],[541,260,23,11]],
  [[296,124,30,12],[355,146,26,15]]
]
function cloudLayer(index,picture) {
  const layer = layerCanvas(1600,900),p=layer.getContext('2d',{willReadFrequently:true})
  p.drawImage(picture,0,0,1600,900)
  // A short strip of sunset cloud, lit from above and below, behind each flock.
  return skyPatches[index].map(([x,y,a,b])=>{
    const w = 2*a+1,h=2*b+1
    const sky = p.getImageData(x-a,y-b,w,h).data
    const patch = layerCanvas(w,h),g=patch.getContext('2d'), pixels=g.createImageData(w,h)
    for (let col = 0;col<w;col++)for (let row = 0;row<h;row++) {
      const k = (col+row*w)*4,t=row/(h-1),q=col/(w-1)
      const shift = 2.3*Math.sin(q*7+t*4)+1.4*Math.sin(q*16+t*6)
      const v = clamp(t+.08*Math.sin(3*t)*Math.sin(q*11+row*.22))
      for (let j = 0;j<3;j++) {
        const lo = 4*Math.min(w-1,Math.max(0,Math.round(col+shift)))+j
        pixels.data[k+j]=sky[lo]*(1-v)+sky[lo+(h-1)*w*4]*v+1.6*Math.sin(row+col*4)
      }
      pixels.data[k+3]=255*smooth(Math.min(col,w-1-col,row,h-1-row)/4)
    }
    g.putImageData(pixels,0,0)
    return [patch,x-a,y-b]
  })
}

function polygon(g,color,xy) {
  g.fillStyle=color
  g.beginPath();g.moveTo(xy[0],xy[1])
  for (let i = 2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1])
  g.closePath();g.fill()
}

// Wing bones rotate independently. The wrist leads the outer primaries on recovery.
function gull(g,x,y,span,phase,power,bank,yaw,direction,opacity) {
  g.save()
  g.translate(x,y)
  g.scale(direction*span/104,span/104)
  g.globalAlpha*=opacity
  const pitch = .26+power*.61*sin(phase)
  const wrist = -.18+power*.75*sin(phase-.96)
  const back = '#222940', pearl='#f9ede2', blue='#93a6c1',silver='#c5ccd4'
  function wing(side) {
    const upper = pitch+bank*side, lower=wrist+bank*side
    const foreshorten = .98+.14*side*yaw
    const ex = side*foreshorten*(5+19*cos(upper)) - 3*yaw
    const ey = -20*sin(upper)-5.5
    const tx = ex+side*foreshorten*27*cos(lower)-8*yaw
    const ty = ey-28*sin(lower)+3
    const dx = tx-ex,dy=ty-ey
    const outer = ex+.62*dx,oy=ey+.62*dy
    g.fillStyle=back;g.beginPath();g.moveTo(0,5)
    g.quadraticCurveTo(ex*.55,ey-4,ex,ey-5)
    g.quadraticCurveTo(ex+.6*dx,ey+.48*dy-4,tx,ty)
    g.quadraticCurveTo(outer,oy+6,ex-side*4,ey+7)
    g.lineTo(side*4,5);g.closePath();g.fill()
    g.fillStyle=side===1?silver:blue;g.beginPath();g.moveTo(0,2)
    g.quadraticCurveTo(ex*.64,ey-5,ex,ey-3.5)
    g.lineTo(outer,oy+1);g.lineTo(outer-side*4,oy+3);g.lineTo(ex-side*3,ey+5);g.closePath();g.fill()
    g.fillStyle=pearl;g.beginPath();g.moveTo(0,-2.6)
    g.quadraticCurveTo(ex*.55,ey-4,ex,ey-3.5)
    g.quadraticCurveTo(ex+.38*dx,ey+.3*dy-3,ex+.67*dx,ey+.67*dy)
    g.lineTo(ex,ey+.9);g.quadraticCurveTo(ex*.58,ey,0,2.1);g.closePath();g.fill()
    polygon(g,'#28334d',[ex+.71*dx,ey+.71*dy,tx,ty-1,outer,oy+4])
    if (span>45)polygon(g,'#f9d6ad',[side*3,-3,ex,ey-3,ex+side*3,ey-2,ex,ey-1])
  }
  wing(-1)
  polygon(g,back,[-15*yaw,4,-21*yaw-3,-1,-14*yaw+5,-1,8*yaw,-4,12*yaw+2,1,7*yaw+2,6,-3,7])
  polygon(g,silver,[-16*yaw,2,-12*yaw,-2,7*yaw,-3,9*yaw,4,0,5])
  wing(1)
  g.fillStyle=back;g.beginPath();g.ellipse(7*yaw,0,6,5,0,0,PI*2);g.fill()
  g.fillStyle=pearl;g.beginPath();g.ellipse(7*yaw,-1.3,5.4,4.1,0,0,PI*2);g.fill()
  polygon(g,'#efab52',[7*yaw+3,-2,7*yaw+12,-.2,7*yaw+3,1])
  if (span>55) {g.fillStyle=back;g.fillRect(7*yaw+1,-3,2,2)}
  g.restore()
}

const flocks = [
  // x, y, speed, climb, span, time offset, phase, depth change
  [[595,271,124,-13,46,0,.4,.24],[516,225,129,-11,39,.33,1.9,.18],[445,280,123,-15,33,.52,3.8,.26],[-70,81,285,11,101,.66,4.6,-.32]],
  [[729,184,-109,14,47,0,.3,.28],[810,150,-113,10,39,.34,1.8,.34],[930,201,-126,5,30,.48,3.2,.35]],
  [[157,151,73,-10,38,.44,2.1,-.28],[120,122,70,-8,32,.8,4.3,-.24]],
  [[80,349,105,-16,28,0,.2,-.25],[-18,312,108,-10,33,.44,3.7,-.31]],
  []
]
function drawGulls(g,i,elapsed) {
  if (!flocks[i].length) return
  if (i===2) {g.save();g.beginPath();g.rect(177,0,254,283);g.clip()}
  for (const [startX,startY,speed,climb,w,offset,phase,z] of flocks[i]) {
    const u = elapsed-offset
    const wingPhase = 11.6*u+phase+.23*sin(1.7*u+phase)
    const effort = smooth((sin(2.2*u+phase)-.06)*2.5)
    const x = startX+speed*u*(1+z*.09*u)
    if (x < -110 || x>1700) continue
    const y = startY+climb*u+12*sin(u*1.63+phase)+effort*2.7*sin(wingPhase-.5)
    const turn = .16*sin(u*1.9+phase)+.055*cos(u*3.4)
    gull(g,x,y,w*(1+z*.24*u),wingPhase,.06+.94*effort,turn,.67+.18*cos(1.32*u+phase),Math.sign(speed),w<36 ? .83 : .99)
  }
  if (i===2)g.restore()
}

// Water masks leave gunwales, rock shelves, steps and posts untouched.
const waterShapes = [
  [[364,457,899,457,918,475,1070,477,1082,489,1600,489,1600,888,1446,836,1150,751,982,711,818,681,743,665,695,643,661,638,629,649,548,638,552,604,542,576,530,561,496,547,478,531,437,529,419,505,398,485,373,471]],
  [[385,491,565,491,551,513,532,515,492,539,528,550,570,548,530,595,439,576,404,569,386,568],[0,559,38,552,30,684,0,710],[546,617,634,596,605,649,544,652],[230,530,268,545,272,567,227,553]],
  [[178,292,431,292,431,351,398,356,385,377,345,381,341,438,290,451,240,422,238,388,208,388,205,406,178,400],[179,430,210,432,209,452,179,459]],
  [[0,554,1040,554,1057,593,1037,625,1025,727,1008,872,0,872]],
  [[0,507,735,507,673,638,554,789,0,800]]
]
const horizons = [452,484,284,548,500]
const seaAreas = [[360,1600,405],[0,636,218],[178,432,180],[0,1060,335],[0,740,290]]
const palettes = [
  [[32,65,90],[9,30,51],[106,142,164],[255,182,85],662],
  [[50,77,111],[16,39,67],[137,160,197],[248,173,116],310],
  [[41,87,120],[18,44,74],[138,174,208],[253,197,123],399],
  [[28,53,85],[8,20,45],[100,131,175],[254,162,94],387],
  [[33,72,93],[10,36,52],[123,155,169],[225,191,116],266]
]
function hash(n) {
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  n=Math.imul(n^(n>>>16),0x45d9f3b)
  return ((n^(n>>>16))>>>0)/4294967296
}

function prepareSea(i, compact) {
  const path = new Path2D()
  for (const [x,y,...rest] of waterShapes[i]) {
    path.moveTo(x,y)
    for (let k = 0;k<rest.length;k+=2)path.lineTo(rest[k],rest[k+1])
    path.closePath()
  }
  if (i===2) {path.moveTo(251,383);path.lineTo(287,360);path.lineTo(306,355);path.lineTo(335,384);path.closePath()}
  const [left,right,height] = seaAreas[i]
  const n = (i===1 || i===2 ? 1 : 2) + (compact ? 1 : 0)
  const w = Math.ceil((right-left)/n),h=Math.ceil(height/n),layer=layerCanvas(w,h),p=layer.getContext('2d')
  const horizon = horizons[i]
  return {path,n,w,h,left,horizon,p,layer,pixels:p.createImageData(w,h)}
}

// Reuse a single turn for the eleven wave samples at each point on the grid.
const turn = 16384
const radiansToIndex = turn/(2*PI)
let sines
const waveSin = angle => sines[round(angle*radiansToIndex) & (turn-1)]
const waveCos = angle => sines[(round(angle*radiansToIndex) + turn/4) & (turn-1)]
const fourth = x => x*x*x*x

function rollingSea(g,i,t,water) {
  const {path,n,w,h,left,horizon,p,layer,pixels}=water
  const data = pixels.data
  const [sea,deep,light,gold,sun] = palettes[i]
  const scale = [1,.55,.49,.93,.8][i],opacity=[.73,.46,.39,.66,.29][i]
  const step = n/scale
  const width = [1,.7,.5,.89,.76][i]
  // A receding grid of swells. The shorter capillary waves travel more
  // slowly than the long, oblique crests. Project from back to front.
  data.fill(0)
  for (let row = 0; row<h+16;row++) {
    const depth = row*step
    const factor = .36+depth/240
    const z = 185*Math.log(1+depth/83)
    const tint = smooth(1-depth/388)
    const horizonFade = smooth((depth-5)/48)
    const alpha = opacity*horizonFade*(1-smooth((depth-270)/170))
    const st = sin(0.06*z-t*1.6),sm=sin(.104*z-2.42*t)
    if (alpha<.005) continue
    const shore = 340+min(208,depth*1.07)
    for (let col = 0;col<w;col++) {
      const x = left+n*col
      if ((i===0 && x<shore) || (i===1 && (x>40 && x<220 || x>275 && x<382))) continue
      const X = (x-800)/(width*factor)
      const long = waveSin(.009*X+.037*z-1.42*t), wobble=waveSin(.014*X-.056*z+1.66*t)
      const broad = .016*X+.067*z-1.90*t+.76*waveSin(.019*z-.008*X-.72*t)+.47*wobble
      const cross = -.012*X+.105*z-2.49*t+.9*long+st*.7
      const chop = .038*X+.168*z-3.1*t+st+.95*wobble
      const ripple = .081*X-.38*z+4.4*t+sm+long
      const b = waveSin(broad),c=waveSin(cross),d=waveSin(chop),a=waveSin(ripple)
      const height = 7.5*b+3.3*c+1.97*d+1.24*a+1.17*b*b+1.8*long
      const slope = .52*waveCos(broad)+.37*waveCos(cross)+.27*waveCos(chop)+.19*waveCos(ripple)
      const face = clamp(.39+.38*slope+.02*height)
      const waveY = row-height*factor*scale/n
      const y = floor(waveY)
      if (y<0||y>=h) continue
      const grain = hash((floor((col+t*3)/3)+row*913)|0)
      const sparkle = hash((col+row*349)|0)
      const facing = clamp(.47+.022*height+.38*slope)
      const sky = fourth(clamp(.10+.6*facing+.15*a+.13*grain))
      const reflect = Math.exp(-((x-sun)**2)/(1100+180*depth))
      const shine = reflect*fourth(clamp(.47+.39*slope+.17*d+.26*grain))
      const crest = clamp((height-10.2)*.24+slope*.56+(.55-grain)*.72+.21*wobble-.06)
      const white = crest*crest*(.26+.5*sparkle)
      const v = (.32+.54*face)*tint+grain*.095
      const blue = (sky*.54+white*.72)*(.32+.68*tint)
      const amber = shine*(.86+.46*grain)*tint+white*reflect*.4
      const r = deep[0]+(sea[0]-deep[0])*v+light[0]*blue+gold[0]*amber+white*87
      const green = deep[1]+(sea[1]-deep[1])*v+light[1]*blue+gold[1]*amber+white*60
      const bl = deep[2]+(sea[2]-deep[2])*v+light[2]*blue+gold[2]*amber+white*41
      const edge = i===0?smooth((x-shore)/80):1
      const strength = 255*edge*min(.98,alpha*(.78+blue+white+shine))
      for (let j = 0;j<2&&y+j<h;j++) {
        const at = ((y+j)*w+col)*4
        data[at]=r;data[at+1]=green;data[at+2]=bl;data[at+3]=strength
      }
    }
  }
  p.putImageData(pixels,0,0)
  g.save()
  g.clip(path,'evenodd')
  g.imageSmoothingEnabled=false
  g.drawImage(layer,left,horizon,w*n,h*n)
  g.restore()
}

// Windblown spindrift at the foot of the steps, in little bursts.
function splash(g,x,y,w,height,age,speed) {
  if (age<0||age>1.3) return
  g.save()
  for (let j = 0;j<142;j++) {
    const k = hash(j*84+83),u=hash(j*143+17),d=hash(j*13+2)
    const life = (age-.25*u-.11*k)/(.47+.45*d)
    if (life<0||life>1) continue
    const px = x+w*(k-.5)*(.36+.89*life)+speed*life
    const py = y-height*4*life*(1-life)*(.18+.82*d)*(1-abs(k-.5))
    const size = round(1+3*(1-d)*(1-life))
    g.fillStyle='rgba(217,232,248,'+(.82*(1-life)*smooth(life*12))+')'
    g.fillRect(round(px),round(py),size+1,size)
  }
  g.restore()
}

function drawSpray(g,i,t) {
  if (i===0) {
    splash(g,933,475,58,18,t-1.6,14)
    splash(g,1511,486,50,16,t-3.3,9)
  } else if (i===1) {
    for (const a of [4.97,7.36]) {
      splash(g,575,554,122,69,t-a,20)
      splash(g,513,548,84,38,t-a-.21,6)
      splash(g,769,724,54,49,t-a-.61,4)
    }
    splash(g,1479,741,55,60,t-6.15,9)
  }
}

// Keep scratch canvases local to one screening. Cut times stay on the
// prologue timeline, while each flock starts relative to its own shot.
export function prologueMotion(canvas, pictures) {
  sines ??= Float32Array.from({ length:turn }, (_,i) => sin(i/radiansToIndex))
  const skies = [], water = []
  const compact = canvas.clientWidth < 900
  return (ctx,index,time,elapsed) => {
    water[index] ??= prepareSea(index,compact)
    rollingSea(ctx,index,time,water[index])
    drawSpray(ctx,index,time)
    if (skyPatches[index]) {
      skies[index] ??= cloudLayer(index,pictures[index])
      for (const patch of skies[index]) ctx.drawImage(...patch)
    }
    drawGulls(ctx,index,elapsed)
  }
}
