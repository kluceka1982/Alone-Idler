import { Application, Sprite, Texture } from 'pixi.js'
import { surface } from './art/pixels.js'
import { landscape, disc } from './art/coast.js'
import { island, islandShadows } from './art/island.js'
import { atmosphere, sunlight } from './art/weather.js'
import { createFireflies, createRain, drawRain, rainIntensity } from './art/particles.js'
import { beam, createWaves, animate } from './art/motion.js'
import { createCamera, projectBeacon } from './art/perspective.js'
import { LAMP_X, LAMP_Y } from './art/buildings.js'

export async function createScene(canvas, panel, state) {
  const app = new Application()
  await app.init({ canvas, preference: 'canvas', antialias: false, background: '#121a39' })
  app.ticker.maxFPS = 24
  let world, ray, glow, sea, shore, land, water, tint, daylight, lastAppearance
  let sun, moon, updateWeather, updateShadows
  let front, particles
  const fireflies = createFireflies()
  const camera = createCamera()
  const game = canvas.parentElement
  game.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !state.motion) return
    const bounds = canvas.getBoundingClientRect()
    camera.point((event.clientX-bounds.left)/bounds.width,(event.clientY-bounds.top)/bounds.height)
  })
  game.addEventListener('pointerleave',camera.center)
  window.addEventListener('blur',camera.center)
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
    world = { w,h,x,y, horizon: y, waves: createWaves(w,h-y) }
    world.rain = createRain(world)
    app.renderer.resize(w,h)
    for (const child of app.stage.removeChildren()) child.destroy({ texture: true, textureSource: true })
    // Keep both discs clear of the stacked inventory on short phone screens.
    const minY = (mobile ? 140 : 98)/scale + 13
    world.noonY = Math.max(y*0.26,minY)
    layer(landscape(w,h,y))
    daylight = layer(landscape(w,h,y,true))
    moon = layer(disc(true),Math.round(w*0.215),Math.round(Math.max(y*0.455,minY)))
    moon.anchor.set(0.5)
    sun = layer(disc())
    sun.anchor.set(0.5)
    updateWeather = atmosphere(layer,w,y)
    const wash = surface(w,h)
    wash.rect(wash.gradient(0,y,[[0,'#10194a33'],[0.57,'#10194a55'],[1,'#10194a']]),0,0,w,h)
    tint = layer(wash)
    sea = surface(w,h)
    water = layer(sea)
    ray = layer(beam())
    ray.anchor.set(0,0.5)
    const base = island(state.light>0,state.levels.pier).canvas
    shore = surface(base.width,base.height)
    updateShadows = islandShadows(base,shore)
    land = layer(shore,x-144,y-134)
    const halo = surface(75,75)
    halo.glow(37,37,37,'#ffbb3c70')
    halo.glow(37,37,12,'#fff78bb0')
    glow = layer(halo,x+LAMP_X,y+LAMP_Y)
    glow.anchor.set(0.5)
    front = surface(w,h)
    particles = layer(front)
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
    const shift = camera.step(ticker.deltaMS,world.w,state.motion)
    world.x = Math.round(world.w/2)+shift.x
    world.y = world.horizon+shift.y
    land.position.set(world.x-144,world.y-134)
    glow.position.set(world.x+LAMP_X,world.y+LAMP_Y)
    const light = projectBeacon(time,world.w,state.light,state.levels.lens)
    // Let the gallery occlude the far half of the sweep.
    const inFront = app.stage.getChildIndex(ray) > app.stage.getChildIndex(land)
    if (inFront !== (light.dz > 0)) app.stage.swapChildren(ray,land)
    ray.rotation = light.rotation
    ray.position.set(glow.x + light.startX, glow.y + light.startY)
    ray.width = light.length
    ray.height = light.diameter
    ray.alpha = light.power * (0.82 + 0.18*light.dz - 0.53*light.facing)
    glow.scale.set(1 + 0.85*light.facing)
    glow.alpha = light.power * (0.86 + 0.14*light.dz)
    const hour = (19.5+state.elapsed/60000)%24
    const rain = rainIntensity(state.elapsed)
    const night = Math.max(0, Math.min(0.5, (Math.abs(12-hour)-8)*0.25))
    tint.alpha = night + (0.65-night)*rain*0.68
    const sky = sunlight(hour)
    sky.shadowAlpha *= 1-rain*0.9
    daylight.alpha = sky.daylight
    moon.alpha = sky.moonAlpha*(1-rain*0.85)
    sun.alpha = sky.sunAlpha*(1-rain*0.85)
    sun.position.set(Math.round(world.w*sky.sunX),
      Math.round(world.horizon-16-(world.horizon-16-world.noonY)*sky.elevation))
    updateWeather(time,sky,shift)
    if (updateShadows(hour,sky)) land.texture.source.update()
    animate(sea,world,shore.canvas,time,sky,light,shift)
    drawRain(sea,world,time,rain,0)
    drawRain(sea,world,time,rain,1)
    water.texture.source.update()
    const brightness = sky.moonAlpha*Math.max(0,1-rain*2)
    particles.visible = Boolean(rain || brightness)
    if (particles.visible) {
      front.ctx.clearRect(0,0,world.w,world.h)
      fireflies(front,world,time,brightness)
      drawRain(front,world,time,rain,2)
      particles.texture.source.update()
    }
  })
}
