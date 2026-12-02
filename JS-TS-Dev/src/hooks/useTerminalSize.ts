import { useEffect, useState } from 'react'

export function useTerminalSize() {
  const [size, setSize] = useState({ cols: process.stdout.columns || 80, rows: process.stdout.rows || 24 })

  useEffect(() => {
    const onResize = () => {
      process.stdout.write('\x1b[2J\x1b[H')
      setSize({ cols: process.stdout.columns || 80, rows: process.stdout.rows || 24 })
    }
    process.stdout.on('resize', onResize)
    return () => {
      process.stdout.off('resize', onResize)
    }
  }, [])

  return size
}
