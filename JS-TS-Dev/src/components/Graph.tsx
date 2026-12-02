import React from 'react'
import { Box, Text } from 'ink'
import { clamp } from '../utils/format'
import { percentColor } from '../utils/colors'

type Props = {
  values: number[]
  width: number
  height: number
  max?: number
  flip?: boolean
  colorAt?: (fraction: number) => string
}

const leftDots = [0x01, 0x02, 0x04, 0x40]
const rightDots = [0x08, 0x10, 0x20, 0x80]

function cellDots(dots: number[], amount: number, flip: boolean) {
  let mask = 0
  for (let i = 0; i < amount; i++) {
    const index = flip ? i : 3 - i
    mask = mask | dots[index]
  }
  return mask
}

export function Graph({ values, width, height, max = 100, flip = false, colorAt }: Props) {
  if (width <= 0 || height <= 0) return null
  const samples = width * 2
  const data = values.slice(-samples)
  while (data.length < samples) data.unshift(0)

  const total = height * 4
  const levels = data.map((v) => clamp(Math.round((v / max) * total), 0, total))

  const rows = []
  for (let r = 0; r < height; r++) {
    const steps = flip ? r : height - 1 - r
    const fraction = (steps + 0.5) / height
    const color = colorAt ? colorAt(fraction) : percentColor(fraction * 100)
    let text = ''
    for (let c = 0; c < width; c++) {
      const left = clamp(levels[c * 2] - steps * 4, 0, 4)
      const right = clamp(levels[c * 2 + 1] - steps * 4, 0, 4)
      const mask = cellDots(leftDots, left, flip) | cellDots(rightDots, right, flip)
      text += mask === 0 ? ' ' : String.fromCharCode(0x2800 + mask)
    }
    rows.push(<Text key={r} color={color}>{text}</Text>)
  }
  return <Box flexDirection="column" width={width} height={height}>{rows}</Box>
}
