import { Body, Controller,Post, } from "@nestjs/common";
import { RouteService } from "./route.service.js";

@Controller('route')
export class RouteController{
    constructor(private readonly service:RouteService){}

    @Post()
    route(@Body()body:{start:number[],end:number[]}){
        return {
            code:200,
            data:{
                path:this.service.searchRoad(body.start,body.end)
            }
        }
    }
}