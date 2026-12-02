import React from 'react'
import { Box, Text } from 'ink'
import { BoxFrame } from './BoxFrame'
import { Graph } from './Graph'
import { MeterRow } from './MeterRow'
import { colors } from '../utils/colors'
import { CpuData, GpuData, SensorData } from '../models/types'
import { formatClock, formatUptime } from '../utils/format'

type Props = {
  width: number
  height: number
  cpu: CpuData
  sensors: SensorData
  gpu: GpuData
  preset: string
  time: Date
  userEmail: string
  intervalMs: number
  focused: boolean
  showCores: boolean
}

export function CpuPanel({ width, height, cpu, sensors, gpu, preset, time, userEmail, intervalMs, focused, showCores }: Props) {
  const innerW = width - 2
  const innerH = height - 2
  const infoW = innerW >= 80 ? 38 : 0
  const graphW = innerW - infoW
  const graphH = Math.max(1, innerH - 1)

  const splitGraph = gpu.load !== null && graphH >= 7
  const cpuGraphH = Math.ceil((graphH - 1) / 2)
  const gpuGraphH = graphH - 1 - cpuGraphH

  const rightTags = []
  if (sensors.hasBattery) {
    const bars = Math.round(sensors.batteryPercent / 20)
    rightTags.push('BAT ' + (sensors.charging ? '+' : '') + '■'.repeat(bars) + '□'.repeat(5 - bars) + ' ' + Math.round(sensors.batteryPercent) + '%')
  }
  rightTags.push('- ' + intervalMs + 'ms +')

  const tempText = (t: number | undefined | null) => (t ? Math.round(t) + '°C' : '')
  const boxInner = infoW - 2
  const rightW = 11
  const barW = boxInner - 4 - rightW

  const hasGpuLoad = gpu.load !== null
  const extraRows = 2 + (hasGpuLoad ? 1 : 0)
  const maxCores = Math.max(0, innerH - 2 - extraRows)

  const infoRows = []
  infoRows.push(
    <MeterRow key="total" label="CPU " labelWidth={4} percent={cpu.total} barWidth={barW}
      right={Math.round(cpu.total) + '% ' + tempText(sensors.temp)} rightWidth={rightW} />
  )
  if (showCores) {
    for (let i = 0; i < Math.min(cpu.cores.length, maxCores); i++) {
      infoRows.push(
        <MeterRow key={'core' + i} label={'C' + i} labelWidth={4} percent={cpu.cores[i]} barWidth={barW}
          right={Math.round(cpu.cores[i]) + '% ' + tempText(sensors.coreTemps[i])} rightWidth={rightW} />
      )
    }
  }
  infoRows.push(<Text key="load" color={colors.text}>{'Load AVG: ' + cpu.loadAvg.map((n) => n.toFixed(2)).join(' ')}</Text>)
  if (hasGpuLoad) {
    infoRows.push(
      <MeterRow key="gpu" label="GPU " labelWidth={4} percent={gpu.load as number} barWidth={barW}
        right={Math.round(gpu.load as number) + '% '} rightWidth={rightW} />
    )
  }

  const speedTag = cpu.speed > 0 ? cpu.speed.toFixed(1) + ' GHz' : ''

  return (
    <BoxFrame
      width={width}
      height={height}
      title="¹cpu"
      subtitles={['menu', 'preset ' + preset, userEmail]}
      center={formatClock(time)}
      right={rightTags}
      color={colors.cpu}
      focused={focused}
    >
      <Box flexDirection="row">
        <Box flexDirection="column" width={graphW}>
          {splitGraph ? (
            <Box flexDirection="column">
              <Graph values={cpu.history} width={graphW} height={cpuGraphH} />
              <Text color={colors.gray}>{'cpu ▲▼ gpu'.padStart(Math.floor(graphW / 2) + 5, ' ')}</Text>
              <Graph values={gpu.history} width={graphW} height={gpuGraphH} flip={true} />
            </Box>
          ) : (
            <Graph values={cpu.history} width={graphW} height={graphH} />
          )}
          <Text color={colors.gray}>{'up ' + formatUptime(sensors.uptime)}</Text>
        </Box>
        {infoW > 0 && (
          <BoxFrame width={infoW} height={innerH} title={cpu.brand} right={speedTag} bottom={gpu.name} color={colors.cpu} focused={false}>
            {infoRows}
          </BoxFrame>
        )}
      </Box>
    </BoxFrame>
  )
}
