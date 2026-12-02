import React from 'react'
import { Box, Text } from 'ink'
import { BoxFrame } from './BoxFrame'
import { Graph } from './Graph'
import { colors, mixColors } from '../utils/colors'
import { NetworkData } from '../models/types'
import { cut, formatBits, formatShort, formatBytes } from '../utils/format'

type Props = {
  width: number
  height: number
  network: NetworkData
  focused: boolean
}

export function NetPanel({ width, height, network, focused }: Props) {
  const innerW = width - 2
  const innerH = height - 2
  const infoW = innerW >= 56 ? 28 : 0
  const labelW = innerW >= 30 ? 5 : 0
  const graphW = innerW - infoW - labelW
  const downH = Math.ceil(innerH / 2)
  const upH = innerH - downH

  const downMax = Math.max(1024, ...network.downHistory)
  const upMax = Math.max(1024, ...network.upHistory)

  const speedText = (s: number) => '(' + formatBits(s) + ')'
  const boxes = infoW > 0 && innerH >= 8

  return (
    <BoxFrame
      width={width}
      height={height}
      title="³net"
      subtitles={[network.ip]}
      right={network.iface}
      bottomRight={infoW === 0 ? '▼' + formatShort(network.downSpeed) + ' ▲' + formatShort(network.upSpeed) : ''}
      color={colors.net}
      focused={focused}
    >
      <Box flexDirection="row">
        {labelW > 0 && (
          <Box flexDirection="column" width={labelW} height={innerH}>
            <Text color={colors.gray}>{cut(formatShort(downMax), labelW)}</Text>
            <Box flexGrow={1} />
            <Text color={colors.gray}>{cut(formatShort(upMax), labelW)}</Text>
          </Box>
        )}
        <Box flexDirection="column" width={graphW}>
          <Graph values={network.downHistory} width={graphW} height={downH} max={downMax}
            colorAt={(f) => mixColors(colors.down, colors.downTop, f)} />
          {upH > 0 && (
            <Graph values={network.upHistory} width={graphW} height={upH} max={upMax} flip={true}
              colorAt={(f) => mixColors(colors.up, colors.upTop, f)} />
          )}
        </Box>
        {infoW > 0 && boxes && (
          <Box flexDirection="column" width={infoW}>
            <BoxFrame width={infoW} height={Math.floor(innerH / 2)} title="download" color={colors.down} focused={true}>
              <Text color={colors.text}>{cut('▼ ' + formatShort(network.downSpeed) + '/s ' + speedText(network.downSpeed), infoW - 2)}</Text>
              <Text color={colors.gray}>{cut('▼ Total: ' + formatBytes(network.downTotal), infoW - 2)}</Text>
            </BoxFrame>
            <BoxFrame width={infoW} height={innerH - Math.floor(innerH / 2)} title="upload" color={colors.up} focused={true}>
              <Text color={colors.text}>{cut('▲ ' + formatShort(network.upSpeed) + '/s ' + speedText(network.upSpeed), infoW - 2)}</Text>
              <Text color={colors.gray}>{cut('▲ Total: ' + formatBytes(network.upTotal), infoW - 2)}</Text>
            </BoxFrame>
          </Box>
        )}
        {infoW > 0 && !boxes && (
          <Box flexDirection="column" width={infoW} paddingLeft={1}>
            <Text color={colors.text}>{'▼ ' + formatShort(network.downSpeed) + '/s'}</Text>
            <Text color={colors.text}>{'▲ ' + formatShort(network.upSpeed) + '/s'}</Text>
          </Box>
        )}
      </Box>
    </BoxFrame>
  )
}
