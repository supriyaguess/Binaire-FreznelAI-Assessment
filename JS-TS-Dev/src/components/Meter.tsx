import React from 'react'
import { Text } from 'ink'
import { clamp } from '../utils/format'
import { percentColor } from '../utils/colors'

type Props = {
  percent: number
  width: number
  color?: string
}

export function Meter({ percent, width, color }: Props) {
  if (width <= 0) return null
  const filled = Math.round((clamp(percent, 0, 100) / 100) * width)
  const parts = []
  for (let i = 0; i < filled; i++) {
    parts.push(<Text key={i} color={color || percentColor((i / width) * 100)}>█</Text>)
  }
  return (
    <Text>
      {parts}
      <Text color="#333333">{'░'.repeat(width - filled)}</Text>
    </Text>
  )
}
