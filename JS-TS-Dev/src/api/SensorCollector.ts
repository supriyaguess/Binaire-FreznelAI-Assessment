import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { SensorData } from '../models/types'

export class SensorCollector extends BaseCollector<SensorData> {
  async collect() {
    const temp = await si.cpuTemperature()
    const battery = await si.battery()
    const time = si.time()
    return {
      temp: temp.main,
      coreTemps: temp.cores || [],
      hasBattery: battery.hasBattery,
      batteryPercent: battery.percent,
      charging: battery.isCharging,
      uptime: time.uptime,
    }
  }
}
