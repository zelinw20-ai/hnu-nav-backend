import { Body, Controller,Post, } from "@nestjs/common";
import { RouteService } from "./route.service.js";

@Controller('route')
export class RouteController{
    constructor(private readonly service:RouteService){}

    @Post()
    async route(@Body()body:{start:number[],end:number[],via?:Array<number[]>}){
        return {
            data:{
                path:await this.service.searchRoad(body.start,body.end,body.via)
            }
        }
    }
}