import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { RingBuffer } from '../utils/RingBuffer'
import { NetworkData } from '../models/types'

export class NetworkCollector extends BaseCollector<NetworkData> {
  downHistory = new RingBuffer(600)
  upHistory = new RingBuffer(600)
  iface = ''
  ip = ''

  async collect() {
    if (this.iface === '') {
      this.iface = await si.networkInterfaceDefault()
      const all = await si.networkInterfaces()
      const list = Array.isArray(all) ? all : [all]
      const mine = list.find((n) => n.iface === this.iface)
      this.ip = mine ? mine.ip4 : ''
    }
    const stats = await si.networkStats(this.iface)
    const s = stats[0]
    const down = s?.rx_sec ?? 0
    const up = s?.tx_sec ?? 0
    this.downHistory.push(down)
    this.upHistory.push(up)
    return {
      iface: this.iface,
      ip: this.ip,
      downSpeed: down,
      upSpeed: up,
      downTotal: s?.rx_bytes ?? 0,
      upTotal: s?.tx_bytes ?? 0,
      downHistory: this.downHistory.toArray(),
      upHistory: this.upHistory.toArray(),
    }
  }
}
