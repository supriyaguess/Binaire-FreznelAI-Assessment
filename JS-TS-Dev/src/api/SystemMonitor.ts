import { CpuCollector } from './CpuCollector'
import { MemoryCollector } from './MemoryCollector'
import { DiskCollector } from './DiskCollector'
import { NetworkCollector } from './NetworkCollector'
import { ProcessCollector } from './ProcessCollector'
import { SensorCollector } from './SensorCollector'
import { GpuCollector } from './GpuCollector'
import { Snapshot } from '../models/types'

export class SystemMonitor {
  cpu = new CpuCollector()
  memory = new MemoryCollector()
  disk = new DiskCollector()
  network = new NetworkCollector()
  processes = new ProcessCollector()
  sensors = new SensorCollector()
  gpu = new GpuCollector()

  listener: ((s: Snapshot) => void) | null = null
  timer: ReturnType<typeof setTimeout> | null = null
  running = false
  paused = false
  intervalMs = 1000
  generation = 0

  start(listener: (s: Snapshot) => void) {
    this.listener = listener
    this.running = true
    this.generation++
    this.loop(this.generation)
  }

  stop() {
    this.running = false
    if (this.timer) clearTimeout(this.timer)
  }

  setIntervalMs(ms: number) {
    this.intervalMs = Math.min(5000, Math.max(200, ms))
  }

  async loop(gen: number) {
    if (!this.running || gen !== this.generation) return
    if (!this.paused) await this.tick()
    if (!this.running || gen !== this.generation) return
    this.timer = setTimeout(() => this.loop(gen), this.intervalMs)
  }

  async tick() {
    const [cpu, memory, disk, network, processes, sensors, gpu] = await Promise.all([
      this.cpu.safeCollect({ brand: '', total: 0, cores: [], speed: 0, loadAvg: [0, 0, 0], history: [] }),
      this.memory.safeCollect({ total: 1, used: 0, available: 0, cache: 0, swapTotal: 0, swapUsed: 0, history: [] }),
      this.disk.safeCollect({ disks: [], readSpeed: 0, writeSpeed: 0 }),
      this.network.safeCollect({ iface: '', ip: '', downSpeed: 0, upSpeed: 0, downTotal: 0, upTotal: 0, downHistory: [], upHistory: [] }),
      this.processes.safeCollect([]),
      this.sensors.safeCollect({ temp: null, coreTemps: [], hasBattery: false, batteryPercent: 0, charging: false, uptime: 0 }),
      this.gpu.safeCollect({ name: '', load: null, history: [] }),
    ])
    if (this.listener) {
      this.listener({ cpu, memory, disk, network, processes, sensors, gpu, time: new Date() })
    }
  }
}
