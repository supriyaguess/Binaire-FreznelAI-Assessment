function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export function mixColors(a: string, b: string, t: number) {
  const x = hexToRgb(a)
  const y = hexToRgb(b)
  const out = x.map((v, i) => Math.round(v + (y[i] - v) * t))
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('')
}

export function percentColor(percent: number) {
  const p = Math.min(100, Math.max(0, percent))
  if (p < 50) return mixColors('#4caf50', '#e6d84a', p / 50)
  return mixColors('#e6d84a', '#e0443e', (p - 50) / 50)
}

export const colors = {
  dim: '#4a4a4a',
  text: '#d0d0d0',
  gray: '#888888',
  cpu: '#6aa84f',
  mem: '#cc7a7a',
  disk: '#c9a95a',
  net: '#a073c9',
  proc: '#6fa8dc',
  down: '#8e63c4',
  downTop: '#d98be0',
  up: '#c0508a',
  upTop: '#f0a0c0',
}
