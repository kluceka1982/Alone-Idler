// Eight points, with the longer cardinal needles split into light and shade.
export function compassRose({oval,line,poly},x,y) {
  const ink='#613634'
  oval(ink,x,y,7.75)
  oval('#ffe6a3',x,y,7.25)
  for(let i=0;i<32;i++) {
    const a=i*Math.PI/16,u=Math.sin(a),v=-Math.cos(a),r=i%4?6.5:5.75
    line(ink,x+r*u,y+r*v,x+7*u,y+7*v,.25)
    if(i%4) continue
    const b=i%8?4.5:7.25
    for(const d of [-1,1]) {
      poly(d<0?i?'#29354a':'#ae3126':'#c78141',x,y,x+u*b,y+v*b,x+u+d*v,y+v-d*u)
    }
  }
  oval(ink,x,y,1.25)
  oval('#ffca5f',x,y,.75)
}
