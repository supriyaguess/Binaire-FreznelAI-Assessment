import React from 'react'
import { Box, Text } from 'ink'
import { BoxFrame } from './BoxFrame'
import { Meter } from './Meter'
import { colors } from '../utils/colors'
import { MemoryData } from '../models/types'
import { formatBytes, twoSides } from '../utils/format'

type Props = {
  width: number
  height: number
  memory: MemoryData
  focused: boolean
}

export function MemPanel({ width, height, memory, focused }: Props) {
  const innerW = width - 2
  const innerH = height - 2
  const withBars = innerH >= 10

  const items = [
    { label: 'Used', value: memory.used, percent: (memory.used / memory.total) * 100, color: '#cc5555' },
    { label: 'Avail', value: memory.available, percent: (memory.available / memory.total) * 100, color: '#5aa05a' },
    { label: 'Cache', value: memory.cache, percent: (memory.cache / memory.total) * 100, color: '#5a8fc0' },
  ]
  if (memory.swapTotal > 0) {
    items.push({ label: 'Swap', value: memory.swapUsed, percent: (memory.swapUsed / memory.swapTotal) * 100, color: '#d0a040' })
  }

  const rows = []
  rows.push(<Text key="total" color={colors.text}>{twoSides('Total:', formatBytes(memory.total), innerW)}</Text>)
  for (const item of items) {
    rows.push(<Text key={item.label} color={colors.gray}>{twoSides(item.label + ':', formatBytes(item.value), innerW)}</Text>)
    if (withBars) {
      rows.push(
        <Text key={item.label + 'bar'}>
          <Meter percent={item.percent} width={innerW - 4} color={item.color} />
          <Text color={colors.text}>{String(Math.round(item.percent)).padStart(3, ' ') + '%'}</Text>
        </Text>
      )
    }
  }

  return (
    <BoxFrame width={width} height={height} title="²mem" color={colors.mem} focused={focused}>
      <Box flexDirection="column">{rows}</Box>
    </BoxFrame>
  )
}
