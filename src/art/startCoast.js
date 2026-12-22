import { coastLayout, LAMP_Y } from './anchors.js'
import { disc, headlands, headlands4, landscape } from './coast.js'
import { fineBuildings, fineTerrain, island } from './island.js'
import { random, weatherSurface } from './pixels.js'

// A single dusk painting independent of the player's clock, weather and room.
export function paintStartCoast(canvas, resolution = 4) {
  const { clientWidth:width, clientHeight:height } = canvas
  if (!width || !height) return
  const portrait = width <= height
  const scale = portrait ? Math.min(width/310, height/520) : Math.min(width/460, height/324)
  const w = Math.ceil(width/scale), h = Math.ceil(height/scale)
  const fine = resolution === 4
  const y = Math.round(h * (portrait ? .43 : .56))
  const layout = coastLayout(w,h,y,0)
  const x = portrait ? layout.centre : Math.round(w*.74)
  const sky = landscape(w,h,y,false,fine)
  const { ctx } = sky
  // Both brushes use island coordinates. The detailed layers have their own
  // cropped origins and four source pixels per logical pixel on each axis.
  function draw(layer, left, top) {
    const image = layer.canvas
    ctx.drawImage(image,left,top,image.width/resolution,image.height/resolution)
  }
  const moon = Math.round(w * (portrait ? .18 : .49))
  const moonY = portrait ? Math.round(y*.64) : y-83
  draw(disc(true,0,fine ? weatherSurface(68,68) : undefined),moon-34,moonY-34)
  draw(fine ? headlands4(w,false) : headlands(w,false),0,y-50)
  const rand = random(141)
  for (let i=0; i<85; i++) {
    const depth = rand(0,Math.round((h-y)*.68))
    const spread = 8+Math.round(depth*.3)
    sky.rect(rand() ? '#ffdd9266' : '#ffe6ad36',moon+rand(-spread,spread),y+depth,rand(1,10),fine ? .5 : 1)
  }
  const terrain = fine ? fineTerrain(layout,0,1) : island(layout,true,0,0,false,1)
  const { trees, land, front } = terrain
  const { house, glass } = fine ? fineBuildings(layout,true,0,false,1) : terrain
  trees.sway(0)
  draw(trees.pixels,x-48,y-layout.originY)
  for (const layer of [land,house,glass,front]) {
    draw(layer,x+(layer.x ?? -layout.originX),y+(layer.y ?? -layout.originY))
  }
  const lamp = y+LAMP_Y
  const beam = ctx.createLinearGradient(0,0,x,0)
  beam.addColorStop(0,'#ffde8a00')
  beam.addColorStop(.55,'#ffde8a22')
  beam.addColorStop(1,'#ffeb9eae')
  sky.poly(beam,0,lamp-22,x,lamp-5,x,lamp+6,0,lamp+(portrait ? 69 : 35))
  sky.glow(x,lamp,62,'#ffb64088')
  sky.glow(x,lamp,23,'#ffeaa1ed')
  canvas.width = sky.canvas.width
  canvas.height = sky.canvas.height
  canvas.getContext('2d').drawImage(sky.canvas,0,0)
}
