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
    /**
     * 搜索路径
     * @param start 起始点
     * @param end 终点
     * @param via 经由点
     * @returns 路径
     */
    async searchRoad(start:number[],end:number[],via?:Array<number[]>){
        const startKey=snap(this.cacheGraph,[start[0],start[1]])
        const endKey=snap(this.cacheGraph,[end[0],end[1]])
        const viaKeys=via?.map((item)=>{
            return snap(this.cacheGraph,[item[0],item[1]])
        })
        if(viaKeys===undefined){
        const path=findPath(this.cacheGraph,startKey,endKey)
        if(path===null){
            return null
        }
        const result=path.map((item)=>{
            const arr=item.split(',')
            return [Number(arr[0]),Number(arr[1])]
        })
        return result
        }else{
            const ViaResult:Array<number[]>=[]
            const allKeys=[startKey,...viaKeys,endKey]
            for(let i=0;i<allKeys.length-1;i++){
                const path=findPath(this.cacheGraph,allKeys[i],allKeys[i+1])
                if(path===null){
                    return null
                }
                    const Path=(path.map((item)=>{
                        const arr=item.split(',')
                        return [Number(arr[0]),Number(arr[1])]
                    }))
                    if(i!==0){
                        Path.shift()
                    }
                    ViaResult.push(...Path)
            }
             return ViaResult
        }
    }
}
   