import React from 'react'
import { Text } from 'ink'
import { BoxFrame } from './BoxFrame'
import { colors } from '../utils/colors'

type Props = {
  width: number
  height: number
}

const keys = [
  ['Tab / Shift+Tab', 'move focus between panels'],
  ['1 2 3 4', 'jump to cpu / mem / net / proc'],
  ['Up / Down', 'select process'],
  ['PgUp / PgDn', 'move 10 rows'],
  ['g / G', 'first / last process'],
  ['/', 'filter processes (Enter = keep, Esc = clear)'],
  ['s', 'change sort (cpu, mem, pid, name)'],
  ['r', 'reverse sort'],
  ['t', 'tree view'],
  ['c', 'show / hide per-core cpu'],
  ['k', 'terminate selected process (then y / n)'],
  ['+ / -', 'slower / faster refresh'],
  ['p', 'change layout preset (all, proc, system)'],
  ['Space', 'pause / resume'],
  ['l', 'log out'],
  ['q', 'quit'],
  ['? or m', 'open / close this help'],
]

export function HelpPanel({ width, height }: Props) {
  return (
    <BoxFrame width={width} height={height} title="help" color={colors.proc} focused={true}>
      {keys.map((k) => (
        <Text key={k[0]}>
          <Text color="#ffffff">{k[0].padEnd(18, ' ')}</Text>
          <Text color={colors.gray}>{k[1]}</Text>
        </Text>
      ))}
    </BoxFrame>
  )
}
