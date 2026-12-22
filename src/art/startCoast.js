import { coastLayout, LAMP_Y } from './anchors.js'
import { disc, headlands, landscape } from './coast.js'
import { island } from './island.js'
import { random } from './pixels.js'

// A single dusk painting independent of the player's clock, weather and room.
export function paintStartCoast(canvas) {
  const { clientWidth:width, clientHeight:height } = canvas
  if (!width || !height) return
  const portrait = width <= height
  const scale = portrait ? Math.min(width/310, height/520) : Math.min(width/460, height/324)
  const w = canvas.width = Math.ceil(width/scale)
  const h = canvas.height = Math.ceil(height/scale)
  const y = Math.round(h * (portrait ? .43 : .56))
  const layout = coastLayout(w,h,y,0)
  const x = portrait ? layout.centre : Math.round(w*.74)
  const sky = landscape(w,h,y)
  const { ctx } = sky
  const moon = Math.round(w * (portrait ? .18 : .49))
  const moonY = portrait ? Math.round(y*.64) : y-83
  ctx.drawImage(disc(true).canvas,moon-34,moonY-34)
  ctx.drawImage(headlands(w,false).canvas,0,y-50)
  const rand = random(141)
  for (let i=0; i<85; i++) {
    const depth = rand(0,Math.round((h-y)*.68))
    const spread = 8+Math.round(depth*.3)
    sky.rect(rand() ? '#ffdd9266' : '#ffe6ad36',moon+rand(-spread,spread),y+depth,rand(1,10))
  }
  const { trees, land, front, house, glass } = island(layout,true,0,0,false,1)
  trees.sway(0)
  ctx.drawImage(trees.pixels.canvas,x-48,y-layout.originY)
  for (const layer of [land,front,house,glass]) ctx.drawImage(layer.canvas,x-layout.originX,y-layout.originY)
  const lamp = y+LAMP_Y
  const beam = ctx.createLinearGradient(0,0,x,0)
  beam.addColorStop(0,'#ffde8a00')
  beam.addColorStop(.55,'#ffde8a22')
  beam.addColorStop(1,'#ffeb9eae')
  sky.poly(beam,0,lamp-22,x,lamp-5,x,lamp+6,0,lamp+(portrait ? 69 : 35))
  sky.glow(x,lamp,62,'#ffb64088')
  sky.glow(x,lamp,23,'#ffeaa1ed')
  canvas.getContext('2d').drawImage(sky.canvas,0,0)
}
