export type Road={
    vertices:[number,number][]
}

export type Node={
    lon:number
    lat:number
    x:number
    z:number//x,z是投影坐标
}


export type Graph  = {
  nodes:      Map<string, Node>          // 所有节点
  adjacency:  Map<string, Array<{ to: string, dist: number }>>  // 邻接表（无向）
  center:     { lon: number; lat: number }   // 投影原点，snap 投影目标点要用
}