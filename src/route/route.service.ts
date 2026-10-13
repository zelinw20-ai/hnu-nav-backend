import { buildGraph } from "./utils/graph.js";
import { Injectable,OnModuleInit } from "@nestjs/common";
import  type { Graph } from "./utils/Type.js";
import { snap, findPath } from "./utils/astar.js";
@Injectable()
export class RouteService{
    cacheGraph:Graph
    async onModuleInit(){
        this.cacheGraph=await buildGraph()
    }
    constructor(){
        if(this.cacheGraph===null){
            buildGraph().then((graph)=>{
                this.cacheGraph=graph})
        }
    }
    searchRoad(start:number[],end:number[]){
        const startKey=snap(this.cacheGraph,[start[0],start[1]])
        const endKey=snap(this.cacheGraph,[end[0],end[1]])
        const path=findPath(this.cacheGraph,startKey,endKey)
        if(path===null){
            return null
        }
        const result=path.map((item)=>{
            const arr=item.split(',')
            return [Number(arr[0]),Number(arr[1])]
        })
        return result
    }
}