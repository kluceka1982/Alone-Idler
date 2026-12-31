export function bedroomLayout(w,h) {
  const scale=Math.min(1.1,w/380)
  const extra=w-380*scale
  const anchor=Math.round(42*scale+extra*0.32)
  const stove=anchor+Math.round(9*scale)
  const chair=anchor+Math.round(89*scale)
  const bed=Math.round(222*scale+extra*0.58)
  const floor=Math.round(h*0.72)-Math.round(Math.max(0,325-h)*0.14)
  const seat=floor+Math.round(18*scale)
  const left=anchor+Math.round((h>355?17:39)*scale)
  const width=bed-left+Math.round(12*scale)
  const bottom=floor-Math.round(69*scale), y=Math.max(36,Math.min(76,Math.round(h*0.15)),bottom-206)
  const pane={x:left,y,width,height:bottom-y,bottom,cols:width<145?3:5,rows:Math.max(2,Math.round((bottom-y)/49))}
  const woolX=(Math.min(Math.round(stove/scale),Math.round(stove/scale/2)+23)+29)*scale
  const woolY=seat+19*scale
  return {w,h,bed,floor,pane,stove,chair,seat,scale,woolX,woolY,
    rockX:bed+107*scale,basketX:bed+24*scale,basketY:seat+21*scale,runnerX:chair+53*scale}
}

// Count upwards within each section so adding a shelf on resize never
// moves the switch of an existing candle to a different part of the room.
export function shelfRows({w,bed,pane,stove,floor,scale}) {
  const end=pane.x+pane.width, foot=bed+Math.round(153*scale)
  const left=stove-Math.round(30*scale)
  const rows=[]
  function add(section,x,end,y,row) {
    const keys=[]
    if(row%3===0) {
      keys.push(section+row+'a')
      if(end-x>86) keys.push(section+row+'b')
    }
    rows.push({section,x,end,y,row,keys})
  }
  if(left>51) for(let b=floor-28,i=1;b>65;b-=46,i++) add('left',-6,left-7,b,i)
  if(w-foot>55) for(let b=floor-80,i=2;b>55;b-=50,i++) add('right',foot+10,w-8,b,i)
  for(let b=floor-Math.round(111*scale)-50,i=0;b>=60;b-=55,i++) add('above',end+14,foot-6,b,i)
  return rows
}

export function bedroomLights(layout,pieces) {
  const lights=['books']
  if(layout.pane.width>135) lights.push('sill')
  if(pieces?.lamp?.shown) lights.push('bedside')
  lights.push('garland')
  for(const row of shelfRows(layout)) lights.push(...row.keys)
  return lights
}
