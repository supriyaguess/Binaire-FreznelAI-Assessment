import { execFile } from 'child_process'
import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { RingBuffer } from '../utils/RingBuffer'
import { GpuData } from '../models/types'

export class GpuCollector extends BaseCollector<GpuData> {
  history = new RingBuffer(600)
  name = ''
  otherLoad: number | null = null
  nameChecked = false
  lastOtherRun = 0

  readMacLoad() {
    return new Promise<number | null>((resolve) => {
      execFile('ioreg', ['-r', '-d', '1', '-w0', '-c', 'IOAccelerator'], { maxBuffer: 5 * 1024 * 1024 }, (err, out) => {
        if (err) return resolve(null)
        const match = out.match(/"Device Utilization %"=(\d+)/)
        resolve(match ? Number(match[1]) : null)
      })
    })
  }

  async loadGraphics() {
    try {
      const g = await si.graphics()
      const card = g.controllers[0]
      if (card) {
        this.name = card.model
        const load = card.utilizationGpu
        this.otherLoad = load === undefined || load === null ? null : load
      }
    } catch (err) {}
  }

  async collect() {
    if (!this.nameChecked) {
      this.nameChecked = true
      this.lastOtherRun = Date.now()
      this.loadGraphics()
    }

    let load: number | null = null
    if (process.platform === 'darwin') {
      load = await this.readMacLoad()
    } else {
      if (Date.now() - this.lastOtherRun > 3000) {
        this.lastOtherRun = Date.now()
        this.loadGraphics()
      }
      load = this.otherLoad
    }

    if (load !== null) this.history.push(load)
    return { name: this.name, load: load, history: this.history.toArray() }
  }
}
