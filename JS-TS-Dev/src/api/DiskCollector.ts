import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { DiskData } from '../models/types'

export class DiskCollector extends BaseCollector<DiskData> {
  async collect() {
    const sizes = await si.fsSize()
    const stats = await si.fsStats()
    const disks = sizes
      .filter((d) => d.size > 0)
      .filter((d) => d.mount === '/' || !d.mount.startsWith('/System/Volumes') || d.mount.endsWith('/Data'))
      .map((d) => ({
        name: d.fs,
        mount: d.mount,
        size: d.size,
        used: d.used,
        percent: d.use,
      }))
    return {
      disks: disks,
      readSpeed: stats?.rx_sec ?? 0,
      writeSpeed: stats?.wx_sec ?? 0,
    }
  }
}
