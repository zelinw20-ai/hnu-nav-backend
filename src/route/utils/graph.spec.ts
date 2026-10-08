import { buildGraph } from '../utils/graph.js'
test('建图', async () => {
  const { nodes, adjacency } = await buildGraph()
  console.log('节点数', nodes.size)
  console.log('边数', [...adjacency.values()].reduce((s,a)=>s+a.length,0))
})