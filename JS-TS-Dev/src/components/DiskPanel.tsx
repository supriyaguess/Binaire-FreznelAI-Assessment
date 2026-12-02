import React from 'react'
import { Box, Text } from 'ink'
import { BoxFrame } from './BoxFrame'
import { Meter } from './Meter'
import { colors, percentColor } from '../utils/colors'
import { DiskData } from '../models/types'
import { formatBytes, formatShort, twoSides } from '../utils/format'

type Props = {
  width: number
  height: number
  disk: DiskData
  focused: boolean
}

function UsageRow({ label, percent, size, width, color }: { label: string; percent: number; size: number; width: number; color: string }) {
  const left = label + String(Math.round(percent)).padStart(3, ' ') + '% '
  const sizeText = ' ' + formatBytes(size)
  const barW = Math.max(0, width - left.length - sizeText.length)
  return (
    <Text>
      <Text color={colors.gray}>{left}</Text>
      <Meter percent={percent} width={barW} color={color} />
      <Text color={colors.text}>{sizeText}</Text>
    </Text>
  )
}

export function DiskPanel({ width, height, disk, focused }: Props) {
  const innerW = width - 2
  const innerH = height - 2
  const rows = []

  for (let i = 0; i < disk.disks.length; i++) {
    const d = disk.disks[i]
    if (rows.length + 3 > innerH - 1) break
    rows.push(<Text key={'n' + i} color="#ffffff" bold>{twoSides(d.mount, formatBytes(d.size), innerW)}</Text>)
    rows.push(<UsageRow key={'u' + i} label="Used:" percent={d.percent} size={d.used} width={innerW} color={percentColor(d.percent)} />)
    rows.push(<UsageRow key={'f' + i} label="Free:" percent={100 - d.percent} size={d.size - d.used} width={innerW} color="#5aa05a" />)
  }

  return (
    <BoxFrame width={width} height={height} title="disks" right="io" color={colors.disk} focused={focused}>
      <Box flexDirection="column">{rows}</Box>
      <Box flexGrow={1} />
      <Text color={colors.gray}>{twoSides('read  ' + formatShort(disk.readSpeed) + '/s', 'write ' + formatShort(disk.writeSpeed) + '/s', innerW)}</Text>
    </BoxFrame>
  )
}
