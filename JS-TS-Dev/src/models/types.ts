export type CpuData = {
  brand: string
  total: number
  cores: number[]
  speed: number
  loadAvg: number[]
  history: number[]
}

export type MemoryData = {
  total: number
  used: number
  available: number
  cache: number
  swapTotal: number
  swapUsed: number
  history: number[]
}

export type DiskItem = {
  name: string
  mount: string
  size: number
  used: number
  percent: number
}

export type DiskData = {
  disks: DiskItem[]
  readSpeed: number
  writeSpeed: number
}

export type NetworkData = {
  iface: string
  ip: string
  downSpeed: number
  upSpeed: number
  downTotal: number
  upTotal: number
  downHistory: number[]
  upHistory: number[]
}

export type ProcessItem = {
  pid: number
  parentPid: number
  name: string
  command: string
  user: string
  cpu: number
  memBytes: number
  memPercent: number
  threads: number
  depth: number
}

export type SensorData = {
  temp: number | null
  coreTemps: number[]
  hasBattery: boolean
  batteryPercent: number
  charging: boolean
  uptime: number
}

export type GpuData = {
  name: string
  load: number | null
  history: number[]
}

export type Snapshot = {
  cpu: CpuData
  memory: MemoryData
  disk: DiskData
  network: NetworkData
  processes: ProcessItem[]
  sensors: SensorData
  gpu: GpuData
  time: Date
}

export type SortKey = 'cpu' | 'mem' | 'pid' | 'name'
