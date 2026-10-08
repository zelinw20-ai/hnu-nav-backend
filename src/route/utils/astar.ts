import type { Graph, Node } from '../utils/Type.js'

// 启发函数：投影平面上两点之间的直线距离。
// 直线距离永远 ≤ 真实路径长度，所以 A* 求出来的一定是最短路径。
function heuristic(a: Node, b: Node): number {
  return Math.hypot(a.x - b.x, a.z - b.z)
}

// 小顶堆：A* 的 open 表，按 f 值（越小越优先）取。
class MinHeap<T> {
  private heap: T[] = []

  constructor(private compare: (a: T, b: T) => number) {}

  get size(): number {
    return this.heap.length
  }

  push(item: T): void {
    this.heap.push(item)
    this.bubbleUp(this.heap.length - 1)
  }

  pop(): T | undefined {
    if (this.heap.length === 0) return undefined
    const top = this.heap[0]
    const last = this.heap.pop()!
    if (this.heap.length > 0) {
      this.heap[0] = last
      this.bubbleDown(0)
    }
    return top
  }

  // 新元素从底部往上浮到合适位置
  private bubbleUp(i: number): void {
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (this.compare(this.heap[i], this.heap[parent]) < 0) {
        const tmp = this.heap[i]
        this.heap[i] = this.heap[parent]
        this.heap[parent] = tmp
        i = parent
      } else {
        break
      }
    }
  }

  // 顶部元素被取走后，把最后一个元素放到顶，往下沉到合适位置
  private bubbleDown(i: number): void {
    for (;;) {
      const left = i * 2 + 1
      const right = i * 2 + 2
      let smallest = i
      if (left < this.heap.length && this.compare(this.heap[left], this.heap[smallest]) < 0) smallest = left
      if (right < this.heap.length && this.compare(this.heap[right], this.heap[smallest]) < 0) smallest = right
      if (smallest === i) break
      const tmp = this.heap[i]
      this.heap[i] = this.heap[smallest]
      this.heap[smallest] = tmp
      i = smallest
    }
  }
}

// snap：把 [lon, lat] 投影成 x/z，找到图上离它最近的节点，返回节点 key。
export function snap(graph: Graph, target: [number, number]): string {
  const { lon, lat } = graph.center
  const x = (target[0] - lon) * 111320 * Math.cos((lat * Math.PI) / 180)
  const z = (target[1] - lat) * 111320

  let bestKey = ''
  let bestDist = Infinity
  for (const [key, node] of graph.nodes) {
    const d = Math.hypot(node.x - x, node.z - z)
    if (d < bestDist) {
      bestDist = d
      bestKey = key
    }
  }
  return bestKey
}

// A*：返回从 start 到 goal 的节点 key 序列（含首尾），不可达返回 null。
export function findPath(graph: Graph, start: string, goal: string): string[] | null {
  if (start === goal) return [start]
  if (!graph.nodes.has(start) || !graph.nodes.has(goal)) return null

  const gScore = new Map<string, number>()   // 起点到各点的最短已知距离
  const cameFrom = new Map<string, string>() // 各点是从哪个点走来的
  gScore.set(start, 0)

  const goalNode = graph.nodes.get(goal)!
  const open = new MinHeap<{ key: string; f: number }>((a, b) => a.f - b.f)
  open.push({ key: start, f: heuristic(graph.nodes.get(start)!, goalNode) })

  const closed = new Set<string>()           // 已经确定最短路径的点

  while (open.size > 0) {
    const { key: current } = open.pop()!
    if (closed.has(current)) continue        // 堆里的过期条目，跳过
    if (current === goal) {
      // 回溯整条路径
      const path = [current]
      let p = current
      while (cameFrom.has(p)) {
        p = cameFrom.get(p)!
        path.push(p)
      }
      return path.reverse()
    }
    closed.add(current)

    for (const { to, dist } of graph.adjacency.get(current) ?? []) {
      if (closed.has(to)) continue
      const tentative = (gScore.get(current) ?? Infinity) + dist
      if (tentative < (gScore.get(to) ?? Infinity)) {
        cameFrom.set(to, current)
        gScore.set(to, tentative)
        open.push({ key: to, f: tentative + heuristic(graph.nodes.get(to)!, goalNode) })
      }
    }
  }

  return null
}
