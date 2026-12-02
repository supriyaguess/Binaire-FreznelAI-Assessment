import { execFile } from 'child_process'

export class ThreadCollector {
  counts = new Map<number, number>()
  lastRun = 0

  run(command: string, args: string[]) {
    return new Promise<string>((resolve) => {
      execFile(command, args, { maxBuffer: 20 * 1024 * 1024 }, (err, out) => {
        resolve(err ? '' : out)
      })
    })
  }

  async refresh() {
    if (Date.now() - this.lastRun < 4000) return
    this.lastRun = Date.now()
    const map = new Map<number, number>()

    if (process.platform === 'darwin') {
      const out = await this.run('ps', ['-axM', '-o', 'pid='])
      for (const line of out.split('\n')) {
        const parts = line.trim().split(/\s+/)
        const last = parts[parts.length - 1]
        if (/^\d+$/.test(last)) {
          map.set(Number(last), (map.get(Number(last)) || 0) + 1)
        }
      }
    } else if (process.platform === 'linux') {
      const out = await this.run('ps', ['-eo', 'pid=,nlwp='])
      for (const line of out.split('\n')) {
        const parts = line.trim().split(/\s+/)
        if (parts.length === 2) map.set(Number(parts[0]), Number(parts[1]))
      }
    }

    if (map.size > 0) this.counts = map
  }

  get(pid: number) {
    return this.counts.get(pid) || 0
  }
}
