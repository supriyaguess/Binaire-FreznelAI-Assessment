export class RingBuffer {
  items: number[] = []
  size: number

  constructor(size: number) {
    this.size = size
  }

  push(value: number) {
    this.items.push(value)
    if (this.items.length > this.size) {
      this.items.shift()
    }
  }

  toArray() {
    return this.items.slice()
  }
}
