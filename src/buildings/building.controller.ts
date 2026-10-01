import { Controller, Get, Param } from "@nestjs/common";
import { BuildingService } from "./building.service.js";
import { ParamsTokenFactory } from "@nestjs/core/internal";

@Controller('buildings')
export class BuildingController{
    constructor(private readonly service:BuildingService){}

    @Get()
    findAll(){
        return this.service.findAll()
    }

    @Get(':osmId')
    findOne(@Param('osmId') osmId:string){
        return this.service.findOne(osmId)
    }
}
