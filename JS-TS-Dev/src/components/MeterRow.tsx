import React from 'react'
import { Text } from 'ink'
import { Meter } from './Meter'
import { colors } from '../utils/colors'
import { cut, cutLeft } from '../utils/format'

type Props = {
  label: string
  labelWidth: number
  percent: number
  barWidth: number
  right: string
  rightWidth: number
  color?: string
}

export function MeterRow(p: Props) {
  return (
    <Text>
      <Text color={colors.gray}>{cut(p.label, p.labelWidth)}</Text>
      <Meter percent={p.percent} width={p.barWidth} color={p.color} />
      <Text color={colors.text}>{cutLeft(p.right, p.rightWidth)}</Text>
    </Text>
  )
}
