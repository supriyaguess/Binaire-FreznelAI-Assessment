import React from 'react'
import { Box, Text } from 'ink'
import { colors, mixColors } from '../utils/colors'

export type TagType = string | { text: string; active: boolean }

type Props = {
  width: number
  height: number
  title: string
  subtitles?: TagType[]
  center?: string
  right?: TagType[] | string
  bottom?: TagType[] | string
  bottomRight?: string
  color: string
  focused?: boolean
  children?: React.ReactNode
}

function tagText(t: TagType) {
  return typeof t === 'string' ? t : t.text
}

function toArray(x: TagType[] | string | undefined) {
  if (x === undefined || x === '') return []
  if (typeof x === 'string') return [x]
  return x
}

function Tag({ tag, border, textColor }: { tag: TagType; border: string; textColor?: string }) {
  let color = colors.text
  if (typeof tag !== 'string') color = tag.active ? '#ffffff' : colors.gray
  if (textColor) color = textColor
  return (
    <Text>
      <Text color={border}>┐</Text>
      <Text color={color} bold={color === '#ffffff'}>{tagText(tag)}</Text>
      <Text color={border}>┌</Text>
    </Text>
  )
}

function Line({ corners, lefts, center, rights, width, border, firstBright }: {
  corners: string
  lefts: TagType[]
  center: string
  rights: TagType[]
  width: number
  border: string
  firstBright: boolean
}) {
  const room = width - 4
  const size = (list: TagType[]) => list.reduce((sum, t) => sum + tagText(t).length + 2, 0)
  let l = lefts.slice()
  let r = rights.slice()
  let c = center
  while (size(l) + size(r) > room && r.length > 0) r.shift()
  while (size(l) + size(r) > room && l.length > 1) l.pop()
  if (size(l) > room) l = [tagText(l[0]).slice(0, Math.max(0, room - 2))]
  if (c && size(l) + size(r) + c.length + 2 > room) c = ''
  const used = size(l) + size(r) + (c ? c.length + 2 : 0)
  const fill = Math.max(0, room - used)
  const fillLeft = c ? Math.floor(fill / 2) : fill
  const fillRight = c ? fill - fillLeft : 0
  return (
    <Text>
      <Text color={border}>{corners[0] + '─'}</Text>
      {l.map((t, i) => (
        <Tag key={'l' + i} tag={t} border={border} textColor={i === 0 && firstBright ? '#ffffff' : undefined} />
      ))}
      <Text color={border}>{'─'.repeat(fillLeft)}</Text>
      {c ? <Tag tag={c} border={border} /> : null}
      <Text color={border}>{'─'.repeat(fillRight)}</Text>
      {r.map((t, i) => (
        <Tag key={'r' + i} tag={t} border={border} />
      ))}
      <Text color={border}>{'─' + corners[1]}</Text>
    </Text>
  )
}

export function BoxFrame(props: Props) {
  const border = props.focused ? props.color : mixColors(props.color, '#000000', 0.55)
  const bottomRight = props.bottomRight ? [props.bottomRight] : []
  return (
    <Box flexDirection="column" width={props.width} height={props.height}>
      <Line
        corners="╭╮"
        lefts={[props.title, ...(props.subtitles || [])]}
        center={props.center || ''}
        rights={toArray(props.right)}
        width={props.width}
        border={border}
        firstBright={props.focused === true}
      />
      <Box
        width={props.width}
        height={props.height - 2}
        borderStyle="round"
        borderColor={border}
        borderTop={false}
        borderBottom={false}
        flexDirection="column"
        overflow="hidden"
      >
        {props.children}
      </Box>
      <Line corners="╰╯" lefts={toArray(props.bottom)} center="" rights={bottomRight} width={props.width} border={border} firstBright={false} />
    </Box>
  )
}
