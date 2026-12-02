import os from 'os'
import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { RingBuffer } from '../utils/RingBuffer'
import { CpuData } from '../models/types'

export class CpuCollector extends BaseCollector<CpuData> {
  history = new RingBuffer(600)
  brand = ''

  async collect() {
    if (this.brand === '') {
      const info = await si.cpu()
      this.brand = (info.manufacturer + ' ' + info.brand).trim()
    }
    const load = await si.currentLoad()
    const speed = await si.cpuCurrentSpeed()
    this.history.push(load.currentLoad)
    return {
      brand: this.brand,
      total: load.currentLoad,
      cores: load.cpus.map((c) => c.load),
      speed: speed.avg,
      loadAvg: os.loadavg(),
      history: this.history.toArray(),
    }
  }
}
