import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { RingBuffer } from '../utils/RingBuffer'
import { MemoryData } from '../models/types'

export class MemoryCollector extends BaseCollector<MemoryData> {
  history = new RingBuffer(600)

  async collect() {
    const m = await si.mem()
    this.history.push((m.active / m.total) * 100)
    return {
      total: m.total,
      used: m.active,
      available: m.available,
      cache: m.buffcache,
      swapTotal: m.swaptotal,
      swapUsed: m.swapused,
      history: this.history.toArray(),
    }
  }
}
