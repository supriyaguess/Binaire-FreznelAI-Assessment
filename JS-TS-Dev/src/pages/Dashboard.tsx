import React, { useEffect, useRef, useState } from 'react'
import { Box, Text, useApp, useInput } from 'ink'
import { SystemMonitor } from '../api/SystemMonitor'
import { ProcessViewer } from '../api/ProcessViewer'
import { Snapshot, SortKey } from '../models/types'
import { useTerminalSize } from '../hooks/useTerminalSize'
import { CpuPanel } from '../components/CpuPanel'
import { MemPanel } from '../components/MemPanel'
import { DiskPanel } from '../components/DiskPanel'
import { NetPanel } from '../components/NetPanel'
import { ProcPanel } from '../components/ProcPanel'
import { HelpPanel } from '../components/HelpPanel'

type Props = {
  monitor: SystemMonitor
  userEmail?: string
  onLogout?: () => void
}

const sortOrder: SortKey[] = ['cpu', 'mem', 'pid', 'name']
const presetNames = ['all', 'proc', 'system']

export function Dashboard({ monitor, userEmail, onLogout }: Props) {
  const { exit } = useApp()
  const { cols, rows } = useTerminalSize()
  const viewer = useRef(new ProcessViewer())

  const [snap, setSnap] = useState<Snapshot | null>(null)
  const [focus, setFocus] = useState(4)
  const [selectedPid, setSelectedPid] = useState<number | null>(null)
  const lastIndex = useRef(0)
  const [sortKey, setSortKey] = useState<SortKey>('cpu')
  const [reverse, setReverse] = useState(false)
  const [tree, setTree] = useState(false)
  const [filter, setFilter] = useState('')
  const [typing, setTyping] = useState(false)
  const [showCores, setShowCores] = useState(true)
  const [preset, setPreset] = useState(0)
  const [showHelp, setShowHelp] = useState(false)
  const [confirmPid, setConfirmPid] = useState<number | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    monitor.start((s) => setSnap(s))
    return () => monitor.stop()
  }, [monitor])

  const usableRows = rows - 1
  const topH = Math.max(9, Math.floor(usableRows * 0.34))
  const bottomH = usableRows - topH
  let leftW = Math.floor(cols * 0.42)
  if (preset === 1) leftW = 0
  if (preset === 2) leftW = cols
  const rightW = cols - leftW
  const memH = Math.floor(bottomH * 0.55)
  const netH = bottomH - memH
  const showDisk = leftW >= 46
  const memW = showDisk ? Math.floor(leftW * (preset === 2 ? 0.4 : 0.58)) : leftW
  const diskW = leftW - memW

  const list = snap ? viewer.current.build(snap.processes, sortKey, reverse, filter, tree) : []
  let safeSelected = selectedPid === null ? 0 : list.findIndex((p) => p.pid === selectedPid)
  if (safeSelected === -1) safeSelected = Math.min(lastIndex.current, Math.max(0, list.length - 1))
  lastIndex.current = safeSelected

  function selectIndex(index: number) {
    const fixed = Math.max(0, Math.min(list.length - 1, index))
    if (list[fixed]) setSelectedPid(list[fixed].pid)
  }

  function showMessage(text: string) {
    setMessage(text)
    setTimeout(() => setMessage(''), 3000)
  }

  useInput((input, key) => {
    if (typing) {
      if (key.return) {
        setTyping(false)
      } else if (key.escape) {
        setTyping(false)
        setFilter('')
      } else if (key.backspace || key.delete) {
        setFilter(filter.slice(0, -1))
      } else if (input && !key.ctrl && !key.meta) {
        setFilter(filter + input)
        setSelectedPid(null)
      }
      return
    }

    if (confirmPid !== null) {
      if (input === 'y') {
        showMessage(monitor.processes.kill(confirmPid))
      }
      setConfirmPid(null)
      if (input !== 'y') setMessage('')
      return
    }

    if (input === 'q') {
      exit()
      return
    }
    if (input === '?' || input === 'm') {
      setShowHelp(!showHelp)
      return
    }
    if (showHelp) return

    if (key.tab) {
      setFocus(key.shift ? (focus === 1 ? 4 : focus - 1) : focus === 4 ? 1 : focus + 1)
    } else if (['1', '2', '3', '4'].includes(input)) {
      setFocus(Number(input))
    } else if (key.upArrow) {
      selectIndex(safeSelected - 1)
    } else if (key.downArrow) {
      selectIndex(safeSelected + 1)
    } else if (key.pageUp) {
      selectIndex(safeSelected - 10)
    } else if (key.pageDown) {
      selectIndex(safeSelected + 10)
    } else if (input === 'g') {
      selectIndex(0)
    } else if (input === 'G') {
      selectIndex(list.length - 1)
    } else if (input === '/') {
      setTyping(true)
      setFocus(4)
    } else if (input === 's') {
      setSortKey(sortOrder[(sortOrder.indexOf(sortKey) + 1) % sortOrder.length])
    } else if (input === 'r') {
      setReverse(!reverse)
    } else if (input === 't') {
      setTree(!tree)
    } else if (input === 'c') {
      setShowCores(!showCores)
    } else if (input === 'p') {
      setPreset((preset + 1) % presetNames.length)
    } else if (input === ' ') {
      monitor.paused = !monitor.paused
      showMessage(monitor.paused ? 'paused' : 'running')
    } else if (input === '+') {
      monitor.setIntervalMs(monitor.intervalMs + 200)
      showMessage('refresh ' + monitor.intervalMs + 'ms')
    } else if (input === '-') {
      monitor.setIntervalMs(monitor.intervalMs - 200)
      showMessage('refresh ' + monitor.intervalMs + 'ms')
    } else if (input === 'k') {
      const item = list[safeSelected]
      if (item) {
        setConfirmPid(item.pid)
        setMessage('kill ' + item.name + ' (' + item.pid + ')? y/n')
      }
    } else if (input === 'l' && onLogout) {
      onLogout()
    }
  })

  if (cols < 70 || rows < 22) {
    return (
      <Box flexDirection="column" padding={1}>
        <Text color="yellow">Terminal too small</Text>
        <Text>need 70x22, now {cols}x{rows}</Text>
      </Box>
    )
  }

  if (!snap) {
    return <Text color="gray">loading system data...</Text>
  }

  if (showHelp) {
    return (
      <Box flexDirection="column" height={usableRows}>
        <HelpPanel width={cols} height={usableRows} />
      </Box>
    )
  }

  return (
    <Box flexDirection="column" height={usableRows}>
      <CpuPanel width={cols} height={topH} cpu={snap.cpu} sensors={snap.sensors} gpu={snap.gpu} preset={presetNames[preset]} time={snap.time} userEmail={userEmail || ''} intervalMs={monitor.intervalMs} focused={focus === 1} showCores={showCores} />
      <Box flexDirection="row" height={bottomH}>
        {leftW > 0 && (
        <Box flexDirection="column" width={leftW}>
          <Box flexDirection="row" height={memH}>
            <MemPanel width={memW} height={memH} memory={snap.memory} focused={focus === 2} />
            {showDisk && <DiskPanel width={diskW} height={memH} disk={snap.disk} focused={focus === 2} />}
          </Box>
          <NetPanel width={leftW} height={netH} network={snap.network} focused={focus === 3} />
        </Box>
        )}
        {rightW > 0 && <ProcPanel
          width={rightW}
          height={bottomH}
          list={list}
          selected={safeSelected}
          sortKey={sortKey}
          reverse={reverse}
          tree={tree}
          showCores={showCores}
          filter={filter}
          typing={typing}
          message={message}
          focused={focus === 4}
        />}
      </Box>
    </Box>
  )
}
