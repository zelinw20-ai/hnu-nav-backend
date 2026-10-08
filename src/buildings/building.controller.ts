import { Controller, Get, Param } from "@nestjs/common";
import { BuildingService } from "./building.service.js";
import { Query } from "@nestjs/common";

@Controller('buildings')
export class BuildingController{
    constructor(private readonly service:BuildingService){}

    @Get()
    findAll(){
        return this.service.findAll()
    }

    @Get('search')
    search(@Query('query') query:string){
        return this.service.search(query)
    }

    @Get(':osmId')
    findOne(@Param('osmId') osmId:string){
        return this.service.findOne(osmId)
    }

}
