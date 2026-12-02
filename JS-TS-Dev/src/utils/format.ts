export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export function formatBytes(bytes: number) {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB']
  let n = bytes
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n = n / 1024
    i++
  }
  if (i === 0) return n.toFixed(0) + ' B'
  return n.toFixed(2) + ' ' + units[i]
}

export function formatShort(bytes: number) {
  const units = ['B', 'K', 'M', 'G', 'T']
  let n = bytes
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n = n / 1024
    i++
  }
  if (n >= 100 || i === 0) return n.toFixed(0) + units[i]
  return n.toFixed(1) + units[i]
}

export function formatBits(bytesPerSec: number) {
  const units = ['bitps', 'Kbitps', 'Mbitps', 'Gbitps']
  let n = bytesPerSec * 8
  let i = 0
  while (n >= 1000 && i < units.length - 1) {
    n = n / 1000
    i++
  }
  return n.toFixed(i === 0 ? 0 : 2) + ' ' + units[i]
}

export function formatUptime(seconds: number) {
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const two = (x: number) => String(x).padStart(2, '0')
  const base = two(h) + ':' + two(m) + ':' + two(s)
  if (d > 0) return d + 'd ' + base
  return base
}

export function formatClock(date: Date) {
  const two = (x: number) => String(x).padStart(2, '0')
  return two(date.getHours()) + ':' + two(date.getMinutes()) + ':' + two(date.getSeconds())
}

export function cut(text: string, width: number) {
  if (width <= 0) return ''
  if (text.length <= width) return text.padEnd(width, ' ')
  return text.slice(0, width)
}

export function cutLeft(text: string, width: number) {
  if (width <= 0) return ''
  if (text.length <= width) return text.padStart(width, ' ')
  return text.slice(0, width)
}

export function twoSides(left: string, right: string, width: number) {
  let l = left
  if (l.length + right.length + 1 > width) {
    l = l.slice(0, Math.max(0, width - right.length - 1))
  }
  const space = width - l.length - right.length
  return l + ' '.repeat(Math.max(0, space)) + right
}
