export { random } from '../random.js'

// Only the two material studies use finer texels. Their origins stay in
// logical island coordinates, including when a camera offset is applied.
export function detailSurface(x,y,width,height,scale) {
  return { ...surface(width*scale,height*scale), x, y }
}

// All edges land on the pixel grid, including sloping roofs and cliffs.
export function surface(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = false

  function rect(color, x, y, width = 1, height = 1) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
  }

  function line(color, x, y, endX, endY, size = 1) {
    const length = Math.ceil(Math.max(Math.abs(endX - x), Math.abs(endY - y), 1))
    for (let i = 0; i <= length; i++) {
      rect(color, x + (endX - x) * i / length, y + (endY - y) * i / length, size, size)
    }
  }

  function oval(color, x, y, rx, ry = rx) {
    for (let i = -ry; i <= ry; i++) {
      const row = Math.floor(rx * Math.sqrt(1 - (i / (ry + 0.3)) ** 2))
      rect(color, x - row, y + i, 2 * row + 1)
    }
  }

  function poly(color, ...points) {
    const ys = points.filter((_, i) => i % 2)
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const cuts = []
      for (let i = 0; i < points.length; i += 2) {
        const [ax, ay] = [points[i], points[i + 1]]
        const [bx, by] = [points[(i+2) % points.length], points[(i+3) % points.length]]
        if ((ay > y) !== (by > y)) cuts.push(Math.round(ax + (bx-ax) * (y-ay) / (by-ay)))
      }
      cuts.sort((a,b) => a-b)
      for (let i = 1; i < cuts.length; i += 2) rect(color, cuts[i-1], y, cuts[i]-cuts[i-1])
    }
  }

  function glow(x, y, radius, color) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    rect(g, x-radius, y-radius, radius*2, radius*2)
  }

  function gradient(y, endY, colors) {
    const g = ctx.createLinearGradient(0, y, 0, endY)
    for (const [stop, color] of colors) g.addColorStop(stop, color)
    return g
  }

  return { canvas, ctx, rect, oval, poly, line, glow, gradient }
}
