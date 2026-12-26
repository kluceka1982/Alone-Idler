export { random } from '../random.js'

// Cropped textures keep their origins in logical coordinates.
export function detailSurface(x,y,width,height,scale) {
  return { ...surface(width*scale,height*scale), x, y }
}

// Terrain sheets use native texels, weather brushes use world coordinates.
export function clearBehind({ctx,fine},mask,scale) {
  const unit=fine?1:scale
  const {canvas,x,y}=mask
  ctx.save()
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='destination-out'
  ctx.drawImage(canvas,x*unit,y*unit,canvas.width*unit/scale,canvas.height*unit/scale)
  ctx.restore()
}

// Keep terrain coordinates on the original logical grid. A single
// stroke defaults to one texel, and all edges snap to quarter pixels.
export function quarterGrid(p) {
  const snap=n=>Math.round(4*n)
  return {
    ...p,
    rect:(c,x,y,w=.25,h=.25)=>p.rect(c,4*x,4*y,4*w,4*h),
    line:(c,x,y,a,b,w=.25)=>p.line(c,4*x,4*y,4*a,4*b,4*w),
    oval:(c,x,y,r,h=r)=>p.oval(c,4*x,4*y,snap(r),snap(h)),
    poly:(c,...points)=>p.poly(c,...points.map(snap)),
    glow:(x,y,r,c)=>p.glow(4*x,4*y,4*r,c),
    gradient:(a,b,colors)=>p.gradient(4*a,4*b,colors),
  }
}

// All edges land on the pixel grid, including sloping roofs and cliffs.
export function surface(w, h, canvas = document.createElement('canvas')) {
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false
  return raster(canvas,ctx,1)
}

// Both brushes follow the same quarter grid. Older painters expect a
// logical pixel for an unspecified width, detail strokes use one texel.
export function logicalBrush(grid) {
  return {
    ...grid,
    rect:(c,x,y,w=1,h=1)=>grid.rect(c,x,y,w,h),
    line:(c,x,y,a,b,w=1)=>grid.line(c,x,y,a,b,w),
  }
}

// Keep translations and drawImage calls in world coordinates.
export function weatherSurface(w,h) {
  return weatherGrid(surface(w*4,h*4))
}

// Reuse the landscape buffer when only a gust or the snow depth changes.
export function landscapeBuffer(previous,w,h,fine) {
  const scale=fine?4:1
  if(!previous || !!previous.fine!==!!fine ||
      previous.canvas.width!==w*scale || previous.canvas.height!==h*scale) {
    return (fine?weatherSurface:surface)(w,h)
  }
  previous.ctx.clearRect(0,0,w,h)
  return previous
}

export function weatherGrid(p) {
  p.ctx.scale(4,4)
  p.fine=quarterGrid(raster(p.canvas,p.ctx,.25))
  return Object.assign(p,logicalBrush(p.fine))
}

function raster(canvas,ctx,unit) {
  // Set the paint once per stroke. Keep the individual fills: adjacent
  // translucent pixels can overlap along a line or a rain streak.
  function fill(x, y, width = 1, height = 1) {
    ctx.fillRect(unit*Math.round(x),unit*Math.round(y),unit*Math.round(width),unit*Math.round(height))
  }

  function rect(color, x, y, width, height) {
    ctx.fillStyle = color
    fill(x,y,width,height)
  }

  function line(color, x, y, endX, endY, size = 1) {
    ctx.fillStyle = color
    const length = Math.ceil(Math.max(Math.abs(endX - x), Math.abs(endY - y), 1))
    for (let i = 0; i <= length; i++) {
      fill(x + (endX - x) * i / length, y + (endY - y) * i / length, size, size)
    }
  }

  function oval(color, x, y, rx, ry = rx) {
    ctx.fillStyle = color
    for (let i = -ry; i <= ry; i++) {
      const row = Math.floor(rx * Math.sqrt(1 - (i / (ry + 0.3)) ** 2))
      fill(x - row, y + i, 2 * row + 1)
    }
  }

  function poly(color, ...points) {
    ctx.fillStyle = color
    const ys = points.filter((_, i) => i % 2)
    const bottom=Math.max(...ys), cuts=[]
    for (let y = Math.min(...ys); y < bottom; y++) {
      cuts.length=0
      for (let i = 0; i < points.length; i += 2) {
        const [ax, ay] = [points[i], points[i + 1]]
        const [bx, by] = [points[(i+2) % points.length], points[(i+3) % points.length]]
        if ((ay > y) !== (by > y)) cuts.push(Math.round(ax + (bx-ax) * (y-ay) / (by-ay)))
      }
      cuts.sort((a,b) => a-b)
      for (let i = 1; i < cuts.length; i += 2) fill(cuts[i-1], y, cuts[i]-cuts[i-1])
    }
  }

  function glow(x, y, radius, color) {
    const g = ctx.createRadialGradient(unit*x,unit*y,0,unit*x,unit*y,unit*radius)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(g, x-radius, y-radius, radius*2, radius*2)
  }

  function gradient(y, endY, colors) {
    const g = ctx.createLinearGradient(0,unit*y,0,unit*endY)
    for (const [stop, color] of colors) g.addColorStop(stop, color)
    return g
  }

  return { canvas, ctx, rect, oval, poly, line, glow, gradient }
}
