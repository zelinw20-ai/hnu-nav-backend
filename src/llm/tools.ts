import type { Tool,RouteArgs,SearchByNameArgs,SearchByOsmIdArgs,Exectors,structuredRoute,structuredBuilding } from "./Type.js";
import { BuildingService } from "../buildings/building.service.js";
import { RouteService } from "../route/route.service.js";
import { Injectable } from "@nestjs/common";
@Injectable()
export class tools{
    tools:Tool[]=[]
    excutors:Exectors={}
    constructor(private readonly buildingService:BuildingService,private readonly routeService:RouteService){
        this.tools=[
  {
    "type": "function",
    "function": {
      "name": "search_poi",
      "description": "按楼名/地点名模糊搜索，返回真实 osmId 和名称。用户要找某栋楼或某个地点时调用。绝不自己编 osmId。",
      "parameters": {
        "type": "object",
        "properties": {
          "name": { "type": "string", "description": "楼名或地点名，例如'图书馆'" }
        },
        "required": ["name"]
      }
    }
  },
  {
    
    "type": "function",
    "function": {
      "name": "get_route",
      "description": "给定起点和终点的osmId，如果用户描述了途径点，可以把途径点osmId传入可选参数via数组，计算最短路径，返回路径坐标点序列。必须先通过 search_poi 拿到两端及途径点的osmId 再调用。如果用户没有描述途径点，默认从起点到终点的osmId 再调用。",
      "parameters": {
        "type": "object",
        "properties": {
          "start": { "type": "string", "description": "起点楼栋osmId" },
          "end":   { "type": "string", "description": "终点楼栋osmId" },
          "via":   { "type": "array", "description": "途径点osmId数组" }
        },
        "required": ["start", "end"]
      }
    }
  },
  {
    "type": "function",
    "function": {
      "name": "get_building_info",
      "description": "按 osmId 查询某栋楼的详细信息（名称/坐标/描述）。",
      "parameters": {
        "type": "object",
        "properties": {
          "osmId": { "type": "string", "description": "楼栋的 osmId" }
        },
        "required": ["osmId"]
      }
    }
  }
        ]
        this.excutors={
            search_poi:(args:SearchByNameArgs)=> this.buildingService.search(args.name),
            get_building_info:(args:SearchByOsmIdArgs)=> this.buildingService.findOne(args.osmId),
            get_route:async (args:RouteArgs):Promise<structuredRoute>=> {
                const from=await this.buildingService.findOne(args.start)
                const to=await this.buildingService.findOne(args.end)
                let viaRes:Array<[number,number]>=[]
                if(args.via!==undefined && args.via?.length>0){
                  viaRes=await Promise.all(args.via?.map( async (item)=>{
                  const building= await this.buildingService.findOne(item)
                  return [building.lon,building.lat]
                }))
                }
                const route=await this.routeService.searchRoad([from.lon,from.lat],[to.lon,to.lat],viaRes)
                if(route===null){
                    throw new Error('No route found')
                }
                return {from:from,to:to, path:route}
            }
            }
        }
    }
