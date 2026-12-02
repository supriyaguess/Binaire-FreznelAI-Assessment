import si from 'systeminformation'
import { BaseCollector } from './BaseCollector'
import { ThreadCollector } from './ThreadCollector'
import { ProcessItem } from '../models/types'

export class ProcessCollector extends BaseCollector<ProcessItem[]> {
  threads = new ThreadCollector()

  async collect() {
    const data = await si.processes()
    await this.threads.refresh()
    return data.list.map((p) => ({
      pid: p.pid,
      parentPid: p.parentPid,
      name: p.name,
      command: (p.command + ' ' + p.params).trim(),
      user: p.user,
      cpu: p.cpu,
      memBytes: p.memRss * 1024,
      memPercent: p.mem,
      threads: this.threads.get(p.pid),
      depth: 0,
    }))
  }

  kill(pid: number) {
    try {
      process.kill(pid, 'SIGTERM')
      return 'Sent SIGTERM to ' + pid
    } catch (err) {
      return 'Could not kill ' + pid + ': ' + (err as Error).message
    }
  }
}
