export abstract class BaseCollector<T> {
  lastData: T | null = null

  abstract collect(): Promise<T>

  async safeCollect(fallback: T): Promise<T> {
    try {
      this.lastData = await this.collect()
    } catch (err) {
      if (this.lastData === null) this.lastData = fallback
    }
    return this.lastData
  }
}
