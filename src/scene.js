import { Application, Sprite, Texture } from 'pixi.js'
import { surface } from './art/pixels.js'
import { landscape } from './art/coast.js'
import { island } from './art/island.js'
import { beam, animate } from './art/motion.js'
import { LAMP_X, LAMP_Y } from './art/buildings.js'

export async function createScene(canvas, panel, state) {
  const app = new Application()
  await app.init({ canvas, preference: 'canvas', antialias: false, background: '#121a39' })
  app.ticker.maxFPS = 24
  let world, ray, glow, sea, shore, water, tint, daylight, lastAppearance
  let time = 0

  function layer(p, x=0, y=0) {
    const texture = Texture.from(p.canvas)
    texture.source.scaleMode = 'nearest'
    const sprite = new Sprite(texture)
    sprite.position.set(x,y)
    app.stage.addChild(sprite)
    return sprite
  }

  function rebuild() {
    const width = canvas.clientWidth, height = canvas.clientHeight
    const available = panel.getBoundingClientRect().top - canvas.getBoundingClientRect().top
    if (!width || !height) return
    const mobile = width <= 760
    const scale = Math.min(width/312, (available - (mobile ? 120 : 45))/204)
    const w = Math.ceil(width/scale), h = Math.ceil(height/scale)
    const x = Math.round(w/2), y = Math.round(available/scale - 65)
    world = { w,h,x,y }
    app.renderer.resize(w,h)
    for (const child of app.stage.removeChildren()) child.destroy({ texture: true, textureSource: true })
    // Keep the moon below the stacked inventory on short phone screens.
    const skyY = Math.round(Math.max(y*0.455, (mobile ? 140 : 98)/scale + 13))
    layer(landscape(w,h,y,skyY))
    daylight = layer(landscape(w,h,y,skyY,true))
    const wash = surface(w,h)
    wash.rect(wash.gradient(0,y,[[0,'#10194a33'],[0.57,'#10194a55'],[1,'#10194a']]),0,0,w,h)
    tint = layer(wash)
    sea = surface(w,h)
    water = layer(sea)
    ray = layer(beam(Math.ceil(w*0.51)),x+LAMP_X,y+LAMP_Y)
    ray.anchor.set(0,0.5)
    shore = island(state.light>0,state.levels.pier)
    layer(shore,x-144,y-134)
    const halo = surface(75,75)
    halo.glow(37,37,37,'#ffbb3c70')
    halo.glow(37,37,12,'#fff78bb0')
    glow = layer(halo,x+LAMP_X-37,y+LAMP_Y-37)
    lastAppearance = appearance()
  }

  const appearance = () => Number(state.light>0) + 2 * Number(state.levels.pier>0)
  const resize = new ResizeObserver(rebuild)
  resize.observe(canvas)
  resize.observe(panel)
  rebuild()
  app.ticker.add(ticker => {
    if (!world) return
    if (appearance() !== lastAppearance) rebuild()
    if (state.motion) time += ticker.deltaMS / 1000
    const power = state.light ? 0.38 + state.light*0.005 + state.levels.lens*0.024 : 0
    ray.alpha = power
    ray.scale.y = 0.72 + Math.sin(time*0.45)*0.12 + state.levels.lens*0.06
    ray.rotation = 0.04 + Math.sin(time*0.28)*0.105
    glow.alpha = power*(0.9+Math.sin(time*2.1)*0.08)
    const hour = (19.5+state.elapsed/60000)%24
    tint.alpha = Math.max(0, Math.min(0.5, (Math.abs(12-hour)-8)*0.25))
    daylight.alpha = Math.max(0, Math.min(1, (7-Math.abs(12-hour))/1.6))
    animate(sea,world,shore.canvas,time,daylight.alpha)
    water.texture.source.update()
  })
}
