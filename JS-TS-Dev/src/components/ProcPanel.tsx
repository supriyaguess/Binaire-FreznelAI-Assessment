import React from 'react'
import { Box, Text } from 'ink'
import { BoxFrame, TagType } from './BoxFrame'
import { colors, percentColor } from '../utils/colors'
import { ProcessItem, SortKey } from '../models/types'
import { clamp, cut, cutLeft, formatShort } from '../utils/format'

type Props = {
  width: number
  height: number
  list: ProcessItem[]
  selected: number
  sortKey: SortKey
  reverse: boolean
  tree: boolean
  showCores: boolean
  filter: string
  typing: boolean
  message: string
  focused: boolean
}

function MiniBar({ percent, width }: { percent: number; width: number }) {
  const filled = Math.round((clamp(percent, 0, 100) / 100) * width)
  const parts = []
  for (let i = 0; i < filled; i++) {
    parts.push(<Text key={i} color={percentColor((i / width) * 100)}>█</Text>)
  }
  return (
    <Text>
      {parts}
      <Text color="#333333">{'░'.repeat(width - filled)}</Text>
    </Text>
  )
}

export function ProcPanel(p: Props) {
  const innerW = p.width - 2
  const visible = Math.max(1, p.height - 2 - 1)

  const showUser = innerW >= 60
  const barW = innerW >= 80 ? 5 : 0
  const showThreads = innerW >= 75
  const threadsW = showThreads ? 9 : 0
  const pidW = 7
  const nameW = innerW >= 90 ? 18 : 14
  const userW = showUser ? 11 : 0
  const memW = 7
  const cpuW = 6
  const barSpace = barW > 0 ? barW + 1 : 0
  const fixed = pidW + 1 + nameW + 1 + threadsW + userW + memW + 1 + barSpace + cpuW
  const cmdW = innerW - fixed - 1
  const showCmd = cmdW >= 10

  const start = clamp(p.selected - Math.floor(visible / 2), 0, Math.max(0, p.list.length - visible))
  const slice = p.list.slice(start, start + visible)

  const head =
    cutLeft('Pid:', pidW) + ' ' + cut('Program:', nameW) + ' ' +
    (showCmd ? cut('Command:', cmdW) + ' ' : '') +
    (showThreads ? cutLeft('Threads:', threadsW - 1) + ' ' : '') +
    (showUser ? cut('User:', userW) : '') +
    cutLeft('MemB', memW) + ' ' + ' '.repeat(barSpace) + cutLeft('Cpu%', cpuW)

  const rows = slice.map((item, i) => {
    const index = start + i
    const isSel = index === p.selected
    const indent = p.tree ? '  '.repeat(Math.min(item.depth, 6)) + (item.depth > 0 ? '└ ' : '') : ''
    const left =
      cutLeft(String(item.pid), pidW) + ' ' + cut(indent + item.name, nameW) + ' ' +
      (showCmd ? cut(item.command, cmdW) + ' ' : '') +
      (showThreads ? cutLeft(item.threads > 0 ? String(item.threads) : '-', threadsW - 1) + ' ' : '') +
      (showUser ? cut(item.user, userW) : '') +
      cutLeft(formatShort(item.memBytes), memW) + ' '
    const textColor = isSel ? '#ffffff' : item.cpu < 0.05 ? '#808080' : colors.text
    return (
      <Text key={index} color={textColor} backgroundColor={isSel ? '#2d4a63' : undefined}>
        {left}
        {barW > 0 && <MiniBar percent={item.cpu} width={barW} />}
        {barW > 0 && ' '}
        <Text color={percentColor(item.cpu * 2)}>{cutLeft(item.cpu.toFixed(1), cpuW)}</Text>
      </Text>
    )
  })

  const filterTag: TagType = p.typing
    ? { text: 'filter: ' + p.filter + '_', active: true }
    : { text: p.filter ? 'filter: ' + p.filter : 'filter', active: p.filter !== '' }
  const rightTags: TagType[] = [
    filterTag,
    { text: 'per-core', active: p.showCores },
    { text: 'reverse', active: p.reverse },
    { text: 'tree', active: p.tree },
    '< ' + p.sortKey + ' >',
  ]
  const bottomTags: TagType[] = p.message ? [{ text: p.message, active: true }] : ['select ↑↓', 'terminate k', 'help ?']

  return (
    <BoxFrame
      width={p.width}
      height={p.height}
      title="⁴proc"
      right={rightTags}
      bottom={bottomTags}
      bottomRight={(p.list.length ? p.selected + 1 : 0) + '/' + p.list.length}
      color={colors.proc}
      focused={p.focused}
    >
      <Text color={colors.gray} bold>{cut(head, innerW)}</Text>
      <Box flexDirection="column">{rows}</Box>
    </BoxFrame>
  )
}
