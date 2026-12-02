import { ProcessItem, SortKey } from '../models/types'

export class ProcessViewer {
  build(list: ProcessItem[], sortKey: SortKey, reverse: boolean, filter: string, tree: boolean) {
    let items = list.slice()

    if (filter !== '') {
      const f = filter.toLowerCase()
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(f) ||
          p.command.toLowerCase().includes(f) ||
          p.user.toLowerCase().includes(f) ||
          String(p.pid).includes(f)
      )
    }

    items.sort((a, b) => {
      if (sortKey === 'cpu') return b.cpu - a.cpu
      if (sortKey === 'mem') return b.memBytes - a.memBytes
      if (sortKey === 'pid') return a.pid - b.pid
      return a.name.localeCompare(b.name)
    })

    if (reverse) items.reverse()

    if (tree && filter === '') {
      return this.makeTree(items)
    }
    return items
  }

  makeTree(items: ProcessItem[]) {
    const pids = new Set(items.map((p) => p.pid))
    const children = new Map<number, ProcessItem[]>()
    const roots: ProcessItem[] = []
    for (const p of items) {
      if (pids.has(p.parentPid) && p.parentPid !== p.pid) {
        const arr = children.get(p.parentPid) || []
        arr.push(p)
        children.set(p.parentPid, arr)
      } else {
        roots.push(p)
      }
    }
    const result: ProcessItem[] = []
    const walk = (p: ProcessItem, depth: number) => {
      result.push({ ...p, depth: depth })
      const kids = children.get(p.pid) || []
      for (const k of kids) walk(k, depth + 1)
    }
    for (const r of roots) walk(r, 0)
    return result
  }
}
